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

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(worldData.night.skyColour);

const camera = new THREE.PerspectiveCamera(
  worldData.camera.fov,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(
  worldData.camera.start.x,
  worldData.camera.start.y,
  worldData.camera.start.z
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

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  clock.getDelta();
  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
