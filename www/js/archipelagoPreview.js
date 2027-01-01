// www/js/archipelagoPreview.js
// Paradisio-3D — G17: the archipelago. TWO islands in one world, one sea, one sky, one gunship:
//   1. Garden City Island  (the garden world, unchanged)
//   2. Disc World          (the original night-city island, unchanged — see createDiscWorld.js)
// They sit on the same turquoise shallow shelf with open lagoon between them (no bridges).
// P1: the shelf is now ONE shared shallow turquoise bank around both islands ('bank'); the old
//     per-island strips are kept behind the SHALLOW switch below for comparison.
// P2: the gunship is TRUE SIZE again (the G16 2.5x boost is cancelled), the chase camera sits
//     closer and leads its own follow lag, top speed is ~400 mph, and the flight floor is back
//     to the true-size clearances.
// P3: helipad network (20 keep rooftops + ground pads on both islands), automatic throttle on the
//     left pad (no speed slider), and flight assists — never enter a building/keep/terrace, and
//     a hover within ~6 inches of a pad snaps the gunship down onto it.
// G18: The Causeway — a lit cable-stayed bridge joins Garden City's east coast to Disc World's
//     west ring across the lagoon. Traffic now flows through junctions and drives over the bridge,
//     and the Ring Circuit sends a pack of sports cars round Disc's coastal ring.
// G19: flight feel + camera — the camera holds its chase view up to 2000 m (P4), the gunship sits
//     lower in the frame, the auto pull-up is acceleration-limited (no more jerky climb), the
//     star dome rides with the camera, and raised structures (spire undercroft, garden keeps,
//     the Causeway arch) can be flown under.
// G19b: 1000 mph — top speed 447 m/s with climb, descend, acceleration, braking and turn rate
//     scaled to match. The chase camera stiffens, eases back (19 → 26 m) and widens a little
//     (FOV +4°) with speed so the follow lag never outruns the chase distance.
// Island 3: flyable layout placeholder south of the existing pair, with two future bridge landings.
// Only the original two islands run life and ambience systems.

import * as THREE from 'three';
import { COCKPIT } from './cockpit.js';
import { createAtmosphere } from './world/createAtmosphere.js';
import { createEnvironment } from './world/createEnvironment.js';
import { createGardenLand } from './world/createGardenLand.js';
import { createGardenWater } from './world/createGardenWater.js';
import { createGardenRoads } from './world/createGardenRoads.js';
import { createGardenTowers } from './world/createGardenTowers.js';
import { createGardenLandmarks } from './world/createGardenLandmarks.js';
import { createGardenGreen } from './world/createGardenGreen.js';
import { createGardenLife } from './world/createGardenLife.js';
import { createGardenAmbience } from './world/createGardenAmbience.js';
import { createTracers } from './world/createTracers.js';
import { createDiscWorld } from './world/createDiscWorld.js';
import { createIsland3 } from './world/createIsland3.js';
import { createShallowBank } from './world/createShallowBank.js';
import { createCauseway } from './world/createCauseway.js';
import { createHelipads, gardenHelipadSites, gardenObstacles } from './world/createHelipads.js';
import { createControls } from './flight/controls.js';
import { createHelicopter } from './flight/helicopter.js';
import { createHelicopterAudio } from './flight/helicopterAudio.js';
import { createHud } from './hud/hud.js';
import { createTouchConsole } from './hud/touchConsole.js';

// P2: the G16 gunship boost (HELI_BOOST 2.5 — drawn 2.5x larger for the garden) is CANCELLED.
// The gunship is true to the world again; its size on screen comes from the camera framing below.

// G17: where Disc World sits in the archipelago, in world metres.
// Garden City Island runs x -6000..+6000 (volcano at +2600). Disc World (radius 1750 m) is
// set down to the east at x = 8900: 1150 m of open lagoon between the two coasts.
// The garden ambience patrol ellipse (rx 7000) clears its western shore by ~150 m.
const DISC_POS = { x: 8900, z: 0 };
const DISC_RADIUS = 1750;

// P1 experiment — the shallow-water look:
//   'bank'   = ONE shared shallow turquoise bank around the islands (the Bahamas look)
//   'strips' = the old per-island two-tone ribbons (kept as the fallback — flip this one word to compare)
const SHALLOW = 'bank';

// P2: the chase camera for the true-size gunship. G16 pulled it back to 54 / 17 to suit the 2.5x
// model; now the model is back to true size, so the camera comes in close (19 m behind, 6.2 m
// above — about 20 m away against G16's 57 m) and the gunship sits bigger and nearer the viewer.
// The aim point (lookForward / lookUp) keeps the same gentle downward tilt as before.
const CAM = {
  ...COCKPIT.camera,
  followBack: 19,
  followUp: 6.2,
  lookForward: 7.5,
  lookUp: 3.0,
  speedRef: 447
};

function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export async function startGardenPreview() {
  const canvas = document.getElementById('world');
  const statsEl = document.getElementById('stats');
  const flightHudEl = document.getElementById('flightHud');
  const btnAudio = document.getElementById('btnAudio');

  const [base, gardenWorld] = await Promise.all([
    fetch('./data/world.json').then((r) => r.json()),
    fetch('./data/garden_world.json').then((r) => r.json())
  ]);

  if (!gardenWorld || !gardenWorld.coast || !gardenWorld.coast.polygon) {
    throw new Error('garden_world.json is incomplete — the generator did not run');
  }

  const areaSqm = Math.round(((gardenWorld.stats && gardenWorld.stats.areaKm2) || 66.9) * 1e6);
  const areaText = areaSqm.toLocaleString('en-US');

  // ---- renderer ----------------------------------------------------------
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, COCKPIT.renderer.maxPixelRatio));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(base.night.skyColour);

  if (COCKPIT.renderer.useEnvironmentMap) {
    scene.environment = createEnvironment(renderer);
  }

  const camera = new THREE.PerspectiveCamera(
    base.camera.fov,
    window.innerWidth / window.innerHeight,
    COCKPIT.renderer.cameraNear,
    COCKPIT.renderer.cameraFar
  );

  // Sky, stars, moon and lights — the same night atmosphere as the city.
  const atmosphere = createAtmosphere(base);
  atmosphere.traverse((object) => {
    if (object.isPointLight) object.visible = false;
  });

  scene.fog = atmosphere.userData.fog;
  scene.add(atmosphere);
  scene.fog.near = 2000;
  scene.fog.far = 12000;

  // The horizon glow and star dome follow the camera.
  const horizonGlow = atmosphere.getObjectByName('Horizon_Glow');
  const starDome = ['Night_Stars', 'Night_Bright_Stars', 'Night_Constellations']
    .map((name) => atmosphere.getObjectByName(name))
    .filter(Boolean);

  // ---- Garden City Island ------------------------------------------------
  scene.add(createGardenWater());
  scene.add(createGardenLand(gardenWorld, { halos: SHALLOW !== 'bank' }));
  scene.add(createGardenRoads(gardenWorld));
  scene.add(createGardenTowers(gardenWorld));
  scene.add(createGardenLandmarks(gardenWorld));
  scene.add(createGardenGreen(gardenWorld));

  const life = createGardenLife(gardenWorld);
  scene.add(life.group);

  const ambience = createGardenAmbience(gardenWorld);
  scene.add(ambience.group);

  // ---- G18: Causeway ------------------------------------------------------
  const causeway = createCauseway({ disc: DISC_POS });
  scene.add(causeway.group);

  // ---- Disc World ---------------------------------------------------------
  const disc = createDiscWorld(base, {
    seed: 20261229,
    halos: SHALLOW !== 'bank',
    extraRoads: [causeway.road]
  });

  disc.group.position.set(DISC_POS.x, 0, DISC_POS.z);
  scene.add(disc.group);

  // ---- Island 3 -----------------------------------------------------------
  const island3 = createIsland3({
    topY: gardenWorld.plainTopY,
    gardenCoast: gardenWorld.coast.polygon,
    gardenAnchor: gardenWorld.volcano.centre,
    disc: { ...DISC_POS, radius: DISC_RADIUS }
  });

  scene.add(island3.group);

  // Pass Island 3's x/z/radius zone to the shared bank generator.
  if (SHALLOW === 'bank') {
    scene.add(createShallowBank({
      disc: {
        x: DISC_POS.x,
        z: DISC_POS.z,
        radius: DISC_RADIUS
      },
      island3: island3.zone
    }));
  }

  // ---- Helipads and flight-assist obstacles -------------------------------
  const padSites = [
    ...gardenHelipadSites(gardenWorld),
    ...disc.padSites.map((pad) => ({
      ...pad,
      x: pad.x + DISC_POS.x,
      z: pad.z + DISC_POS.z
    }))
  ];

  scene.add(createHelipads(padSites));

  const obstacles = [
    ...gardenObstacles(gardenWorld),
    ...disc.obstacles.map((obstacle) => ({
      ...obstacle,
      x: obstacle.x + DISC_POS.x,
      z: obstacle.z + DISC_POS.z
    })),
    ...causeway.obstacles
  ];

  // ---- helicopter ---------------------------------------------------------
  const flightData = {
    ...base,
    island: {
      ...base.island,
      radiusX: 6400,
      radiusZ: 3600,
      topY: 2.4,
      zones: [
        { x: 0, z: 0, radius: 6400 },
        { x: DISC_POS.x, z: DISC_POS.z, radius: DISC_RADIUS },
        island3.zone
      ]
    },
    flight: {
      maxSpeed: 447,
      maxClimb: 180,
      maxDescend: 220,
      accel: 105,
      brake: 130,
      maxReverse: 40,
      yawRate: 1.0,
      rollFactor: 0.36,
      pitchFactor: 0.17,
      waterMinAlt: 4.0,
      landClearance: 1.7,
      padThrottle: 1,
      padSnapGap: 0.15,
      assistLookAhead: 2.5,
      assistClimbMax: 180,
      assistAccel: 120,
      assistRelease: 80,
      assistLookMinDist: 480,
      obstacles,
      pads: padSites
    }
  };

  const heli = createHelicopter(flightData);
  heli.group.position.set(-2600, 240, 1650);
  scene.add(heli.group);

  const controls = createControls();
  const touchConsole = createTouchConsole({ controls });
  const pilotHud = createHud({ heli });

  const tracers = createTracers();
  scene.add(tracers.group);

  const audio = createHelicopterAudio();
  if (btnAudio) btnAudio.textContent = audio.isEnabled() ? '🔊' : '🔇';

  let audioUnlocked = false;

  function unlockAudioOnce() {
    if (audioUnlocked) return;

    audioUnlocked = true;
    audio.unlock();

    if (btnAudio) {
      btnAudio.textContent = audio.isEnabled() ? '🔊' : '🔇';
    }
  }

  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((eventName) => {
    window.addEventListener(eventName, unlockAudioOnce, { passive: true });
  });

  if (btnAudio) {
    btnAudio.addEventListener('pointerdown', (event) => event.stopPropagation());

    btnAudio.addEventListener('click', (event) => {
      event.stopPropagation();
      audioUnlocked = true;
      audio.unlock();

      const next = !audio.isEnabled();
      audio.setEnabled(next);
      btnAudio.textContent = next ? '🔊' : '🔇';
    });
  }

  // ---- chase camera -------------------------------------------------------
  const lookTarget = new THREE.Vector3();
  let camClimbLead = 0;
  const baseFov = camera.fov;

  let camLerpNow = CAM.lerp;
  let camBackNow = CAM.followBack;
  let camUpNow = CAM.followUp;

  function placeChaseCamera(dt, snap) {
    const yaw = heli.group.rotation.y;
    const hx = heli.group.position.x;
    const hy = heli.group.position.y;
    const hz = heli.group.position.z;
    const telemetry = heli.getTelemetry();

    const speedFactor = Math.max(
      0,
      Math.min(1, Math.abs(telemetry.speed) / CAM.speedRef)
    );
    const speedFactorSquared = speedFactor * speedFactor;

    const wantedLerp =
      CAM.lerp + (CAM.chaseLerpAtSpeed - CAM.lerp) * speedFactorSquared;
    const wantedBack =
      CAM.followBack + (CAM.chaseBackAtSpeed - CAM.followBack) * speedFactorSquared;
    const wantedUp =
      CAM.followUp + (CAM.chaseUpAtSpeed - CAM.followUp) * speedFactorSquared;

    if (snap) {
      camLerpNow = wantedLerp;
      camBackNow = wantedBack;
      camUpNow = wantedUp;
    } else {
      const response = Math.min(2.5 * dt, 1);
      camLerpNow += (wantedLerp - camLerpNow) * response;
      camBackNow += (wantedBack - camBackNow) * response;
      camUpNow += (wantedUp - camUpNow) * response;
    }

    const lead = (snap || dt <= 0)
      ? telemetry.speed / camLerpNow
      : (telemetry.speed * dt) / (Math.exp(camLerpNow * dt) - 1);

    if (snap) {
      camClimbLead = telemetry.climb || 0;
    } else {
      camClimbLead +=
        ((telemetry.climb || 0) - camClimbLead) * Math.min(5 * dt, 1);
    }

    const leadY = Math.max(-4, Math.min(4, camClimbLead / camLerpNow));
    const desiredX = hx + Math.sin(yaw) * (camBackNow - lead);
    const desiredY = hy + leadY + camUpNow;
    const desiredZ = hz + Math.cos(yaw) * (camBackNow - lead);
    const wantedFov = baseFov + (CAM.fovSpeedBoost || 0) * speedFactorSquared;

    if (snap) {
      camera.position.set(desiredX, desiredY, desiredZ);
      camera.fov = wantedFov;
      camera.updateProjectionMatrix();
    } else {
      const response = 1 - Math.exp(-camLerpNow * dt);
      camera.position.x += (desiredX - camera.position.x) * response;
      camera.position.y += (desiredY - camera.position.y) * response;
      camera.position.z += (desiredZ - camera.position.z) * response;

      if (Math.abs(camera.fov - wantedFov) > 0.01) {
        camera.fov += (wantedFov - camera.fov) * Math.min(6 * dt, 1);
        camera.updateProjectionMatrix();
      }
    }

    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);

    const altitudeBlend = smoothstep(
      (hy - CAM.lookGroundBlendStartAlt) /
      (CAM.lookGroundBlendEndAlt - CAM.lookGroundBlendStartAlt)
    );

    const lowLookX = hx + forwardX * CAM.lookForward;
    const lowLookY = hy + CAM.lookUp;
    const lowLookZ = hz + forwardZ * CAM.lookForward;

    const highLookX = hx + forwardX * CAM.lookForward * 2;
    const highLookY = 0;
    const highLookZ = hz + forwardZ * CAM.lookForward * 2;

    const cameraX = camera.position.x;
    const cameraY = camera.position.y;
    const cameraZ = camera.position.z;

    const lowHorizontal = Math.hypot(
      lowLookX - cameraX,
      lowLookZ - cameraZ
    ) || 1;

    const lowPitch = Math.atan2(cameraY - lowLookY, lowHorizontal);

    const highHorizontal = Math.hypot(
      highLookX - cameraX,
      highLookZ - cameraZ
    ) || 1;

    const highPitch = Math.atan2(cameraY - highLookY, highHorizontal);
    const pitch = lowPitch + (highPitch - lowPitch) * altitudeBlend;
    const horizontal =
      lowHorizontal + (highHorizontal - lowHorizontal) * altitudeBlend;

    lookTarget.set(
      cameraX + forwardX * horizontal,
      cameraY - Math.tan(pitch) * horizontal,
      cameraZ + forwardZ * horizontal
    );

    camera.lookAt(lookTarget);
  }

  placeChaseCamera(0, true);

  function updateStats(fps) {
    if (!statsEl) return;

    const triangles = renderer.info.render.triangles;

    statsEl.textContent =
      `ARCHIPELAGO · ${flightData.island.zones.length} islands · ${SHALLOW} · ` +
      `Tris ${Math.round(triangles / 1000)}k · FPS ${fps} · ` +
      `Draws ${renderer.info.render.calls}`;
  }

  function updateFlightHud() {
    if (!flightHudEl) return;

    const telemetry = heli.getTelemetry();
    const mph = Math.round(telemetry.speed * 2.23694);

    flightHudEl.textContent =
      `Height ${Math.round(telemetry.altitude)} m · Speed ${mph} mph`;
  }

  const clock = new THREE.Clock();
  let elapsed = 0;
  let frameCount = 0;
  let fps = 0;
  let lastStats = performance.now();
  let lastHud = performance.now();

  updateStats(0);
  updateFlightHud();

  function animate(now) {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    heli.update(dt, controls.state, elapsed);
    life.update(dt);
    ambience.update(dt, elapsed);
    disc.update(dt, elapsed, heli.group.position);
    tracers.update(dt, heli.group, controls.state.firing, camera);
    pilotHud.update();
    placeChaseCamera(dt, false);

    const altitude = heli.group.position.y;
    const fogBlend = smoothstep(
      (altitude - COCKPIT.atmosphere.fogAltExpandStart) /
      (COCKPIT.atmosphere.fogAltExpandEnd -
        COCKPIT.atmosphere.fogAltExpandStart)
    );

    scene.fog.near = 2000 + fogBlend * 1800;
    scene.fog.far = 12000 + fogBlend * 4500;

    audio.update(heli.getTelemetry(), altitude, false);

    if (horizonGlow) {
      horizonGlow.position.x = camera.position.x;
      horizonGlow.position.z = camera.position.z;
    }

    for (let i = 0; i < starDome.length; i++) {
      starDome[i].position.copy(camera.position);
    }

    renderer.render(scene, camera);

    frameCount++;

    if (now - lastStats >= COCKPIT.renderer.statsIntervalMs) {
      fps = Math.round((frameCount * 1000) / (now - lastStats));
      frameCount = 0;
      lastStats = now;
      updateStats(fps);
    }

    if (now - lastHud >= COCKPIT.renderer.flightHudIntervalMs) {
      lastHud = now;
      updateFlightHud();
    }
  }

  animate(performance.now());

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}