import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

export function createGardenLand(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenLand';

  const landMat = new THREE.MeshStandardMaterial({
    color: 0x347a48,
    roughness: 1
  });
  const sandMat = new THREE.MeshStandardMaterial({
    color: 0xb2936b,
    roughness: 1
  });
  const shallowMat = new THREE.MeshStandardMaterial({
    color: 0x12688f,
    transparent: false
  });
  const deepMat = new THREE.MeshStandardMaterial({
    color: 0x061530,
    transparent: false
  });

  // Garden City flat plain
  const plainGeo = new THREE.CircleGeometry(1515, 64);
  const plainMesh = new THREE.Mesh(plainGeo, landMat);
  plainMesh.rotation.x = -Math.PI / 2;
  plainMesh.position.set(gardenWorld.gardenCity.centre.x, GARDEN.plainTopY, gardenWorld.gardenCity.centre.z);
  group.add(plainMesh);

  // The Green central park
  const greenGeo = new THREE.CircleGeometry(gardenWorld.gardenCity.greenRadius, 48);
  const greenMesh = new THREE.Mesh(greenGeo, new THREE.MeshStandardMaterial({ color: 0x1c6f3a, roughness: 1 }));
  greenMesh.rotation.x = -Math.PI / 2;
  greenMesh.position.set(gardenWorld.gardenCity.centre.x, GARDEN.plainTopY + 0.05, gardenWorld.gardenCity.centre.z);
  group.add(greenMesh);

  // Volcano terraces
  const v = gardenWorld.volcano;
  for (let i = 0; i < v.terraces.length; i++) {
    const t = v.terraces[i];
    const terraceGeo = new THREE.CylinderGeometry(t.radius, t.radius, 4, 48, 1, true);
    const terraceMesh = new THREE.Mesh(terraceGeo, new THREE.MeshStandardMaterial({
      color: 0x7b5d44,
      roughness: 1
    }));
    terraceMesh.position.set(v.centre.x, t.y + 2, v.centre.z);
    group.add(terraceMesh);
  }

  // Crater lake
  const lakeGeo = new THREE.CircleGeometry(v.lake.radius, 64);
  const lakeMesh = new THREE.Mesh(lakeGeo, new THREE.MeshStandardMaterial({
    color: 0x22e0ea,
    roughness: 0.1
  }));
  lakeMesh.rotation.x = -Math.PI / 2;
  lakeMesh.position.set(v.lake.cx, v.lake.y, v.lake.cz);
  group.add(lakeMesh);

  // Crater lake hotel islet
  const isletGeo = new THREE.CircleGeometry(v.island.radius, 32);
  const isletMesh = new THREE.Mesh(isletGeo, new THREE.MeshStandardMaterial({
    color: 0x2c8f50,
    roughness: 1
  }));
  isletMesh.rotation.x = -Math.PI / 2;
  isletMesh.position.set(v.island.cx, v.lake.y + 2, v.island.cz);
  group.add(isletMesh);

  return group;
}
