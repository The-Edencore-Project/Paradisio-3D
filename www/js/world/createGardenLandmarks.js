import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

export function createGardenLandmarks(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenLandmarks';

  const pierMaterial = new THREE.MeshStandardMaterial({
    color: 0xc9a26b,
    roughness: 1
  });
  const hotelMaterial = new THREE.MeshStandardMaterial({
    color: 0x3b4655,
    roughness: 0.7
  });
  const caveMaterial = new THREE.MeshStandardMaterial({
    color: 0x141414,
    roughness: 1
  });
  const caveGlowMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xffd166,
    emissiveIntensity: 0.45,
    roughness: 1
  });

  // Cross piers
  for (const pier of gardenWorld.piers) {
    const pierGeo = new THREE.BoxGeometry(pier.length, 3, pier.width);
    const pierMesh = new THREE.Mesh(pierGeo, pierMaterial);
    pierMesh.position.set(
      pier.root[0] + (pier.tip[0] - pier.root[0]) / 2,
      pier.deckY,
      pier.root[1] + (pier.tip[1] - pier.root[1]) / 2
    );
    pierMesh.rotation.y = pier.angle;
    group.add(pierMesh);
  }

  // Crater lake island hotel
  const hotelGeo = new THREE.BoxGeometry(48, 58, 48);
  const hotelMesh = new THREE.Mesh(hotelGeo, hotelMaterial);
  hotelMesh.position.set(
    gardenWorld.volcano.island.cx,
    gardenWorld.volcano.lake.y + 29,
    gardenWorld.volcano.island.cz
  );
  group.add(hotelMesh);

  // Mayor's cave mouth with warm glow
  const caveGeo = new THREE.BoxGeometry(gardenWorld.volcano.cave.width, gardenWorld.volcano.cave.height, 20);
  const caveMesh = new THREE.Mesh(caveGeo, caveMaterial);
  caveMesh.position.set(
    gardenWorld.volcano.cave.x,
    gardenWorld.volcano.cave.y + gardenWorld.volcano.cave.height / 2,
    gardenWorld.volcano.cave.z
  );
  group.add(caveMesh);

  const caveGlowGeo = new THREE.BoxGeometry(gardenWorld.volcano.cave.width - 4, gardenWorld.volcano.cave.height - 4, 2);
  const caveGlowMesh = new THREE.Mesh(caveGlowGeo, caveGlowMaterial);
  caveGlowMesh.position.set(
    gardenWorld.volcano.cave.x,
    gardenWorld.volcano.cave.y + gardenWorld.volcano.cave.height / 2,
    gardenWorld.volcano.cave.z + 9
  );
  group.add(caveGlowMesh);

  return group;
}
