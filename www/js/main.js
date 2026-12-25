import * as THREE from 'three';

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffb366);
scene.fog = new THREE.Fog(0xffb366, 60, 180);

// Camera
const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);
camera.position.set(0, 18, 45);
camera.lookAt(0, 0, 0);

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('scene'),
  antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Lighting
const sun = new THREE.DirectionalLight(0xfff2c4, 3.2);
sun.position.set(30, 45, -20);
scene.add(sun);

const ambient = new THREE.AmbientLight(0xffe0b0, 1.2);
scene.add(ambient);

// Ocean
const oceanMat = new THREE.MeshStandardMaterial({
  color: 0x2f6f8f,
  roughness: 0.4,
  metalness: 0.1
});
const ocean = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 400),
  oceanMat
);
ocean.rotation.x = -Math.PI / 2;
ocean.position.y = -0.3;
scene.add(ocean);

// Island
const islandMat = new THREE.MeshStandardMaterial({
  color: 0x6b7d4a,
  roughness: 0.95
});
const island = new THREE.Mesh(
  new THREE.CylinderGeometry(34, 38, 2, 48),
  islandMat
);
island.position.y = 0.5;
scene.add(island);

// Downtown
const buildingMat = new THREE.MeshStandardMaterial({
  color: 0x3b2f45,
  roughness: 0.8
});
const windowMat = new THREE.MeshBasicMaterial({
  color: 0xffd566
});

function makeBuilding(x, z, w, h, d) {
  const building = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    buildingMat
  );
  building.position.set(x, h / 2 + 1.5, z);
  scene.add(building);

  for (let y = 3; y < h - 1; y += 2.2) {
    for (let xOff = -w / 2 + 0.6; xOff < w / 2 - 0.4; xOff += 1.1) {
      if (Math.random() > 0.4) {
        const win = new THREE.Mesh(
          new THREE.PlaneGeometry(0.45, 0.65),
          windowMat
        );
        win.position.set(x + xOff, y, z + d / 2 + 0.02);
        scene.add(win);
      }
    }
  }
}

makeBuilding(-8, -6, 4, 12, 4);
makeBuilding(-3, -8, 3.5, 16, 3.5);
makeBuilding(3, -7, 4, 10, 4);
makeBuilding(9, -5, 3.5, 14, 3.5);
makeBuilding(-12, 2, 3.5, 8, 3.5);
makeBuilding(12, 3, 4, 9, 4);

// Docks
const dockMat = new THREE.MeshStandardMaterial({
  color: 0x5a4636,
  roughness: 0.9
});
for (let i = 0; i < 5; i++) {
  const dock = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.3, 8),
    dockMat
  );
  dock.position.set(18 + i * 2.2, 1.7, 10);
  scene.add(dock);
}

// Thunderoll marker
const gunshipMat = new THREE.MeshStandardMaterial({
  color: 0x222222,
  roughness: 0.6
});
const gunship = new THREE.Mesh(
  new THREE.BoxGeometry(2.2, 1.1, 4.5),
  gunshipMat
);
gunship.position.set(0, 4, 8);
scene.add(gunship);

const rotor = new THREE.Mesh(
  new THREE.BoxGeometry(7, 0.12, 0.3),
  gunshipMat
);
rotor.position.set(0, 4.7, 8);
scene.add(rotor);

// Simple camera orbit
let angle = 0;

// Animation
function animate() {
  requestAnimationFrame(animate);

  angle += 0.0015;
  camera.position.x = Math.sin(angle) * 55;
  camera.position.z = Math.cos(angle) * 55;
  camera.lookAt(0, 2, 0);

  rotor.rotation.y += 0.35;

  renderer.render(scene, camera);
}

animate();

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
