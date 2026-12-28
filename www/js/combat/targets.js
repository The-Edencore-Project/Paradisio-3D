import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

const _m = new THREE.Matrix4();
const _v = new THREE.Vector3();

function makeBoatMesh(color) {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';

  const hullMat = new THREE.MeshLambertMaterial({ color: '#121a26' });
  const trimMat = new THREE.MeshLambertMaterial({ color: '#1d2635' });
  const cabinMat = new THREE.MeshLambertMaterial({ color: '#0d131c' });
  const lightMat = new THREE.MeshBasicMaterial({ color: '#ff5566' });
  const navMat = new THREE.MeshBasicMaterial({ color: '#8ef0ff' });
  const wakeMat = new THREE.MeshBasicMaterial({
    color: '#9fe8ff',
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 8.4), hullMat);
  hull.position.y = 0.55;
  group.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.6, 4), hullMat);
  bow.rotation.x = -Math.PI / 2;
bow.rotation.y = Math.PI / 4;
  bow.scale.set(1, 1, 0.45);
  bow.position.set(0, 0.55, -5.2);
  group.add(bow);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 7.6), trimMat);
  deck.position.y = 1.16;
  group.add(deck);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.15, 2.4), cabinMat);
  cabin.position.set(0, 1.8, 0.8);
  group.add(cabin);

  const nav = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.28), navMat);
  nav.position.set(0, 2.5, 0.4);
  group.add(nav);

  const marker = new THREE.Mesh(new THREE.SphereGeometry(0.42, 6, 5), lightMat);
  marker.position.set(0, 2.9, 1.2);
  group.add(marker);

  const wake = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 16), wakeMat);
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(0, 0.06, 10);
  group.add(wake);

  group.userData.marker = marker;
  group.userData.materials = [hullMat, trimMat, cabinMat, lightMat, navMat, wakeMat];
  group.userData.baseColor = color;
  return group;
}

export function createTargets({ traffic, crowd, worldData, scene }) {
const C = COCKPIT.combat;
  const targets = [];
  let nextId = 1;

  const island = (worldData && worldData.island) || {};
  const rX = island.radiusX || 1750;
  const rZ = island.radiusZ || rX;

  // ---------- boats ----------
  const boats = [];
  const boatCount = C.boatCount;
  for (let i = 0; i < boatCount; i++) {
    const mesh = makeBoatMesh();
    mesh.name = 'Target_Narco_Boat_' + i;
    scene.add(mesh);
    const boat = {
      mesh,
      angle: (i / boatCount) * Math.PI * 2 + 0.6,
      dir: i % 2 === 0 ? 1 : -1,
      speed: C.boatSpeed * (0.85 + (i % 3) * 0.12),
      radiusX: rX * C.boatOrbitFactor,
      radiusZ: rZ * C.boatOrbitFactor
    };
    boats.push(boat);

    const t = {
      id: nextId++,
      kind: 'boat',
      suspect: true,
      lockable: true,
      radius: C.boatRadius,
      points: C.boatPoints,
      hp: C.boatHp,
      maxHp: C.boatHp,
      active: true,
      respawnAt: 0,
      mesh,
      boat,
      position: new THREE.Vector3(),
      getPosition(out) {
return out.copy(t.position);
},
      setActive(on) {
        mesh.visible = on;
      }
    };
    targets.push(t);
  }

  function placeBoat(boat) {
    const x = Math.cos(boat.angle) * boat.radiusX;
    const z = Math.sin(boat.angle) * boat.radiusZ;
    boat.mesh.position.set(x, C.boatWaterY, z);
    const tangent = Math.atan2(
      Math.cos(boat.angle) * boat.radiusZ * boat.dir,
      -Math.sin(boat.angle) * boat.radiusX * boat.dir
    );
    boat.mesh.rotation.y = tangent;
  }

  // ---------- wanted cars (positions come from the traffic system) ----------
  const wanted = (traffic && traffic.wantedCars) ? traffic.wantedCars : [];
  for (const car of wanted) {
    const t = {
      id: nextId++,
      kind: 'car',
      suspect: true,
      lockable: true,
      radius: C.carRadius,
      points: C.carPoints,
      hp: C.carHp,
      maxHp: C.carHp,
      active: true,
      respawnAt: 0,
      car,
      position: new THREE.Vector3(),
      getPosition(out) {
        return out.set(car.x, 1.3, car.z);
},
      setActive(on) {
t.active = on;
      }
    };
    targets.push(t);
  }

  // ---------- pedestrians (read once from the crowd instance matrices) ----------
  const suspects = (crowd && crowd.suspiciousPeople) ? crowd.suspiciousPeople : [];
  const people = [];

  if (crowd && crowd.group) {
    crowd.group.children.forEach((child) => {
      if (!child.isInstancedMesh) return;
      if (!child.name || child.name.indexOf('Crowd_') !== 0) return;
      if (child.name === 'Crowd_Shadows') return;
      for (let i = 0; i < child.count; i++) {
        child.getMatrixAt(i, _m);
        _v.setFromMatrixPosition(_m);
        people.push({ x: _v.x, z: _v.z });
      }
    });
  }

  const suspectSet = new Set();
  for (const s of suspects) {
    let best = -1;
    let bestD = 4;
    for (let i = 0; i < people.length; i++) {
      const d = Math.hypot(people[i].x - s.x, people[i].z - s.z);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best >= 0) suspectSet.add(best);
}

  for (let i = 0; i < people.length; i++) {
const p = people[i];
    const isSuspect = suspectSet.has(i);
    targets.push({
      id: nextId++,
      kind: 'person',
      suspect: isSuspect,
      lockable: isSuspect,
      radius: C.personRadius,
      points: isSuspect ? C.suspectPoints : C.civilianPenalty,
      hp: 1,
      maxHp: 1,
      active: true,
      respawnAt: 0,
      position: new THREE.Vector3(p.x, 1.1, p.z),
      getPosition(out) {
        return out.copy(this.position);
      },
      setActive(on) {
        this.active = on;
      }
    });
  }

  function update(dt) {
    for (const boat of boats) {
      boat.angle += boat.dir * (boat.speed / Math.max(1, (boat.radiusX + boat.radiusZ) * 0.5)) * dt;
      placeBoat(boat);
    }
    for (const t of targets) {
      if (t.kind === 'boat') {
        t.position.copy(t.mesh.position);
      } else if (t.kind === 'car') {
        t.getPosition(t.position);
      }
      if (!t.active && t.respawnAt > 0) {
        t.respawnAt -= dt;
        if (t.respawnAt <= 0) {
          t.active = true;
          t.hp = t.maxHp;
          t.setActive(true);
        }
      }
    }
  }

  update(0);

  return { list: targets, update, boats, peopleCount: people.length, suspectCount: suspectSet.size };
}