import * as THREE from 'three';

export function createBuildings(worldData, topY) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Buildings';

  const buildingMaterial = new THREE.MeshStandardMaterial({
    color: '#111827',
    roughness: 0.85,
    metalness: 0.1
  });

  const windowMaterial = new THREE.MeshBasicMaterial({
    color: '#ffd166'
  });

  worldData.districts.forEach((district) => {
    const count = district.density === 'high' ? 14 : 8;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * district.radius * 0.75;
      const x = district.centre.x + Math.cos(angle) * distance;
      const z = district.centre.z + Math.sin(angle) * distance;

      const height = getHeight(district, worldData);
      const width = 3 + Math.random() * 5;
      const depth = 3 + Math.random() * 5;

      const geometry = new THREE.BoxGeometry(width, height, depth);
      const building = new THREE.Mesh(geometry, buildingMaterial);

      building.position.set(x, topY + height / 2, z);
      building.castShadow = true;
      building.receiveShadow = true;
      group.add(building);

      addWindows(group, x, z, topY, width, depth, height, windowMaterial);
    }
  });

  return group;
}

function getHeight(district, worldData) {
  const range = district.type === 'commercial'
    ? worldData.buildings.downtownHeightRange
    : district.type === 'industrial'
      ? worldData.buildings.industrialHeightRange
      : worldData.buildings.residentialHeightRange;

  return range[0] + Math.random() * (range[1] - range[0]);
}

function addWindows(group, x, z, topY, width, depth, height, material) {
  const rows = Math.max(2, Math.floor(height / 4));

  for (let row = 0; row < rows; row++) {
    const y = topY + 1.5 + row * 3.2;
    const window = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.45, 0.7, 0.08),
      material
    );

    window.position.set(x, y, z + depth / 2 + 0.05);
    group.add(window);
  }
}
