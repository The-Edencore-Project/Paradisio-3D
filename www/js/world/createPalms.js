import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';
import { paintGeo, mergeGeos } from './mergeGeometry.js';

// ---------------------------------------------------------------------------
// PARADISIO PALMS — PHASE 1 EXPERIMENT
//
// Five low-poly palm designs live side by side so they can be judged in-game.
// Every palm is one instance of one of five merged, vertex-coloured meshes
// (one draw call per design). No near/far LOD swap any more — the whole palm
// is cheap enough to draw everywhere.
//
// After the winner is chosen, delete the other four builders and their entries
// in VARIANTS.
// ---------------------------------------------------------------------------

const TRUNK = '#3b2f24';

// Small deterministic hash -> 0..1, so a given index always looks the same.
function rand01(n) {
  let x = (n + 1) * 374761393;
  x = (x ^ (x >>> 13)) * 1274126177;
  x = x ^ (x >>> 16);
  return (x >>> 0) / 4294967296;
}

// Rotate a point around Y by yaw, then lift it to crownY.
function pt(x, y, z, yaw, crownY) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return [x * c + z * s, y + crownY, -x * s + z * c];
}

// One triangle with its own colour per corner.
function triGeo(a, b, c, colours) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c]), 3));
  g.setIndex([0, 1, 2]);
  g.computeVertexNormals();
  paintPerVertex(g, colours);
  return g;
}

// One quad (two triangles) with a colour per corner.
function quadGeo(a, b, c, d, colours) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c, ...d]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  paintPerVertex(g, colours);
  return g;
}

function paintPerVertex(g, colours) {
  const count = g.attributes.position.count;
  const arr = new Float32Array(count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < count; i++) {
    col.set(colours[i]);
    arr[i * 3] = col.r;
    arr[i * 3 + 1] = col.g;
    arr[i * 3 + 2] = col.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}

// Tapered 5-sided trunk, open ended: 10 triangles.
function trunkGeo(height) {
  const g = new THREE.CylinderGeometry(0.15, 0.42, height, 5, 1, true);
  g.translate(0, height / 2, 0);
  return paintGeo(g, TRUNK);
}

// A flat frond blade: a quad running from radius r0 (y0) to r1 (y1).
function blade(a, r0, r1, w0, w1, y0, y1, cInner, cOuter, crownY) {
  const baseL = pt(-w0, y0, r0, a, crownY);
  const baseR = pt(w0, y0, r0, a, crownY);
  const tipR = pt(w1, y1, r1, a, crownY);
  const tipL = pt(-w1, y1, r1, a, crownY);
  return quadGeo(baseL, baseR, tipR, tipL, [cInner, cInner, cOuter, cOuter]);
}

// A pointed spike leaf: one triangle from a base at r0 to a tip at r1.
function spike(a, r0, r1, w0, y0, y1, cBase, cTip, crownY) {
  const baseL = pt(-w0, y0, r0, a, crownY);
  const baseR = pt(w0, y0, r0, a, crownY);
  const tip = pt(0, y1, r1, a, crownY);
  return triGeo(baseL, baseR, tip, [cBase, cBase, cTip]);
}

// ---------------------------------------------------------------------------
// VARIANT 1 — CLASSIC FAN  (6 flat blades, drooping, light-to-dark greens)
// 10 trunk + 12 leaf = 22 triangles
// ---------------------------------------------------------------------------
function buildFan(height) {
  const parts = [trunkGeo(height)];
  const crownY = height - 0.2;
  const N = 6;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + 0.35;
    const lift = i % 2 === 0 ? 0.0 : -0.35;
    parts.push(blade(a, 0.12, 3.5, 0.18, 0.36, 0, -1.25 + lift, '#2f5226', '#79b04b', crownY));
  }
  return mergeGeos(parts);
}

// ---------------------------------------------------------------------------
// VARIANT 2 — LAYERED SPIKES  (two tiers of pointed blades, upright + drooping)
// 10 trunk + 6 + 5 = 21 triangles
// ---------------------------------------------------------------------------
function buildLayeredSpikes(height) {
  const parts = [trunkGeo(height)];
  const crownY = height - 0.15;

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.2;
    parts.push(spike(a, 0.1, 3.1, 0.27, 0.05, -1.15, '#2a4a21', '#5f9440', crownY));
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.75;
    parts.push(spike(a, 0.08, 2.15, 0.22, 0.3, 0.25, '#3d6b2c', '#9ccf62', crownY));
  }
  return mergeGeos(parts);
}

// ---------------------------------------------------------------------------
// VARIANT 3 — BLOCK SLABS  (5 wide rectangular leaf blocks, the cheap cube idea)
// 10 trunk + 10 leaf = 20 triangles
// ---------------------------------------------------------------------------
function buildBlockSlabs(height) {
  const parts = [trunkGeo(height)];
  const crownY = height - 0.2;
  const palette = [
    ['#35592a', '#5c8f3a'],
    ['#3d6a2c', '#4f8034'],
    ['#2f5226', '#6ea043'],
    ['#3a652d', '#55883a'],
    ['#2f5226', '#5c8f3a']
  ];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.5;
    const [dark, light] = palette[i];
    parts.push(blade(a, 0.18, 2.75, 0.52, 0.46, 0, -0.55 - (i % 2) * 0.25, dark, light, crownY));
  }
  return mergeGeos(parts);
}

// ---------------------------------------------------------------------------
// VARIANT 4 — TROPICAL DROOP  (6 fronds, each bent in two segments — arching)
// 10 trunk + 6 × 4 = 34 triangles
// ---------------------------------------------------------------------------
function buildTropicalDroop(height) {
  const parts = [trunkGeo(height)];
  const crownY = height - 0.15;
  const N = 6;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + 0.15;
    // inner half: rises gently outward
    parts.push(blade(a, 0.12, 1.55, 0.2, 0.44, 0, 0.18, '#2a4a21', '#4f8034', crownY));
    // outer half: arcs over and hangs down
    parts.push(blade(a, 1.55, 3.75, 0.44, 0.1, 0.18, -1.95, '#4f8034', '#8cc255', crownY));
  }
  return mergeGeos(parts);
}

// ---------------------------------------------------------------------------
// VARIANT 5 — SPIKY STYLISED  (9 single-triangle spikes, alternating up / out)
// 10 trunk + 9 = 19 triangles
// ---------------------------------------------------------------------------
function buildSpiky(height) {
  const parts = [trunkGeo(height)];
  const crownY = height - 0.15;
  const N = 9;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const up = i % 2 === 0;
    if (up) {
      parts.push(spike(a, 0.06, 2.35, 0.2, 0.25, 1.05, '#3d6b2c', '#a5d86a', crownY));
    } else {
      parts.push(spike(a, 0.1, 3.05, 0.24, 0.05, -1.05, '#2a4a21', '#6ea043', crownY));
    }
  }
  return mergeGeos(parts);
}

const VARIANTS = [
  { id: 1, name: 'Palm_V1_Fan', build: buildFan },
  { id: 2, name: 'Palm_V2_LayeredSpikes', build: buildLayeredSpikes },
  { id: 3, name: 'Palm_V3_BlockSlabs', build: buildBlockSlabs },
  { id: 4, name: 'Palm_V4_TropicalDroop', build: buildTropicalDroop },
  { id: 5, name: 'Palm_V5_Spiky', build: buildSpiky }
];

// ---------------------------------------------------------------------------

export function createPalms(worldData, topY) {
  const P = COCKPIT.palms;
  const R = COCKPIT.roads;
  const PV = COCKPIT.pavement;
  const group = new THREE.Group();
  group.name = 'Paradisio_Palms';

  const islandRadius = worldData.island.radiusX;
  const parkPalms = [];
  const roadPalms = [];

  function tryAddParkPalm(x, z, yaw, scale) {
    if (parkPalms.length >= P.parkMaxCount) return;
    if (Math.hypot(x, z) > islandRadius - P.islandMargin) return;
    parkPalms.push({ x, z, yaw, scale, isRoad: false });
  }

  function tryAddRoadPalm(x, z, yaw, scale) {
    if (parkPalms.length + roadPalms.length >= P.maxCount) return;
    if (Math.hypot(x, z) > islandRadius - P.islandMargin) return;
    roadPalms.push({ x, z, yaw, scale, isRoad: true });
  }

  // 1. parks first, so they always keep their palm rings
  (worldData.parks || []).forEach((park) => {
    P.parkRings.forEach((fr, ringIdx) => {
      const r = park.radius * fr;
      const circ = Math.PI * 2 * r;
      const count = Math.max(4, Math.round(circ / P.parkSpacing));
      for (let i = 0; i < count; i++) {
        // scatter: a little angular wobble and radius wobble per tree
        const seed = park.centre.x * 13.7 + park.centre.z * 7.3 + ringIdx * 31 + i * 5;
        const a = (i / count) * Math.PI * 2 + ringIdx * 0.4 + (rand01(seed) - 0.5) * 0.22;
        const rr = r * (0.92 + rand01(seed + 1) * 0.16);
        const x = park.centre.x + Math.cos(a) * rr;
        const z = park.centre.z + Math.sin(a) * rr;
        const yaw = a + Math.PI / 2 + (rand01(seed + 2) - 0.5) * 0.5;
        const scale = P.scaleMin + rand01(seed + 3) * P.scaleRange;
        tryAddParkPalm(x, z, yaw, scale);
      }
    });
  });

  // 2. road palms, aligned with the pavement strip
  const bothSides = new Set(P.bothSidesTypes);
  const palmTypes = new Set(P.palmRoadTypes);

  (worldData.roads || []).forEach((road, roadIdx) => {
    if (!palmTypes.has(road.type)) return;

    const roadWidth = R.widths[road.type] || road.width;
    const paveWidth = PV.widths[road.type] || 0;
    if (paveWidth <= 0) return;

    const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'centripetal');
    const len = curve.getLength();
    if (len < P.minRoadLength) return;

    const spacing = P.spacing[road.type] || 75;
    const offset = roadWidth / 2 + PV.kerbWidth + paveWidth * 0.48;
    const both = bothSides.has(road.type);
    let idx = 0;

    for (let d = spacing * 0.5; d < len; d += spacing) {
      if (parkPalms.length + roadPalms.length >= P.maxCount) break;

      const seed = roadIdx * 97 + idx * 11;
      // scatter: slide each palm along the road a little, and off the kerb line
      const dd = Math.min(len - 0.5, Math.max(0.5, d + (rand01(seed) - 0.5) * spacing * 0.4));
      const t = dd / len;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const nx = -tan.z;
      const nz = tan.x;
      const sides = both ? [1, -1] : [idx % 2 === 0 ? 1 : -1];

      for (const side of sides) {
        const lateral = offset + (rand01(seed + 3) - 0.5) * 0.5;
        const x = p.x + nx * lateral * side;
        const z = p.z + nz * lateral * side;
        const yaw = Math.atan2(tan.x, tan.z) + (rand01(seed + 5) - 0.5) * 0.6;
        const scale = P.scaleMin + rand01(seed + 7) * P.scaleRange;
        tryAddRoadPalm(x, z, yaw + (side > 0 ? 0 : Math.PI), scale);
      }
      idx++;
    }
  });

  const allPalms = [...parkPalms, ...roadPalms];
  if (allPalms.length === 0) return { group, update: () => {}, palmCount: 0, variantCounts: [0, 0, 0, 0, 0] };

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  // assign a variant to each palm — balanced and deterministic for a given world
  const buckets = VARIANTS.map(() => []);
  const palms = allPalms.map((p, i) => {
    const variant = Math.floor(rand01(i * 7 + 101) * VARIANTS.length) % VARIANTS.length;
    const palm = {
      x: p.x,
      z: p.z,
      baseY: p.isRoad ? topY + PV.pavementHeight + 0.01 : topY + 0.03,
      yaw: p.yaw,
      scale: p.scale,
      leanX: (rand01(i * 3 + 17) - 0.5) * 0.14,
      leanZ: (rand01(i * 5 + 29) - 0.5) * 0.14,
      heightScale: 0.9 + rand01(i * 11 + 43) * 0.26,
      tint: 0.86 + rand01(i * 13 + 61) * 0.28,
      variant
    };
    buckets[variant].push(palm);
    return palm;
  });

  // ---------- planters (road palms only) ----------
  if (roadPalms.length > 0) {
    const planterGeo = new THREE.CircleGeometry(P.planterRadius, 8);
    planterGeo.rotateX(-Math.PI / 2);
    const planterMat = new THREE.MeshStandardMaterial({
      color: P.planterColor,
      roughness: 1.0,
      side: THREE.DoubleSide
    });
    const planters = new THREE.InstancedMesh(planterGeo, planterMat, roadPalms.length);
    planters.name = 'Palm_Planters';
    planters.frustumCulled = false;

    let pi = 0;
    allPalms.forEach((p) => {
      if (!p.isRoad) return;
      dummy.position.set(p.x, topY + PV.pavementHeight + 0.015, p.z);
      dummy.rotation.set(0, p.yaw, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      planters.setMatrixAt(pi++, dummy.matrix);
    });
    planters.instanceMatrix.needsUpdate = true;
    group.add(planters);
  }

  // ---------- the five palm designs ----------
  const palmMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.0,
    side: THREE.DoubleSide
  });

  const variantCounts = [];

  VARIANTS.forEach((v, vi) => {
    const list = buckets[vi];
    variantCounts.push(list.length);
    if (list.length === 0) return;

    const mesh = new THREE.InstancedMesh(v.build(P.trunkHeight), palmMat, list.length);
    mesh.name = v.name;
    mesh.frustumCulled = false;

    list.forEach((palm, i) => {
      dummy.position.set(palm.x, palm.baseY, palm.z);
      dummy.rotation.set(palm.leanX, palm.yaw, palm.leanZ);
      dummy.scale.set(palm.scale, palm.scale * palm.heightScale, palm.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      tint.setRGB(palm.tint, palm.tint, palm.tint * 0.96);
      mesh.setColorAt(i, tint);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
  });

  // Palms are now static low-poly instances — nothing to swap as the chopper flies.
  function update() {}

  return { group, update, palmCount: palms.length, variantCounts };
}
