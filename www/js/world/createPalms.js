import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TRUNK_HEIGHT = 7.0;
const FRONDS_PER_PALM = 7;

export function createPalms(worldData, topY, buildings = []) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Palms';

  const rand = mulberry32(90210);
  const islandRadius = worldData.island.radiusX;

  const palms = [];

  function tryAdd(x, z) {
    if (palms.length >= 560) return;
    if (Math.hypot(x, z) > islandRadius - 8) return;

    for (const b of buildings) {
      if (Math.abs(x - b.x) < b.w / 2 + 1.3 && Math.abs(z - b.z) < b.d / 2 + 1.3) return;
    }
    for (const p of palms) {
      const dx = p.x - x;
      const dz = p.z - z;
      if (dx * dx + dz * dz < 4.5 * 4.5) return;
    }

    palms.push({
      x,
      z,
      scale: 0.82 + rand() * 0.45,
      yaw: rand() * Math.PI * 2
    });
  }

  const palmRoadTypes = new Set(['coastal', 'arterial', 'main', 'street', 'local']);
  const bothSides = new Set(['coastal', 'arterial']);

  (worldData.roads || []).forEach((road) => {
    if (!palmRoadTypes.has(road.type)) return;

    const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'catmullrom', 0.5);
    const len = curve.getLength();
    if (len < 30) return;

    const spacing = bothSides.has(road.type) ? 34 : 28;
    const offset = road.width / 2 + 2.4;
    let idx = 0;

    for (let d = 12; d < len - 10; d += spacing) {
      const t = d / len;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const nx = -tan.z;
      const nz = tan.x;
      const sides = bothSides.has(road.type) ? [1, -1] : [idx % 2 === 0 ? 1 : -1];

      for (const side of sides) {
        const x = p.x + nx * offset * side + (rand() - 0.5) * 1.4;
        const z = p.z + nz * offset * side + (rand() - 0.5) * 1.4;
        tryAdd(x, z);
      }
      idx++;
    }
  });

  (worldData.parks || []).forEach((park) => {
    const count = Math.max(6, Math.round(park.radius * 0.55));
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const rr = Math.sqrt(rand()) * (park.radius * 0.85);
      tryAdd(park.centre.x + Math.cos(a) * rr, park.centre.z + Math.sin(a) * rr);
    }
  });

  if (palms.length === 0) return group;

  const dummy = new THREE.Object3D();

  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.32, TRUNK_HEIGHT, 6);
  trunkGeo.translate(0, TRUNK_HEIGHT / 2, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#3a2c1f', roughness: 1.0 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palms.length);
  trunks.name = 'Palm_Trunks';

  const frondGeo = new THREE.PlaneGeometry(0.95, 4.2, 1, 4);
  frondGeo.translate(0, 2.1, 0);
  {
    const pos = frondGeo.attributes.position;
    const h = 4.2;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = y / h;
      const x = pos.getX(i);
      pos.setX(i, x * (1 - t * 0.65));
      pos.setY(i, y - t * t * 1.6);
      pos.setZ(i, t * t * 2.8);
    }
    frondGeo.computeVertexNormals();
  }

  const frondMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.95,
    side: THREE.DoubleSide
  });
  const fronds = new THREE.InstancedMesh(frondGeo, frondMat, palms.length * FRONDS_PER_PALM);
  fronds.name = 'Palm_Fronds';

  const frondColor = new THREE.Color();

  palms.forEach((p, i) => {
    dummy.position.set(p.x, topY + 0.02, p.z);
    dummy.rotation.set(0, p.yaw, 0);
    dummy.scale.set(p.scale, p.scale, p.scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    const crownY = topY + TRUNK_HEIGHT * p.scale - 0.15;

    for (let f = 0; f < FRONDS_PER_PALM; f++) {
      const angle = p.yaw + (f / FRONDS_PER_PALM) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      const fs = p.scale * (0.85 + rand() * 0.3);
      dummy.position.set(p.x, crownY, p.z);
      dummy.rotation.set((rand() - 0.5) * 0.12, angle, (rand() - 0.5) * 0.12);
      dummy.scale.set(fs, fs, fs);
      dummy.updateMatrix();
      const fi = i * FRONDS_PER_PALM + f;
      fronds.setMatrixAt(fi, dummy.matrix);

      frondColor.setHSL(0.33 + rand() * 0.04, 0.38 + rand() * 0.12, 0.2 + rand() * 0.08);
      fronds.setColorAt(fi, frondColor);
    }
  });

  trunks.instanceMatrix.needsUpdate = true;
  fronds.instanceMatrix.needsUpdate = true;
  if (fronds.instanceColor) fronds.instanceColor.needsUpdate = true;

  group.add(trunks);
  group.add(fronds);

  return group;
}