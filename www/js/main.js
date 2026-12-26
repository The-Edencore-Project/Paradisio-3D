import * as THREE from 'three';
import { createIsland } from './world/createIsland.js';
import { createRoads } from './world/createRoads.js';
import { createBuildings } from './world/createBuildings.js';
import { createAtmosphere } from './world/createAtmosphere.js';
import { createWater } from './world/createWater.js';
import { createParks } from './world/createParks.js';
import { createHarbour } from './world/createHarbour.js';
import { createStreetFurniture } from './world/createStreetFurniture.js';
import { createNeon } from './world/createNeon.js';
import { createCruiseShips } from './world/createCruiseShips.js';
import { createPalms } from './world/createPalms.js';
import { createControls } from './flight/controls.js';
import { createHelicopter } from './flight/helicopter.js';

const canvas = document.getElementById('world');
const response = await fetch('./data/world.json');
const worldData = await response.json();

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(worldData.night.skyColour);

const camera = new THREE.PerspectiveCamera(
  worldData.camera.fov,
  window.innerWidth / window.innerHeight,
  0.1,
  2600
);

const atmosphere = createAtmosphere(worldData);
scene.fog = atmosphere.userData.fog;
scene.add(atmosphere);

const water = createWater(worldData);
scene.add(water);

const island = createIsland(worldData);
scene.add(island);

const topY = island.userData.topY;

const parks = createParks(worldData, topY);
scene.add(parks);

const roads = createRoads(worldData, topY);
scene.add(roads);

const buildings = createBuildings(worldData, topY);
scene.add(buildings);

const palms = createPalms(worldData, topY, buildings.userData.buildings);
scene.add(palms);

const harbour = createHarbour(worldData, topY);
scene.add(harbour);

const cruiseShips = createCruiseShips(worldData);
scene.add(cruiseShips);

const streetFurniture = createStreetFurniture(worldData, topY);
scene.add(streetFurniture);

const neon = createNeon(worldData, topY, buildings.userData.buildings);
scene.add(neon.group);

const controls = createControls();
const heli = createHelicopter(worldData);
scene.add(heli.group);

const lookTarget = new THREE.Vector3();

function placeChaseCamera(dt, snap) {
  const yaw = heli.group.rotation.y;
  const hx = heli.group.position.x;
  const hy = heli.group.position.y;
  const hz = heli.group.position.z;

  const desiredX = hx + Math.sin(yaw) * 17;
  const desiredY = hy + 6.5;
  const desiredZ = hz + Math.cos(yaw) * 17;

  if (snap) {
    camera.position.set(desiredX, desiredY, desiredZ);
  } else {
    const k = 1 - Math.exp(-3.5 * dt);
    camera.position.x += (desiredX - camera.position.x) * k;
    camera.position.y += (desiredY - camera.position.y) * k;
    camera.position.z += (desiredZ - camera.position.z) * k;
  }

  const fwdX = -Math.sin(yaw);
  const fwdZ = -Math.cos(yaw);

  lookTarget.set(hx + fwdX * 8, hy + 1.4, hz + fwdZ * 8);
  camera.lookAt(lookTarget);
}

placeChaseCamera(0, true);

const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  heli.update(dt, controls.state, elapsed);
  neon.update(elapsed);
  placeChaseCamera(dt, false);

  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});