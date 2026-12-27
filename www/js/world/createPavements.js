import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

function appendRibbon(positions, indices, samples, innerOffset, outerOffset, y) {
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

    positions.push(p.x + nx * innerOffset, y, p.z + nz * innerOffset);
    positions.push(p.x + nx * outerOffset, y, p.z + nz * outerOffset);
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

export function createPavements(worldData, topY) {
  const P = COCKPIT.pavement;
  const R = COCKPIT.roads;
  const group = new THREE.Group();
  group.name = 'Paradisio_Pavements';

  const pavementPositions = [];
  const pavementIndices = [];
  const kerbPositions = [];
  const kerbIndices = [];
  const forecourtItems = [];

  worldData.roads.forEach((road) => {
    const roadWidth = R.widths[road.type] || road.width;
    const paveWidth = P.widths[road.type];
    if (!paveWidth) return;

    const points = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(points, Boolean(road.closed), 'catmullrom', 0.5);
    const segments = road.closed
      ? Math.max(48, points.length * 10)
      : Math.max(24, points.length * 12);
    const samples = curve.getPoints(segments);

    const halfRoad = roadWidth / 2;
    const innerOff = halfRoad + P.kerbWidth;
    const outerOff = halfRoad + P.kerbWidth + paveWidth;

    // Landward / left pavement
    appendRibbon(pavementPositions, pavementIndices, samples, -outerOff, -innerOff, topY + P.pavementHeight);
    // Seaward / right pavement
    const rightOuter = road.type === 'coastal' ? (halfRoad + P.kerbWidth + P.widths.coastalSeaward) : outerOff;
    appendRibbon(pavementPositions, pavementIndices, samples, innerOff, rightOuter, topY + P.pavementHeight);

    // Kerbs (thin raised strips between road and pavement)
    appendRibbon(kerbPositions, kerbIndices, samples, -innerOff, -halfRoad, topY + P.kerbHeight);
    appendRibbon(kerbPositions, kerbIndices, samples, halfRoad, innerOff, topY + P.kerbHeight);

    // Forecourts: place plaza blocks along tower/arterial frontage
    if (road.type === 'arterial' || road.type === 'coastal') {
      const len = curve.getLength();
      const step = 90;
      for (let d = 30; d < len - 30; d += step) {
        const t = d / len;
        const p = curve.getPointAt(t);
        const tan = curve.getTangentAt(t);
        const nx = -tan.z;
        const nz = tan.x;
        const ry = Math.atan2(-tan.z, tan.x);
        for (const side of [-1, 1]) {
          const offset = roadWidth / 2 + P.kerbWidth + paveWidth + P.forecourtDepth / 2;
          const fx = p.x + nx * side * offset;
          const fz = p.z + nz * side * offset;
          forecourtItems.push({
            x: fx, z: fz, y: topY + P.pavementHeight + 0.01,
            sx: 10, sy: 0.04, sz: 14, ry, side
          });
        }
      }
    }
  });

  if (pavementPositions.length > 0) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pavementPositions, 3));
    geo.setIndex(pavementIndices);
    const normals = new Float32Array(pavementPositions.length);
    for (let i = 1; i < normals.length; i += 3) normals[i] = 1;
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.computeBoundingSphere();

    const mat = new THREE.MeshStandardMaterial({
      color: P.pavementColor,
      roughness: 0.95,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'Pavement_Surface';
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  if (kerbPositions.length > 0) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(kerbPositions, 3));
    geo.setIndex(kerbIndices);
    const normals = new Float32Array(kerbPositions.length);
    for (let i = 1; i < normals.length; i += 3) normals[i] = 1;
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.computeBoundingSphere();

    const mat = new THREE.MeshStandardMaterial({
      color: P.kerbColor,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'Pavement_Kerbs';
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  if (forecourtItems.length > 0) {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial({ color: P.forecourtColor, roughness: 0.95 });
    const mesh = new THREE.InstancedMesh(geo, mat, forecourtItems.length);
    mesh.name = 'Pavement_Forecourts';
    const dummy = new THREE.Object3D();
    forecourtItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.ry, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
  }

  return group;
}