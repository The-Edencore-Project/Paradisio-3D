import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

export function createGardenGreen(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenGreen';

  const grassMaterial = new THREE.MeshStandardMaterial({
    color: 0x1c6f3a,
    roughness: 1
  });
  const farmMaterial = new THREE.MeshStandardMaterial({
    color: 0x5b4b32,
    roughness: 1
  });
  const orchardMaterial = new THREE.MeshStandardMaterial({
    color: 0x2b7a3f,
    roughness: 1
  });

  // Large farm quad
  const farmGeo = new THREE.PlaneGeometry(1200, 900);
  const farmMesh = new THREE.Mesh(farmGeo, farmMaterial);
  farmMesh.rotation.x = -Math.PI / 2;
  farmMesh.position.set(-4200, GARDEN.plainTopY + 0.02, -1800);
  group.add(farmMesh);

  // Orchard patches
  const orchardGeo = new THREE.CircleGeometry(260, 32);
  const orchardMesh = new THREE.Mesh(orchardGeo, orchardMaterial);
  orchardMesh.rotation.x = -Math.PI / 2;
  orchardMesh.position.set(-3800, GARDEN.plainTopY + 0.02, 2100);
  group.add(orchardMesh);

  return group;
}
