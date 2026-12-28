import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';
import { transformGeo, paintGeo, mergeGeos } from './mergeGeometry.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,235,200,0.7)');
  g.addColorStop(1, 'rgba(255,235,200,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function createBonfires(worldData, topY) {
  const B = COCKPIT.bonfires;
  const group = new THREE.Group();
  group.name = 'Paradisio_Bonfires';

  const noop = { group, update: () => {} };
  if (!B || B.count <= 0) return noop;

  const islandRadius = worldData.island.radiusX;
  const radius = islandRadius * (B.radiusFactor ?? 1.0);
  const baseY = topY + 0.14;
  const rand = mulberry32(77123);

  const fires = [];
  const start = B.skipAngleEnd ?? 1.1;
  const end = Math.PI * 2 + (B.skipAngleStart ?? -0.1);
  const span = end - start;

  for (let i = 0; i < B.count; i++) {
    const angle = start + (i / B.count) * span;
    fires.push({
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      phase: rand() * Math.PI * 2
    });
  }

  const dummy = new THREE.Object3D();
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  // logs
  const logItems = [];
  fires.forEach((f) => {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      logItems.push({
        x: f.x + Math.cos(a) * 0.6,
        y: baseY + 0.18,
        z: f.z + Math.sin(a) * 0.6,
        ry: a,
        sx: 2.4,
        sy: 0.22,
        sz: 0.22
      });
    }
  });

  const logMat = new THREE.MeshStandardMaterial({ color: B.logColor, roughness: 0.95 });
  const logs = new THREE.InstancedMesh(unitBox, logMat, logItems.length);
  logs.name = 'Bonfire_Logs';
  logs.frustumCulled = false;
  logItems.forEach((it, i) => {
    dummy.position.set(it.x, it.y, it.z);
    dummy.rotation.set(0, it.ry, 0);
    dummy.scale.set(it.sx, it.sy, it.sz);
    dummy.updateMatrix();
    logs.setMatrixAt(i, dummy.matrix);
  });
  logs.instanceMatrix.needsUpdate = true;
  group.add(logs);

  // flames — instanced, scale flicker in update
  const flameGeo = new THREE.ConeGeometry(B.flameRadius, B.fireHeight, 8);
  flameGeo.translate(0, B.fireHeight / 2, 0);
  const flameMat = new THREE.MeshBasicMaterial({
    color: '#ff8a2a',
    transparent: true,
    opacity: B.flameOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const flames = new THREE.InstancedMesh(flameGeo, flameMat, fires.length);
  flames.name = 'Bonfire_Flames';
  flames.frustumCulled = false;

  // glow points
  const glowPositions = new Float32Array(fires.length * 3);
  fires.forEach((f, i) => {
    glowPositions[i * 3] = f.x;
    glowPositions[i * 3 + 1] = baseY + B.fireHeight * 0.6;
    glowPositions[i * 3 + 2] = f.z;
  });
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute('position', new THREE.BufferAttribute(glowPositions, 3));
  const glowMat = new THREE.PointsMaterial({
    size: B.glowSize,
    map: makeGlowTexture(),
    color: B.glowColor,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: false
  });
  const glows = new THREE.Points(glowGeo, glowMat);
  glows.name = 'Bonfire_Glows';
  glows.frustumCulled = false;
  group.add(glows);

  // people around fires — simple merged silhouette
  const personGeo = mergeGeos([
    paintGeo(transformGeo(new THREE.CylinderGeometry(0.32, 0.42, 1.5, 8), { y: 0.75 }), B.personColor),
    paintGeo(transformGeo(new THREE.SphereGeometry(0.24, 8, 6), { y: 1.74 }), B.personColor)
  ]);
  const personMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    vertexColors: true,
    roughness: 0.95,
    metalness: 0.0
  });

  const peopleCount = fires.length * B.peoplePerFire;
  const people = new THREE.InstancedMesh(personGeo, personMat, peopleCount);
  people.name = 'Bonfire_People';
  people.frustumCulled = false;

  const rimPositions = new Float32Array(peopleCount * 3);
  let pIdx = 0;
  fires.forEach((f) => {
    for (let k = 0; k < B.peoplePerFire; k++) {
      const a = (k / B.peoplePerFire) * Math.PI * 2 + rand() * 0.6;
      const r = B.peopleRadiusMin + rand() * (B.peopleRadiusMax - B.peopleRadiusMin);
      const px = f.x + Math.cos(a) * r;
      const pz = f.z + Math.sin(a) * r;
      const yaw = Math.atan2(f.x - px, f.z - pz);

      dummy.position.set(px, baseY, pz);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.setScalar(0.95 + rand() * 0.2);
      dummy.updateMatrix();
      people.setMatrixAt(pIdx, dummy.matrix);

      rimPositions[pIdx * 3] = px;
      rimPositions[pIdx * 3 + 1] = baseY + 1.3;
      rimPositions[pIdx * 3 + 2] = pz;
      pIdx++;
    }
  });
  people.instanceMatrix.needsUpdate = true;
  group.add(people);

  const rimGeo = new THREE.BufferGeometry();
  rimGeo.setAttribute('position', new THREE.BufferAttribute(rimPositions, 3));
  const rimMat = new THREE.PointsMaterial({
    size: B.rimPointSize,
    map: makeGlowTexture(),
    color: B.rimColor,
    transparent: true,
    opacity: B.rimOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: false
  });
  const rims = new THREE.Points(rimGeo, rimMat);
  rims.name = 'Bonfire_People_Rims';
  rims.frustumCulled = false;
  group.add(rims);

  function update(time) {
    for (let i = 0; i < fires.length; i++) {
      const f = fires[i];
      const fy = 0.82 + 0.26 * Math.sin(time * 8 + f.phase);
      const fxz = 1.0 + 0.10 * Math.sin(time * 11 + f.phase * 1.3);

      dummy.position.set(f.x, baseY, f.z);
      dummy.rotation.set(0, f.phase, 0);
      dummy.scale.set(fxz, fy, fxz);
      dummy.updateMatrix();
      flames.setMatrixAt(i, dummy.matrix);
    }
    flames.instanceMatrix.needsUpdate = true;
    glowMat.opacity = 0.75 + 0.15 * Math.sin(time * 7.2);
  }

  update(0);

  return { group, update };
}