import * as THREE from 'three';

export function createIsland(worldData) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Island';

  const island = worldData.island;
  const topY = island.topY;

  const landGeometry = new THREE.CylinderGeometry(
    island.radiusX,
    island.radiusX * 1.04,
    island.height,
    48
  );

  const landMaterial = new THREE.MeshStandardMaterial({
    color: '#173f35',
    roughness: 0.95,
    metalness: 0.0
  });

  const land = new THREE.Mesh(landGeometry, landMaterial);
  land.name = 'Main_Landmass';
  land.position.y = topY - (island.height / 2);
  land.receiveShadow = true;
  group.add(land);

  const beachGeometry = new THREE.CylinderGeometry(
    island.radiusX * 1.015,
    island.radiusX * 1.06,
    0.35,
    48
  );

  const beachMaterial = new THREE.MeshStandardMaterial({
    color: '#c8b98a',
    roughness: 1.0
  });

  const beach = new THREE.Mesh(beachGeometry, beachMaterial);
  beach.name = 'Coastal_Beach';
  beach.position.y = topY - 0.12;
  beach.receiveShadow = true;
  group.add(beach);

  group.userData.topY = topY;
  return group;
}
