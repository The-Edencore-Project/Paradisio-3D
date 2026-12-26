import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';
import { transformGeo, paintGeo, mergeGeos } from './mergeGeometry.js';

const PIER_DEFS = [
  { angle: 0.08, length: 100, width: 14, boats: 1, crane: false },
  { angle: 0.26, length: 86, width: 12, boats: 1, crane: false },
  { angle: 0.46, length: 140, width: 22, boats: 1, crane: true, containers: true },
  { angle: 0.66, length: 95, width: 13, boats: 1, crane: false },
  { angle: 0.86, length: 120, width: 16, boats: 1, crane: true }
];

const BUOY_ANGLES = [0.17, 0.36, 0.56, 0.76];

function localToWorld(px, pz, yaw, lx, lz) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  return {
    x: px + lx * cosY + lz * sinY,
    z: pz - lx * sinY + lz * cosY
  };
}

export function createHarbour(worldData, topY) {
  const H = COCKPIT.harbour;
  const group = new THREE.Group();
  group.name = 'Paradisio_Harbour';
  group.userData.ports = PIER_DEFS.length;

  const baseRadius = worldData.island.radiusX - H.baseRadiusOffset;
  const deckTopY = topY + H.deckTopYOffset;

  const deckMat = new THREE.MeshStandardMaterial({ color: '#2c313c', roughness: 0.9 });
  const shedMat = new THREE.MeshStandardMaterial({ color: '#1d2838', roughness: 0.85 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#141821', roughness: 0.8 });
  const poleMat = new THREE.MeshStandardMaterial({ color: '#1a1f2b', roughness: 0.7 });
  const pilingMat = new THREE.MeshStandardMaterial({ color: '#0e1118', roughness: 0.95 });
  const containerMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 });
  const boatMat = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.7 });
  const craneMat = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.8, metalness: 0.1 });
  const glowCyan = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
  const glowWarm = new THREE.MeshBasicMaterial({ color: '#ffd166' });
  const beaconMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  const deckItems = [];
  const stripItems = [];
  const shedItems = [];
  const shedWinItems = [];
  const boatItems = [];
  const boatLightItems = [];
  const craneItems = [];
  const lampPoleItems = [];
  const lampBulbItems = [];
  const pilingItems = [];
  const containerItems = [];
  const buoyBodyItems = [];
  const beaconItems = [];

  PIER_DEFS.forEach((def, index) => {
    const { angle, length, width } = def;
    const yaw = Math.PI / 2 - angle;
    const centerRadius = baseRadius + length / 2;
    const px = Math.cos(angle) * centerRadius;
    const pz = Math.sin(angle) * centerRadius;

    deckItems.push({ x: px, z: pz, y: deckTopY - 0.25, yaw, sx: width, sy: 0.5, sz: length });

    for (const side of [-1, 1]) {
      const wp = localToWorld(px, pz, yaw, side * (width / 2 - 0.16), 0);
      stripItems.push({ x: wp.x, z: wp.z, y: deckTopY + 0.15, yaw, sx: 0.24, sy: 0.12, sz: length - 0.4 });
    }

    const shedCount = def.containers ? 2 : 1;
    for (let s = 0; s < shedCount; s++) {
      const sx = shedCount === 1 ? 0 : (s === 0 ? -1 : 1) * (width / 2 - 4.5);
      const sz = -length / 2 + 11;
      const wp = localToWorld(px, pz, yaw, sx, sz);
      shedItems.push({ x: wp.x, z: wp.z, y: deckTopY + 2.2, yaw, sx: 6, sy: 4.4, sz: 7.6 });
      const wwp = localToWorld(px, pz, yaw, sx, sz + 3.95);
      shedWinItems.push({ x: wwp.x, z: wwp.z, y: deckTopY + 2.8, yaw, sx: 2.4, sy: 1.0, sz: 0.12 });
    }

    if (def.boats) {
      const side = index % 2 === 0 ? 1 : -1;
      const bx = side * (width / 2 + 4.6);
      const bz = length / 2 - 20;
      const wp = localToWorld(px, pz, yaw, bx, bz);
      boatItems.push({ x: wp.x, z: wp.z, y: 0, yaw, scale: 1.8 });
      const lwp = localToWorld(px, pz, yaw, bx, bz + 0.4 * 1.8);
      boatLightItems.push({ x: lwp.x, z: lwp.z, y: 1.36 * 1.8, yaw, scale: 1.8 });
    }

    if (def.crane) {
      const cwp = localToWorld(px, pz, yaw, 0, length / 2 - 30);
      craneItems.push({ x: cwp.x, z: cwp.z, y: 0, yaw });
      beaconItems.push({ x: cwp.x, z: cwp.z, y: deckTopY + 17.2, scale: 0.35, color: '#ff3344' });
    }

    const lampXs = [-(width / 2 - 1.1), width / 2 - 1.1];
    const lampZs = [-length * 0.22, length * 0.25];
    for (const lx of lampXs) {
      for (const lz of lampZs) {
        const wp = localToWorld(px, pz, yaw, lx, lz);
        lampPoleItems.push({ x: wp.x, z: wp.z, y: deckTopY + 3.2 });
        lampBulbItems.push({ x: wp.x, z: wp.z, y: deckTopY + 6.6 });
      }
    }

    const pileStep = 18;
    const half = length / 2 - 4;
    for (const side of [-1, 1]) {
      const lx = side * (width / 2 - 1.0);
      for (let lz = -half; lz <= half; lz += pileStep) {
        const wp = localToWorld(px, pz, yaw, lx, lz);
        pilingItems.push({ x: wp.x, z: wp.z, y: 0.7 });
      }
    }

    if (def.containers) {
      const colors = ['#b6452c', '#2f6f9f', '#d08b2e', '#3f7a52'];
      const spots = [
        [-6, -33], [6, -33],
        [-6, -12], [6, -12],
        [-6, 9], [6, 9],
        [-6, 30], [6, 30]
      ];
      spots.forEach(([lx, lz], i) => {
        const wp = localToWorld(px, pz, yaw, lx, lz);
        containerItems.push({ x: wp.x, z: wp.z, y: deckTopY + 1.7, yaw, color: colors[i % colors.length] });
      });
    }
  });

  BUOY_ANGLES.forEach((a, i) => {
    const r = baseRadius + H.buoyExtraRadius;
    const bx = Math.cos(a) * r;
    const bz = Math.sin(a) * r;
    buoyBodyItems.push({ x: bx, z: bz, y: 0.45 });
    beaconItems.push({ x: bx, z: bz, y: 2.1, scale: 0.45, color: i % 2 === 0 ? '#ff4455' : '#35ff9a' });
  });

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  function buildUnitBoxes(items, mat, name) {
    if (!items.length) return null;
    const mesh = new THREE.InstancedMesh(unitBox, mat, items.length);
    mesh.name = name;
    items.forEach((it, i) => {
      dummy.position.set(it.x, it.y || 0, it.z);
      dummy.rotation.set(0, it.yaw || 0, 0);
      dummy.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
    return mesh;
  }

  function buildInstanced(geo, mat, items, name) {
    if (!items.length) return null;
    const mesh = new THREE.InstancedMesh(geo, mat, items.length);
    mesh.name = name;
    items.forEach((it, i) => {
      dummy.position.set(it.x, it.y || 0, it.z);
      dummy.rotation.set(0, it.yaw || 0, 0);
      if (it.scale !== undefined) dummy.scale.setScalar(it.scale);
      else dummy.scale.set(it.sx ?? 1, it.sy ?? 1, it.sz ?? 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
    return mesh;
  }

  buildUnitBoxes(deckItems, deckMat, 'Harbour_Decks');
  buildUnitBoxes(stripItems, glowCyan, 'Harbour_Pier_Strips');
  buildUnitBoxes(shedItems, shedMat, 'Harbour_Sheds');
  buildUnitBoxes(shedWinItems, glowWarm, 'Harbour_Shed_Windows');

  // merged boat geometry (hull, bow, cabin) — vertex colours
  const boatParts = [
    paintGeo(transformGeo(new THREE.BoxGeometry(2.4, 0.8, 6.0), { y: 0.3 }), '#223247'),
    paintGeo(
      transformGeo(new THREE.ConeGeometry(1.1, 1.8, 4), {
        x: 0, y: 0.3, z: -3.6,
        rx: -Math.PI / 2, ry: Math.PI / 4,
        sx: 1, sy: 1, sz: 0.45
      }),
      '#223247'
    ),
    paintGeo(transformGeo(new THREE.BoxGeometry(1.4, 0.7, 2.2), { y: 0.95, z: 0.5 }), '#0f1622')
  ];
  const boatGeo = mergeGeos(boatParts);
  buildInstanced(boatGeo, boatMat, boatItems, 'Harbour_Boats');
  buildInstanced(new THREE.BoxGeometry(0.5, 0.12, 0.16), glowCyan, boatLightItems, 'Harbour_Boat_Lights');

  // merged crane geometry — vertex colours
  const craneParts = [
    paintGeo(transformGeo(new THREE.BoxGeometry(1.6, 16, 1.6), { y: deckTopY + 8 }), '#d98a2b'),
    paintGeo(transformGeo(new THREE.BoxGeometry(1.2, 1.2, 28), { y: deckTopY + 16, z: 8.5 }), '#d98a2b'),
    paintGeo(transformGeo(new THREE.BoxGeometry(2.4, 1.7, 3.4), { y: deckTopY + 14.6, z: -3.6 }), '#141821'),
    paintGeo(transformGeo(new THREE.BoxGeometry(2.4, 2.4, 2.4), { y: deckTopY + 14.6, z: 0.3 }), '#141821'),
    paintGeo(transformGeo(new THREE.BoxGeometry(0.09, 10, 0.09), { y: deckTopY + 10.5, z: 22 }), '#141821'),
    paintGeo(transformGeo(new THREE.BoxGeometry(3.6, 0.4, 2.0), { y: deckTopY + 5.2, z: 22 }), '#d98a2b')
  ];
  const craneGeo = mergeGeos(craneParts);
  buildInstanced(craneGeo, craneMat, craneItems, 'Harbour_Cranes');

  buildInstanced(new THREE.CylinderGeometry(0.5, 0.6, 4.5, 8), pilingMat, pilingItems, 'Harbour_Pilings');
  buildInstanced(new THREE.CylinderGeometry(0.16, 0.2, 6.4, 6), poleMat, lampPoleItems, 'Harbour_Lamp_Poles');
  buildInstanced(new THREE.SphereGeometry(0.45, 8, 8), glowWarm, lampBulbItems, 'Harbour_Lamp_Bulbs');
  buildInstanced(new THREE.CylinderGeometry(0.8, 1.0, 2.4, 8), darkMat, buoyBodyItems, 'Harbour_Buoys');

  if (containerItems.length) {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(3, 3.2, 7.2), containerMat, containerItems.length);
    mesh.name = 'Harbour_Containers';
    containerItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      tmpColor.set(it.color);
      mesh.setColorAt(i, tmpColor);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
  }

  if (beaconItems.length) {
    const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 8), beaconMat, beaconItems.length);
    mesh.name = 'Harbour_Beacons';
    beaconItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(it.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      tmpColor.set(it.color);
      mesh.setColorAt(i, tmpColor);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
  }

  return group;
}