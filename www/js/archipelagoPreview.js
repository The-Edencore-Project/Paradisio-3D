// www/js/archipelagoPreview.js
// Paradisio-3D — the archipelago: five flyable islands in one world, one sea, one sky, one gunship.
//   1. Garden City Island
//   2. Disc World
//   3. Island 3, with an optional seeded neon-punk settlement
//   4. Island 4, the northern ridge island, connected to Garden City by a causeway
//   5. Island 5, the five-peaked steampunk mountain island
// Only Garden City and Disc World run life and ambience systems.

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
import { createIsland3NeonPunk } from './world/createIsland3NeonPunk.js';
import { createIsland3Causeway } from './world/createIsland3Causeway.js';
import { createIsland3GardenCauseway } from './world/createIsland3GardenCauseway.js';
import { createIsland4 } from './world/createIsland4.js';
import { createIsland4Causeway } from './world/createIsland4Causeway.js';
import { createIsland5 } from './world/createIsland5.js';
import { createIsland5Causeway } from './world/createIsland5Causeway.js';
import { createCoastalWaterEffects } from './world/createCoastalWaterEffects.js';
import { createShallowBank } from './world/createShallowBank.js';
import { createCauseway } from './world/createCauseway.js';
import { createHelipads, gardenHelipadSites, gardenObstacles } from './world/createHelipads.js';
import { createControls } from './flight/controls.js';
import { createHelicopter } from './flight/helicopter.js';
import { createHelicopterAudio } from './flight/helicopterAudio.js';
import { createHud } from './hud/hud.js';
import { createTouchConsole } from './hud/touchConsole.js';

// P2: the G16 gunship boost (HELI_BOOST 2.5 — drawn 2.5x larger for the garden) is cancelled.
// The gunship is true to the world again; its size on screen comes from the camera framing below.

// G17: where Disc World sits in the archipelago, in world metres.
const DISC_POS = { x: 8900, z: 0 };
const DISC_RADIUS = 1750;

// P1 experiment — the shallow-water look:
//   'bank'   = shared shallow turquoise bank around the original island group
//   'strips' = the old per-island two-tone ribbons
const SHALLOW = 'bank';

// Chase camera for the true-size gunship.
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

  // Island area in square metres (stats.areaKm2 comes from the generator).
  const areaSqm = Math.round(((gardenWorld.stats && gardenWorld.stats.areaKm2) || 66.9) * 1e6);
  const areaText = areaSqm.toLocaleString('en-US');

  // ---- renderer ----------------------------------------------------------
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, COCKPIT.renderer.maxPixelRatio)
  );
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

  // The city point lights were placed for the old 3.5 km island. The garden
  // lights its landmarks with emissive materials, so disable these to save work.
  atmosphere.traverse((o) => {
    if (o.isPointLight) o.visible = false;
  });

  scene.fog = atmosphere.userData.fog;
  scene.add(atmosphere);

  scene.fog.near = 2000;
  scene.fog.far = 12000;

  // Keep the horizon glow and star dome centered on the camera.
  const horizonGlow = atmosphere.getObjectByName('Horizon_Glow');

  const starDome = ['Night_Stars', 'Night_Bright_Stars', 'Night_Constellations']
    .map((name) => atmosphere.getObjectByName(name))
    .filter(Boolean);

  // ---- Garden City -------------------------------------------------------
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

  // ---- Causeway: Garden City → Disc World -------------------------------
  const causeway = createCauseway({ disc: DISC_POS });
  scene.add(causeway.group);

  // ---- Island 2: Disc World ---------------------------------------------
  const disc = createDiscWorld(base, {
    seed: 20261229,
    halos: SHALLOW !== 'bank',
    extraRoads: [causeway.road]
  });

  disc.group.position.set(DISC_POS.x, 0, DISC_POS.z);
  scene.add(disc.group);

  // ---- Island 3 ----------------------------------------------------------
  const island3 = createIsland3({
    topY: gardenWorld.plainTopY,
    gardenCoast: gardenWorld.coast.polygon,
    gardenAnchor: gardenWorld.volcano.centre,
    disc: { ...DISC_POS, radius: DISC_RADIUS }
  });

  scene.add(island3.group);

  const island3NeonPunk = createIsland3NeonPunk({
    island3,
    topY: gardenWorld.plainTopY,
    seed: 3032027
  });

  scene.add(island3NeonPunk.group);

  // ---- Island 3 Causeways -------------------------------------------------
  const island3Causeway = createIsland3Causeway({
    island3,
    disc: {
      x: DISC_POS.x,
      z: DISC_POS.z,
      radius: DISC_RADIUS
    }
  });

  scene.add(island3Causeway.group);

  const island3GardenCauseway = createIsland3GardenCauseway({
    island3,
    topY: gardenWorld.plainTopY
  });

  scene.add(island3GardenCauseway.group);

  // ---- Island 4: northern ridge island -----------------------------------
  const island4 = createIsland4({
    topY: gardenWorld.plainTopY,
    gardenCoast: gardenWorld.coast.polygon,
    island1: gardenWorld.volcano.centre
  });

  scene.add(island4.group);

  const island4Water = createCoastalWaterEffects({
    coast: island4.coast,
    seaLevel: base.waterLevel ?? 0,
    seed: 4042027,
    namePrefix: 'Island_4'
  });

  scene.add(island4Water.group);

  const island4Causeway = createIsland4Causeway({
    island4,
    topY: gardenWorld.plainTopY
  });

  scene.add(island4Causeway.group);

  // ---- Island 5: five-peaked steampunk mountain --------------------------
  const island5 = createIsland5({
    topY: gardenWorld.plainTopY,
    gardenCoast: gardenWorld.coast.polygon
  });

  scene.add(island5.group);

  const island5Water = createCoastalWaterEffects({
    coast: island5.coast,
    seaLevel: base.waterLevel ?? 0,
    seed: 5052027,
    namePrefix: 'Island_5'
  });

  scene.add(island5Water.group);

  const island5Causeway = createIsland5Causeway({
    island5,
    topY: gardenWorld.plainTopY
  });

  scene.add(island5Causeway.group);

  // Extend the shared turquoise bank through Islands 4 and 5.
  if (SHALLOW === 'bank') {
    scene.add(createShallowBank({
      disc: {
        x: DISC_POS.x,
        z: DISC_POS.z,
        radius: DISC_RADIUS
      },
      island3: island3.zone,
      island4: island4.zone,
      island5: island5.zone
    }));
  }

  // ---- Helipads and flight-assist obstacles ------------------------------
  const padSites = [
    ...gardenHelipadSites(gardenWorld),
    ...disc.padSites.map((p) => ({
      ...p,
      x: p.x + DISC_POS.x,
      z: p.z + DISC_POS.z
    }))
  ];

  scene.add(createHelipads(padSites));

  const obstacles = [
    ...gardenObstacles(gardenWorld),
    ...disc.obstacles.map((o) => ({
      ...o,
      x: o.x + DISC_POS.x,
      z: o.z + DISC_POS.z
    })),
    ...island3NeonPunk.obstacles,
    ...island4.obstacles,
    ...island5.obstacles,
    ...causeway.obstacles,
    ...island3Causeway.obstacles,
    ...island3GardenCauseway.obstacles,
    ...island4Causeway.obstacles,
    ...island5Causeway.obstacles
  ];

  // ---- helicopter --------------------------------------------------------
  const flightData = {
    ...base,

    // The flight boundary is the union of all five island zones.
    island: {
      ...base.island,
      radiusX: 6400,
      radiusZ: 3600,
      topY: 2.4,
      zones: [
        { x: 0, z: 0, radius: 6400 },
        { x: DISC_POS.x, z: DISC_POS.z, radius: DISC_RADIUS },
        island3.zone,
        island4.zone,
        island5.zone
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

  if (btnAudio) {
    btnAudio.textContent = audio.isEnabled() ? '🔊' : '🔇';
  }

  let audioUnlocked = false;

  function unlockAudioOnce() {
    if (audioUnlocked) return;

    audioUnlocked = true;
    audio.unlock();

    if (btnAudio) {
      btnAudio.textContent = audio.isEnabled() ? '🔊' : '🔇';
    }
  }

  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, unlockAudioOnce, { passive: true });
  });

  if (btnAudio) {
    btnAudio.addEventListener('pointerdown', (event) => {
      event.stopPropagation();
    });

    btnAudio.addEventListener('click', (event) => {
      event.stopPropagation();
      audioUnlocked = true;
      audio.unlock();

      const next = !audio.isEnabled();
      audio.setEnabled(next);
      btnAudio.textContent = next ? '🔊' : '🔇';
    });
  }

  // ---- chase camera ------------------------------------------------------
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
    const tel = heli.getTelemetry();

    const sf = Math.max(
      0,
      Math.min(1, Math.abs(tel.speed) / CAM.speedRef)
    );
    const sf2 = sf * sf;

    const wantLerp =
      CAM.lerp +
      (CAM.chaseLerpAtSpeed - CAM.lerp) * sf2;
    const wantBack =
      CAM.followBack +
      (CAM.chaseBackAtSpeed - CAM.followBack) * sf2;
    const wantUp =
      CAM.followUp +
      (CAM.chaseUpAtSpeed - CAM.followUp) * sf2;

    if (snap) {
      camLerpNow = wantLerp;
      camBackNow = wantBack;
      camUpNow = wantUp;
    } else {
      const rate = Math.min(2.5 * dt, 1);
      camLerpNow += (wantLerp - camLerpNow) * rate;
      camBackNow += (wantBack - camBackNow) * rate;
      camUpNow += (wantUp - camUpNow) * rate;
    }

    const lead =
      (snap || dt <= 0)
        ? tel.speed / camLerpNow
        : (tel.speed * dt) /
          (Math.exp(camLerpNow * dt) - 1);

    if (snap) {
      camClimbLead = tel.climb || 0;
    } else {
      camClimbLead +=
        ((tel.climb || 0) - camClimbLead) *
        Math.min(5 * dt, 1);
    }

    const leadY = Math.max(
      -4,
      Math.min(4, camClimbLead / camLerpNow)
    );

    const desiredX =
      hx + Math.sin(yaw) * (camBackNow - lead);
    const desiredY =
      hy + leadY + camUpNow;
    const desiredZ =
      hz + Math.cos(yaw) * (camBackNow - lead);

    const wantFov =
      baseFov +
      (CAM.fovSpeedBoost || 0) * sf2;

    if (snap) {
      camera.position.set(desiredX, desiredY, desiredZ);
      camera.fov = wantFov;
      camera.updateProjectionMatrix();
    } else {
      const k = 1 - Math.exp(-camLerpNow * dt);

      camera.position.x +=
        (desiredX - camera.position.x) * k;
      camera.position.y +=
        (desiredY - camera.position.y) * k;
      camera.position.z +=
        (desiredZ - camera.position.z) * k;

      if (Math.abs(camera.fov - wantFov) > 0.01) {
        camera.fov +=
          (wantFov - camera.fov) *
          Math.min(6 * dt, 1);
        camera.updateProjectionMatrix();
      }
    }

    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);

    const altBlend = smoothstep(
      (hy - CAM.lookGroundBlendStartAlt) /
      (
        CAM.lookGroundBlendEndAlt -
        CAM.lookGroundBlendStartAlt
      )
    );

    const lowLookX = hx + fwdX * CAM.lookForward;
    const lowLookY = hy + CAM.lookUp;
    const lowLookZ = hz + fwdZ * CAM.lookForward;

    const highLookX = hx + fwdX * CAM.lookForward * 2.0;
    const highLookY = 0;
    const highLookZ = hz + fwdZ * CAM.lookForward * 2.0;

    const camX = camera.position.x;
    const camY = camera.position.y;
    const camZ = camera.position.z;

    const lowHoriz =
      Math.hypot(
        lowLookX - camX,
        lowLookZ - camZ
      ) || 1;

    const lowPitch = Math.atan2(
      camY - lowLookY,
      lowHoriz
    );

    const highHoriz =
      Math.hypot(
        highLookX - camX,
        highLookZ - camZ
      ) || 1;

    const highPitch = Math.atan2(
      camY - highLookY,
      highHoriz
    );

    const pitch =
      lowPitch +
      (highPitch - lowPitch) * altBlend;
    const horiz =
      lowHoriz +
      (highHoriz - lowHoriz) * altBlend;

    lookTarget.set(
      camX + fwdX * horiz,
      camY - Math.tan(pitch) * horiz,
      camZ + fwdZ * horiz
    );

    camera.lookAt(lookTarget);
  }

  placeChaseCamera(0, true);

  function updateStats(fps) {
    if (!statsEl) return;

    const tris = renderer.info.render.triangles;

    statsEl.textContent =
      `ARCHIPELAGO · ${flightData.island.zones.length} islands · ${SHALLOW} · ` +
      `Tris ${Math.round(tris / 1000)}k · FPS ${fps} · ` +
      `Draws ${renderer.info.render.calls}`;
  }

  function updateFlightHud() {
    if (!flightHudEl) return;

    const telemetry = heli.getTelemetry();

    flightHudEl.textContent =
      `Height ${Math.round(telemetry.altitude)} m · ` +
      `Speed ${Math.round(telemetry.speed * 2.23694)} mph`;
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
    island4Water.update(dt);
    island5Water.update(dt);
    ambience.update(dt, elapsed);
    disc.update(dt, elapsed, heli.group.position);

    tracers.update(
      dt,
      heli.group,
      controls.state.firing,
      camera
    );

    pilotHud.update();
    placeChaseCamera(dt, false);

    const altitude = heli.group.position.y;

    const fogBlend = smoothstep(
      (
        altitude -
        COCKPIT.atmosphere.fogAltExpandStart
      ) /
      (
        COCKPIT.atmosphere.fogAltExpandEnd -
        COCKPIT.atmosphere.fogAltExpandStart
      )
    );

    scene.fog.near = 2000 + fogBlend * 1800;
    scene.fog.far = 12000 + fogBlend * 4500;

    audio.update(
      heli.getTelemetry(),
      altitude,
      false
    );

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
      fps = Math.round(
        (frameCount * 1000) /
        (now - lastStats)
      );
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
    camera.aspect =
      window.innerWidth /
      window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );
  });
}