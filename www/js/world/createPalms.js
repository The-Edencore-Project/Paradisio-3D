import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

export function createPalms(worldData, topY) {
  const P = COCKPIT.palms;
  const group = new THREE.Group();
  group.name = 'Paradisio_Palms';

  const islandRadius = worldData.island.radiusX;
  const palms = [];

  function addPalm(x, z, yaw, scale) {
    if (palms.length >= P.maxCount) return;
    if (Math.hypot(x, z) > islandRadius - P.islandMargin) return;
    palms.push({ x, z, yaw, scale });
  }

  const bothSides = new Set(P.bothSidesTypes);
  const palmTypes = new Set(P.palmRoadTypes);

  (worldData.roads || []).forEach((road) => {
    if (!palmTypes.has(road.type)) return;

    const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'catmullrom', 0.5);
    const len = curve.getLength();
    if (len < P.minRoadLength) return;

    const spacing = P.spacing[road.type] || 64;
    const offset = road.width / 2 + P.roadOffsetExtra;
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
        const scale = P.scaleMin + (idx % 3) * P.roadScaleStep;
        addPalm(x, z, yaw + (side > 0 ? 0 : Math.PI), scale);
      }
      idx++;
    }
  });

  (worldData.parks || []).forEach((park) => {
    P.parkRings.forEach((fr) => {
      const r = park.radius * fr;
      const circ = Math.PI * 2 * r;
      const count = Math.max(6, Math.round(circ / P.parkSpacing));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const x = park.centre.x + Math.cos(a) * r;
        const z = park.centre.z + Math.sin(a) * r;
        const yaw = a + Math.PI / 2;
        addPalm(x, z, yaw, P.scaleMin + (i % 3) * P.parkScaleStep);
      }
    });
  });

  if (palms.length === 0) return group;

  const dummy = new THREE.Object3D();

  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.46, P.trunkHeight, 6);
  trunkGeo.translate(0, P.trunkHeight / 2, 0);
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
  const fronds = new THREE.InstancedMesh(frondGeo, frondMat, palms.length * P.frondsPerPalm);
  fronds.name = 'Palm_Fronds';

  const frondColor = new THREE.Color();

  palms.forEach((p, i) => {
    dummy.position.set(p.x, topY + 0.02, p.z);
    dummy.rotation.set(0, p.yaw, 0);
    dummy.scale.set(p.scale, p.scale, p.scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    const crownY = topY + P.trunkHeight * p.scale - 0.2;

    for (let f = 0; f < P.frondsPerPalm; f++) {
      const angle = p.yaw + (f / P.frondsPerPalm) * Math.PI * 2;
      const fs = p.scale;
      dummy.position.set(p.x, crownY, p.z);
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(fs, fs, fs);
      dummy.updateMatrix();
      const fi = i * P.frondsPerPalm + f;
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