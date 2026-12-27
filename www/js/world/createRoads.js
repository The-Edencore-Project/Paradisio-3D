import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

function pushUpwardTriangle(positions, indices, a, b, c) {
  const ax = positions[a * 3], ay = positions[a * 3 + 1], az = positions[a * 3 + 2];
  const bx = positions[b * 3], by = positions[b * 3 + 1], bz = positions[b * 3 + 2];
  const cx = positions[c * 3], cy = positions[c * 3 + 1], cz = positions[c * 3 + 2];

  const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
  const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;

  const ny = e1z * e2x - e1x * e2z;

  if (ny >= 0) {
    indices.push(a, b, c);
  } else {
    indices.push(a, c, b);
  }
}

function appendRibbonMitered(positions, indices, samples, halfWidth, y) {
  if (samples.length < 2) return;

  const pts = [];
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    if (pts.length === 0) {
      pts.push({ x: s.x, z: s.z });
    } else {
      const last = pts[pts.length - 1];
      if (Math.hypot(s.x - last.x, s.z - last.z) > 0.05) {
        pts.push({ x: s.x, z: s.z });
      }
    }
  }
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
  const maxMiter = 1.45;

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
        const dot = Math.max(0.25, nx * bx + nz * bz);
        miter = Math.min(maxMiter, 1 / dot);
      }
    }

    const ox = nx * halfWidth * miter;
    const oz = nz * halfWidth * miter;

    // Left edge
    positions.push(pts[i].x + ox, y, pts[i].z + oz);
    // Right edge
    positions.push(pts[i].x - ox, y, pts[i].z - oz);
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

export function createRoads(worldData, topY) {
  const R = COCKPIT.roads;
  const group = new THREE.Group();
  group.name = 'Paradisio_Roads';

  const noDashTypes = new Set(R.noDashTypes);
  const roadPositions = [];
  const roadIndices = [];
  const dashItems = [];

  worldData.roads.forEach((road) => {
    const width = R.widths[road.type] || road.width;
    const points = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(
      points,
      Boolean(road.closed),
      'centripetal'
    );

    const segments = road.closed
      ? Math.max(64, points.length * 14)
      : Math.max(32, points.length * 14);

    const samples = curve.getPoints(segments);

    appendRibbonMitered(roadPositions, roadIndices, samples, width / 2, topY + R.surfaceYOffset);

    if (noDashTypes.has(road.type)) return;

    const len = curve.getLength();
    const pitch = R.dashPitch;
    const count = Math.floor(len / pitch);
    if (count <= 0) return;

    for (let i = 0; i < count; i++) {
      const d = (i + 0.5) * pitch;
      if (!road.closed && (d < R.dashLengthTrim || d > len - R.dashLengthTrim)) continue;

      const u = d / len;
      const p = curve.getPointAt(u);
      const tan = curve.getTangentAt(u);

      dashItems.push({ x: p.x, z: p.z, ry: Math.atan2(tan.x, tan.z) });
    }
  });

  const roadGeometry = new THREE.BufferGeometry();
  roadGeometry.setAttribute('position', new THREE.Float32BufferAttribute(roadPositions, 3));
  roadGeometry.setIndex(roadIndices);
  roadGeometry.computeVertexNormals();
  roadGeometry.computeBoundingSphere();

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: R.surfaceColor,
    emissive: R.surfaceEmissive,
    emissiveIntensity: R.surfaceEmissiveIntensity,
    roughness: R.surfaceRoughness,
    side: THREE.DoubleSide
  });

  const roadMesh = new THREE.Mesh(roadGeometry, roadMaterial);
  roadMesh.name = 'Road_Surface';
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  if (dashItems.length > 0) {
    const dashGeometry = new THREE.BoxGeometry(1, 1, 1);
    const dashMaterial = new THREE.MeshBasicMaterial({ color: R.dashColor });
    const dashes = new THREE.InstancedMesh(dashGeometry, dashMaterial, dashItems.length);
    dashes.name = 'Road_Centre_Dashes';
    dashes.frustumCulled = false;

    const dummy = new THREE.Object3D();

    dashItems.forEach((it, i) => {
      dummy.position.set(it.x, topY + R.dashYOffset, it.z);
      dummy.rotation.set(0, it.ry, 0);
      dummy.scale.set(R.dashScaleX, R.dashScaleY, R.dashScaleZ);
      dummy.updateMatrix();
      dashes.setMatrixAt(i, dummy.matrix);
    });

    dashes.instanceMatrix.needsUpdate = true;
    group.add(dashes);
  }

  return group;
}
