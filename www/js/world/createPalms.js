import * as THREE from 'three';

const TRUNK_HEIGHT = 10;
const FRONDS_PER_PALM = 7;

export function createPalms(worldData, topY) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Palms';

  const islandRadius = worldData.island.radiusX;
  const palms = [];

  function addPalm(x, z, yaw, scale) {
    if (palms.length >= 900) return;
    if (Math.hypot(x, z) > islandRadius - 10) return;
    palms.push({ x, z, yaw, scale });
  }

  const bothSides = new Set(['coastal', 'arterial', 'main']);
  const palmTypes = new Set(['coastal', 'arterial', 'main', 'street']);
  const spacingFor = { coastal: 54, arterial: 54, main: 64, street: 76 };

  (worldData.roads || []).forEach((road) => {
    if (!palmTypes.has(road.type)) return;

    const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'catmullrom', 0.5);
    const len = curve.getLength();
    if (len < 60) return;

    const spacing = spacingFor[road.type] || 64;
    const offset = road.width / 2 + 1.4;
    const both = bothSides.has(road.type);
    let idx = 0;

    for (let d = spacing * 0.5; d < len; d += spacing) {
      const t = d / len;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const nx = -tan.z;
      const nz = tan.x;
      const sides = both ? [1, -1] : [idx % 2 === 0 ? 1 : -1];

      for (const side of sides) {
        const x = p.x + nx * offset * side;
        const z = p.z + nz * offset * side;
        const yaw = Math.atan2(tan.x, tan.z);
        const scale = 0.95 + (idx % 3) * 0.07;
        addPalm(x, z, yaw + (side > 0 ? 0 : Math.PI), scale);
      }
      idx++;
    }
  });

  (worldData.parks || []).forEach((park) => {
    const rings = [0.34, 0.72, 0.95];
    rings.forEach((fr) => {
      const r = park.radius * fr;
      const circ = Math.PI * 2 * r;
      const count = Math.max(6, Math.round(circ / 12));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const x = park.centre.x + Math.cos(a) * r;
        const z = park.centre.z + Math.sin(a) * r;
        const yaw = a + Math.PI / 2;
        addPalm(x, z, yaw, 0.95 + (i % 3) * 0.06);
      }
    });
  });

  if (palms.length === 0) return group;

  const dummy = new THREE.Object3D();

  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.46, TRUNK_HEIGHT, 6);
  trunkGeo.translate(0, TRUNK_HEIGHT / 2, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#3a2c1f', roughness: 1.0 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palms.length);
  trunks.name = 'Palm_Trunks';

  const frondGeo = new THREE.PlaneGeometry(1.4, 6.0, 1, 4);
  frondGeo.translate(0, 3.0, 0);
  {
    const pos = frondGeo.attributes.position;
    const h = 6.0;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = y / h;
      const x = pos.getX(i);
      pos.setX(i, x * (1 - t * 0.6));
      pos.setY(i, y - t * t * 2.2);
      pos.setZ(i, t * t * 4.0);
    }
    frondGeo.computeVertexNormals();
  }

  const frondMat = new THREE.MeshStandardMaterial({
    color: '#ffffff', roughness: 0.95, side: THREE.DoubleSide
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

    const crownY = topY + TRUNK_HEIGHT * p.scale - 0.2;

    for (let f = 0; f < FRONDS_PER_PALM; f++) {
      const angle = p.yaw + (f / FRONDS_PER_PALM) * Math.PI * 2;
      const fs = p.scale;
      dummy.position.set(p.x, crownY, p.z);
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(fs, fs, fs);
      dummy.updateMatrix();
      const fi = i * FRONDS_PER_PALM + f;
      fronds.setMatrixAt(fi, dummy.matrix);

      frondColor.setHSL(0.33 + ((f % 3) * 0.01), 0.42, 0.22 + ((i % 4) * 0.015));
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