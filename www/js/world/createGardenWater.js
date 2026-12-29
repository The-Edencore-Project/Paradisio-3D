// Paradisio-3D — G2: Garden City Island sea.
// Deep night sea under the land; the shallow halos live in createGardenLand.js.

import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

export function createGardenWater() {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenWater';

  const geo = new THREE.PlaneGeometry(40000, 40000, 1, 1);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x061530,
    roughness: 0.45,
    metalness: 0.15
  });
  const sea = new THREE.Mesh(geo, mat);
  sea.name = 'Garden_Deep_Sea';
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = GARDEN.seaLevel;
  group.add(sea);

  group.userData.sea = sea;
  return group;
}
