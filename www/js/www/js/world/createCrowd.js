import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';
import { transformGeo, mergeGeos } from './mergeGeometry.js';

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

function pickWeighted(rand, weights) {
  let total = 0;
  for (let i = 0; i < weights.length; i++) total += weights[i];
  let r = rand() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

function box(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
  return transformGeo(new THREE.BoxGeometry(w, h, d), { x, y, z, rx, ry, rz });
}
function cyl(rt, rb, h, seg, x, y, z, rx = 0, ry = 0, rz = 0) {
  return transformGeo(new THREE.CylinderGeometry(rt, rb, h, seg), { x, y, z, rx, ry, rz });
}
function sph(r, x, y, z, sx = 1, sy = 1, sz = 1) {
  return transformGeo(new THREE.SphereGeometry(r, 8, 6), { x, y, z, sx, sy, sz });
}

function buildTemplates() {
  const hatCoat = mergeGeos([
    box(0.18, 1.05, 0.2, -0.11, 0.525, 0),
    box(0.18, 1.05, 0.2, 0.11, 0.525, 0),
    cyl(0.22, 0.32, 0.85, 8, 0, 1.475, 0),
    cyl(0.32, 0.44, 0.45, 8, 0, 1.15, 0),
    box(0.11, 0.9, 0.11, -0.375, 1.45, 0, 0, 0, 0.14),
    box(0.11, 0.9, 0.11, 0.375, 1.45, 0, 0, 0, -0.14),
    cyl(0.085, 0.095, 0.08, 6, 0, 1.94, 0),
    sph(0.17, 0, 2.06, 0),
    cyl(0.3, 0.3, 0.035, 12, 0, 2.18, 0),
    cyl(0.16, 0.2, 0.22, 10, 0, 2.31, 0)
  ]);

  const bareHead = mergeGeos([
    box(0.17, 0.95, 0.19, -0.1, 0.475, 0),
    box(0.17, 0.95, 0.19, 0.1, 0.475, 0),
    cyl(0.2, 0.28, 0.75, 8, 0, 1.325, 0),
    box(0.1, 0.8, 0.1, -0.33, 1.3, 0, 0, 0, 0.12),
    box(0.1, 0.8, 0.1, 0.33, 1.3, 0, 0, 0, -0.12),
    cyl(0.08, 0.09, 0.07, 6, 0, 1.72, 0),
    sph(0.16, 0, 1.88, 0),
    sph(0.166, 0, 1.93, 0, 1, 0.55, 1)
  ]);

  const tallThin = mergeGeos([
    box(0.15, 1.2, 0.17, -0.095, 0.6, 0),
    box(0.15, 1.2, 0.17, 0.095, 0.6, 0),
    cyl(0.18, 0.26, 0.9, 8, 0, 1.65, 0),
    cyl(0.26, 0.34, 0.4, 8, 0, 1.3, 0),
    box(0.09, 0.95, 0.1, -0.305, 1.6, 0, 0, 0, 0.12),
    box(0.09, 0.95, 0.1, 0.305, 1.6, 0, 0, 0, -0.12),
    cyl(0.07, 0.08, 0.08, 6, 0, 2.14, 0),
    sph(0.16, 0, 2.32, 0),
    cyl(0.34, 0.34, 0.03, 12, 0, 2.45, 0),
    cyl(0.18, 0.21, 0.22, 10, 0, 2.56, 0)
  ]);

  const dress = mergeGeos([
    cyl(0.18, 0.5, 1.2, 10, 0, 0.6, 0),
    cyl(0.18, 0.2, 0.55, 8, 0, 1.475, 0),
    box(0.085, 0.7, 0.085, -0.242, 1.45, 0, 0, 0, 0.12),
    box(0.085, 0.7, 0.085, 0.242, 1.45, 0, 0, 0, -0.12),
    cyl(0.07, 0.08, 0.07, 6, 0, 1.78, 0),
    sph(0.15, 0, 1.93, 0),
    sph(0.08, 0, 2.04, -0.12)
  ]);

  const worker = mergeGeos([
    box(0.18, 0.85, 0.2, -0.11, 0.425, 0),
    box(0.18, 0.85, 0.2, 0.11, 0.425, 0),
    box(0.52, 0.7, 0.32, 0, 1.2, 0),
    box(0.13, 0.65, 0.14, -0.325, 1.2, 0, 0, 0, 0.1),
    box(0.13, 0.65, 0.14, 0.325, 1.2, 0, 0, 0, -0.1),
    cyl(0.07, 0.08, 0.06, 6, 0, 1.58, 0),
    sph(0.145, 0, 1.71, 0),
    cyl(0.15, 0.16, 0.1, 10, 0, 1.86, 0)
  ]);

  const child = mergeGeos([
    box(0.12, 0.5, 0.13, -0.07, 0.25, 0),
    box(0.12, 0.5, 0.13, 0.07, 0.25, 0),
    cyl(0.14, 0.2, 0.5, 8, 0, 0.75, 0),
    box(0.07, 0.45, 0.07, -0.235, 0.75, 0, 0, 0, 0.12),
    box(0.07, 0.45, 0.07, 0.235, 0.75, 0, 0, 0, -0.12),
    sph(0.13, 0, 1.08, 0)
  ]);

  return [
    { name: 'hat_coat', geo: hatCoat, height: 2.42 },
    { name: 'bare_head', geo: bareHead, height: 2.05 },
    { name: 'tall_thin', geo: tallThin, height: 2.68 },
    { name: 'dress', geo: dress, height: 2.09 },
    { name: 'worker', geo: worker, height: 1.91 },
    { name: 'child', geo: child, height: 1.21 }
  ];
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

export function createCrowd(worldData, topY, sessionSeed) {
  const C = COCKPIT.crowd;
  const R = COCKPIT.roads;
  const PV = COCKPIT.pavement;
  const group = new THREE.Group();
  group.name = 'Paradisio_Crowd';

  const suspiciousPeople = [];
  const noop = { group, update: () => {}, suspiciousPeople, count: 0 };

  if (!C || !C.enabled) return noop;

  const roads = [];
  (worldData.roads || []).forEach((road) => {
    const paveWidth = PV.widths[road.type] || 0;
    if (paveWidth <= 0) return;
    const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'centripetal');
    const length = curve.getLength();
    if (length < 40) return;
    const width = R.widths[road.type] || road.width;
    roads.push({ road, curve, length, width, paveWidth });
  });

  if (roads.length === 0) return noop;

  let totalLen = 0;
  for (const rd of roads) totalLen += rd.length;

  const rand = mulberry32((sessionSeed ^ 0x85ebca6b) >>> 0);
  const templates = buildTemplates();
  const templateWeights = C.templateWeights || templates.map(() => 1);
  const rimColors = C.rimColors || ['#ffd9a0'];
  const rimWeights = C.rimColorWeights || rimColors.map(() => 1);

  const count = C.count;
  const people = [];
  const perTemplateCount = templates.map(() => 0);
  const rimPositions = rimColors.map(() => []);

  const baseY = topY + PV.pavementHeight;

  for (let i = 0; i < count; i++) {
    let r = rand() * totalLen;
    let rd = roads[0];
    for (const entry of roads) {
      r -= entry.length;
      if (r <= 0) { rd = entry; break; }
    }

    const t = rand();
    const p = rd.curve.getPointAt(t);
    const tan = rd.curve.getTangentAt(t);
    const tl = Math.hypot(tan.x, tan.z) || 1;
    const tx = tan.x / tl;
    const tz = tan.z / tl;
    const nx = -tz;
    const nz = tx;

    const side = rand() < 0.5 ? 1 : -1;
    const frac = 0.22 + rand() * 0.5;
    const offset = rd.width / 2 + PV.kerbWidth + rd.paveWidth * frac;
    const x = p.x + nx * side * offset;
    const z = p.z + nz * side * offset;

    // Mostly facing the road; some facing along pavement
    let yaw;
    if (rand() < (C.faceRoadChance ?? 0.7)) {
      yaw = Math.atan2(-nx * side, -nz * side);
    } else {
      yaw = rand() * Math.PI * 2;
    }

    const tIdx = pickWeighted(rand, templateWeights);
    const tpl = templates[tIdx];
    const hScale = C.heightScaleRange[0] + rand() * (C.heightScaleRange[1] - C.heightScaleRange[0]);
    const rimIdx = pickWeighted(rand, rimWeights);
    const suspicious = (i % C.suspiciousEvery === 0);

    people.push({ x, z, yaw, tIdx, hScale, rimIdx, suspicious });
    perTemplateCount[tIdx]++;

    rimPositions[rimIdx].push(x, baseY + tpl.height * hScale * 0.55, z);

    if (suspicious) {
      suspiciousPeople.push({ x, z });
    }
  }

  const darkMat = new THREE.MeshStandardMaterial({
    color: C.color,
    roughness: 0.95,
    metalness: 0.0,
    flatShading: true
  });

  const dummy = new THREE.Object3D();

  templates.forEach((tpl, tIdx) => {
    const n = perTemplateCount[tIdx];
    if (n === 0) return;
    const mesh = new THREE.InstancedMesh(tpl.geo, darkMat, n);
    mesh.name = `Crowd_${tpl.name}`;
    mesh.frustumCulled = false;

    let k = 0;
    for (const person of people) {
      if (person.tIdx !== tIdx) continue;
      dummy.position.set(person.x, baseY, person.z);
      dummy.rotation.set(0, person.yaw, 0);
      dummy.scale.setScalar(person.hScale);
      dummy.updateMatrix();
      mesh.setMatrixAt(k++, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
  });

  // Long outward shadows
  const shadowGeo = new THREE.PlaneGeometry(1, 1);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: C.shadowColor,
    transparent: true,
    opacity: C.shadowOpacity,
    depthWrite: false
  });
  const shadows = new THREE.InstancedMesh(shadowGeo, shadowMat, count);
  shadows.name = 'Crowd_Shadows';
  shadows.frustumCulled = false;

  // Recompute outward direction for each person for shadow orientation
  // Approximate: use yaw-independent outward = away from road. We stored x,z only,
  // so derive shadow dir from facing (opposite of yaw direction when facing road).
  people.forEach((person, i) => {
    const outX = -Math.sin(person.yaw);
    const outZ = -Math.cos(person.yaw);
    const len = C.shadowLength;
    dummy.position.set(
      person.x + outX * (len * 0.5),
      baseY + 0.015,
      person.z + outZ * (len * 0.5)
    );
    dummy.rotation.set(0, Math.atan2(outX, outZ), 0);
    dummy.scale.set(C.shadowWidth, 1, len);
    dummy.updateMatrix();
    shadows.setMatrixAt(i, dummy.matrix);
  });
  shadows.instanceMatrix.needsUpdate = true;
  group.add(shadows);

  // Rim-light glow points per rim colour
  const glowTex = makeGlowTexture();
  const rimMaterials = [];
  rimColors.forEach((col, idx) => {
    const arr = rimPositions[idx];
    if (!arr || arr.length === 0) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    const mat = new THREE.PointsMaterial({
      size: C.rimPointSize,
      map: glowTex,
      color: col,
      transparent: true,
      opacity: C.rimOpacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: false
    });
    const pts = new THREE.Points(geo, mat);
    pts.name = `Crowd_Rim_${idx}`;
    pts.frustumCulled = false;
    group.add(pts);
    rimMaterials.push(mat);
  });

  function update(time = 0) {
    for (let i = 0; i < rimMaterials.length; i++) {
      rimMaterials[i].opacity = C.rimOpacity * (0.82 + 0.18 * Math.sin(time * 1.3 + i * 1.7));
    }
  }

  return { group, update, suspiciousPeople, count };
}