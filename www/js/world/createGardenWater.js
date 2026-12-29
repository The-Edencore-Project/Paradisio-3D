import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

export function createGardenWater(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenWater';

  const shallowMat = new THREE.MeshStandardMaterial({
    color: 0x12688f,
    roughness: 0.2
  });
  const deepMat = new THREE.MeshStandardMaterial({
    color: 0x061530,
    roughness: 0.2
  });

  // Outer deep sea
  const deepGeo = new THREE.PlaneGeometry(16000, 16000);
  const deepMesh = new THREE.Mesh(deepGeo, deepMat);
  deepMesh.rotation.x = -Math.PI / 2;
  deepMesh.position.y = GARDEN.seaLevel;
  group.add(deepMesh);

  // Shallow turquoise halo band
  const shallowGeo = new THREE.RingGeometry(6200, 6500, 128);
  const shallowMesh = new THREE.Mesh(shallowGeo, shallowMat);
  shallowMesh.rotation.x = -Math.PI / 2;
  shallowMesh.position.y = GARDEN.seaLevel + 0.1;
  group.add(shallowMesh);

  return group;
}
