import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

export function createGardenRoads(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenRoads';

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x5b626c,
    roughness: 1
  });

  for (const road of gardenWorld.roads) {
    if (road.type === 'ring' || road.type === 'cone_ring') {
      const radius = Math.hypot(road.points[0][0] - road.points[1][0], road.points[0][2] - road.points[1][2]);
      const ringGeo = new THREE.TorusGeometry(radius, road.width / 2, 8, 72);
      const ringMesh = new THREE.Mesh(ringGeo, roadMaterial);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = road.points[0][1];
      group.add(ringMesh);
    }
  }

  return group;
}
