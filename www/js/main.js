import * as THREE from 'three';
import { OrbitControls } from './three/addons/controls/OrbitControls.js';

import { createGardenLand } from './world/createGardenLand.js';
import { createGardenWater } from './world/createGardenWater.js';
import { createGardenRoads } from './world/createGardenRoads.js';
import { createGardenTowers } from './world/createGardenTowers.js';
import { createGardenLandmarks } from './world/createGardenLandmarks.js';
import { createGardenGreen } from './world/createGardenGreen.js';

// ORIGINAL WORLD — safely commented out as backup
/*
import { createIsland } from './world/createIsland.js';
import { createWater } from './world/createWater.js';
import { createRoads } from './world/createRoads.js';
import { createBuildings } from './world/createBuildings.js';
import { createParks } from './world/createParks.js';
import { createPalms } from './world/createPalms.js';
import { createCruiseShips } from './world/createCruiseShips.js';
import { createDocks } from './world/createDocks.js';
*/

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x071426, 4000, 9500);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
camera.position.set(0, 250, 1200);

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1));
renderer.setClearColor(0x071426);
document.getElementById('world').appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0x404055, 0.45);
scene.add(ambientLight);

const moonLight = new THREE.DirectionalLight(0xb8c8e8, 0.75);
moonLight.position.set(-3000, 4000, -2000);
scene.add(moonLight);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Load NEW Garden City world
fetch('./data/garden_world.json')
.then(res => res.json())
.then(gardenWorld => {
  scene.add(createGardenLand(gardenWorld));
  scene.add(createGardenWater(gardenWorld));
  scene.add(createGardenRoads(gardenWorld));
  scene.add(createGardenTowers(gardenWorld));
  scene.add(createGardenLandmarks(gardenWorld));
  scene.add(createGardenGreen(gardenWorld));
});

// Animation loop
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
