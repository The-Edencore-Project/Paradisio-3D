import * as THREE from 'three';
import { COCKPIT } from './cockpit.js';
import { prepareRoadNetwork } from './world/roadNetwork.js';
import { countSceneTriangles, applyBudgetGuard } from './budgetGuard.js';
import { createIsland } from './world/createIsland.js';
import { createRoads } from './world/createRoads.js';
import { createFlyovers } from './world/createFlyovers.js';
import { createPavements } from './world/createPavements.js';
import { createSeating } from './world/createSeating.js';
import { createBuildings } from './world/createBuildings.js';
import { createAtmosphere } from './world/createAtmosphere.js';
import { createEnvironment } from './world/createEnvironment.js';
import { createWater } from './world/createWater.js';
import { createParks } from './world/createParks.js';
import { createHarbour } from './world/createHarbour.js';
import { createStreetFurniture } from './world/createStreetFurniture.js';
import { createNeon } from './world/createNeon.js';
import { createCruiseShips } from './world/createCruiseShips.js';
import { createPalms } from './world/createPalms.js';
import { createParticles } from './world/createParticles.js';
import { createTraffic } from './world/createTraffic.js';
import { createCrowd } from './world/createCrowd.js';
import { createBonfires } from './world/createBonfires.js';
import { createNightLife } from './world/createNightLife.js';
import { createControls } from './flight/controls.js';
import { createHelicopter } from './flight/helicopter.js';
import { createHelicopterAudio } from './flight/helicopterAudio.js';
import { createDialogue } from './dialogue.js';
import { createTargets } from './combat/targets.js';
import { createCombat } from './combat/combat.js';
import { createCombatHud } from './combat/combatHud.js';
import { createHud } from './hud/hud.js';

const canvas = document.getElementById('world');
const statsEl = document.getElementById('stats');
const flightHudEl = document.getElementById('flightHud');
const btnAudio = document.getElementById('btnAudio');

function smoothstep(t) {
const c = Math.max(0, Math.min(1, t));
return c * c * (3 - 2 * c);
}

const response = await fetch('./data/world.json');
const worldData = await response.json();

worldData.roads = prepareRoadNetwork(worldData.roads);

const sessionSeed = COCKPIT.sessionSeed != null
  ? (COCKPIT.sessionSeed >>> 0)
  : ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
console.info('[Paradisio] session seed', sessionSeed);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, COCKPIT.renderer.maxPixelRatio));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;

let contextLost = false;

canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  contextLost = true;
  console.warn('WebGL context lost');
setTimeout(() => {
    if (contextLost) window.location.reload();
}, COCKPIT.renderer.contextLossReloadMs);
}, false);

canvas.addEventListener('webglcontextrestored', () => {
  contextLost = false;
  console.info('WebGL context restored');
}, false);

const scene = new THREE.Scene();
scene.background = new THREE.Color(worldData.night.skyColour);

if (COCKPIT.renderer.useEnvironmentMap) {
  const envMap = createEnvironment(renderer);
  scene.environment = envMap;
}

const camera = new THREE.PerspectiveCamera(
  worldData.camera.fov,
  window.innerWidth / window.innerHeight,
  COCKPIT.renderer.cameraNear,
  COCKPIT.renderer.cameraFar
);

const atmosphere = createAtmosphere(worldData);
scene.fog = atmosphere.userData.fog;
scene.add(atmosphere);

const baseFogNear = scene.fog.near;
const baseFogFar = scene.fog.far;

const water = createWater(worldData);
scene.add(water);

const island = createIsland(worldData);
scene.add(island);

const topY = island.userData.topY;

const parks = createParks(worldData, topY);
scene.add(parks);

const roads = createRoads(worldData, topY);
scene.add(roads);

const flyovers = createFlyovers(worldData, topY);
scene.add(flyovers);
const flyoverZones = flyovers.userData.zones || [];

const pavements = createPavements(worldData, topY, flyoverZones);
scene.add(pavements);

const seating = createSeating(worldData, topY);
scene.add(seating);

const buildings = createBuildings(worldData, topY);
scene.add(buildings);

const nightLife = createNightLife(buildings, worldData);

const palms = createPalms(worldData, topY);
scene.add(palms.group);

const harbour = createHarbour(worldData, topY);
scene.add(harbour);

const bonfires = createBonfires(worldData, topY);
scene.add(bonfires.group);

const cruiseShips = createCruiseShips(worldData);
scene.add(cruiseShips);

const streetFurniture = createStreetFurniture(worldData, topY);
scene.add(streetFurniture);

const neon = createNeon(worldData, topY, buildings.userData.buildings);
scene.add(neon.group);

const particles = createParticles(worldData, topY);
scene.add(particles.group);

const traffic = createTraffic(worldData, topY, sessionSeed);
scene.add(traffic.group);

const crowd = createCrowd(worldData, topY, sessionSeed);
scene.add(crowd.group);

let sceneTriangles = countSceneTriangles(scene);
if (sceneTriangles > COCKPIT.budgets.targetTriangles) {
  const before = sceneTriangles;
  sceneTriangles = applyBudgetGuard(scene, COCKPIT.budgets.targetTriangles, sceneTriangles);
  console.info(`[Paradisio] budget guard: scene triangles ${before} -> ${Math.round(sceneTriangles)}`);
}

const controls = createControls();
const heli = createHelicopter(worldData);
scene.add(heli.group);

const dialogue = createDialogue(heli, crowd, traffic, sessionSeed);

const combatTargets = createTargets({ traffic, crowd, worldData, scene });
const combat = createCombat({ scene, heli, targets: combatTargets });
const combatHud = createCombatHud({ combat, camera });
const pilotHud = createHud({ heli });

const audio = createHelicopterAudio();
if (btnAudio) btnAudio.textContent = audio.isEnabled() ? '🔊' : '🔇';
let audioUnlocked = false;

function unlockAudioOnce() {
  if (audioUnlocked) return;
audioUnlocked = true;
  audio.unlock();
  if (btnAudio) btnAudio.textContent = audio.isEnabled() ? '🔊' : '🔇';
}

['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => {
  window.addEventListener(evt, unlockAudioOnce, { passive: true });
});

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

const palmCount = palms.palmCount || 0;

const dashMesh = roads.getObjectByName('Road_Centre_Dashes');
const dashCount = dashMesh ? dashMesh.count : 0;

const lampPoles = streetFurniture.getObjectByName('Street_Lamp_Poles');
const lampCount = lampPoles ? lampPoles.count : 0;

const buildingList = buildings.userData.buildings || [];
let towerCount = 0;
let homeCount = 0;
let villaCount = 0;
let shedCount = 0;
let hotelCount = 0;
let apartmentCount = 0;
let houseCount = 0;
for (const b of buildingList) {
  if (b.kind === 'tower') towerCount++;
  else if (b.kind === 'home') homeCount++;
  else if (b.kind === 'villa') villaCount++;
  else if (b.kind === 'shed') shedCount++;
  else if (b.kind === 'hotel') hotelCount++;
  else if (b.kind === 'apartment') apartmentCount++;
  else if (b.kind === 'house') houseCount++;
}

const civicCount = buildings.userData.civicCount || 0;
const portCount = harbour.userData.ports || 0;
const flyoverCount = flyoverZones.length;
const carCount = traffic.count || 0;
const personCount = crowd.count || 0;

const lookTarget = new THREE.Vector3();

function placeChaseCamera(dt, snap) {
  const yaw = heli.group.rotation.y;
  const hx = heli.group.position.x;
  const hy = heli.group.position.y;
  const hz = heli.group.position.z;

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

  const fwdX = -Math.sin(yaw);
  const fwdZ = -Math.cos(yaw);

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

const clock = new THREE.Clock();
let elapsed = 0;

let lastStatsTime = performance.now();
let lastFlightHudTime = performance.now();
let frameCount = 0;
let fps = 0;

function updateStats() {
  if (!statsEl) return;
  const tris = renderer.info.render.triangles;
  const pts = renderer.info.render.points;
  statsEl.textContent =
    `Palms ${palmCount} · Dashes ${dashCount} · Homes ${homeCount} · Apts ${apartmentCount} · Houses ${houseCount} · Hotels ${hotelCount} · Towers ${towerCount} · Villas ${villaCount} · Civic ${civicCount} · Ports ${portCount} · Flyovers ${flyoverCount} · Cars ${carCount} · People ${personCount} · Lamps ${lampCount} · Tris ${Math.round(tris / 1000)}k · Pts ${(pts / 1000).toFixed(1)}k · FPS ${fps} · Draws ${renderer.info.render.calls}`;
}

function updateFlightHud() {
if (!flightHudEl) return;
const t = heli.getTelemetry();
  const mph = Math.round(t.speed * 2.23694);
flightHudEl.textContent = `Height ${Math.round(t.altitude)} m · Speed ${mph} mph`;
}

updateStats();
updateFlightHud();

function animate(now) {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  heli.update(dt, controls.state, elapsed);
  traffic.update(dt);
  crowd.update(elapsed);
  neon.update(elapsed);
  particles.update(elapsed);
  nightLife.update(elapsed);
  bonfires.update(elapsed);
  palms.update(heli.group.position);
  dialogue.update(now);
  combatTargets.update(dt);
  combat.update(dt);
  combatHud.update();
  pilotHud.update();
  placeChaseCamera(dt, false);

  const altitude = heli.group.position.y;

  const fogBlend = smoothstep(
    (altitude - COCKPIT.atmosphere.fogAltExpandStart) /
    (COCKPIT.atmosphere.fogAltExpandEnd - COCKPIT.atmosphere.fogAltExpandStart)
  );
  scene.fog.near = baseFogNear + fogBlend * COCKPIT.atmosphere.fogNearAltExtra;
scene.fog.far = baseFogFar + fogBlend * COCKPIT.atmosphere.fogFarAltExtra;
const telemetry = heli.getTelemetry();
const distFromCentre = Math.hypot(heli.group.position.x, heli.group.position.z);
  const overWater = distFromCentre > worldData.island.radiusX * 0.985;
  audio.update(telemetry, altitude, overWater);

  renderer.render(scene, camera);

  frameCount++;
  if (now - lastStatsTime >= COCKPIT.renderer.statsIntervalMs) {
    fps = Math.round((frameCount * 1000) / (now - lastStatsTime));
    frameCount = 0;
    lastStatsTime = now;
    updateStats();
  }

  if (now - lastFlightHudTime >= COCKPIT.renderer.flightHudIntervalMs) {
    lastFlightHudTime = now;
    updateFlightHud();
  }
}

animate();

setTimeout(() => {
  console.info('[Paradisio] asset stats', {
    palms: palmCount,
    roadDashes: dashCount,
    terracedHomes: homeCount,
    apartments: apartmentCount,
    houses: houseCount,
    hotels: hotelCount,
    towers: towerCount,
    villas: villaCount,
    civicLandmarks: civicCount,
    dockSheds: shedCount,
    ports: portCount,
    flyovers: flyoverCount,
    cars: carCount,
    people: personCount,
    streetLamps: lampCount,
    sessionSeed,
    sceneTriangles: Math.round(sceneTriangles),
    drawCalls: renderer.info.render.calls,
    visibleTriangles: renderer.info.render.triangles
  });
}, COCKPIT.renderer.statsLogDelayMs);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});