// www/js/world/createGardenRoads.js
// Paradisio-3D — G3/G12: Garden City Island roads.
// Lofts every road polyline in garden_world.json into a flat ribbon at its own height:
//   ring roads 1-5, the 4 axes, the coastal ring (bridges the coves), the volcano's
//   base rings + 13 terrace rings, 8 cone spokes and the 3.25-turn spiral climb.
// G12: the wide boulevards are 4-lane roads — a solid amber centre line plus two dashed
// lane dividers at ±width/4. Narrow terrace/spoke roads keep the single centre thread.
// Meshes: road surfaces, centre lines, lane dashes, and the amber spiral climb.

import * as THREE from 'three';

const ROAD_COL = 0x3c424d;
const LINE_COL = 0xffe2b0;
const DASH_COL = 0xf2f6ff;
const SPIRAL_COL = 0xd6b07c;
const ROAD_LIFT = 0.14;
const LINE_LIFT = 0.20;
const DASH_LIFT = 0.19;
const SPIRAL_LIFT = 0.17;

// Which road types get a centre line
const LINED = new Set(['ring', 'axis', 'spoke', 'coastal_ring', 'cone_ring', 'cone_spoke', 'spiral']);

// Main boulevards get a fatter thread so the rings read from the air
const WIDE_LINE = new Set(['ring', 'axis', 'coastal_ring']);
const lineWidthFor = (type) => (WIDE_LINE.has(type) ? 2.4 : 1.6);

// 4-lane roads: wide enough for four real lanes and a lane divider each side
const fourLane = (rd) => LINED.has(rd.type) && rd.type !== 'spiral' && rd.type !== 'cone_spoke' && rd.width >= 20;
const DASH_LEN = 8;      // metres of paint
const DASH_GAP = 10;     // metres of gap

// Appends a ribbon along points ([x,y,z]) into acc { pos:[], idx:[] }
function addRibbon(acc, points, width, closed, lift) {
  const n = points.length;
  if (n < 2) return 0;
  const base = acc.pos.length / 3;
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const pi = closed ? (i - 1 + n) % n : Math.max(i - 1, 0);
    const ni = closed ? (i + 1) % n : Math.min(i + 1, n - 1);
    let tx = points[ni][0] - points[pi][0];
    let tz = points[ni][2] - points[pi][2];
    const tl = Math.hypot(tx, tz) || 1;
    tx /= tl; tz /= tl;
    const nx = -tz, nz = tx;          // left normal in the xz plane
    const hw = width / 2;
    const y = p[1] + lift;
    acc.pos.push(p[0] + nx * hw, y, p[2] + nz * hw);
    acc.pos.push(p[0] - nx * hw, y, p[2] - nz * hw);
  }
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const j = (i + 1) % n;
    const a = base + i * 2, b = a + 1, c = base + j * 2, d = c + 1;
    acc.idx.push(a, c, b, b, c, d);   // faces up (+y)
  }
  return segs * 2;
}

// Cumulative arc length of a polyline (2D, xz)
function cumulative(points, closed) {
  const n = points.length;
  const segs = closed ? n : n - 1;
  const cum = new Float32Array(segs + 1);
  for (let i = 0; i < segs; i++) {
    const a = points[i], b = points[(i + 1) % n];
    cum[i + 1] = cum[i] + Math.hypot(b[0] - a[0], b[2] - a[2]);
  }
  return { cum, total: cum[segs], segs };
}

// Point + unit tangent at arc length s
function samplePath(points, closed, cum, segs, s, out) {
  const n = points.length;
  let lo = 0, hi = segs - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cum[mid] <= s) lo = mid; else hi = mid - 1;
  }
  const a = points[lo], b = points[(lo + 1) % n];
  const d = cum[lo + 1] - cum[lo] || 1;
  const t = Math.max(0, Math.min(1, (s - cum[lo]) / d));
  out.x = a[0] + (b[0] - a[0]) * t;
  out.y = a[1] + (b[1] - a[1]) * t;
  out.z = a[2] + (b[2] - a[2]) * t;
  let tx = b[0] - a[0], tz = b[2] - a[2];
  const tl = Math.hypot(tx, tz) || 1;
  out.tx = tx / tl; out.tz = tz / tl;
}

// Dashed lane divider at a lateral offset from the road centre line.
function addDashedLine(acc, points, closed, offset, width, lift) {
  const { cum, total, segs } = cumulative(points, closed);
  if (total < DASH_LEN) return;
  const p0 = {}, p1 = {};
  const hw = width / 2;
  const step = DASH_LEN + DASH_GAP;
  for (let s = 0; s < total - 1; s += step) {
    const e = Math.min(s + DASH_LEN, total - (closed ? 0 : 0.5));
    if (e - s < 1) continue;
    samplePath(points, closed, cum, segs, s, p0);
    samplePath(points, closed, cum, segs, e, p1);
    const n0x = -p0.tz, n0z = p0.tx;
    const n1x = -p1.tz, n1z = p1.tx;
    const base = acc.pos.length / 3;
    acc.pos.push(
      p0.x + n0x * (offset + hw), p0.y + lift, p0.z + n0z * (offset + hw),
      p0.x + n0x * (offset - hw), p0.y + lift, p0.z + n0z * (offset - hw),
      p1.x + n1x * (offset + hw), p1.y + lift, p1.z + n1z * (offset + hw),
      p1.x + n1x * (offset - hw), p1.y + lift, p1.z + n1z * (offset - hw)
    );
    acc.idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
  }
}

function buildMesh(acc, material, name) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(acc.pos, 3));
  geo.setIndex(acc.idx);
  const nrm = new Float32Array(acc.pos.length);
  for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;   // flat up normals: road paint, no shading seams
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  return mesh;
}

export function createGardenRoads(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenRoads';

  const roadAcc = { pos: [], idx: [] };
  const lineAcc = { pos: [], idx: [] };
  const dashAcc = { pos: [], idx: [] };
  const spiralAcc = { pos: [], idx: [] };
  const counts = { surfaces: 0, lines: 0, dashes: 0, fourLane: 0, roads: 0 };

  for (const rd of gardenWorld.roads) {
    if (rd.type === 'pier') continue;                  // piers are landmarks (G5)
    if (rd.type === 'spiral') {
      // The climb is its own amber ribbon so it reads as a lit thread up the cone
      addRibbon(spiralAcc, rd.points, rd.width, false, SPIRAL_LIFT);
      addRibbon(lineAcc, rd.points, 1.2, false, SPIRAL_LIFT + 0.05);
      counts.roads++;
      counts.lines += rd.points.length;
      continue;
    }
    addRibbon(roadAcc, rd.points, rd.width, !!rd.closed, ROAD_LIFT);
    counts.roads++;
    counts.surfaces += rd.points.length;
    if (LINED.has(rd.type)) {
      // centre line (slightly slimmer on 4-lane roads so the dashes read)
      const cw = fourLane(rd) ? 2.0 : lineWidthFor(rd.type);
      addRibbon(lineAcc, rd.points, cw, !!rd.closed, LINE_LIFT);
      counts.lines += rd.points.length;
      if (fourLane(rd)) {
        // two dashed lane dividers at a quarter of the road width each side
        const lane = rd.width / 4;
        addDashedLine(dashAcc, rd.points, !!rd.closed, lane, 0.95, DASH_LIFT);
        addDashedLine(dashAcc, rd.points, !!rd.closed, -lane, 0.95, DASH_LIFT);
        counts.fourLane++;
      }
    }
  }

  const roadMat = new THREE.MeshStandardMaterial({
    color: ROAD_COL, roughness: 1, side: THREE.DoubleSide,
    emissive: ROAD_COL, emissiveIntensity: 0.22
  });
  const lineMat = new THREE.MeshStandardMaterial({
    color: LINE_COL, roughness: 1, side: THREE.DoubleSide,
    emissive: 0xffd9a0, emissiveIntensity: 0.95
  });
  const dashMat = new THREE.MeshStandardMaterial({
    color: DASH_COL, roughness: 1, side: THREE.DoubleSide,
    emissive: 0xdfeaff, emissiveIntensity: 0.85
  });
  const spiralMat = new THREE.MeshStandardMaterial({
    color: SPIRAL_COL, roughness: 1, side: THREE.DoubleSide,
    emissive: 0xffcf9a, emissiveIntensity: 0.40
  });

  group.add(buildMesh(roadAcc, roadMat, 'Garden_Road_Surfaces'));
  group.add(buildMesh(lineAcc, lineMat, 'Garden_Road_CentreLines'));
  group.add(buildMesh(dashAcc, dashMat, 'Garden_Road_LaneDashes'));
  group.add(buildMesh(spiralAcc, spiralMat, 'Garden_Spiral_Climb'));

  group.userData.roadCount = counts.roads;
  group.userData.fourLane = counts.fourLane;
  group.userData.dashes = dashAcc.pos.length / 12;
  return group;
}
