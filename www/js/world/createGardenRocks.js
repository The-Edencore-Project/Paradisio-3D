// www/js/world/createGardenRocks.js
// Paradisio-3D — G15: coastal slate rock clusters.
// Huge piles of angular blue-grey slate boulders, built from the Director's rock study:
// faceted blocks with pale moonlit tops and deep shadowed bases — NO lichen, NO snow,
// just plain slate. Each cluster is a small pile: one hero boulder, two shoulders, a
// crown rock behind, a few fillers at the front and loose chips / pebbles spilling
// seaward. Four seeded variants, one InstancedMesh per variant (4 draw calls).
//
// Placement: the clusters frame the coastline's remaining hard corners after the G15
// coast smoothing — every cove mouth gets a rock gate either side of the jetty, and the
// two saddle notches at the north / south piers get a gate either side of the pier.
// Each site is pushed seaward just enough to clear the coastal ring road.

import * as THREE from 'three';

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

// ---- slate palette: deep shadow base -> pale moonlit top --------------------
const C_DEEP = new THREE.Color('#28303c');
const C_DARK = new THREE.Color('#434d5d');
const C_MID = new THREE.Color('#727e8e');
const C_LIGHT = new THREE.Color('#b0bbc8');
const C_TOP = new THREE.Color('#eef2f7');

// icosahedron seeds: detail 0 (12 shared verts, 20 faces) and detail 1 (42 verts, 80 faces)
function makeIco(detail) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const pos = g.attributes.position;
  const verts = [];
  const map = new Map();
  const faces = [];
  for (let f = 0; f < pos.count; f += 3) {
    const tri = [];
    for (let k = 0; k < 3; k++) {
      const x = pos.getX(f + k), y = pos.getY(f + k), z = pos.getZ(f + k);
      const key = Math.round(x * 1000) + ',' + Math.round(y * 1000) + ',' + Math.round(z * 1000);
      let id = map.get(key);
      if (id === undefined) { id = verts.length; map.set(key, id); verts.push([x, y, z]); }
      tri.push(id);
    }
    faces.push(tri);
  }
  g.dispose();
  return { verts, faces };
}
const ICO = [makeIco(0), makeIco(1)];

const _c = new THREE.Color();

// one faceted slate boulder: jittered icosahedron, non-uniform, rotated, flat-coloured per face
function addBoulder(acc, rnd, b) {
  const jit = b.jitter === undefined ? 0.55 : b.jitter;
  const ico = ICO[b.detail || 0];
  const local = ico.verts.map((v) => {
    const f = 1 + (rnd() - 0.5) * jit;
    const ex = 1 + (rnd() - 0.5) * 0.16;
    return [v[0] * f * ex * b.rx, v[1] * f * b.ry, v[2] * f * (2 - ex) * b.rz];
  });
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(b.pitch, b.yaw, b.roll, 'YXZ'));
  const e = m.elements;
  const w = local.map((v) => [
    e[0] * v[0] + e[4] * v[1] + e[8] * v[2] + b.x,
    e[1] * v[0] + e[5] * v[1] + e[9] * v[2] + b.y,
    e[2] * v[0] + e[6] * v[1] + e[10] * v[2] + b.z
  ]);
  for (const [i0, i1, i2] of ico.faces) {
    const A = w[i0], B = w[i1], D = w[i2];
    const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
    const vx = D[0] - A[0], vy = D[1] - A[1], vz = D[2] - A[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    // face tone: how much it faces the sky and a high moonlit quarter, plus seeded noise
    const sun = Math.max(0, -0.30 * nx + 0.80 * ny + 0.52 * nz);
    let t = 0.44 + 0.30 * ny + 0.34 * sun + (rnd() - 0.5) * 0.24;
    t = Math.max(0, Math.min(1, t));
    if (t > 0.80) _c.copy(C_LIGHT).lerp(C_TOP, (t - 0.80) / 0.20);
    else if (t > 0.60) _c.copy(C_MID).lerp(C_LIGHT, (t - 0.60) / 0.20);
    else if (t > 0.32) _c.copy(C_DARK).lerp(C_MID, (t - 0.32) / 0.28);
    else _c.copy(C_DEEP).lerp(C_DARK, t / 0.32);
    const j = 0.88 + rnd() * 0.24;
    acc.pos.push(A[0], A[1], A[2], B[0], B[1], B[2], D[0], D[1], D[2]);
    acc.col.push(_c.r * j, _c.g * j, _c.b * j, _c.r * j, _c.g * j, _c.b * j, _c.r * j, _c.g * j, _c.b * j);
  }
}

// one cluster variant, in metres. Local frame: +x / -x along the shore, +z seaward, -z inland.
// Nominal footprint: half-width ~90 m, 95 m seaward, 76 m inland, up to ~85 m tall.
export function buildClusterGeometry(seed) {
  const rnd = mulberry32((seed === undefined ? 0x524f434b : seed) >>> 0);
  const acc = { pos: [], col: [] };
  const R = (a, b) => a + rnd() * (b - a);

  function rock(dx, dz, s, yf, opts) {
    const o = opts || {};
    const rx = s * (0.9 + rnd() * 0.24);
    const ry = s * (o.tall ? 1.18 + rnd() * 0.34 : 0.84 + rnd() * 0.28);
    const rz = s * (0.9 + rnd() * 0.24);
    addBoulder(acc, rnd, {
      x: dx, y: s * yf, z: dz, rx, ry, rz,
      yaw: rnd() * TAU,
      pitch: (rnd() - 0.5) * 0.42,
      roll: (rnd() - 0.5) * 0.42,
      jitter: o.jitter === undefined ? 0.56 : o.jitter,
      detail: o.detail || 0
    });
  }

  // 1. hero boulder — the tall centre of the pile
  rock(R(-8, 8), R(-16, -4), R(46, 56), 0.50, { tall: true, detail: 1, jitter: 0.42 });
  // 2-3. shoulders either side
  rock(R(30, 46), R(-8, 10), R(30, 40), 0.40, { detail: 1, jitter: 0.44 });
  rock(-R(30, 46), R(-2, 14), R(30, 40), 0.40, { detail: 1, jitter: 0.44 });
  // 4. crown rock behind the hero
  rock(R(-18, 12), -R(24, 40), R(26, 36), 0.60, { tall: true, detail: 1, jitter: 0.42 });
  // 5-6. front fillers either side
  rock(-R(16, 38), R(24, 44), R(20, 30), 0.34);
  rock(R(16, 38), R(24, 44), R(18, 28), 0.34);
  // 7. low filler in front of the hero
  rock(R(-14, 14), R(8, 26), R(18, 26), 0.36);
  // 8-10. loose chips at the foot
  for (let i = 0; i < 3; i++) rock(R(-60, 60), R(28, 72), R(8, 16), 0.30, { jitter: 0.45 });
  // 11-15. pebbles spilling seaward
  for (let i = 0; i < 5; i++) rock(R(-72, 72), R(34, 86), R(4, 9), 0.30, { jitter: 0.45 });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(acc.pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(acc.col, 3));
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.userData = { triangles: acc.pos.length / 9 };
  return geo;
}

// ---- coast helpers --------------------------------------------------------------
function makeCoast(poly) {
  const n = poly.length;
  const cum = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n];
    cum[i + 1] = cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  const total = cum[n];
  return {
    n, total, cum,
    pointAt(s) {
      s = ((s % total) + total) % total;
      let lo = 0, hi = n;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid; }
      const a = poly[lo], b = poly[(lo + 1) % n];
      const t = (s - cum[lo]) / ((cum[lo + 1] - cum[lo]) || 1);
      return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t };
    },
    nearestIndex(x, z) {
      let bi = 0, bd = Infinity;
      for (let i = 0; i < n; i++) {
        const d = (poly[i][0] - x) * (poly[i][0] - x) + (poly[i][1] - z) * (poly[i][1] - z);
        if (d < bd) { bd = d; bi = i; }
      }
      return bi;
    },
    turnDeg(i) {
      const a = poly[(i - 1 + n) % n], b = poly[i], c = poly[(i + 1) % n];
      const v1x = b[0] - a[0], v1z = b[1] - a[1], v2x = c[0] - b[0], v2z = c[1] - b[1];
      const l1 = Math.hypot(v1x, v1z) || 1, l2 = Math.hypot(v2x, v2z) || 1;
      const cs = Math.max(-1, Math.min(1, (v1x * v2x + v1z * v2z) / (l1 * l2)));
      return (Math.acos(cs) * 180) / Math.PI;
    }
  };
}

// distance from (x, z) to a polyline of [x, z] pairs
function distToPolyline(x, z, pts, closed) {
  const n = pts.length;
  const segs = closed ? n : n - 1;
  let best = Infinity;
  for (let i = 0; i < segs; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const vx = b[0] - a[0], vz = b[1] - a[1];
    const L = vx * vx + vz * vz || 1;
    let t = ((x - a[0]) * vx + (z - a[1]) * vz) / L;
    t = t < 0 ? 0 : (t > 1 ? 1 : t);
    const dx = x - (a[0] + vx * t), dz = z - (a[1] + vz * t);
    const d = dx * dx + dz * dz;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

// ---- placement --------------------------------------------------------------------
const VARIANT_COUNT = 4;
const VARIANT_SEEDS = [0x524b0001, 0x524b0002, 0x524b0003, 0x524b0004];
const HALF_WIDTH = 92;    // nominal along-shore half width at scale 1 (m)
const RADIUS = 98;        // conservative footprint radius at scale 1 (m)

export function createGardenRocks(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenRocks';

  const C = makeCoast(gardenWorld.coast.polygon);
  const road = gardenWorld.roads.find((r) => r.id === 'coastal_ring');
  const roadPts = road.points.map((p) => [p[0], p[2]]);
  const roadHalf = road.width / 2;
  const jettySegs = gardenWorld.jetties.map((j) => [[j.x0, j.z0], [j.x1, j.z1]]);
  const pierSegs = gardenWorld.piers.map((p) => [[p.root[0], p.root[1]], [p.tip[0], p.tip[1]]]);

  const rng = mulberry32((gardenWorld.seed ^ 0x524f434b) >>> 0);
  const sites = [];

  // clearance of a cluster centre (x, z) against road / jetties / piers. R = footprint radius.
  function fits(x, z, R) {
    if (distToPolyline(x, z, roadPts, true) - roadHalf < R + 8) return false;
    for (const j of jettySegs) if (distToPolyline(x, z, j, false) < R * 0.92 + 4) return false;
    for (const p of pierSegs) if (distToPolyline(x, z, p, false) < R + 10) return false;
    return true;
  }

  // try to seat a cluster of scale k at the coast anchor, pushed seaward until it clears
  function seat(anchor, k, R) {
    const r = Math.hypot(anchor.x, anchor.z) || 1;
    const ux = anchor.x / r, uz = anchor.z / r;
    for (let d = 0.16 * R; d <= 1.35 * R; d += 2) {
      const x = anchor.x + ux * d, z = anchor.z + uz * d;
      if (fits(x, z, R)) return { x, z, k, ux, uz };
    }
    return null;
  }

  // fallback seat: walk along the shore from the vertex and push the rock seaward
  function seatCoast(vertexIndex, sgn, k, R, maxArc) {
    for (let arc = 0; arc <= maxArc; arc += 12) {
      const p = C.pointAt(C.cum[vertexIndex] + sgn * arc);
      const res = seat(p, k, R);
      if (res) return res;
    }
    return null;
  }

  // A pair of rock gates flanking a channel: each rock sits beside the mouth, offset
  // sideways from the channel axis by (half width + gap) so the channel stays open, and
  // nudged along the axis until it clears the road. If that finds no room (tight coves,
  // the saddle notches at the pier roots) the rock falls back to a seat along the shore.
  // ax, az: the mouth point on the channel axis; dirX, dirZ: unit direction pointing seaward.
  function gate(vertexIndex, ax, az, dirX, dirZ, gapMin, gapRange, kMax, kMin, maxArc) {
    const lx = -dirZ, lz = dirX;   // lateral (along the shore)
    const baseYaw = Math.atan2(dirX, dirZ);
    for (const sgn of [1, -1]) {
      let placed = null;
      const gap = gapMin + rng() * gapRange;
      const sx = 0.94 + rng() * 0.14, sy = 0.92 + rng() * 0.18, sz = 0.94 + rng() * 0.14;
      const sMax = Math.max(sx, sz);
      const k0 = kMax - rng() * 0.16;
      for (let k = k0; k >= kMin - 1e-6 && !placed; k -= 0.05) {
        const R = RADIUS * k * sMax;
        const lat = HALF_WIDTH * k * sMax + gap;
        for (const along of [0.12 * R, 0.0, 0.30 * R, 0.50 * R, 0.75 * R, 1.0 * R, 1.25 * R, -0.12 * R, -0.25 * R, -0.5 * R, -0.75 * R, -1.0 * R]) {
          const x = ax + sgn * lx * lat + dirX * along;
          const z = az + sgn * lz * lat + dirZ * along;
          if (fits(x, z, R)) { placed = { x, z, k, yaw: baseYaw }; break; }
        }
        if (!placed) {
          const res = seatCoast(vertexIndex, sgn, k, R, maxArc);
          if (res) placed = { x: res.x, z: res.z, k, yaw: Math.atan2(res.ux, res.uz) };
        }
      }
      if (placed) {
        sites.push({
          x: placed.x, z: placed.z, k: placed.k,
          yaw: placed.yaw + (rng() - 0.5) * 0.24,
          sx, sy, sz,
          tint: 0.90 + rng() * 0.18,
          variant: Math.floor(rng() * VARIANT_COUNT)
        });
      }
    }
  }

  // 1. every cove mouth: a rock gate either side of the jetty channel
  for (const cove of gardenWorld.coves) {
    const mx = cove.mouth[0], mz = cove.mouth[1];
    const r = Math.hypot(mx, mz) || 1;
    const ci = C.nearestIndex(mx, mz);
    gate(ci, mx, mz, mx / r, mz / r, 12, 8, 1.30, 0.55, 160);
  }

  // 2. the two saddle notches where the lobes meet — rock gates at the N / S pier roots
  for (const pier of gardenWorld.piers) {
    const ci = C.nearestIndex(pier.root[0], pier.root[1]);
    if (C.turnDeg(ci) < 30) continue;
    const dx = pier.tip[0] - pier.root[0], dz = pier.tip[1] - pier.root[1];
    const l = Math.hypot(dx, dz) || 1;
    gate(ci, pier.root[0], pier.root[1], dx / l, dz / l, 18, 8, 1.12, 0.70, 360);
  }

  const rockCount = sites.length;
  if (rockCount === 0) return { group, update: () => {}, rockCount: 0, trianglesPerCluster: 0, sites };

  // ---- build the variants and instance them --------------------------------------
  const variants = VARIANT_SEEDS.map((s) => buildClusterGeometry(s));
  const buckets = variants.map(() => []);
  for (const s of sites) buckets[s.variant].push(s);

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.93,
    metalness: 0.0,
    emissive: 0x1c2530,
    emissiveIntensity: 0.34
  });

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  variants.forEach((geo, vi) => {
    const list = buckets[vi];
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    mesh.name = 'Garden_Rocks_' + (vi + 1);
    mesh.frustumCulled = false;
    list.forEach((s, i) => {
      dummy.position.set(s.x, 0, s.z);
      dummy.rotation.set(0, s.yaw, 0);
      dummy.scale.set(s.k * s.sx, s.k * s.sy, s.k * s.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      tint.setRGB(s.tint, s.tint, s.tint);
      mesh.setColorAt(i, tint);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
  });

  const update = () => {};
  group.userData.rocks = rockCount;
  group.userData.trianglesPerCluster = variants[0].userData.triangles;
  group.userData.update = update;
  return { group, update, rockCount, trianglesPerCluster: variants[0].userData.triangles, sites };
}
