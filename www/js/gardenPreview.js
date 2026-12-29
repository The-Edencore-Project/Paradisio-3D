// www/js/gardenPreview.js
// Paradisio-3D — Garden City Island: flyable preview harness.
// Loaded by index.html instead of main.js while GARDEN_PREVIEW is on.
// Builds ONLY the new world (land, sea, roads, castle towers, landmarks, green layer)
// and flies the gunship over it with the normal cockpit controls, flight model and HUD.
// Life layer: lamps, tower corner lights, skyline glow and ring traffic. Palms (G14): boulevard rows.
// Rocks (G15): slate rock clusters at the cove mouths and saddle notches.
// Ambience layer (G11): sweeping searchlights, pulsing keep beacons, sky lanterns and boats.
// Still no crowd, combat or cone collision — those are later passes.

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
import { createGardenPalms } from './world/createGardenPalms.js';
import { createGardenRocks } from './world/createGardenRocks.js';
import { createGardenLife } from './world/createGardenLife.js';
import { createGardenAmbience } from './world/createGardenAmbience.js';
import { createTracers } from './world/createTracers.js';
import { createControls } from './flight/controls.js';
import { createHelicopter } from './flight/helicopter.js';
import { createHelicopterAudio } from './flight/helicopterAudio.js';
import { createHud } from './hud/hud.js';
import { createTouchConsole } from './hud/touchConsole.js';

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

  // ---- the new world -------------------------------------------------------
  scene.add(createGardenWater());
  scene.add(createGardenLand(gardenWorld));
  scene.add(createGardenRoads(gardenWorld));
  scene.add(createGardenTowers(gardenWorld));
  scene.add(createGardenLandmarks(gardenWorld));
  scene.add(createGardenGreen(gardenWorld));
  const palms = createGardenPalms(gardenWorld);   // G14: the Director's palm, in rows along the boulevards
  scene.add(palms.group);
  const rocks = createGardenRocks(gardenWorld);   // G15: slate rock clusters framing the coast's hard corners
  scene.add(rocks.group);
  const life = createGardenLife(gardenWorld);
  scene.add(life.group);
  const ambience = createGardenAmbience(gardenWorld);
  scene.add(ambience.group);

  // ---- helicopter ----------------------------------------------------------
  // Same gunship + flight model, with the Garden envelope: 300 mph top speed, stronger
  // climb/descend, and a gentler default cruise when the pad is held with the slider at zero.
  // (Cone collision is not modelled yet — fly high!)
  const flightData = {
    ...base,
    island: { ...base.island, radiusX: 6400, radiusZ: 3600, topY: 2.4 },
    flight: { maxSpeed: 134.1, maxClimb: 120, maxDescend: 150, padCruise: 0.4 }
  };
  const heli = createHelicopter(flightData);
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
    const desiredX = hx + Math.sin(yaw) * COCKPIT.camera.followBack;
    const desiredY = hy + COCKPIT.camera.followUp;
    const desiredZ = hz + Math.cos(yaw) * COCKPIT.camera.followBack;
    if (snap) {
      camera.position.set(desiredX, desiredY, desiredZ);
    } else {
      const k = 1 - Math.exp(-COCKPIT.camera.lerp * dt);
      camera.position.x += (desiredX - camera.position.x) * k;
      camera.position.y += (desiredY - camera.position.y) * k;
      camera.position.z += (desiredZ - camera.position.z) * k;
    }
    const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw);
    const altBlend = smoothstep(
      (hy - COCKPIT.camera.lookGroundBlendStartAlt) /
      (COCKPIT.camera.lookGroundBlendEndAlt - COCKPIT.camera.lookGroundBlendStartAlt)
    );
    const lowLookX = hx + fwdX * COCKPIT.camera.lookForward;
    const lowLookY = hy + COCKPIT.camera.lookUp;
    const lowLookZ = hz + fwdZ * COCKPIT.camera.lookForward;
    const highLookX = hx + fwdX * COCKPIT.camera.lookForward * 2.0;
    const highLookY = 0;
    const highLookZ = hz + fwdZ * COCKPIT.camera.lookForward * 2.0;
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
      `GARDEN CITY · ${areaText} sqm · 20 keeps · Tris ${Math.round(tris / 1000)}k · FPS ${fps} · Draws ${renderer.info.render.calls}`;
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
    tracers.update(dt, heli.group, controls.state.firing, camera);
    pilotHud.update();
    placeChaseCamera(dt, false);

    const altitude = heli.group.position.y;
    const fogBlend = smoothstep((altitude - COCKPIT.atmosphere.fogAltExpandStart) / (COCKPIT.atmosphere.fogAltExpandEnd - COCKPIT.atmosphere.fogAltExpandStart));
    scene.fog.near = 2000 + fogBlend * 1800;
    scene.fog.far = 12000 + fogBlend * 4500;
    audio.update(heli.getTelemetry(), altitude, false);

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
