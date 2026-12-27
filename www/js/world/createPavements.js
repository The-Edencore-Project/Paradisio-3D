import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

function dedupePoints(samples) {
  const pts = [];
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    if (pts.length === 0) {
      pts.push({ x: s.x, z: s.z });
    } else {
      const last = pts[pts.length - 1];
      if (Math.hypot(s.x - last.x, s.z - last.z) > 0.08) {
        pts.push({ x: s.x, z: s.z });
      }
    }
  }
  return pts;
}

function splitByZones(pts, zones) {
  if (!zones || zones.length === 0) return [pts];
  const runs = [];
  let current = [];

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    let inside = false;
    for (let z = 0; z < zones.length; z++) {
      const zone = zones[z];
      const r = zone.radius || 0;
      if (r > 0 && Math.hypot(p.x - zone.x, p.z - zone.z) < r) {
        inside = true;
        break;
      }
    }

    if (inside) {
      if (current.length >= 2) runs.push(current);
      current = [];
    } else {
      current.push(p);
    }
  }

  if (current.length >= 2) runs.push(current);
  return runs;
}

function pushUpwardTriangle(positions, indices, a, b, c) {
  const ax = positions[a * 3], ay = positions[a * 3 + 1], az = positions[a * 3 + 2];
  const bx = positions[b * 3], by = positions[b * 3 + 1], bz = positions[b * 3 + 2];
  const cx = positions[c * 3], cy = positions[c * 3 + 1], cz = positions[c * 3 + 2];

  const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
  const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;

  // Cross product Y component: e1z * e2x - e1x * e2z
  const ny = e1z * e2x - e1x * e2z;

  if (ny >= 0) {
    indices.push(a, b, c);
  } else {
    indices.push(a, c, b);
  }
}

function appendOffsetRibbon(positions, indices, pts, offA, offB, y) {
  const m = pts.length;
  if (m < 2) return;

  const segNx = new Float32Array(m - 1);
  const segNz = new Float32Array(m - 1);

  for (let i = 0; i < m - 1; i++) {
    const dx = pts[i + 1].x - pts[i].x;
    const dz = pts[i + 1].z - pts[i].z;
    const len = Math.hypot(dx, dz) || 1;
    segNx[i] = -dz / len;
    segNz[i] = dx / len;
  }

  const baseVertex = positions.length / 3;
  const MAX_MITER = 1.35;

  for (let i = 0; i < m; i++) {
    let nx, nz, miter;

    if (i === 0) {
      nx = segNx[0];
      nz = segNz[0];
      miter = 1;
    } else if (i === m - 1) {
      nx = segNx[m - 2];
      nz = segNz[m - 2];
      miter = 1;
    } else {
      const ax = segNx[i - 1];
      const az = segNz[i - 1];
      const bx = segNx[i];
      const bz = segNz[i];

      let mx = ax + bx;
      let mz = az + bz;
      const mlen = Math.hypot(mx, mz);

      if (mlen < 0.05) {
        nx = bx;
        nz = bz;
        miter = 1;
      } else {
        nx = mx / mlen;
        nz = mz / mlen;
        const dot = Math.max(0.35, nx * bx + nz * bz);
        miter = Math.min(MAX_MITER, 1 / dot);
      }
    }

    const aScale = offA * miter;
    const bScale = offB * miter;

    positions.push(pts[i].x + nx * aScale, y, pts[i].z + nz * aScale);
    positions.push(pts[i].x + nx * bScale, y, pts[i].z + nz * bScale);
  }

  for (let i = 0; i < m - 1; i++) {
    const l0 = baseVertex + i * 2;
    const r0 = l0 + 1;
    const l1 = l0 + 2;
    const r1 = l0 + 3;

    pushUpwardTriangle(positions, indices, l0, l1, r0);
    pushUpwardTriangle(positions, indices, r0, l1, r1);
  }
}

function buildRibbonMesh(positions, indices, color, name) {
  if (positions.length === 0 || indices.length === 0) return null;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  mesh.receiveShadow = true;
  return mesh;
}

export function createPavements(worldData, topY, flyoverZones = []) {
  const P = COCKPIT.pavement;
  const R = COCKPIT.roads;
  const group = new THREE.Group();
  group.name = 'Paradisio_Pavements';

  const pavementPositions = [];
  const pavementIndices = [];
  const kerbPositions = [];
  const kerbIndices = [];

  (worldData.roads || []).forEach((road) => {
    const roadWidth = R.widths[road.type] || road.width;
    const basePaveWidth = P.widths[road.type];
    if (!basePaveWidth) return;

    const points = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(points, Boolean(road.closed), 'centripetal');
    const segments = road.closed
      ? Math.max(64, points.length * 14)
      : Math.max(32, points.length * 14);
    const samples = curve.getPoints(segments);

    const halfRoad = roadWidth / 2;
    const kerbIn = halfRoad;
    const kerbOut = halfRoad + P.kerbWidth;

    let plusPaveWidth = basePaveWidth;
    let minusPaveWidth = basePaveWidth;

    if (road.type === 'coastal' && P.widths.coastalSeaward) {
      const idx = Math.min(samples.length - 2, Math.floor(samples.length / 2));
      const mid = samples[idx];
      const tanX = samples[idx + 1].x - samples[idx].x;
      const tanZ = samples[idx + 1].z - samples[idx].z;
      const nx = -tanZ;
      const nz = tanX;

      const rPlus = Math.hypot(mid.x + nx * 8, mid.z + nz * 8);
      const rMinus = Math.hypot(mid.x - nx * 8, mid.z - nz * 8);

      if (rPlus >= rMinus) {
        plusPaveWidth = P.widths.coastalSeaward;
      } else {
        minusPaveWidth = P.widths.coastalSeaward;
      }
    }

    const plusPaveOut = kerbOut + plusPaveWidth;
    const minusPaveOut = kerbOut + minusPaveWidth;

    const yPavement = topY + P.pavementHeight;
    const yKerb = topY + P.kerbHeight;

    const rawPts = dedupePoints(samples);
    const runs = splitByZones(rawPts, flyoverZones);

    for (let r = 0; r < runs.length; r++) {
      const run = runs[r];

      // Plus side (left / seaward on coastal)
      appendOffsetRibbon(kerbPositions, kerbIndices, run, kerbIn, kerbOut, yKerb);
      appendOffsetRibbon(pavementPositions, pavementIndices, run, kerbOut, plusPaveOut, yPavement);

      // Minus side (right / landward on coastal)
      appendOffsetRibbon(kerbPositions, kerbIndices, run, -kerbIn, -kerbOut, yKerb);
      appendOffsetRibbon(pavementPositions, pavementIndices, run, -kerbOut, -minusPaveOut, yPavement);
    }
  });

  const pavementMesh = buildRibbonMesh(pavementPositions, pavementIndices, P.pavementColor, 'Pavement_Surface');
  if (pavementMesh) group.add(pavementMesh);

  const kerbMesh = buildRibbonMesh(kerbPositions, kerbIndices, P.kerbColor, 'Pavement_Kerbs');
  if (kerbMesh) group.add(kerbMesh);

  return group;
}