import * as THREE from 'three';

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
  const group = new THREE.Group();
  group.name = 'Paradisio_Roads';

  const roadPositions = [];
  const roadIndices = [];
  const linePositions = [];
  const lineIndices = [];

  worldData.roads.forEach((road) => {
    const points = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(
      points,
      Boolean(road.closed),
      'catmullrom',
      0.5
    );

    const segments = road.closed
      ? Math.max(48, points.length * 10)
      : Math.max(24, points.length * 12);

    const samples = curve.getPoints(segments);

    appendRibbon(roadPositions, roadIndices, samples, road.width / 2, topY + 0.08);
    appendRibbon(linePositions, lineIndices, samples, 0.22, topY + 0.105);
  });

  const roadGeometry = new THREE.BufferGeometry();
  roadGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(roadPositions, 3)
  );
  roadGeometry.setIndex(roadIndices);

  const roadNormals = new Float32Array(roadPositions.length);
  for (let i = 1; i < roadNormals.length; i += 3) {
    roadNormals[i] = 1;
  }
  roadGeometry.setAttribute('normal', new THREE.BufferAttribute(roadNormals, 3));
  roadGeometry.computeBoundingSphere();

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: '#231a14',
    emissive: '#2b1808',
    emissiveIntensity: 0.55,
    roughness: 0.85,
    side: THREE.DoubleSide
  });

  const roadMesh = new THREE.Mesh(roadGeometry, roadMaterial);
  roadMesh.name = 'Road_Surface';
  roadMesh.receiveShadow = true;
  group.add(roadMesh);

  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(linePositions, 3)
  );
  lineGeometry.setIndex(lineIndices);
  lineGeometry.computeBoundingSphere();

  const lineMaterial = new THREE.MeshBasicMaterial({
    color: '#ffbe46',
    side: THREE.DoubleSide
  });

  const lineMesh = new THREE.Mesh(lineGeometry, lineMaterial);
  lineMesh.name = 'Road_Centre_Lines';
  group.add(lineMesh);

  return group;
}