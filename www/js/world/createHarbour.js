import * as THREE from 'three';

const PIER_DEFS = [
  { angle: 0.08, length: 70, width: 12, boats: 1, crane: false },
  { angle: 0.26, length: 60, width: 10, boats: 1, crane: false },
  { angle: 0.46, length: 98, width: 18, boats: 1, crane: true, containers: true },
  { angle: 0.66, length: 66, width: 11, boats: 1, crane: false },
  { angle: 0.86, length: 84, width: 13, boats: 1, crane: true }
];

export function createHarbour(worldData, topY) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Harbour';

  const baseRadius = worldData.island.radiusX - 11;
  const deckTopY = topY + 0.06;

  const deckMat = new THREE.MeshStandardMaterial({ color: '#2c313c', roughness: 0.9 });
  const shedMat = new THREE.MeshStandardMaterial({ color: '#1d2838', roughness: 0.85 });
  const craneMat = new THREE.MeshStandardMaterial({ color: '#d98a2b', roughness: 0.65, metalness: 0.15 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#141821', roughness: 0.8 });
  const hullMat = new THREE.MeshStandardMaterial({ color: '#223247', roughness: 0.7 });
  const cabinMat = new THREE.MeshStandardMaterial({ color: '#0f1622', roughness: 0.8 });
  const glowCyan = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
  const glowWarm = new THREE.MeshBasicMaterial({ color: '#ffd166' });

  const pilingPositions = [];
  const lampPoles = [];
  const lampBulbs = [];
  const containerInstances = [];

  PIER_DEFS.forEach((def, index) => {
    const { angle, length, width } = def;
    const yaw = Math.PI / 2 - angle;
    const centerRadius = baseRadius + length / 2;
    const px = Math.cos(angle) * centerRadius;
    const pz = Math.sin(angle) * centerRadius;

    const pier = new THREE.Group();
    pier.name = `Pier_${index}`;
    pier.position.set(px, 0, pz);
    pier.rotation.y = yaw;
    group.add(pier);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.5, length), deckMat);
    deck.position.y = deckTopY - 0.25;
    pier.add(deck);

    for (const side of [-1, 1]) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.08, length - 0.4),
        glowCyan
      );
      strip.position.set(side * (width / 2 - 0.12), deckTopY + 0.05, 0);
      pier.add(strip);
    }

    const shedCount = def.containers ? 2 : 1;
    for (let s = 0; s < shedCount; s++) {
      const sx = shedCount === 1 ? 0 : (s === 0 ? -1 : 1) * (width / 2 - 3.2);
      const sz = -length / 2 + 8;

      const shed = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.2, 5.6), shedMat);
      shed.position.set(sx, deckTopY + 1.6, sz);
      pier.add(shed);

      const win = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 0.08), glowWarm);
      win.position.set(sx, deckTopY + 2.1, sz + 2.84);
      pier.add(win);
    }

    if (def.boats) {
      const side = index % 2 === 0 ? 1 : -1;
      const boat = createMooredBoat(hullMat, cabinMat, glowCyan);
      boat.position.set(side * (width / 2 + 3.4), 0, length / 2 - 14);
      boat.scale.setScalar(1.35);
      pier.add(boat);
    }

    if (def.crane) {
      addCrane(pier, craneMat, darkMat, length, deckTopY);
    }

    const lampXs = [-(width / 2 - 0.8), width / 2 - 0.8];
    const lampZs = [-length * 0.22, length * 0.25];
    for (const lx of lampXs) {
      for (const lz of lampZs) {
        const wp = localToWorld(px, pz, yaw, lx, lz);
        lampPoles.push({ x: wp.x, y: deckTopY + 2.1, z: wp.z });
        lampBulbs.push({ x: wp.x, y: deckTopY + 4.35, z: wp.z });
      }
    }

    const pileStep = 12;
    const half = length / 2 - 4;
    for (const side of [-1, 1]) {
      const lx = side * (width / 2 - 0.7);
      for (let lz = -half; lz <= half; lz += pileStep) {
        const wp = localToWorld(px, pz, yaw, lx, lz);
        pilingPositions.push({ x: wp.x, z: wp.z });
      }
    }

    if (def.containers) {
      const colors = ['#b6452c', '#2f6f9f', '#d08b2e', '#3f7a52'];
      const spots = [
        [-4.0, -22], [4.0, -22],
        [-4.0, -8], [4.0, -8],
        [-4.0, 6], [4.0, 6],
        [-4.0, 20], [4.0, 20]
      ];

      spots.forEach(([lx, lz], i) => {
        const wp = localToWorld(px, pz, yaw, lx, lz);
        containerInstances.push({
          x: wp.x,
          y: deckTopY + 1.3,
          z: wp.z,
          yaw,
          color: colors[i % colors.length]
        });
      });
    }
  });

  if (pilingPositions.length > 0) {
    const pilingGeo = new THREE.CylinderGeometry(0.34, 0.4, 3.0, 8);
    const pilingMat = new THREE.MeshStandardMaterial({ color: '#0e1118', roughness: 0.95 });
    const pilings = new THREE.InstancedMesh(pilingGeo, pilingMat, pilingPositions.length);
    pilings.name = 'Pier_Pilings';

    const dummy = new THREE.Object3D();
    pilingPositions.forEach((p, i) => {
      dummy.position.set(p.x, 0.45, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pilings.setMatrixAt(i, dummy.matrix);
    });

    pilings.instanceMatrix.needsUpdate = true;
    group.add(pilings);
  }

  if (lampPoles.length > 0) {
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.13, 4.2, 6);
    const poleMat = new THREE.MeshStandardMaterial({ color: '#1a1f2b', roughness: 0.7 });
    const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampPoles.length);
    poles.name = 'Harbour_Lamp_Poles';

    const bulbGeo = new THREE.SphereGeometry(0.3, 8, 8);
    const bulbs = new THREE.InstancedMesh(bulbGeo, glowWarm, lampBulbs.length);
    bulbs.name = 'Harbour_Lamp_Bulbs';

    const dummy = new THREE.Object3D();

    lampPoles.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poles.setMatrixAt(i, dummy.matrix);
    });

    lampBulbs.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.updateMatrix();
      bulbs.setMatrixAt(i, dummy.matrix);
    });

    poles.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    group.add(poles);
    group.add(bulbs);
  }

  if (containerInstances.length > 0) {
    const containerGeo = new THREE.BoxGeometry(2.4, 2.6, 6);
    const containerMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 });
    const containers = new THREE.InstancedMesh(
      containerGeo,
      containerMat,
      containerInstances.length
    );
    containers.name = 'Harbour_Containers';

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    containerInstances.forEach((c, i) => {
      dummy.position.set(c.x, c.y, c.z);
      dummy.rotation.set(0, c.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      containers.setMatrixAt(i, dummy.matrix);
      color.set(c.color);
      containers.setColorAt(i, color);
    });

    containers.instanceMatrix.needsUpdate = true;
    if (containers.instanceColor) containers.instanceColor.needsUpdate = true;
    group.add(containers);
  }

  const buoyAngles = [0.17, 0.36, 0.56, 0.76];
  buoyAngles.forEach((a, i) => {
    const r = baseRadius + 110;
    const buoy = new THREE.Group();
    buoy.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.7, 1.6, 8),
      darkMat
    );
    body.position.y = 0.3;
    buoy.add(body);

    const light = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 8, 8),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#ff4455' : '#35ff9a'
      })
    );
    light.position.y = 1.4;
    buoy.add(light);

    group.add(buoy);
  });

  return group;
}

function localToWorld(px, pz, yaw, lx, lz) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  return {
    x: px + lx * cosY + lz * sinY,
    z: pz - lx * sinY + lz * cosY
  };
}

function createMooredBoat(hullMat, cabinMat, glowMat) {
  const boat = new THREE.Group();

  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 6.0), hullMat);
  hull.position.y = 0.3;
  boat.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.8, 4), hullMat);
  bow.rotation.x = -Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(1, 1, 0.45);
  bow.position.set(0, 0.3, -3.6);
  boat.add(bow);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 2.2), cabinMat);
  cabin.position.set(0, 0.95, 0.5);
  boat.add(cabin);

  const light = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.16), glowMat);
  light.position.set(0, 1.36, 0.4);
  boat.add(light);

  return boat;
}

function addCrane(pier, craneMat, darkMat, length, deckTopY) {
  const crane = new THREE.Group();
  crane.position.set(0, 0, length / 2 - 22);

  const tower = new THREE.Mesh(new THREE.BoxGeometry(1.2, 12, 1.2), craneMat);
  tower.position.y = deckTopY + 6;
  crane.add(tower);

  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 21), craneMat);
  boom.position.set(0, deckTopY + 12, 6.5);
  crane.add(boom);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 2.6), darkMat);
  counter.position.set(0, deckTopY + 11, -2.8);
  crane.add(counter);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 1.8), darkMat);
  cabin.position.set(0, deckTopY + 11, 0.2);
  crane.add(cabin);

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 6, 6),
    new THREE.MeshBasicMaterial({ color: '#ff3344' })
  );
  beacon.position.set(0, deckTopY + 13, 0);
  crane.add(beacon);

  const cable = new THREE.Mesh(new THREE.BoxGeometry(0.07, 8, 0.07), darkMat);
  cable.position.set(0, deckTopY + 8, 16.5);
  crane.add(cable);

  const spreader = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.3, 1.5), craneMat);
  spreader.position.set(0, deckTopY + 4, 16.5);
  crane.add(spreader);

  pier.add(crane);
}