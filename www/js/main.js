import * as THREE from 'three';

// === SCENE, CAMERA, RENDERER ===
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffb366);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 4, 12);
camera.lookAt(0, 2, 0);

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('scene'),
  antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// === LIGHTING ===
const sunLight = new THREE.DirectionalLight(0xfff4c2, 3.5);
sunLight.position.set(10, 15, -8);
scene.add(sunLight);

const ambient = new THREE.AmbientLight(0xffe8c2, 1.1);
scene.add(ambient);

const fillLight = new THREE.DirectionalLight(0xffd4a8, 0.8);
fillLight.position.set(-5, 8, 8);
scene.add(fillLight);

// === GROUND ===
const groundGeo = new THREE.PlaneGeometry(60, 60);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x3a2f41, roughness: 0.9 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
scene.add(ground);

// === SUN ===
const sunGeo = new THREE.SphereGeometry(3, 32, 32);
const sunMat = new THREE.MeshBasicMaterial({ color: 0xffd966 });
const sun = new THREE.Mesh(sunGeo, sunMat);
sun.position.set(0, 8, -25);
scene.add(sun);

// === BUILDINGS ===
const buildingMat = new THREE.MeshStandardMaterial({ color: 0x3b2f45, roughness: 0.7 });
const windowMat = new THREE.MeshBasicMaterial({ color: 0xffd566, transparent: true, opacity: 0.9 });

function makeBuilding(x, z, w, h, d) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), buildingMat);
  b.position.set(x, h / 2, z);
  scene.add(b);
  
  // Random lit windows
  for (let wy = 0.5; wy < h - 0.3; wy += 1.2) {
    for (let wx = -w/2 + 0.4; wx < w/2 - 0.3; wx += 0.8) {
      if (Math.random() > 0.35) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.5), windowMat);
        win.position.set(x + wx, wy, z + d/2 + 0.01);
        scene.add(win.clone());
        win.position.z = z - d/2 - 0.01;
        win.rotation.y = Math.PI;
        scene.add(win);
      }
    }
  }
}

// Left skyline
makeBuilding(-10, -8, 4, 9, 3.5);
makeBuilding(-6, -7, 3.2, 6.5, 3);
makeBuilding(-3, -9, 3.8, 11, 3.2);
makeBuilding(-13, -6, 2.8, 5, 2.8);

// Right skyline
makeBuilding(10, -8, 4, 9, 3.5);
makeBuilding(6, -7, 3.2, 6.5, 3);
makeBuilding(3, -9, 3.8, 11, 3.2);
makeBuilding(13, -6, 2.8, 5, 2.8);

// === TRAIN TRACKS ===
const railMat = new THREE.MeshStandardMaterial({ color: 0x5a4a5c, roughness: 0.8 });
const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x4a3c4d, roughness: 0.9 });

for (let i = 0; i < 35; i++) {
  const z = -i * 0.8;
  const tie = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.25), sleeperMat);
  tie.position.set(0, 0.05, z);
  scene.add(tie);
}

const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 30), railMat);
railL.position.set(-0.6, 0.12, -14);
scene.add(railL);

const railR = railL.clone();
railR.position.x = 0.6;
scene.add(railR);

// === DRAG TO ROTATE ===
let isDragging = false;
let previousX = 0;
let rotationY = 0;

document.addEventListener('mousedown', e => { isDragging = true; previousX = e.clientX; });
document.addEventListener('mouseup', () => isDragging = false);
document.addEventListener('mousemove', e => {
  if (!isDragging) return;
  const delta = e.clientX - previousX;
  rotationY += delta * 0.005;
  previousX = e.clientX;
});

// Touch support
let touchStartX = 0;
document.addEventListener('touchstart', e => {
  isDragging = true;
  touchStartX = e.touches[0].clientX;
});
document.addEventListener('touchend', () => isDragging = false);
document.addEventListener('touchmove', e => {
  if (!isDragging) return;
  const delta = e.touches[0].clientX - touchStartX;
  rotationY += delta * 0.005;
  touchStartX = e.touches[0].clientX;
});

// === ANIMATE ===
function animate() {
  requestAnimationFrame(animate);
  
  const radius = 12;
  camera.position.x = Math.sin(rotationY) * radius;
  camera.position.z = Math.cos(rotationY) * radius;
  camera.lookAt(0, 3, 0);
  
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
