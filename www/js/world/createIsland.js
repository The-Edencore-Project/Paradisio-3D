import * as THREE from 'three';

export function createIsland(worldData) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Island';

  const island = worldData.island;
  const topY = island.topY;

  const landGeometry = new THREE.CylinderGeometry(
    island.radiusX,
    island.radiusX * 1.0,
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

  const skirtHeight = island.height + 0.4;
  const beachSkirtGeometry = new THREE.CylinderGeometry(
    island.radiusX * 1.003,
    island.radiusX * 1.022,
    skirtHeight,
    64,
    1,
    true
  );

  const beachMaterial = new THREE.MeshStandardMaterial({
    color: '#6a6047',
    roughness: 1.0,
    side: THREE.DoubleSide
  });

  const beachSkirt = new THREE.Mesh(beachSkirtGeometry, beachMaterial);
  beachSkirt.name = 'Coastal_Beach_Skirt';
  beachSkirt.position.y = topY - skirtHeight / 2;
  group.add(beachSkirt);

  const rimGeometry = new THREE.RingGeometry(
    island.radiusX * 0.9995,
    island.radiusX * 1.004,
    64
  );
  const rim = new THREE.Mesh(rimGeometry, beachMaterial);
  rim.name = 'Coastal_Beach_Rim';
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = topY + 0.10;
  group.add(rim);

  group.userData.topY = topY;
  return group;
}