import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

function appendRibbon(positions, indices, samples, halfWidth, y) {
  const baseVertex = positions.length / 3;

  for (let i = 0; i < samples.length; i++) {
    const p = samples[i];
    const prev = samples[i === 0 ? 0 : i - 1];
    const next = samples[i === samples.length - 1 ? i : i + 1];

    let dx = next.x - prev.x;
    let dz = next.z - prev.z;
    const len = Math.hypot(dx, dz);

    if (len < 1e-6) {
      dx = 1;
      dz = 0;
    } else {
      dx /= len;
      dz /= len;
    }

    const nx = -dz;
    const nz = dx;

    positions.push(p.x + nx * halfWidth, y, p.z + nz * halfWidth);
    positions.push(p.x - nx * halfWidth, y, p.z - nz * halfWidth);
  }

  for (let i = 0; i < samples.length - 1; i++) {
    const l0 = baseVertex + i * 2;
    const r0 = l0 + 1;
    const l1 = l0 + 2;
    const r1 = l0 + 3;

    indices.push(l0, l1, r0);
    indices.push(r0, l1, r1);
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
    const curve = new THREE.CatmullRomCurve3(points, Boolean(road.closed), 'catmullrom', 0.5);

    const segments = road.closed
      ? Math.max(48, points.length * 10)
      : Math.max(24, points.length * 12);

    const samples = curve.getPoints(segments);

    appendRibbon(roadPositions, roadIndices, samples, width / 2, topY + R.surfaceYOffset);

    if (noDashTypes.has(road.type)) return;

    const len = curve.getLength();
    const pitch = R.dashPitch;
    const count = Math.floor(len / pitch);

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

  const roadNormals = new Float32Array(roadPositions.length);
  for (let i = 1; i < roadNormals.length; i += 3) {
    roadNormals[i] = 1;
  }
  roadGeometry.setAttribute('normal', new THREE.BufferAttribute(roadNormals, 3));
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