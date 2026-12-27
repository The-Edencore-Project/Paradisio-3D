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

function appendOffsetRibbon(positions, indices, samples, offA, offB, y) {
  const pts = dedupePoints(samples);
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

    indices.push(l0, l1, r0);
    indices.push(r0, l1, r1);
  }
}

function buildRibbonMesh(positions, indices, color, name) {
  if (positions.length === 0 || indices.length === 0) return null;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);

  const normals = new Float32Array(positions.length);
  for (let i = 1; i < normals.length; i += 3) {
    normals[i] = 1;
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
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

export function createPavements(worldData, topY) {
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
    const paveOut = kerbOut + basePaveWidth;

    // Coastal seaward width check at midpoint
    let plusPaveWidth = basePaveWidth;
    let minusPaveWidth = basePaveWidth;

    if (road.type === 'coastal' && P.widths.coastalSeaward) {
      const mid = samples[Math.floor(samples.length / 2)];
      const idx = Math.min(samples.length - 2, Math.floor(samples.length / 2));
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

    // Plus side (left / seaward on coastal)
    appendOffsetRibbon(kerbPositions, kerbIndices, samples, kerbIn, kerbOut, yKerb);
    appendOffsetRibbon(pavementPositions, pavementIndices, samples, kerbOut, plusPaveOut, yPavement);

    // Minus side (right / landward on coastal)
    appendOffsetRibbon(kerbPositions, kerbIndices, samples, -kerbIn, -kerbOut, yKerb);
    appendOffsetRibbon(pavementPositions, pavementIndices, samples, -kerbOut, -minusPaveOut, yPavement);
  });

  const pavementMesh = buildRibbonMesh(pavementPositions, pavementIndices, P.pavementColor, 'Pavement_Surface');
  if (pavementMesh) group.add(pavementMesh);

  const kerbMesh = buildRibbonMesh(kerbPositions, kerbIndices, P.kerbColor, 'Pavement_Kerbs');
  if (kerbMesh) group.add(kerbMesh);

  return group;
}