// www/js/world/createGardenRoads.js
// Paradisio-3D — G3: Garden City Island roads.
// Lofts every road polyline in garden_world.json into a flat ribbon at its own height:
//   ring roads 1-5, the 4 axes, the coastal ring (bridges the coves), the volcano's
//   base rings + 13 terrace rings, 8 cone spokes and the 3.25-turn spiral climb.
// Three merged meshes only: road surfaces, warm centre lines, and the amber spiral climb.

import * as THREE from 'three';

const ROAD_COL = 0x3c424d;
const LINE_COL = 0xffe2b0;
const SPIRAL_COL = 0xd6b07c;
const ROAD_LIFT = 0.14;
const LINE_LIFT = 0.20;
const SPIRAL_LIFT = 0.17;

// Which road types get a centre line
const LINED = new Set(['ring', 'axis', 'spoke', 'coastal_ring', 'cone_ring', 'cone_spoke', 'spiral']);

// Main boulevards get a fatter thread so the rings read from the air
const WIDE_LINE = new Set(['ring', 'axis', 'coastal_ring']);
const lineWidthFor = (type) => (WIDE_LINE.has(type) ? 2.4 : 1.6);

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
  const spiralAcc = { pos: [], idx: [] };
  const counts = { surfaces: 0, lines: 0, roads: 0 };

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
      addRibbon(lineAcc, rd.points, lineWidthFor(rd.type), !!rd.closed, LINE_LIFT);
      counts.lines += rd.points.length;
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
  const spiralMat = new THREE.MeshStandardMaterial({
    color: SPIRAL_COL, roughness: 1, side: THREE.DoubleSide,
    emissive: 0xffcf9a, emissiveIntensity: 0.40
  });

  group.add(buildMesh(roadAcc, roadMat, 'Garden_Road_Surfaces'));
  group.add(buildMesh(lineAcc, lineMat, 'Garden_Road_CentreLines'));
  group.add(buildMesh(spiralAcc, spiralMat, 'Garden_Spiral_Climb'));

  group.userData.roadCount = counts.roads;
  return group;
}
