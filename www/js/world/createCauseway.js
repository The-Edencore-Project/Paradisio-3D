// www/js/world/createCauseway.js
// Paradisio-3D — G18: "The Causeway" — the first bridge of the archipelago.
// A lit, low-poly cable-stayed bridge across the lagoon, joining the two islands:
//   Garden City Island — lands on its coastal ring road on the east shore (6016, -158)
//   Disc World         — lands on the west point of its coastal ring  (7375, 0)  [local -1525, 0]
// (world metres — the lagoon between the two coasts is the ~1,150 m gap of the G17 notes).
//
// Geometry, all merged or instanced (about 6 draw calls for a 1.4 km bridge):
//   deck top ribbon · slab (underside + two fascias) · two parapets · 66 lamp posts + glow points
//   · two cable-stayed pylons with fan cables + red mast beacons
// It also returns, for the other systems:
//   road      — a traffic road in DISC-LOCAL coordinates with real elevation (deck height) so
//               createTraffic drives cars over the bridge and down the ramps
//   obstacles — flight-assist cylinders along the deck so the gunship never flies through it

import * as THREE from 'three';

const DECK_W = 24;          // m — deck width (same as the coastal ring roads it joins)
const DECK_DEPTH = 2.6;     // m — slab thickness
const PARAPET_H = 1.15;     // m — side barrier height
const ARCH_H = 26;          // m — extra height at midspan (ships pass under)
const SEG = 128;            // samples along the deck
const LAMP_EVERY = 4;       // every 4th sample (≈ 43 m)
const LAMP_H = 7.2;         // m
const PYLON_H = 78;         // m above the deck
const PYLON_S = [0.30, 0.70];

// Bridge ends (world metres). y = the road surface it joins.
export const CAUSEWAY_ENDS = {
  garden: { x: 6016, z: -158, y: 2.55 },   // garden coastal ring, east shore (z ≈ -158)
  disc: { x: 7375, z: 0, y: 2.75 }         // disc coastal ring west vertex + surfaceYOffset
};

function upTri(positions, indices, a, b, c) {
  const ax = positions[a * 3], az = positions[a * 3 + 2];
  const bx = positions[b * 3], bz = positions[b * 3 + 2];
  const cx = positions[c * 3], cz = positions[c * 3 + 2];
  const ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
  if (ny >= 0) indices.push(a, b, c); else indices.push(a, c, b);
}

function makeGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,232,190,0.7)');
  g.addColorStop(1, 'rgba(255,232,190,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function createCauseway(opts = {}) {
  const disc = opts.disc || { x: 0, z: 0 };
  const group = new THREE.Group();
  group.name = 'Paradisio_Causeway';

  const A = CAUSEWAY_ENDS.garden;
  const B = CAUSEWAY_ENDS.disc;

  // ---- centreline: a gentle S from the garden shore to the disc ring ----
  const ctrl = [
    new THREE.Vector3(A.x, 0, A.z),
    new THREE.Vector3(A.x + 320, 0, A.z - 10),
    new THREE.Vector3(A.x + 700, 0, A.z + 6),
    new THREE.Vector3(B.x - 330, 0, B.z - 78),
    new THREE.Vector3(B.x, 0, B.z)
  ];
  const spine = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
  const raw = spine.getSpacedPoints(SEG);
  const samples = [];
  for (let i = 0; i <= SEG; i++) {
    const s = i / SEG;
    const a = raw[Math.max(0, i - 1)], b = raw[Math.min(SEG, i + 1)];
    let tx = b.x - a.x, tz = b.z - a.z;
    const tl = Math.hypot(tx, tz) || 1;
    tx /= tl; tz /= tl;
    const y = A.y + (B.y - A.y) * s + ARCH_H * Math.pow(Math.sin(Math.PI * s), 1.25);
    samples.push({ x: raw[i].x, y, z: raw[i].z, nx: -tz, nz: tx, tx, tz });
  }
  const hw = DECK_W / 2;

  // ---- deck top (asphalt, faces up) ----
  const topPos = [], topIdx = [];
  for (const s of samples) {
    topPos.push(s.x + s.nx * hw, s.y, s.z + s.nz * hw);      // left edge
    topPos.push(s.x - s.nx * hw, s.y, s.z - s.nz * hw);      // right edge
  }
  for (let i = 0; i < SEG; i++) {
    const l0 = i * 2, r0 = l0 + 1, l1 = l0 + 2, r1 = l0 + 3;
    upTri(topPos, topIdx, l0, l1, r0);
    upTri(topPos, topIdx, r0, l1, r1);
  }
  const topGeo = new THREE.BufferGeometry();
  topGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
  topGeo.setIndex(topIdx);
  topGeo.computeVertexNormals();
  topGeo.computeBoundingSphere();
  const deckMat = new THREE.MeshStandardMaterial({
    color: '#3f454f', roughness: 0.86, metalness: 0.08,
    emissive: '#0e1116', emissiveIntensity: 0.25, side: THREE.DoubleSide
  });
  const deckTop = new THREE.Mesh(topGeo, deckMat);
  deckTop.name = 'Causeway_Deck';
  group.add(deckTop);

  // ---- slab: underside + two fascias (concrete, double sided) ----
  const slabPos = [], slabIdx = [];
  function pushSlabQuad(a, b, c, d) {   // a,b,c,d = [x,y,z]
    const base = slabPos.length / 3;
    slabPos.push(...a, ...b, ...c, ...d);
    slabIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  for (let i = 0; i < SEG; i++) {
    const s0 = samples[i], s1 = samples[i + 1];
    const yb0 = s0.y - DECK_DEPTH, yb1 = s1.y - DECK_DEPTH;
    const l0t = [s0.x + s0.nx * hw, s0.y, s0.z + s0.nz * hw];
    const r0t = [s0.x - s0.nx * hw, s0.y, s0.z - s0.nz * hw];
    const l1t = [s1.x + s1.nx * hw, s1.y, s1.z + s1.nz * hw];
    const r1t = [s1.x - s1.nx * hw, s1.y, s1.z - s1.nz * hw];
    const l0b = [l0t[0], yb0, l0t[2]], r0b = [r0t[0], yb0, r0t[2]];
    const l1b = [l1t[0], yb1, l1t[2]], r1b = [r1t[0], yb1, r1t[2]];
    pushSlabQuad(l0b, r0b, r1b, l1b);        // underside
    pushSlabQuad(l0t, l0b, l1b, l1t);        // left fascia
    pushSlabQuad(r0t, r1t, r1b, r0b);        // right fascia
  }
  const slabGeo = new THREE.BufferGeometry();
  slabGeo.setAttribute('position', new THREE.Float32BufferAttribute(slabPos, 3));
  slabGeo.setIndex(slabIdx);
  slabGeo.computeVertexNormals();
  const slabMat = new THREE.MeshStandardMaterial({
    color: '#7d8794', roughness: 0.8, metalness: 0.1,
    emissive: '#0b0e12', emissiveIntensity: 0.3, side: THREE.DoubleSide
  });
  const slab = new THREE.Mesh(slabGeo, slabMat);
  slab.name = 'Causeway_Slab';
  group.add(slab);

  // ---- parapets: a low wall along each edge ----
  const parPos = [], parIdx = [];
  for (const side of [1, -1]) {
    const base = parPos.length / 3;
    for (const s of samples) {
      const x = s.x + s.nx * hw * side, z = s.z + s.nz * hw * side;
      parPos.push(x, s.y, z, x, s.y + PARAPET_H, z);
    }
    for (let i = 0; i < SEG; i++) {
      const a = base + i * 2, b = a + 1, c = a + 2, d = a + 3;
      parIdx.push(a, b, c, b, d, c);
    }
  }
  const parGeo = new THREE.BufferGeometry();
  parGeo.setAttribute('position', new THREE.Float32BufferAttribute(parPos, 3));
  parGeo.setIndex(parIdx);
  parGeo.computeVertexNormals();
  const parMat = new THREE.MeshStandardMaterial({
    color: '#a7b0bb', roughness: 0.7, metalness: 0.15,
    emissive: '#141a20', emissiveIntensity: 0.4, side: THREE.DoubleSide
  });
  const parapets = new THREE.Mesh(parGeo, parMat);
  parapets.name = 'Causeway_Parapets';
  group.add(parapets);

  // ---- lamp posts + glow ----
  const lampSamples = [];
  for (let i = 0; i <= SEG; i += LAMP_EVERY) lampSamples.push(i);
  const lampCount = lampSamples.length * 2;
  const poleGeo = new THREE.CylinderGeometry(0.14, 0.22, LAMP_H, 6);
  const poleMat = new THREE.MeshStandardMaterial({ color: '#2a2f37', roughness: 0.6, metalness: 0.5 });
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampCount);
  poles.name = 'Causeway_Lamp_Posts';
  poles.frustumCulled = false;
  const dummy = new THREE.Object3D();
  const bulbPositions = new Float32Array(lampCount * 3);
  let li = 0;
  for (const i of lampSamples) {
    const s = samples[i];
    for (const side of [1, -1]) {
      const x = s.x + s.nx * (hw - 0.9) * side, z = s.z + s.nz * (hw - 0.9) * side;
      dummy.position.set(x, s.y + LAMP_H / 2, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poles.setMatrixAt(li, dummy.matrix);
      bulbPositions[li * 3] = x;
      bulbPositions[li * 3 + 1] = s.y + LAMP_H + 0.25;
      bulbPositions[li * 3 + 2] = z;
      li++;
    }
  }
  poles.instanceMatrix.needsUpdate = true;
  group.add(poles);

  const bulbGeo = new THREE.BufferGeometry();
  bulbGeo.setAttribute('position', new THREE.BufferAttribute(bulbPositions, 3));
  const bulbs = new THREE.Points(bulbGeo, new THREE.PointsMaterial({
    size: 6.5, map: makeGlowTexture(), color: '#ffe2a8', transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false
  }));
  bulbs.name = 'Causeway_Lamp_Glow';
  bulbs.frustumCulled = false;
  group.add(bulbs);

  // ---- pylons: two A-frames with fan cables ----
  const pylonPos = [], pylonIdx = [];
  function pushBox(cx, cy, cz, sx, sy, sz, yaw) {
    // box centred at (cx,cy,cz), size sx,sy,sz, rotated about Y by yaw — as 12 tris into pylonPos
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const base = pylonPos.length / 3;
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    for (const dx of [-hx, hx]) for (const dy of [-hy, hy]) for (const dz of [-hz, hz]) {
      // rotate (dx, dz) about Y: x' = dx*c + dz*s ; z' = -dx*s + dz*c
      pylonPos.push(cx + dx * c + dz * s, cy + dy, cz - dx * s + dz * c);
    }
    // corner index: bit0 = dz, bit1 = dy, bit2 = dx
    const v = (dx, dy, dz) => base + ((dx ? 4 : 0) + (dy ? 2 : 0) + (dz ? 1 : 0));
    const quad = (a, b, c2, d) => pylonIdx.push(a, b, c2, a, c2, d);
    quad(v(0,0,0), v(0,0,1), v(0,1,1), v(0,1,0));   // -x
    quad(v(1,0,0), v(1,1,0), v(1,1,1), v(1,0,1));   // +x
    quad(v(0,0,0), v(0,1,0), v(1,1,0), v(1,0,0));   // -z
    quad(v(0,0,1), v(1,0,1), v(1,1,1), v(0,1,1));   // +z
    quad(v(0,0,0), v(1,0,0), v(1,0,1), v(0,0,1));   // -y
    quad(v(0,1,0), v(0,1,1), v(1,1,1), v(1,1,0));   // +y
  }

  const cablePos = [];
  const beaconPos = [];
  for (const ps of PYLON_S) {
    const k = Math.round(SEG * ps);
    const s = samples[k];
    const yawN = Math.atan2(-s.nz, s.nx);
    const off = hw + 1.6;
    const mastX = [s.x + s.nx * off, s.x - s.nx * off];
    const mastZ = [s.z + s.nz * off, s.z - s.nz * off];
    for (let m = 0; m < 2; m++) {
      pushBox(mastX[m], s.y - DECK_DEPTH + (PYLON_H + DECK_DEPTH) / 2, mastZ[m], 2.4, PYLON_H + DECK_DEPTH, 2.4, yawN);
      const topY = s.y + PYLON_H;
      beaconPos.push(mastX[m], topY + 1.2, mastZ[m]);
      const side = m === 0 ? 1 : -1;
      for (const d of [2, 4, 6, 8, 10, 12]) {
        for (const sign of [-1, 1]) {
          const j = k + sign * d;
          if (j < 0 || j > SEG) continue;
          const t = samples[j];
          cablePos.push(mastX[m], topY - 1.2, mastZ[m]);
          cablePos.push(t.x + t.nx * (hw - 0.5) * side, t.y + 0.4, t.z + t.nz * (hw - 0.5) * side);
        }
      }
    }
    // cross beams between the two masts
    const span = off * 2 + 2.4;
    pushBox(s.x, s.y + PYLON_H - 2.0, s.z, span, 2.4, 2.2, yawN);
    pushBox(s.x, s.y + PYLON_H * 0.55, s.z, span, 1.6, 1.6, yawN);
  }
  const pylonGeo = new THREE.BufferGeometry();
  pylonGeo.setAttribute('position', new THREE.Float32BufferAttribute(pylonPos, 3));
  pylonGeo.setIndex(pylonIdx);
  pylonGeo.computeVertexNormals();
  const pylonMat = new THREE.MeshStandardMaterial({
    color: '#8e99a6', roughness: 0.65, metalness: 0.25,
    emissive: '#10151b', emissiveIntensity: 0.35, side: THREE.DoubleSide
  });
  const pylons = new THREE.Mesh(pylonGeo, pylonMat);
  pylons.name = 'Causeway_Pylons';
  group.add(pylons);

  const cableGeo = new THREE.BufferGeometry();
  cableGeo.setAttribute('position', new THREE.Float32BufferAttribute(cablePos, 3));
  const cables = new THREE.LineSegments(cableGeo, new THREE.LineBasicMaterial({
    color: '#a9d8ff', transparent: true, opacity: 0.55
  }));
  cables.name = 'Causeway_Cables';
  cables.frustumCulled = false;
  group.add(cables);

  const beaconGeo = new THREE.BufferGeometry();
  beaconGeo.setAttribute('position', new THREE.Float32BufferAttribute(beaconPos, 3));
  const beacons = new THREE.Points(beaconGeo, new THREE.PointsMaterial({
    size: 7, map: makeGlowTexture(), color: '#ff3344', transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false
  }));
  beacons.name = 'Causeway_Mast_Beacons';
  beacons.frustumCulled = false;
  group.add(beacons);

  // ---- traffic road: Disc-LOCAL coordinates, with the real deck height ----
  const roadPoints = [];
  for (let i = 0; i <= SEG; i += 6) {
    const s = samples[i];
    roadPoints.push({ x: s.x - disc.x, y: s.y, z: s.z - disc.z });
  }
  // the last control point must be the true end of the bridge (128 is not a multiple of 6),
  // otherwise the traffic curve stops ~21 m short and never reaches the Disc ring junction
  if (SEG % 6 !== 0) {
    const s = samples[SEG];
    roadPoints.push({ x: s.x - disc.x, y: s.y, z: s.z - disc.z });
  }
  const road = { id: 'causeway', type: 'causeway', closed: false, width: DECK_W, elevated: true, points: roadPoints };

  // ---- flight-assist obstacles: a chain of cylinders along the deck ----
  const obstacles = [];
  for (let i = 0; i <= SEG; i += 3) {
    const s = samples[i];
    obstacles.push({ x: s.x, z: s.z, r: 20, top: s.y });
  }

  return { group, road, obstacles, length: spine.getLength(), samples: samples.length };
}
