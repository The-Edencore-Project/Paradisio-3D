import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';
import { transformGeo, paintGeo, mergeGeos } from './mergeGeometry.js';

// Two palm models: a cheap fan of cards for distance, a built one for close range.
// Each is a single merged, vertex-coloured geometry, so one palm is one instance.
function buildFarPalm(height) {
  const parts = [];

  parts.push(paintGeo(
    transformGeo(new THREE.BoxGeometry(0.44, height, 0.44), { y: height / 2 }),
    '#3b2f24'
  ));

  const crownY = height - 0.3;
  const blade = new THREE.PlaneGeometry(4.6, 1.5);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI;
    parts.push(paintGeo(
      transformGeo(blade, {
        x: Math.sin(a) * 0.9,
        z: Math.cos(a) * 0.9,
        y: crownY,
        rx: -Math.PI / 2
      }),
      '#33472c'
    ));
  }

  return mergeGeos(parts);
}

function buildFrondShape() {
  const len = 5.4;
  const g = new THREE.PlaneGeometry(1.5, len, 1, 4);
  g.rotateX(Math.PI / 2);

  const pos = g.attributes.position;
for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, z / len));
    pos.setX(i, pos.getX(i) * (1 - t * 0.62));
    pos.setY(i, -t * t * 2.6);
  }
  g.computeVertexNormals();
  return g;
}

function buildNearPalm(height, frondCount) {
  const parts = [];

  parts.push(paintGeo(
    transformGeo(new THREE.CylinderGeometry(0.19, 0.44, height, 8), { y: height / 2 }),
    '#3b2f24'
  ));

  const crownY = height - 0.25;
  const frond = buildFrondShape();

  for (let f = 0; f < frondCount; f++) {
    const angle = (f / frondCount) * Math.PI * 2;
    for (const side of [-1, 1]) {
      parts.push(paintGeo(
        transformGeo(frond, {
          y: crownY + 0.05 * side,
          ry: angle + side * 0.20,
          rz: side * 0.16
        }),
        '#3d5330'
      ));
    }
  }

  parts.push(paintGeo(
    transformGeo(new THREE.SphereGeometry(0.42, 6, 4), {
      y: crownY - 0.15, sx: 1.1, sy: 0.8, sz: 1.1
    }),
    '#2b2318'
  ));

  return mergeGeos(parts);
}

export function createPalms(worldData, topY) {
  const P = COCKPIT.palms;
  const R = COCKPIT.roads;
  const PV = COCKPIT.pavement;
  const group = new THREE.Group();
  group.name = 'Paradisio_Palms';

  const islandRadius = worldData.island.radiusX;
  const parkPalms = [];
  const roadPalms = [];

  function tryAddParkPalm(x, z, yaw, scale) {
    if (parkPalms.length >= 420) return;
    if (Math.hypot(x, z) > islandRadius - P.islandMargin) return;
    parkPalms.push({ x, z, yaw, scale, isRoad: false });
  }

  function tryAddRoadPalm(x, z, yaw, scale) {
    if (parkPalms.length + roadPalms.length >= P.maxCount) return;
    if (Math.hypot(x, z) > islandRadius - P.islandMargin) return;
    roadPalms.push({ x, z, yaw, scale, isRoad: true });
  }

  // 1. parks first, so they always keep their palm rings
  (worldData.parks || []).forEach((park) => {
    P.parkRings.forEach((fr, ringIdx) => {
      const r = park.radius * fr;
      const circ = Math.PI * 2 * r;
      const count = Math.max(6, Math.round(circ / P.parkSpacing));
for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ringIdx * 0.4;
        const x = park.centre.x + Math.cos(a) * r;
        const z = park.centre.z + Math.sin(a) * r;
        const yaw = a + Math.PI / 2;
        const scale = P.scaleMin + (i % 3) * P.parkScaleStep;
        tryAddParkPalm(x, z, yaw, scale);
      }
    });
  });

  // 2. road palms, aligned with the pavement strip
  const bothSides = new Set(P.bothSidesTypes);
  const palmTypes = new Set(P.palmRoadTypes);

  (worldData.roads || []).forEach((road) => {
    if (!palmTypes.has(road.type)) return;

    const roadWidth = R.widths[road.type] || road.width;
    const paveWidth = PV.widths[road.type] || 0;
    if (paveWidth <= 0) return;

    const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'centripetal');
    const len = curve.getLength();
    if (len < P.minRoadLength) return;

    const spacing = P.spacing[road.type] || 75;
const offset = roadWidth / 2 + PV.kerbWidth + paveWidth * 0.48;
    const both = bothSides.has(road.type);
    let idx = 0;

    for (let d = spacing * 0.5; d < len; d += spacing) {
      if (parkPalms.length + roadPalms.length >= P.maxCount) break;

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
        tryAddRoadPalm(x, z, yaw + (side > 0 ? 0 : Math.PI), scale);
      }
      idx++;
    }
  });

  const allPalms = [...parkPalms, ...roadPalms];
  if (allPalms.length === 0) return { group, update: () => {}, palmCount: 0 };

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
const palms = allPalms.map((p, i) => ({
    x: p.x,
    z: p.z,
    baseY: p.isRoad ? topY + PV.pavementHeight + 0.01 : topY + 0.03,
    yaw: p.yaw,
    scale: p.scale,
    leanX: Math.sin(i * 2.3) * 0.05,
    leanZ: Math.cos(i * 1.7) * 0.05,
    heightScale: 0.92 + ((i * 37) % 17) / 100,
    tint: 0.84 + ((i * 13) % 9) * 0.034,
    near: false
  }));

  // ---------- planters ----------
  if (roadPalms.length > 0) {
    const planterGeo = new THREE.CircleGeometry(P.planterRadius, 10);
    planterGeo.rotateX(-Math.PI / 2);
    const planterMat = new THREE.MeshStandardMaterial({
      color: P.planterColor,
      roughness: 1.0,
      side: THREE.DoubleSide
    });
    const planters = new THREE.InstancedMesh(planterGeo, planterMat, roadPalms.length);
    planters.name = 'Palm_Planters';
    planters.frustumCulled = false;

    let pi = 0;
    allPalms.forEach((p) => {
      if (!p.isRoad) return;
      dummy.position.set(p.x, topY + PV.pavementHeight + 0.015, p.z);
      dummy.rotation.set(0, p.yaw, 0);
dummy.scale.setScalar(1);
      dummy.updateMatrix();
      planters.setMatrixAt(pi++, dummy.matrix);
    });
    planters.instanceMatrix.needsUpdate = true;
    group.add(planters);
  }

  // ---------- the two palm models ----------
  const palmMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.0,
    side: THREE.DoubleSide
  });

  const farMesh = new THREE.InstancedMesh(buildFarPalm(P.trunkHeight), palmMat, palms.length);
  farMesh.name = 'Palm_Far';
  farMesh.frustumCulled = false;
  group.add(farMesh);

  const nearCap = Math.min(palms.length, P.nearCapacity ?? 180);
  const nearMesh = new THREE.InstancedMesh(buildNearPalm(P.trunkHeight, P.frondsPerPalm), palmMat, Math.max(1, nearCap));
  nearMesh.name = 'Palm_Near';
  nearMesh.frustumCulled = false;
  nearMesh.count = 0;
  group.add(nearMesh);

  function writeInstance(mesh, index, palm) {
    dummy.position.set(palm.x, palm.baseY, palm.z);
    dummy.rotation.set(palm.leanX, palm.yaw, palm.leanZ);
dummy.scale.set(palm.scale, palm.scale * palm.heightScale, palm.scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
    tint.setRGB(palm.tint, palm.tint, palm.tint * 0.96);
    mesh.setColorAt(index, tint);
  }

  function rebuild() {
    let nearIdx = 0;
    let farIdx = 0;

    for (let i = 0; i < palms.length; i++) {
      const palm = palms[i];
      if (palm.near && nearIdx < nearCap) writeInstance(nearMesh, nearIdx++, palm);
      else writeInstance(farMesh, farIdx++, palm);
    }

    nearMesh.count = nearIdx;
    farMesh.count = farIdx;
    nearMesh.instanceMatrix.needsUpdate = true;
    farMesh.instanceMatrix.needsUpdate = true;
    if (nearMesh.instanceColor) nearMesh.instanceColor.needsUpdate = true;
    if (farMesh.instanceColor) farMesh.instanceColor.needsUpdate = true;
  }

  rebuild();

  let lastX = Infinity;
  let lastZ = Infinity;

  function update(pos) {
    if (!pos) return;
    if (Math.hypot(pos.x - lastX, pos.z - lastZ) < (P.lodRebuildDistance ?? 45)) return;

    lastX = pos.x;
    lastZ = pos.z;

    const nearR = P.lodNearRadius ?? 170;
    const farR = P.lodFarRadius ?? 230;

    for (let i = 0; i < palms.length; i++) {
      const palm = palms[i];
      const d = Math.hypot(palm.x - pos.x, palm.z - pos.z);
      palm.near = palm.near ? d < farR : d < nearR;
    }

    rebuild();
  }

  return { group, update, palmCount: palms.length };
}