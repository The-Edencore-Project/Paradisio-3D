// www/js/archipelagoPreview.js
// Paradisio-3D — G17: the archipelago. TWO islands in one world, one sea, one sky, one gunship:
//   1. Garden City Island  (the garden world, unchanged)
//   2. Disc World          (the original night-city island, unchanged — see createDiscWorld.js)
// They sit on the same turquoise shallow shelf with open lagoon between them.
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
// Island 3: flyable layout with two bridge connections and an optional seeded neon-punk settlement.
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
import { createIsland3NeonPunk } from './world/createIsland3NeonPunk.js';
import { createIsland3Causeway } from './world/createIsland3Causeway.js';
import { createIsland3GardenCauseway } from './world/createIsland3GardenCauseway.js';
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
//   'bank'   = ONE shared shallow turquoise bank around both islands (the Bahamas look)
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
  lookUp: 3.0,         // G19: was 1.2 — aim a little higher so the gunship sits lower on screen
  speedRef: 447        // G19b: the speed (m/s) at which the speed dials below are fully applied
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

  // sky, stars, moon and lights — the same night atmosphere as the city
  const atmosphere = createAtmosphere(base);

  // The two city point lights were placed for the old 3.5 km island; the garden is
  // 12 km across and lights its own landmarks with emissive materials, so drop them
  // to save fragment work on the phone.
  atmosphere.traverse((o) => {
    if (o.isPointLight) o.visible = false;
  });

  scene.fog = atmosphere.userData.fog;
  scene.add(atmosphere);

  scene.fog.near = 2000;
  scene.fog.far = 12000;

  // P1: the horizon glow ring (radius 6800 m) was centred on the world origin — Disc World sits
  // at x = 8900, outside it, so the ring showed as a hard edge low down and an arc across the
  // sea from above. It now rides with the camera, so it always sits on the horizon.
  const horizonGlow = atmosphere.getObjectByName('Horizon_Glow');

  // G19/P4: the star dome (stars, bright stars, constellation lines) rides with the camera the
  // same way the horizon ring does, so the raised 8000 m ceiling never leaves the stars behind.
  const starDome = ['Night_Stars', 'Night_Bright_Stars', 'Night_Constellations']
    .map((n) => atmosphere.getObjectByName(n))
    .filter(Boolean);

  // ---- the new world -------------------------------------------------------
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

  // ---- G18: The Causeway — bridge from Garden City's east shore to Disc World's west ring ----
  // Built first so its road (Disc-local coordinates, with deck elevation) can go straight into
  // Disc World's traffic, and its deck cylinders into the flight-assist obstacle list below.
  const causeway = createCauseway({ disc: DISC_POS });
  scene.add(causeway.group);

  // ---- island 2: Disc World (the original city island, built by its own modules) ----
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

  // Optional deterministic neon-punk settlement, roads, huts, fire beacons,
  // and coral shoreline accents. Existing Island 3 causeways remain unchanged.
  const island3NeonPunk = createIsland3NeonPunk({
    island3,
    topY: gardenWorld.plainTopY,
    seed: 3032027
  });

  scene.add(island3NeonPunk.group);

  // ---- Island 3 Causeway: Island 3 → Disc World ---------------------------
  const island3Causeway = createIsland3Causeway({
    island3,
    disc: {
      x: DISC_POS.x,
      z: DISC_POS.z,
      radius: DISC_RADIUS
    }
  });

  scene.add(island3Causeway.group);

  // ---- Island 3 Garden Causeway: Island 3 → Garden City -------------------
  const island3GardenCauseway = createIsland3GardenCauseway({
    island3,
    topY: gardenWorld.plainTopY
  });

  scene.add(island3GardenCauseway.group);

  // Preserve the existing turquoise bank for the original pair in this layout preview.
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

  // ---- P3: the helipad network + the solid world for the flight assists ----
  // Garden City: 20 keep rooftops (beside each mast) + 6 ground pads (the home pad sits under
  // the start position). Disc World: its parks. Disc's lists are local — shift them to DISC_POS.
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
    ...causeway.obstacles,
    ...island3Causeway.obstacles,
    ...island3GardenCauseway.obstacles
  ];

  // ---- helicopter ----------------------------------------------------------
  // Same gunship + flight model, with the Garden envelope: ~400 mph top speed (179 m/s), stronger
  // climb/descend, and a gentler default cruise when the pad is held with the slider at zero.
  // (Cone collision is not modelled yet — fly high!)
  const flightData = {
    ...base,

    // The boundary is the union of the three flight zones (see helicopter.js).
    island: {
      ...base.island,
      radiusX: 6400,
      radiusZ: 3600,
      topY: 2.4,
      zones: [
        { x: 0, z: 0, radius: 6400 },                       // Garden City Island
        { x: DISC_POS.x, z: DISC_POS.z, radius: DISC_RADIUS }, // Disc World
        island3.zone
      ]
    },

    // P2: true-size envelope — ~400 mph top speed (179 m/s = 400.2 mph; G16 was 300 mph), and the
    // flight floor is back to the true-size clearances (G16 raised it for the 2.5x mesh:
    // waterMinAlt 10 -> 4.0, landClearance 4.2 -> 1.7). padCruise 0.3 keeps the gentle pad-held
    // cruise at the same ~120 mph it was at 300 mph top speed.
    flight: {
      // G19b: 1000 mph = 447 m/s. Climb, descend, acceleration, braking and turn rate are scaled
      // to match (0 → 1000 mph in ~4.3 s, 1000 → 0 in ~3.4 s, turn radius ~450 m at top speed).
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

      // P3: assists + helipads. padThrottle 1 = holding the pad accelerates to top speed.
      // G19: the auto pull-up is acceleration-limited (assistAccel / assistRelease).
      // G19b: at 1000 mph it looks 2.5 s ahead (1.1 km) and may pull up at 180 m/s, so even from
      // sea level it can clear the tallest keeps (~290 m) smoothly; the wind-up stays smooth.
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

  // P2: true size — no mesh scaling (G16's 2.5x HELI_BOOST is cancelled). The gunship keeps the
  // model's own scale (1.15); the chase camera and the flight envelope do the rest.
  heli.group.position.set(-2600, 240, 1650); // just south of the Garden City, facing north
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
    btnAudio.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });

    btnAudio.addEventListener('click', (e) => {
      e.stopPropagation();
      audioUnlocked = true;
      audio.unlock();

      const next = !audio.isEnabled();
      audio.setEnabled(next);
      btnAudio.textContent = next ? '🔊' : '🔇';
    });
  }

  // ---- chase camera (same rig as main.js) ------------------------------------
  const lookTarget = new THREE.Vector3();
  let camClimbLead = 0;

  // G19b: at 1000 mph the follow lag (speed / lerp) would outrun the 19 m chase distance, so the
  // camera stiffens (lerp 3.5 → 26), eases back (19 → 26 m), rises a little (6.2 → 8.5 m) and
  // widens (FOV +4°) with speed. These are smoothed so a throttle change never snaps the view.
  const baseFov = camera.fov;

  let camLerpNow = CAM.lerp;
  let camBackNow = CAM.followBack;
  let camUpNow = CAM.followUp;

  function placeChaseCamera(dt, snap) {
    const yaw = heli.group.rotation.y;
    const hx = heli.group.position.x;
    const hy = heli.group.position.y;
    const hz = heli.group.position.z;

    // P2: lead the camera by the follow lag (speed / lerp) so a fast gunship does not slide away
    // from the lens. With the lag led, the steady-state distance behind is exactly camBackNow.
    const tel = heli.getTelemetry();

    // G19b: speed factor 0 (hover) → 1 (top speed), squared so the low-speed chase feel is kept.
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
      const rs = Math.min(2.5 * dt, 1);
      camLerpNow += (wantLerp - camLerpNow) * rs;
      camBackNow += (wantBack - camBackNow) * rs;
      camUpNow += (wantUp - camUpNow) * rs;
    }

    // G19b: the exact lead for the exponential follow used below, so the steady-state distance
    // behind is camBackNow at any frame rate (speed / lerp under-leads when frames are long).
    const lead =
      (snap || dt <= 0)
        ? tel.speed / camLerpNow
        : (tel.speed * dt) /
          (Math.exp(camLerpNow * dt) - 1);

    // G19: the vertical lead follows a smoothed climb rate and is capped at ±4 m, so an auto
    // pull-up (or any quick climb) can no longer kick the camera up and down.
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

    // G19b: a touch of FOV at speed — reads as speed without shrinking the gunship on its own.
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

    const lowLookX =
      hx + fwdX * CAM.lookForward;
    const lowLookY =
      hy + CAM.lookUp;
    const lowLookZ =
      hz + fwdZ * CAM.lookForward;

    const highLookX =
      hx + fwdX * CAM.lookForward * 2.0;
    const highLookY = 0;
    const highLookZ =
      hz + fwdZ * CAM.lookForward * 2.0;

    // P4/G19: blend the camera's PITCH ANGLE between the chase view and the bird's-eye view,
    // instead of blending the aim point's height. Blending the height dropped the aim point
    // toward sea level almost at once, so the view snapped to near-vertical just above the old
    // start height. Interpolating the angle tilts the camera gradually across the whole band
    // (lookGroundBlendStartAlt → lookGroundBlendEndAlt, now 2000 → 4200 m).
    const camX = camera.position.x;
    const camY = camera.position.y;
    const camZ = camera.position.z;

    const lowHoriz =
      Math.hypot(
        lowLookX - camX,
        lowLookZ - camZ
      ) || 1;
    const lowPitch =
      Math.atan2(
        camY - lowLookY,
        lowHoriz
      );

    const highHoriz =
      Math.hypot(
        highLookX - camX,
        highLookZ - camZ
      ) || 1;
    const highPitch =
      Math.atan2(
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

    const t = heli.getTelemetry();

    flightHudEl.textContent =
      `Height ${Math.round(t.altitude)} m · ` +
      `Speed ${Math.round(t.speed * 2.23694)} mph`;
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