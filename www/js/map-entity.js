import * as THREE from 'three';
import { getMapData } from './map-loader.js';

const buildingMat = new THREE.MeshStandardMaterial({
  color: 0x151824,
  roughness: 0.85
});

const windowMat = new THREE.MeshBasicMaterial({
  color: 0xffd566
});

const vehicleMat = new THREE.MeshStandardMaterial({
  color: 0x222838,
  roughness: 0.7
});

const markerMat = new THREE.MeshBasicMaterial({
  color: 0x00e5ff
});

export function createBuildings(scene) {
  const map = getMapData();
  if (!map) return;

  const districts = map.locations.filter(
    (item) => item.type === 'district'
  );

  districts.forEach((district) => {
    const count = district.id === 'downtown' ? 8 : 4;

    for (let i = 0; i < count; i++) {
      const w = 2.5 + Math.random() * 2.5;
      const d = 2.5 + Math.random() * 2.5;
      const h = 5 + Math.random() * 12;

      const building = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        buildingMat
      );

      const x = district.x + (Math.random() * 8 - 4);
      const z = district.z + (Math.random() * 8 - 4);

      building.position.set(x, 1.5 + h / 2, z);
      scene.add(building);

      addWindows(scene, x, z, w, d, h);
    }
  });
}

function addWindows(scene, x, z, w, d, h) {
  for (let y = 3; y < h - 1; y += 2.4) {
    for (let offset = -w / 2 + 0.6; offset < w / 2 - 0.4; offset += 1.2) {
      if (Math.random() > 0.45) {
        const win = new THREE.Mesh(
          new THREE.PlaneGeometry(0.4, 0.6),
          windowMat
        );

        win.position.set(x + offset, 1.5 + y, z + d / 2 + 0.03);
        scene.add(win);
      }
    }
  }
}

export function createLocationMarkers(scene) {
  const map = getMapData();
  if (!map) return;

  map.locations.forEach((location) => {
    const marker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 1.4, 10),
      markerMat
    );

    marker.position.set(location.x, 2.2, location.z);
    scene.add(marker);
  });
}

export function createVehicle(scene, x, z) {
  const vehicle = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.5, 2.2),
    vehicleMat
  );
  body.position.y = 0.4;
  vehicle.add(body);

  const light = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.15, 0.1),
    windowMat
  );
  light.position.set(0, 0.45, 1.12);
  vehicle.add(light);

  vehicle.position.set(x, 1.5, z);
  scene.add(vehicle);

  return vehicle;
}

export function createNPC(scene, x, z) {
  const npcMat = new THREE.MeshStandardMaterial({
    color: 0x8899aa,
    roughness: 0.8
  });

  const npc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.3, 1.1, 8),
    npcMat
  );

  npc.position.set(x, 2.05, z);
  scene.add(npc);

  return npc;
}

