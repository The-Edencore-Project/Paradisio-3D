import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

export function createGardenTowers(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenTowers';

  const pierMaterial = new THREE.MeshStandardMaterial({
    color: 0x3a3f4b,
    roughness: 1
  });
  const slabMaterial = new THREE.MeshStandardMaterial({
    color: 0x4b525e,
    roughness: 1
  });
  const towerMaterial = new THREE.MeshStandardMaterial({
    color: 0x2b303b,
    roughness: 1
  });
  const soffitMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xffd166,
    emissiveIntensity: 0.35,
    roughness: 1
  });

  for (const tower of gardenWorld.gardenCity.towers) {
    const baseY = GARDEN.plainTopY + tower.lift;

    // Four corner support piers
    const pierGeo = new THREE.BoxGeometry(7, tower.lift, 7);
    for (let corner = 0; corner < 4; corner++) {
      const angle = tower.ry + (corner * Math.PI / 2);
      const offset = 22;
      const pier = new THREE.Mesh(pierGeo, pierMaterial);
      pier.position.set(
        tower.x + Math.cos(angle) * offset,
        GARDEN.plainTopY + tower.lift / 2,
        tower.z + Math.sin(angle) * offset
      );
      group.add(pier);
    }

    // Transfer slab
    const slabGeo = new THREE.BoxGeometry(tower.w + 16, 4, tower.w + 16);
    const slab = new THREE.Mesh(slabGeo, slabMaterial);
    slab.position.set(tower.x, baseY + 2, tower.z);
    group.add(slab);

    // Glowing gold soffit band
    const soffitGeo = new THREE.BoxGeometry(tower.w + 18, 1.5, tower.w + 18);
    const soffit = new THREE.Mesh(soffitGeo, soffitMaterial);
    soffit.position.set(tower.x, baseY, tower.z);
    group.add(soffit);

    // Main tower body
    const towerGeo = new THREE.BoxGeometry(tower.w, tower.h, tower.w);
    const towerMesh = new THREE.Mesh(towerGeo, towerMaterial);
    towerMesh.position.set(tower.x, baseY + tower.h / 2 + 4, tower.z);
    towerMesh.rotation.y = tower.ry;
    group.add(towerMesh);
  }

  return group;
}
