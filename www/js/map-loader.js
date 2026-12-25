import * as THREE from 'three';

let mapData = null;

export async function loadMapData() {
  const response = await fetch('./data/map-data.json');

  if (!response.ok) {
    throw new Error('Failed to load Paradisio map data');
  }

  mapData = await response.json();
  return mapData;
}

export function getMapData() {
  return mapData;
}

export function getLocationById(id) {
  if (!mapData) return null;

  return mapData.locations.find((item) => item.id === id) || null;
}

export function getRoadById(id) {
  if (!mapData) return null;

  return mapData.roads.find((item) => item.id === id) || null;
}

export function getSpawnPoint(type) {
  if (!mapData) return null;

  return mapData.spawn_points.find((item) => item.type === type) || null;
}

export function createGroundFromMap(scene) {
  if (!mapData) return;

  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x3a3a3a,
    roughness: 0.95
  });

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    groundMat
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 1.4;
  scene.add(ground);
}

export function createRoadsFromMap(scene) {
  if (!mapData) return;

  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x171717,
    roughness: 0.9
  });

  const lineMat = new THREE.MeshBasicMaterial({
    color: 0xffd566
  });

  mapData.roads.forEach((road) => {
    for (let i = 0; i < road.points.length - 1; i++) {
      const start = road.points[i];
      const end = road.points[i + 1];

      const dx = end.x - start.x;
      const dz = end.z - start.z;
      const length = Math.sqrt(dx * dx + dz * dz);
      const angle = Math.atan2(dx, dz);

      const roadMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, length),
        roadMat
      );

      roadMesh.rotation.x = -Math.PI / 2;
      roadMesh.rotation.z = -angle;
      roadMesh.position.set(
        (start.x + end.x) / 2,
        1.45,
        (start.z + end.z) / 2
      );

      scene.add(roadMesh);

      const centreLine = new THREE.Mesh(
        new THREE.PlaneGeometry(0.18, length * 0.8),
        lineMat
      );

      centreLine.rotation.x = -Math.PI / 2;
      centreLine.rotation.z = -angle;
      centreLine.position.set(
        (start.x + end.x) / 2,
        1.48,
        (start.z + end.z) / 2
      );

      scene.add(centreLine);
    }
  });
}

export function createLocationsFromMap(scene) {
  if (!mapData) return;

  const markerMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff
  });

  mapData.locations.forEach((location) => {
    const marker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 1.2, 12),
      markerMat
    );

    marker.position.set(location.x, 2.1, location.z);
    scene.add(marker);
  });
}

