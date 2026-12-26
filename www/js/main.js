import * as THREE from 'three';
import { createIsland } from './world/createIsland.js';
import { createRoads } from './world/createRoads.js';
import { createBuildings } from './world/createBuildings.js';
import { createAtmosphere } from './world/createAtmosphere.js';
import { createWater } from './world/createWater.js';
import { createParks } from './world/createParks.js';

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
  1000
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

const target = new THREE.Vector3(
  worldData.camera.target.x,
  worldData.camera.target.y,
  worldData.camera.target.z
);

const startDir = new THREE.Vector3(
  worldData.camera.start.x - target.x,
  worldData.camera.start.y - target.y,
  worldData.camera.start.z - target.z
).normalize();

function frameIsland() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const aspect = width / height;

  renderer.setSize(width, height);

  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);

  const fitRadius = worldData.island.radiusX * 0.92;
  const distance = Math.max(
    fitRadius / Math.sin(vFov / 2),
    fitRadius / Math.sin(hFov / 2)
  );

  camera.aspect = aspect;
  camera.far = Math.max(1000, distance * 3);
  camera.position.copy(target).addScaledVector(startDir, distance);
  camera.lookAt(target);
  camera.updateProjectionMatrix();

  scene.fog.near = distance * 0.9;
  scene.fog.far = distance * 2.4;
}

frameIsland();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  clock.getDelta();
  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', frameIsland);