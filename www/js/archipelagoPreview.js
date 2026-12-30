// www/js/archipelagoPreview.js
// Paradisio-3D — G17: the archipelago. TWO islands in one world, one sea, one sky, one gunship:
//   1. Garden City Island  (the garden world, unchanged)
//   2. Disc World          (the original night-city island, unchanged — see createDiscWorld.js)
// They sit on the same turquoise shallow shelf with open lagoon between them (no bridges).
// P1: the shelf is now ONE shared shallow turquoise bank around both islands ('bank'); the old
//     per-island strips are kept behind the SHALLOW switch below for comparison.
// Island 3 (the new volcanic island) is designed separately and is NOT built here.
// Life and ambience layers run for both islands; still no combat or cone collision.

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
import { createShallowBank } from './world/createShallowBank.js';
import { createControls } from './flight/controls.js';
import { createHelicopter } from './flight/helicopter.js';
import { createHelicopterAudio } from './flight/helicopterAudio.js';
import { createHud } from './hud/hud.js';
import { createTouchConsole } from './hud/touchConsole.js';

// G16: how much bigger the garden gunship is drawn than the base model (2.5x)
const HELI_BOOST = 2.5;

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

// G16: chase camera pulled back to suit the 2.5x gunship — same framing, bigger aircraft.
const CAM = {
  ...COCKPIT.camera,
  followBack: 54,
  followUp: 17,
  lookForward: 21,
  lookUp: 2.8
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
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, COCKPIT.renderer.maxPixelRatio));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(base.night.skyColour);
  if (COCKPIT.renderer.useEnvironmentMap) scene.environment = createEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(
    base.camera.fov, window.innerWidth / window.innerHeight,
    COCKPIT.renderer.cameraNear, COCKPIT.renderer.cameraFar
  );

  // sky, stars, moon and lights — the same night atmosphere as the city
  const atmosphere = createAtmosphere(base);
  // The two city point lights were placed for the old 3.5 km island; the garden is
  // 12 km across and lights its own landmarks with emissive materials, so drop them
  // to save fragment work on the phone.
  atmosphere.traverse((o) => { if (o.isPointLight) o.visible = false; });
  scene.fog = atmosphere.userData.fog;
  scene.add(atmosphere);
  scene.fog.near = 2000;
  scene.fog.far = 12000;
  // P1: the horizon glow ring (radius 6800 m) was centred on the world origin — Disc World sits
  // at x = 8900, outside it, so the ring showed as a hard edge low down and an arc across the
  // sea from above. It now rides with the camera, so it always sits on the horizon.
  const horizonGlow = atmosphere.getObjectByName('Horizon_Glow');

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

  // ---- island 2: Disc World (the original city island, built by its own modules) ----
  const disc = createDiscWorld(base, { seed: 20261229, halos: SHALLOW !== 'bank' });
  disc.group.position.set(DISC_POS.x, 0, DISC_POS.z);
  scene.add(disc.group);

  // P1: the shared turquoise bank — one sheet under both islands (Island 3 joins it later).
  if (SHALLOW === 'bank') {
    scene.add(createShallowBank({ disc: { x: DISC_POS.x, z: DISC_POS.z, radius: DISC_RADIUS } }));
  }

  // ---- helicopter ----------------------------------------------------------
  // Same gunship + flight model, with the Garden envelope: 300 mph top speed, stronger
  // climb/descend, and a gentler default cruise when the pad is held with the slider at zero.
  // (Cone collision is not modelled yet — fly high!)
  const flightData = {
    ...base,
    // G17: two islands — the flight floor follows whichever island is underneath and the
    // boundary is the union of both envelopes (see helicopter.js zones).
    island: {
      ...base.island, radiusX: 6400, radiusZ: 3600, topY: 2.4,
      zones: [
        { x: 0, z: 0, radius: 6400 },                       // Garden City Island
        { x: DISC_POS.x, z: DISC_POS.z, radius: DISC_RADIUS } // Disc World
      ]
    },
    // G16: the floor is raised for the bigger gunship (skids clear of the ground and the sea)
    flight: { maxSpeed: 134.1, maxClimb: 120, maxDescend: 150, padCruise: 0.4, waterMinAlt: 10, landClearance: 4.2 }
  };
  const heli = createHelicopter(flightData);
  // G16: the gunship is drawn 2.5x larger in the garden (the Director: it looked too small and
  // distant beside the 200 m keeps and 30 m roads). Flight model untouched — only the mesh
  // scale, the chase camera and the ground clearance move with it.
  heli.group.scale.multiplyScalar(HELI_BOOST);
  heli.group.position.set(-2600, 240, 1650);   // just south of the Garden City, facing north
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
    if (btnAudio) btnAudio.textContent = audio.isEnabled() ? '🔊' : '🔇';
  }
  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => window.addEventListener(evt, unlockAudioOnce, { passive: true }));
  if (btnAudio) {
    btnAudio.addEventListener('pointerdown', (e) => e.stopPropagation());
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
  function placeChaseCamera(dt, snap) {
    const yaw = heli.group.rotation.y;
    const hx = heli.group.position.x, hy = heli.group.position.y, hz = heli.group.position.z;
    const desiredX = hx + Math.sin(yaw) * CAM.followBack;
    const desiredY = hy + CAM.followUp;
    const desiredZ = hz + Math.cos(yaw) * CAM.followBack;
    if (snap) {
      camera.position.set(desiredX, desiredY, desiredZ);
    } else {
      const k = 1 - Math.exp(-CAM.lerp * dt);
      camera.position.x += (desiredX - camera.position.x) * k;
      camera.position.y += (desiredY - camera.position.y) * k;
      camera.position.z += (desiredZ - camera.position.z) * k;
    }
    const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw);
    const altBlend = smoothstep(
      (hy - CAM.lookGroundBlendStartAlt) /
      (CAM.lookGroundBlendEndAlt - CAM.lookGroundBlendStartAlt)
    );
    const lowLookX = hx + fwdX * CAM.lookForward;
    const lowLookY = hy + CAM.lookUp;
    const lowLookZ = hz + fwdZ * CAM.lookForward;
    const highLookX = hx + fwdX * CAM.lookForward * 2.0;
    const highLookY = 0;
    const highLookZ = hz + fwdZ * CAM.lookForward * 2.0;
    lookTarget.set(
      lowLookX * (1 - altBlend) + highLookX * altBlend,
      lowLookY * (1 - altBlend) + highLookY * altBlend,
      lowLookZ * (1 - altBlend) + highLookZ * altBlend
    );
    camera.lookAt(lookTarget);
  }
  placeChaseCamera(0, true);

  function updateStats(fps) {
    if (!statsEl) return;
    const tris = renderer.info.render.triangles;
    statsEl.textContent =
      `ARCHIPELAGO · 2 islands · ${SHALLOW} · Tris ${Math.round(tris / 1000)}k · FPS ${fps} · Draws ${renderer.info.render.calls}`;
  }
  function updateFlightHud() {
    if (!flightHudEl) return;
    const t = heli.getTelemetry();
    flightHudEl.textContent = `Height ${Math.round(t.altitude)} m · Speed ${Math.round(t.speed * 2.23694)} mph`;
  }

  const clock = new THREE.Clock();
  let elapsed = 0, frameCount = 0, fps = 0, lastStats = performance.now(), lastHud = performance.now();
  updateStats(0); updateFlightHud();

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
    const fogBlend = smoothstep((altitude - COCKPIT.atmosphere.fogAltExpandStart) / (COCKPIT.atmosphere.fogAltExpandEnd - COCKPIT.atmosphere.fogAltExpandStart));
    scene.fog.near = 2000 + fogBlend * 1800;
    scene.fog.far = 12000 + fogBlend * 4500;
    audio.update(heli.getTelemetry(), altitude, false);
    if (horizonGlow) { horizonGlow.position.x = camera.position.x; horizonGlow.position.z = camera.position.z; }

    renderer.render(scene, camera);

    frameCount++;
    if (now - lastStats >= COCKPIT.renderer.statsIntervalMs) {
      fps = Math.round((frameCount * 1000) / (now - lastStats));
      frameCount = 0; lastStats = now;
      updateStats(fps);
    }
    if (now - lastHud >= COCKPIT.renderer.flightHudIntervalMs) {
      lastHud = now; updateFlightHud();
    }
  }
  animate(performance.now());

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
