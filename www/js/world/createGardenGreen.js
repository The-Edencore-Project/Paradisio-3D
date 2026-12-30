// www/js/world/createGardenGreen.js
// Paradisio-3D — G6: the green layer. Parks, gardens, orchards and farms in the open land
// between the Garden City, the volcano and the shore. Deterministic (seeded from the world).
// Everything is instanced or a handful of merged meshes — cheap enough for the budget phone.

import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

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

function insidePoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

function distToPoly(x, z, poly) {
let best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const ax = poly[j][0], az = poly[j][1], bx = poly[i][0], bz = poly[i][1];
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const d = Math.hypot(x - (ax + dx * t), z - (az + dz * t));
    if (d < best) best = d;
  }
  return best;
}

export function createGardenGreen(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenGreen';

  const topY = GARDEN.plainTopY;
  const rng = mulberry32((gardenWorld.seed ^ 0x9e3779b9) >>> 0);
  const coast = gardenWorld.coast.polygon;
  const gc = gardenWorld.gardenCity.centre;
  const v = gardenWorld.volcano;

  // candidate point on open land: inside the coast with a shore margin, clear of the city plain and the cone
  function landPoint(shoreMargin, pad) {
    for (let tries = 0; tries < 400; tries++) {
      const x = (rng() * 2 - 1) * 5900;
const z = (rng() * 2 - 1) * 3300;
      if (!insidePoly(x, z, coast)) continue;
      if (distToPoly(x, z, coast) < shoreMargin) continue;
      if (Math.hypot(x - gc.x, z - gc.z) < 1515 + pad) continue;
      if (Math.hypot(x - v.centre.x, z - v.centre.z) < v.baseRadius + pad) continue;
      return { x, z };
    }
    return null;
  }

  const taken = [];   // {x, z, r} circles already used, so features don't pile on each other
  function isFree(x, z, r) {
    for (const c of taken) if (Math.hypot(x - c.x, z - c.z) < r + c.r + 60) return false;
    return true;
  }

  const dummy = new THREE.Object3D();
  const box = new THREE.BoxGeometry(1, 1, 1);

  // ---- 1. parks: lawn discs ----------------------------------------------
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x18422e, roughness: 1, emissive: 0x18422e, emissiveIntensity: 0.06 });
  const lawns = [];
  const pocketParks = gardenWorld.gardenCity.pocketParks || [];
  if (pocketParks.length) {
    const geo = new THREE.CircleGeometry(1, 28);
geo.rotateX(-Math.PI / 2);
    const pockets = new THREE.InstancedMesh(geo, lawnMat, pocketParks.length);
    pockets.name = 'Garden_City_Pocket_Parks';
    pockets.frustumCulled = false;
    pocketParks.forEach(({ x, z, radius }, i) => {
      dummy.position.set(x, topY + 0.20, z);
      dummy.scale.set(radius, 1, radius);
      dummy.updateMatrix();
      pockets.setMatrixAt(i, dummy.matrix);
    });
    pockets.instanceMatrix.needsUpdate = true;
    group.add(pockets);
  }
  for (let i = 0; i < 12; i++) {
    const r = 140 + rng() * 170;
    const p = landPoint(r + 80, r + 40);
    if (!p || !isFree(p.x, p.z, r)) continue;
    taken.push({ x: p.x, z: p.z, r });
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), lawnMat);
    m.name = 'Park_Lawn_' + (lawns.length + 1);
    m.rotation.x = -Math.PI / 2;
    m.position.set(p.x, topY + 0.12, p.z);
    group.add(m);
    lawns.push({ x: p.x, z: p.z, r });
  }

  // ---- 2. farms: striped crop fields --------------------------------------
const cropAMat = new THREE.MeshStandardMaterial({ color: 0x2f4a24, roughness: 1, emissive: 0x2f4a24, emissiveIntensity: 0.06 });
  const cropBMat = new THREE.MeshStandardMaterial({ color: 0x8a6f3a, roughness: 1, emissive: 0x8a6f3a, emissiveIntensity: 0.08 });
  const farmA = [], farmB = [];
  for (let i = 0; i < 16; i++) {
    const w = 260 + rng() * 280, d = 180 + rng() * 180;
    const p = landPoint(Math.max(w, d) * 0.55 + 90, Math.max(w, d) * 0.55 + 50);
    if (!p || !isFree(p.x, p.z, Math.max(w, d) * 0.55)) continue;
    taken.push({ x: p.x, z: p.z, r: Math.max(w, d) * 0.55 });
    const rot = rng() * Math.PI;
    const strips = 6 + Math.floor(rng() * 4);
    const sw = w / strips;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let s = 0; s < strips; s++) {
      const lx = -w / 2 + sw * (s + 0.5);
      const cx = p.x + lx * cr, cz = p.z - lx * sr;
      (s % 2 === 0 ? farmA : farmB).push({ cx, cz, rot, sx: sw - 4, sz: d });
    }
  }
  function instancedFrom(list, mat, name) {
const m = new THREE.InstancedMesh(box, mat, Math.max(1, list.length));
    m.name = name;
    m.frustumCulled = false;
    list.forEach((f, i) => {
      dummy.position.set(f.cx, topY + 0.16, f.cz);
      dummy.rotation.set(0, f.rot, 0);
      dummy.scale.set(f.sx, 0.24, f.sz);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.count = list.length;
    m.instanceMatrix.needsUpdate = true;
    return m;
  }
  group.add(instancedFrom(farmA, cropAMat, 'Farm_Stripes_A'), instancedFrom(farmB, cropBMat, 'Farm_Stripes_B'));

  // ---- 3. orchards: rows of small trees -----------------------------------
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3a2f24, roughness: 1 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1f5335, roughness: 1, emissive: 0x1f5335, emissiveIntensity: 0.08 });
  const trees = [];
  for (let i = 0; i < 14; i++) {
    const rows = 4 + Math.floor(rng() * 3), cols = 5 + Math.floor(rng() * 3), gap = 16;
    const w = cols * gap, d = rows * gap;
const p = landPoint(Math.max(w, d) * 0.6 + 90, Math.max(w, d) * 0.6 + 40);
    if (!p || !isFree(p.x, p.z, Math.max(w, d) * 0.6)) continue;
    taken.push({ x: p.x, z: p.z, r: Math.max(w, d) * 0.6 });
    const rot = rng() * Math.PI;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lx = (c - (cols - 1) / 2) * gap, lz = (r - (rows - 1) / 2) * gap;
        trees.push({ x: p.x + lx * cr + lz * sr, z: p.z - lx * sr + lz * cr, s: 0.8 + rng() * 0.4 });
      }
    }
  }
  const trunkGeo = new THREE.CylinderGeometry(0.9, 1.2, 1, 6);
  const canopyGeo = new THREE.ConeGeometry(4.6, 9, 6);
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, Math.max(1, trees.length));
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, Math.max(1, trees.length));
  trunks.name = 'Orchard_Trunks'; canopies.name = 'Orchard_Canopies';
  trunks.frustumCulled = false; canopies.frustumCulled = false;
  trees.forEach((t, i) => {
dummy.rotation.set(0, 0, 0);
    dummy.position.set(t.x, topY + 3.0 * t.s, t.z);
    dummy.scale.set(t.s, 6 * t.s, t.s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(t.x, topY + (6 + 4.5) * t.s, t.z);
    dummy.scale.set(t.s, t.s, t.s);
    dummy.updateMatrix();
    canopies.setMatrixAt(i, dummy.matrix);
  });
  trunks.count = trees.length; canopies.count = trees.length;
  trunks.instanceMatrix.needsUpdate = true; canopies.instanceMatrix.needsUpdate = true;
  group.add(trunks, canopies);

  // ---- 4. gardens: flower beds ---------------------------------------------
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x1e5a3a, roughness: 1, emissive: 0x1e5a3a, emissiveIntensity: 0.08 });
  const flowerMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const FLOWER_COLS = [0xff7ab8, 0xffd84a, 0xc79bff, 0xff9a4a, 0xff5f6d, 0x8fe6ff];
  const beds = [], flowers = [];
  for (let i = 0; i < 16; i++) {
    const w = 110 + rng() * 130, d = 80 + rng() * 100;
const p = landPoint(Math.max(w, d) * 0.6 + 80, Math.max(w, d) * 0.6 + 30);
    if (!p || !isFree(p.x, p.z, Math.max(w, d) * 0.6)) continue;
    taken.push({ x: p.x, z: p.z, r: Math.max(w, d) * 0.6 });
    const rot = rng() * Math.PI;
    beds.push({ cx: p.x, cz: p.z, rot, sx: w, sz: d });
    const n = 26 + Math.floor(rng() * 18);
    for (let k = 0; k < n; k++) {
      const lx = (rng() - 0.5) * (w - 14), lz = (rng() - 0.5) * (d - 14);
      const cr = Math.cos(rot), sr = Math.sin(rot);
      flowers.push({
        x: p.x + lx * cr + lz * sr, z: p.z - lx * sr + lz * cr,
        col: FLOWER_COLS[Math.floor(rng() * FLOWER_COLS.length)], s: 2.2 + rng() * 2.4
      });
    }
  }
  group.add(instancedFrom(beds.map((b) => ({ cx: b.cx, cz: b.cz, rot: b.rot, sx: b.sx, sz: b.sz })), bedMat, 'Garden_Beds'));
  const fl = new THREE.InstancedMesh(box, flowerMat, Math.max(1, flowers.length));
  fl.name = 'Garden_Flowers';
  fl.frustumCulled = false;
  const col = new THREE.Color();
  flowers.forEach((f, i) => {
    dummy.position.set(f.x, topY + 0.75, f.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(f.s, 1.3, f.s);
    dummy.updateMatrix();
    fl.setMatrixAt(i, dummy.matrix);
    fl.setColorAt(i, col.setHex(f.col));
  });
  fl.count = flowers.length;
  fl.instanceMatrix.needsUpdate = true;
  if (fl.instanceColor) fl.instanceColor.needsUpdate = true;
  group.add(fl);

  group.userData.lawns = lawns.length;
  group.userData.farms = Math.round((farmA.length + farmB.length) / 8);
  group.userData.trees = trees.length;
  group.userData.flowerBeds = beds.length;
  group.userData.flowers = flowers.length;
  return group;
}