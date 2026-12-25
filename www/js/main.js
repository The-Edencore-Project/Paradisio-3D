import * as THREE from 'three';
import {
  loadMapData,
  createGroundFromMap,
  createRoadsFromMap,
  createLocationsFromMap
} from './map-loader.js';
import {
  createBuildings,
  createLocationMarkers,
  createVehicle,
  createNPC
} from './map-entity.js';
import {
  createRouteVehicle,
  updateRouteVehicles
} from './route-runner.js';

const canvas = document.getElementById('scene');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070a18);
scene.fog = new THREE.Fog(0x070a18, 70, 180);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);
camera.position.set(0, 22, 42);
camera.lookAt(0, 1.5, 0);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const moon = new THREE.DirectionalLight(0x9fc8ff, 1.6);
moon.position.set(-25, 40, 20);
scene.add(moon);

const ambient = new THREE.AmbientLight(0x334466, 1.4);
scene.add(ambient);

const oceanMat = new THREE.MeshStandardMaterial({
  color: 0x061a2e,
  roughness: 0.5,
  metalness: 0.1
});

const ocean = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 400),
  oceanMat
);
ocean.rotation.x = -Math.PI / 2;
ocean.position.y = -0.2;
scene.add(ocean);

const islandMat = new THREE.MeshStandardMaterial({
  color: 0x1b2430,
  roughness: 0.95
});

const island = new THREE.Mesh(
  new THREE.CylinderGeometry(34, 38, 2, 48),
  islandMat
);
island.position.y = 0.5;
scene.add(island);

const gunshipMat = new THREE.MeshStandardMaterial({
  color: 0x111111,
  roughness: 0.6
});

const gunship = new THREE.Mesh(
  new THREE.BoxGeometry(2.2, 1.1, 4.5),
  gunshipMat
);
gunship.position.set(0, 8, 10);
scene.add(gunship);

const rotor = new THREE.Mesh(
  new THREE.BoxGeometry(7, 0.12, 0.3),
  gunshipMat
);
rotor.position.set(0, 8.7, 10);
scene.add(rotor);

let mapReady = false;
let targetVehicle = null;

async function init() {
  try {
    await loadMapData();

    createGroundFromMap(scene);
    createRoadsFromMap(scene);
    createLocationsFromMap(scene);
    createBuildings(scene);
    createLocationMarkers(scene);

    targetVehicle = createVehicle(scene, 0, 12);
    createNPC(scene, -6, -10);
    createNPC(scene, 8, 18);

    createRouteVehicle(scene, 'main_avenue', 0.09);
    createRouteVehicle(scene, 'coastal_ring', 0.07);
    createRouteVehicle(scene, 'dock_access', 0.06);

    mapReady = true;
    console.log('Paradisio map loaded');
  } catch (error) {
    console.error('Map failed to load', error);
  }
}

init();

let angle = 0;

function animate() {
  requestAnimationFrame(animate);

  angle += 0.0012;
  camera.position.x = Math.sin(angle) * 48;
  camera.position.z = Math.cos(angle) * 48;
  camera.lookAt(0, 1.5, 0);

  rotor.rotation.y += 0.35;

  if (targetVehicle) {
    targetVehicle.rotation.y += 0.002;
  }

  updateRouteVehicles();

  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
