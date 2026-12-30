// www/js/gardenPreview.js
// Paradisio-3D — Garden City Island: flyable preview harness.
// Loaded by index.html instead of main.js while GARDEN_PREVIEW is on.
// Builds ONLY the new world (land, sea, roads, castle towers, landmarks, green layer)
// and flies the gunship over it with the normal cockpit controls, flight model and HUD.
// Life layer: lamps, tower corner lights, skyline glow and ring traffic.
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
import { createGardenLife } from './world/createGardenLife.js';
import { createGardenAmbience } from './world/createGardenAmbience.js';
import { createTracers } from './world/createTracers.js';
import { createHelipads, gardenHelipadSites, gardenObstacles } from './world/createHelipads.js';
import { createControls } from './flight/controls.js';
import { createHelicopter } from './flight/helicopter.js';
import { createHelicopterAudio } from './flight/helicopterAudio.js';
import { createHud } from './hud/hud.js';
import { createTouchConsole } from './hud/touchConsole.js';

// P2: the G16 gunship boost (HELI_BOOST 2.5 — drawn 2.5x larger for the garden) is CANCELLED.
// The gunship is true to the world again; its size on screen comes from the camera framing below.

// P2: the chase camera for the true-size gunship. G16 pulled it back to 54 / 17 to suit the 2.5x
// model; now the model is back to true size, so the camera comes in close (19 m behind, 6.2 m
// above — about 20 m away against G16's 57 m) and the gunship sits bigger and nearer the viewer.
// The aim point (lookForward / lookUp) keeps the same gentle downward tilt as before.
const CAM = {
  ...COCKPIT.camera,
  followBack: 19,
  followUp: 6.2,
  lookForward: 7.5,
  lookUp: 1.2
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

  // ---- the new world -------------------------------------------------------
  scene.add(createGardenWater());
  scene.add(createGardenLand(gardenWorld));
  scene.add(createGardenRoads(gardenWorld));
  scene.add(createGardenTowers(gardenWorld));
  scene.add(createGardenLandmarks(gardenWorld));
  scene.add(createGardenGreen(gardenWorld));
  const life = createGardenLife(gardenWorld);
  scene.add(life.group);
  const ambience = createGardenAmbience(gardenWorld);
  scene.add(ambience.group);

  // ---- P3: the helipad network + the solid world for the flight assists ----
  const padSites = gardenHelipadSites(gardenWorld);
  scene.add(createHelipads(padSites));
  const obstacles = gardenObstacles(gardenWorld);

  // ---- helicopter ----------------------------------------------------------
  // Same gunship + flight model, with the Garden envelope: ~400 mph top speed (179 m/s), stronger
  // climb/descend, and a gentler default cruise when the pad is held with the slider at zero.
  // (Cone collision is not modelled yet — fly high!)
  const flightData = {
    ...base,
    island: { ...base.island, radiusX: 6400, radiusZ: 3600, topY: 2.4 },
    // P2: true-size envelope — ~400 mph top speed (179 m/s), flight floor back to the true-size
    // clearances (G16 raised it for the 2.5x mesh), padCruise 0.3 keeps the ~120 mph gentle cruise.
    flight: {
      maxSpeed: 179, maxClimb: 120, maxDescend: 150, waterMinAlt: 4.0, landClearance: 1.7,
      // P3: assists + helipads. padThrottle 1 = holding the pad accelerates to top speed.
      padThrottle: 1, padSnapGap: 0.15, assistLookAhead: 1.8, assistClimbMax: 160,
      obstacles, pads: padSites
    }
  };
  const heli = createHelicopter(flightData);
  // P2: true size — no mesh scaling (G16's 2.5x HELI_BOOST is cancelled). The gunship keeps the
  // model's own scale (1.15); the chase camera and the flight envelope do the rest.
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
    // P2: lead the camera by the follow lag (speed / lerp) so a fast gunship does not slide away
    // from the lens. Without it the exponential follow trails ~50 m behind at 400 mph and the
    // gunship shrinks in the frame; with it the framing holds from a hover to full speed.
    const tel = heli.getTelemetry();
    const lead = tel.speed / CAM.lerp;
    const leadY = (tel.climb || 0) / CAM.lerp;
    const desiredX = hx + Math.sin(yaw) * (CAM.followBack - lead);
    const desiredY = hy + leadY + CAM.followUp;
    const desiredZ = hz + Math.cos(yaw) * (CAM.followBack - lead);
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
