// www/js/world/createGardenPalms.js
// Paradisio-3D — G14: the Director's palm.
// One low-poly palm design, built once as a single vertex-coloured geometry and instanced:
//   - a chunky, slightly S-curved trunk of triangular facets (olive / lime / khaki / grey-blue,
//     warm browns under the crown) with a flared foot
//   - a full crown of serrated fronds: steep lime fronds on top, spreading mid fronds, deep
//     green / teal droopers, and a young upright ring in the heart of the crown. Every lobe is
//     a little folded trapezoid of two triangles, bright at its outer edge, deeper at the rib.
// The palm is planted in rows along the Garden City boulevards, The Green ring and the four city
// axes. Everything is one InstancedMesh: one draw call for the whole grove.

import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

const TAU = Math.PI * 2;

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

// ---- palette (sampled from the design reference) ---------------------------
const TRUNK_BASE = ['#c9d153', '#b3c04a', '#a9b23e', '#8f9a45', '#7eb72b', '#65711d', '#7a9c84', '#4f6e51', '#3e5030'];
const TRUNK_MID  = ['#979039', '#7eb72b', '#65711d', '#4f6e51', '#7a9c84', '#c9d153', '#8f9a45', '#3e5030'];
const TRUNK_TOP  = ['#6d5a2a', '#7a5a2c', '#5c4423', '#4f5a1e', '#3e5030', '#65711d', '#6a4a24'];
const CROWN_STALK = ['#6b4a22', '#7a5a2c', '#5c3d1c', '#4a3a1e'];

const TONE_LIME = ['#a9da26', '#b3e469', '#c6f58f', '#d9f94a', '#e8fb74', '#f2fe82'];
const TONE_MID  = ['#487b07', '#71ab28', '#82c059', '#9ade9a', '#a9da26', '#c6f58f'];
const TONE_DEEP = ['#1f5617', '#2f6b2a', '#3a8051', '#487b07', '#4f8f3a', '#5f9e4a'];
const TONE_TEAL = ['#1f5617', '#2f6b5a', '#3a8051', '#4f9a8a', '#71ab28', '#9ade9a'];

const TRUNK_H = 11.4;      // height of the crown seat above the foot
const TRUNK_SEG = 6;       // sides of the trunk
const TRUNK_ROWS = 8;      // rings of vertices up the trunk
const CROWN_Y = TRUNK_H + 0.2;

// ---- triangle soup builder with flat per-corner colour -----------------------
function makeBuilder() {
  const pos = [];
  const col = [];
  const c = new THREE.Color();
  function rgb(hex, mul) {
    c.set(hex);
    const m = mul === undefined ? 1 : mul;
    return [Math.min(1, c.r * m), Math.min(1, c.g * m), Math.min(1, c.b * m)];
  }
  return {
    rgb,
    tri(a, b, d, ca, cb, cc) {
      pos.push(a[0], a[1], a[2], b[0], b[1], b[2], d[0], d[1], d[2]);
      col.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]);
    },
    build() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();   // non-indexed -> one flat normal per face
      return g;
    },
    get triangles() { return pos.length / 9; }
  };
}

// ---- trunk: faceted, slightly S-curved, flared foot -------------------------
function addTrunk(B, rnd) {
  const H = TRUNK_H, SEG = TRUNK_SEG, ROWS = TRUNK_ROWS;
  const bendX = (t) => 0.95 * Math.sin((t - 0.05) * Math.PI * 1.2);
  const bendZ = (t) => 0.42 * (Math.sin(t * Math.PI * 1.45 + 0.35) - Math.sin(0.35));
  const radius = (t) => 0.57 + 0.24 * Math.pow(1 - t, 1.2) + 0.56 * Math.pow(Math.max(0, 1 - t * 4.6), 2);

  const rings = [];
  for (let j = 0; j < ROWS; j++) {
    const t = j / (ROWS - 1);
    const cx = bendX(t), cz = bendZ(t), rr = radius(t);
    const ring = [];
    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * TAU + (j % 2) * (Math.PI / SEG) * 0.6 + (rnd() - 0.5) * 0.22;
      const rad = rr * (1 + (rnd() - 0.5) * 0.30);
      const y = j === 0 ? 0 : t * H + (rnd() - 0.5) * (j === ROWS - 1 ? 0.45 : 1.1);
      ring.push([cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad]);
    }
    rings.push(ring);
  }

  for (let j = 0; j < ROWS - 1; j++) {
    const tMid = (j + 0.5) / (ROWS - 1);
    const pal = tMid < 0.24 ? TRUNK_BASE : (tMid < 0.76 ? TRUNK_MID : TRUNK_TOP);
    for (let i = 0; i < SEG; i++) {
      const A = rings[j][i], Bv = rings[j][(i + 1) % SEG];
      const C = rings[j + 1][(i + 1) % SEG], D = rings[j + 1][i];
      const c1 = B.rgb(pal[Math.floor(rnd() * pal.length)], 0.84 + rnd() * 0.30);
      const c2 = B.rgb(pal[Math.floor(rnd() * pal.length)], 0.84 + rnd() * 0.30);
      if ((i + j) % 2 === 0) { B.tri(A, Bv, C, c1, c1, c1); B.tri(A, C, D, c2, c2, c2); }
      else { B.tri(A, Bv, D, c1, c1, c1); B.tri(Bv, C, D, c2, c2, c2); }
    }
  }
  return { x: bendX(1), z: bendZ(1) };
}

// ---- warm brown crown stalk between trunk top and fronds --------------------
function addStalk(B, rnd, cx, cz) {
  const SEG = 5;
  const y0 = TRUNK_H - 0.35, r0 = 0.54, y1 = TRUNK_H + 1.25, r1 = 0.40;
  for (let i = 0; i < SEG; i++) {
    const a0 = (i / SEG) * TAU + 0.3, a1 = ((i + 1) / SEG) * TAU + 0.3;
    const A = [cx + Math.cos(a0) * r0, y0, cz + Math.sin(a0) * r0];
    const Bv = [cx + Math.cos(a1) * r0, y0, cz + Math.sin(a1) * r0];
    const C = [cx + Math.cos(a1) * r1, y1, cz + Math.sin(a1) * r1];
    const D = [cx + Math.cos(a0) * r1, y1, cz + Math.sin(a0) * r1];
    const c1 = B.rgb(CROWN_STALK[Math.floor(rnd() * CROWN_STALK.length)], 0.86 + rnd() * 0.28);
    const c2 = B.rgb(CROWN_STALK[Math.floor(rnd() * CROWN_STALK.length)], 0.86 + rnd() * 0.28);
    B.tri(A, Bv, C, c1, c1, c1);
    B.tri(A, C, D, c2, c2, c2);
  }
}

// ---- one frond: spine curve + a sawtooth blade of folded lobes ---------------
// The blade is a continuous strip around the spine (inner ~44% of the half-width); the
// lobes are little trapezoids of two triangles sitting on that strip's outer edge, so the
// notch between two lobes is a narrow V cut about half-way into the blade.
// Cost: 2*Kb (strip) + 4*K (lobes) triangles per frond.
const BLADE_INNER = 0.44;

function addFrond(B, rnd, cx, cz, f) {
  const { yaw, R, y0, lift, droop, W, K, Kb, roll, edgeDrop, tone } = f;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  // lateral unit vector: local (0, sin(roll), cos(roll)) rotated about Y by yaw
  const latX = Math.cos(roll) * sy, latY = Math.sin(roll), latZ = Math.cos(roll) * cy;
  const r0 = 0.28;
  const at = (t, lat) => {
    const rr = r0 + (R - r0) * t;
    const yy = y0 + lift * t - droop * t * t;
    const drop = edgeDrop * Math.abs(lat);
    return [cx + rr * cy + latX * lat, CROWN_Y + yy + latY * lat - drop, cz - rr * sy + latZ * lat];
  };
  const width = (t) => {
    const c = Math.max(0, Math.min(1, t));
    return W * Math.pow(Math.sin(Math.PI * Math.pow(c, 0.78)), 0.70);
  };
  const toneAt = (u) => tone[Math.min(tone.length - 1, Math.max(0, Math.floor(u * tone.length)))];

  // centre strip: coarse quads around the spine
  for (let kb = 0; kb < Kb; kb++) {
    const t0 = kb / Kb, t1 = (kb + 1) / Kb;
    const i0 = width(t0) * BLADE_INNER, i1 = width(t1) * BLADE_INNER;
    const L0 = at(t0, -i0), R0 = at(t0, i0), L1 = at(t1, -i1), R1 = at(t1, i1);
    const hex = toneAt(0.30 + 0.45 * (kb + 0.5) / Kb);
    const cRib = B.rgb(hex, 0.80 + rnd() * 0.10);
    const cMid = B.rgb(hex, 0.92 + rnd() * 0.10);
    B.tri(L0, R0, R1, cRib, cRib, cMid);
    B.tri(L0, R1, L1, cRib, cMid, cRib);
  }

  // lobes: folded trapezoids, one per side per station
  for (let k = 0; k < K; k++) {
    const t0 = k / K, t1 = (k + 1) / K;
    const i0 = width(t0) * BLADE_INNER, i1 = width(t1) * BLADE_INNER;
    const tg0 = t0 + 0.11 * (t1 - t0), tg1 = t1 - 0.11 * (t1 - t0);
    const hex = toneAt(0.22 + 0.78 * ((k + rnd()) / K));
    for (const s of [-1, 1]) {
      const A0 = at(t0, s * i0), A1 = at(t1, s * i1);
      const T0 = at(tg0, s * width(tg0) * (0.96 + rnd() * 0.08));
      const T1 = at(tg1, s * width(tg1) * (0.96 + rnd() * 0.08));
      // rib side a touch deeper, outer lip brighter — the fold reads as two facets
      const cRib = B.rgb(hex, 0.86 + rnd() * 0.08);
      const cLip = B.rgb(hex, 1.00 + rnd() * 0.10);
      const cLip2 = B.rgb(hex, 0.94 + rnd() * 0.10);
      B.tri(A0, A1, T1, cRib, cRib, cLip);
      B.tri(A0, T1, T0, cRib, cLip, cLip2);
    }
  }
}

function addCrown(B, rnd, cx, cz) {
  const fronds = [];
  // tier 1 — crown top: 5 steep arching fronds that make the dome (mostly lime)
  for (let i = 0; i < 5; i++) fronds.push({
    yaw: 0.30 + i * TAU / 5 + (rnd() - 0.5) * 0.40,
    R: 6.8 + rnd() * 1.2, y0: 0.70 + rnd() * 0.30, lift: 11.0 + rnd() * 1.6, droop: 9.8 + rnd() * 1.2,
    W: 2.30 + rnd() * 0.35, K: 5, Kb: 2, roll: (rnd() - 0.5) * 1.0, edgeDrop: 0.24,
    tone: rnd() < 0.65 ? TONE_LIME : TONE_MID
  });
  // tier 2 — upper-mid: 5 spreading fronds
  for (let i = 0; i < 5; i++) fronds.push({
    yaw: 0.08 + i * TAU / 5 + (rnd() - 0.5) * 0.32,
    R: 7.8 + rnd() * 1.2, y0: 0.45 + rnd() * 0.25, lift: 5.5 + rnd() * 1.0, droop: 6.2 + rnd() * 1.0,
    W: 2.55 + rnd() * 0.35, K: 5, Kb: 2, roll: (rnd() - 0.5) * 1.7, edgeDrop: 0.30,
    tone: rnd() < 0.5 ? TONE_LIME : TONE_MID
  });
  // tier 3 — low droopers: 4 fronds hanging below the hub, closer to the trunk
  for (let i = 0; i < 4; i++) fronds.push({
    yaw: 0.42 + i * TAU / 4 + (rnd() - 0.5) * 0.30,
    R: 5.2 + rnd() * 1.0, y0: 0.15 + rnd() * 0.25, lift: 2.2 + rnd() * 1.2, droop: 8.2 + rnd() * 1.4,
    W: 2.15 + rnd() * 0.35, K: 5, Kb: 2, roll: (rnd() - 0.5) * 1.9, edgeDrop: 0.34,
    tone: rnd() < 0.5 ? TONE_DEEP : TONE_TEAL
  });
  // tier 4 — young upright ring in the heart of the crown
  for (let i = 0; i < 2; i++) fronds.push({
    yaw: 0.85 + i * TAU / 2 + (rnd() - 0.5) * 0.4,
    R: 3.5 + rnd() * 0.9, y0: 0.75 + rnd() * 0.2, lift: 5.8 + rnd() * 1.2, droop: 4.6 + rnd() * 0.8,
    W: 1.40 + rnd() * 0.25, K: 4, Kb: 2, roll: (rnd() - 0.5) * 1.0, edgeDrop: 0.22, tone: TONE_LIME
  });
  for (const f of fronds) addFrond(B, rnd, cx, cz, f);
  return fronds.length;
}

// ---- the whole palm as one geometry ------------------------------------------
export function buildPalmGeometry(seed) {
  const rnd = mulberry32((seed === undefined ? 0x50414c4d : seed) >>> 0);
  const B = makeBuilder();
  const top = addTrunk(B, rnd);
  addStalk(B, rnd, top.x, top.z);
  const fronds = addCrown(B, rnd, top.x, top.z);
  const geo = B.build();
  geo.userData = { triangles: B.triangles, fronds };
  return geo;
}

// ---- placement helpers ---------------------------------------------------------
function buildPath(points, closed) {
  const n = points.length;
  const segs = closed ? n : n - 1;
  const cum = new Float32Array(segs + 1);
  for (let i = 0; i < segs; i++) {
    const a = points[i], b = points[(i + 1) % n];
    cum[i + 1] = cum[i] + Math.hypot(b[0] - a[0], b[2] - a[2]);
  }
  const total = cum[segs];
  return {
    total,
    at(s, out) {
      if (closed) s = ((s % total) + total) % total;
      else s = Math.max(0, Math.min(total - 0.001, s));
      let lo = 0, hi = segs - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid - 1; }
      const a = points[lo], b = points[(lo + 1) % n];
      const d = cum[lo + 1] - cum[lo] || 1;
      const t = (s - cum[lo]) / d;
      let tx = b[0] - a[0], tz = b[2] - a[2];
      const tl = Math.hypot(tx, tz) || 1;
      out.x = a[0] + (b[0] - a[0]) * t;
      out.y = a[1] + (b[1] - a[1]) * t;
      out.z = a[2] + (b[2] - a[2]) * t;
      out.tx = tx / tl; out.tz = tz / tl;
    }
  };
}

// spacing (m) of the palm rows per road id; both sides of the road
const RING_SPACING = { ring_1: 78, ring_2: 290, ring_3: 330, ring_4: 380, ring_5: 420 };
const AXIS_SPACING = 220;
const PALM_OFFSET_EXTRA = 7.5;   // beyond the road edge

export function createGardenPalms(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenPalms';

  const topY = GARDEN.plainTopY;
  const rng = mulberry32((gardenWorld.seed ^ 0x50414c4d) >>> 0);
  const geo = buildPalmGeometry();
  const dummy = new THREE.Object3D();
  const sample = { x: 0, y: 0, z: 0, tx: 0, tz: 0 };

  const towers = gardenWorld.gardenCity.towers;
  const nearTower = (x, z, r) => towers.some((t) => (t.x - x) * (t.x - x) + (t.z - z) * (t.z - z) < r * r);
  const gc = gardenWorld.gardenCity.centre;

  const palms = [];
  function plant(x, z) {
    if (nearTower(x, z, 40)) return;
    palms.push({ x, z });
  }

  for (const rd of gardenWorld.roads) {
    if (rd.type === 'ring') {
      const spacing = RING_SPACING[rd.id];
      if (!spacing) continue;
      const path = buildPath(rd.points, !!rd.closed);
      const off = rd.width / 2 + PALM_OFFSET_EXTRA;
      const phase = rng() * spacing;
      for (let s = phase; s < path.total; s += spacing) {
        path.at(s, sample);
        const nx = -sample.tz, nz = sample.tx;
        plant(sample.x + nx * off, sample.z + nz * off);
        plant(sample.x - nx * off, sample.z - nz * off);
      }
    } else if (rd.type === 'axis') {
      // the four city axes: palm rows from Ring 1 out to Ring 5
      const path = buildPath(rd.points, false);
      const off = rd.width / 2 + PALM_OFFSET_EXTRA;
      const phase = rng() * AXIS_SPACING;
      for (let s = phase; s < path.total; s += AXIS_SPACING) {
        path.at(s, sample);
        const dr = Math.hypot(sample.x - gc.x, sample.z - gc.z);
        if (dr < 210 || dr > 1300) continue;
        const nx = -sample.tz, nz = sample.tx;
        plant(sample.x + nx * off, sample.z + nz * off);
        plant(sample.x - nx * off, sample.z - nz * off);
      }
    }
  }

  const count = palms.length;
  if (count === 0) return { group, update: () => {}, palmCount: 0 };

  // night look: vertex-coloured and moonlit, with a soft self-glow so the lime still reads
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.0,
    side: THREE.DoubleSide,
    flatShading: true,
    emissive: 0x2c5a20,
    emissiveIntensity: 0.55
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.name = 'Garden_Palms';
  mesh.frustumCulled = false;

  const tint = new THREE.Color();
  palms.forEach((p, i) => {
    const s = 0.86 + rng() * 0.30;
    const hs = 0.92 + rng() * 0.20;
    dummy.position.set(p.x, topY + 0.02, p.z);
    dummy.rotation.set((rng() - 0.5) * 0.07, rng() * TAU, (rng() - 0.5) * 0.07);
    dummy.scale.set(s, s * hs, s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    const t = 0.84 + rng() * 0.24;
    tint.setRGB(t, t, t * 0.96);
    mesh.setColorAt(i, tint);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  group.add(mesh);

  function update() {}

  group.userData.palms = count;
  group.userData.trianglesPerPalm = geo.userData.triangles;
  group.userData.update = update;
  return { group, update, palmCount: count };
}
