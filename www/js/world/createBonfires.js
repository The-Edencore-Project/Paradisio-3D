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

function makeSmokeTexture() {
  const size = 96;
  const canvas = document.createElement('canvas');
canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.24)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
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

  // ---------- placement: random spacing, never two gaps the same ----------
  const startAngle = B.skipAngleEnd ?? 1.1;
  const endAngle = Math.PI * 2 + (B.skipAngleStart ?? -0.1);
const span = endAngle - startAngle;
  const arcLength = radius * span;

  const spacingMin = B.spacingMin ?? 70;
  const spacingMax = B.spacingMax ?? 120;
  const maxFires = Math.min(B.maxFires ?? 120, B.count ?? 120);

  const fires = [];
  let travelled = spacingMin * 0.5;

  while (travelled < arcLength && fires.length < maxFires) {
    const angle = startAngle + travelled / radius;
    fires.push({
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      phase: rand() * Math.PI * 2
    });
    travelled += spacingMin + rand() * (spacingMax - spacingMin);
  }

  const count = fires.length;
  const dummy = new THREE.Object3D();
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  // ---------- logs ----------
  const logItems = [];
  fires.forEach((f) => {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      logItems.push({ x: f.x + Math.cos(a) * 0.6, z: f.z + Math.sin(a) * 0.6, ry: a });
    }
  });

  const logMat = new THREE.MeshStandardMaterial({ color: B.logColor, roughness: 0.95 });
const logs = new THREE.InstancedMesh(unitBox, logMat, logItems.length);
  logs.name = 'Bonfire_Logs';
  logs.frustumCulled = false;
  logItems.forEach((it, i) => {
    dummy.position.set(it.x, baseY + 0.18, it.z);
    dummy.rotation.set(0, it.ry, 0);
    dummy.scale.set(2.4, 0.22, 0.22);
    dummy.updateMatrix();
    logs.setMatrixAt(i, dummy.matrix);
  });
  logs.instanceMatrix.needsUpdate = true;
  group.add(logs);

  // ---------- flames ----------
  const flameGeo = new THREE.ConeGeometry(B.flameRadius, B.fireHeight, 8);
  flameGeo.translate(0, B.fireHeight / 2, 0);
  const flameMat = new THREE.MeshBasicMaterial({
    color: '#ff8a2a',
    transparent: true,
    opacity: B.flameOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const flames = new THREE.InstancedMesh(flameGeo, flameMat, count);
  flames.name = 'Bonfire_Flames';
  flames.frustumCulled = false;
  group.add(flames);

  // ---------- ground glow ----------
  const glowPositions = new Float32Array(count * 3);
fires.forEach((f, i) => {
    glowPositions[i * 3] = f.x;
    glowPositions[i * 3 + 1] = baseY + B.fireHeight * 0.6;
    glowPositions[i * 3 + 2] = f.z;
  });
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
  const glows = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(glowPositions, 3)),
    glowMat
  );
  glows.name = 'Bonfire_Glows';
  glows.frustumCulled = false;
  group.add(glows);

  // ---------- people (only at some fires) ----------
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

  const peopleEvery = Math.max(1, B.peopleEvery ?? 4);
  const peopleFires = fires.filter((_, i) => i % peopleEvery === 0);
  const peopleCount = peopleFires.length * B.peoplePerFire;

  if (peopleCount > 0) {
    const people = new THREE.InstancedMesh(personGeo, personMat, peopleCount);
    people.name = 'Bonfire_People';
    people.frustumCulled = false;

    const rimPositions = new Float32Array(peopleCount * 3);
    let pIdx = 0;

    peopleFires.forEach((f) => {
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
    const rims = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(rimPositions, 3)),
      rimMat
    );
    rims.name = 'Bonfire_People_Rims';
    rims.frustumCulled = false;
    group.add(rims);
  }

  // ---------- smoke: three age bands so plumes grow and thin as they climb ----------
  const smokePerFire = B.smokePerFire ?? 16;
  const smokeTotal = Math.max(1, count * smokePerFire);
const smokeParticles = [];
  for (let i = 0; i < smokeTotal; i++) {
    smokeParticles.push({
      x: 0, y: 0, z: 0,
      age: 0,
      life: 0,
      rise: 0,
      driftX: 0,
      driftZ: 0,
      fire: fires[i % count]
    });
  }

  const smokeTex = makeSmokeTexture();
  const smokeBands = [
    { limit: 0.34, size: 26, opacity: 0.20, list: [] },
    { limit: 0.68, size: 46, opacity: 0.13, list: [] },
    { limit: 1.01, size: 78, opacity: 0.065, list: [] }
  ];

  smokeBands.forEach((band) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(smokeTotal * 3), 3));
    const mat = new THREE.PointsMaterial({
      size: band.size,
      map: smokeTex,
      color: B.smokeColor ?? '#2b303c',
      transparent: true,
      opacity: band.opacity,
      depthWrite: false,
      sizeAttenuation: true
    });
    const points = new THREE.Points(geo, mat);
    points.name = 'Bonfire_Smoke';
    points.frustumCulled = false;
group.add(points);
    band.geo = geo;
  });

  // ---------- embers: additive, fading to black as they cool ----------
  const emberPerFire = B.emberPerFire ?? 10;
  const emberTotal = Math.max(1, count * emberPerFire);
  const emberPositions = new Float32Array(emberTotal * 3);
  const emberColors = new Float32Array(emberTotal * 3);

  const embers = [];
  for (let i = 0; i < emberTotal; i++) {
    embers.push({
      x: 0, y: 0, z: 0,
      age: 0,
      life: 0,
      rise: 0,
      driftX: 0,
      driftZ: 0,
      fire: fires[i % count]
    });
  }

  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
  emberGeo.setAttribute('color', new THREE.BufferAttribute(emberColors, 3));
  const emberMat = new THREE.PointsMaterial({
    size: B.emberSize ?? 2.2,
    map: makeGlowTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
sizeAttenuation: true
  });
  const emberPoints = new THREE.Points(emberGeo, emberMat);
  emberPoints.name = 'Bonfire_Embers';
  emberPoints.frustumCulled = false;
  group.add(emberPoints);

  function respawnSmoke(p) {
    p.x = p.fire.x + (rand() - 0.5) * 2.6;
    p.z = p.fire.z + (rand() - 0.5) * 2.6;
    p.y = baseY + B.fireHeight * (0.7 + rand() * 0.5);
    p.age = 0;
    p.life = (B.smokeLifeMin ?? 12) + rand() * ((B.smokeLifeMax ?? 20) - (B.smokeLifeMin ?? 12));
    p.rise = (B.smokeRiseMin ?? 7) + rand() * ((B.smokeRiseMax ?? 14) - (B.smokeRiseMin ?? 7));
    p.driftX = (B.smokeDriftX ?? 1.6) + (rand() - 0.5) * 1.2;
    p.driftZ = (B.smokeDriftZ ?? -0.6) + (rand() - 0.5) * 1.2;
  }

  function respawnEmber(p) {
    p.x = p.fire.x + (rand() - 0.5) * 2.2;
    p.z = p.fire.z + (rand() - 0.5) * 2.2;
    p.y = baseY + B.fireHeight * (0.4 + rand() * 0.6);
    p.age = 0;
    p.life = (B.emberLifeMin ?? 4) + rand() * ((B.emberLifeMax ?? 8) - (B.emberLifeMin ?? 4));
    p.rise = (B.emberRiseMin ?? 9) + rand() * ((B.emberRiseMax ?? 16) - (B.emberRiseMin ?? 9));
p.driftX = (B.smokeDriftX ?? 1.6) * 1.4 + (rand() - 0.5) * 2.0;
    p.driftZ = (B.smokeDriftZ ?? -0.6) * 1.4 + (rand() - 0.5) * 2.0;
  }

  let lastTime = -1;

  function update(time) {
    const dt = lastTime < 0 ? 0 : Math.min(0.05, Math.max(0, time - lastTime));
    lastTime = time;

    for (let i = 0; i < count; i++) {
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

    if (dt <= 0) return;

    // ---- smoke ----
    for (let b = 0; b < smokeBands.length; b++) smokeBands[b].list.length = 0;

    for (let i = 0; i < smokeParticles.length; i++) {
      const p = smokeParticles[i];
if (p.life <= 0 || p.age > p.life) respawnSmoke(p);

      p.age += dt;
      p.y += p.rise * dt;
      p.x += p.driftX * dt;
      p.z += p.driftZ * dt;

      const t = Math.min(1, p.age / p.life);
      let band = smokeBands[2];
      if (t < smokeBands[0].limit) band = smokeBands[0];
      else if (t < smokeBands[1].limit) band = smokeBands[1];
      band.list.push(p);
    }

    for (let b = 0; b < smokeBands.length; b++) {
      const band = smokeBands[b];
      const arr = band.geo.attributes.position.array;
      const n = Math.min(band.list.length, smokeTotal);
      for (let i = 0; i < smokeTotal; i++) {
        if (i < n) {
          const p = band.list[i];
          arr[i * 3] = p.x;
          arr[i * 3 + 1] = p.y;
          arr[i * 3 + 2] = p.z;
        } else {
          arr[i * 3 + 1] = -9999;
        }
      }
      band.geo.attributes.position.needsUpdate = true;
      band.geo.setDrawRange(0, n);
    }

    // ---- embers ----
    for (let i = 0; i < embers.length; i++) {
const p = embers[i];
      if (p.life <= 0 || p.age > p.life) respawnEmber(p);

      p.age += dt;
      p.y += p.rise * dt;
      p.x += p.driftX * dt;
      p.z += p.driftZ * dt;

      const t = Math.min(1, p.age / p.life);
      const fade = (1 - t) * (1 - t);

      emberPositions[i * 3] = p.x;
      emberPositions[i * 3 + 1] = p.y;
      emberPositions[i * 3 + 2] = p.z;

      emberColors[i * 3] = fade;
      emberColors[i * 3 + 1] = 0.62 * fade;
      emberColors[i * 3 + 2] = 0.22 * fade;
    }

    emberGeo.attributes.position.needsUpdate = true;
    emberGeo.attributes.color.needsUpdate = true;
  }

  // seed so the first frame already has smoke in the air
  for (let i = 0; i < smokeParticles.length; i++) {
    respawnSmoke(smokeParticles[i]);
    smokeParticles[i].age = Math.random() * smokeParticles[i].life * 0.7;
    smokeParticles[i].y += smokeParticles[i].age * smokeParticles[i].rise * 0.7;
  }
  for (let i = 0; i < embers.length; i++) {
    respawnEmber(embers[i]);
    embers[i].age = Math.random() * embers[i].life * 0.7;
    embers[i].y += embers[i].age * embers[i].rise * 0.7;
  }

  update(0);

  return { group, update, fireCount: count };
}