import * as THREE from 'three';

export function createWater(worldData) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Water';

  const size = 700;

  const geometry = new THREE.PlaneGeometry(size, size, 1, 1);
  const material = new THREE.MeshStandardMaterial({
    color: '#0b3a52',
    roughness: 0.35,
    metalness: 0.25
  });

  const water = new THREE.Mesh(geometry, material);
  water.name = 'Harbour_Water';
  water.rotation.x = -Math.PI / 2;
  water.position.y = worldData.waterLevel;
  water.receiveShadow = true;

  group.add(water);

  const edgeMaterial = new THREE.MeshBasicMaterial({
    color: '#38bdf8'
  });

  const edgeGeometry = new THREE.RingGeometry(
    worldData.island.radiusX * 1.02,
    worldData.island.radiusX * 1.04,
    64
  );

  const edge = new THREE.Mesh(edgeGeometry, edgeMaterial);
  edge.name = 'Coastal_Glow_Edge';
  edge.rotation.x = -Math.PI / 2;
  edge.position.y = worldData.waterLevel + 0.03;

  group.add(edge);
  group.userData.water = water;

  return group;
}
