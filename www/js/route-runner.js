import * as THREE from 'three';
import { getMapData } from './map-loader.js';

const vehicles = [];

export function createRouteVehicle(scene, roadId, speed = 0.08) {
  const map = getMapData();
  if (!map) return null;

  const road = map.roads.find((item) => item.id === roadId);
  if (!road || road.points.length < 2) return null;

  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x202638,
    roughness: 0.7
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.5, 2.2),
    bodyMat
  );
  body.position.y = 0.4;
  group.add(body);

  const lightMat = new THREE.MeshBasicMaterial({
    color: 0xffd566
  });

  const light = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.15, 0.1),
    lightMat
  );
  light.position.set(0, 0.45, 1.12);
  group.add(light);

  group.position.set(
    road.points[0].x,
    1.5,
    road.points[0].z
  );

  scene.add(group);

  const vehicle = {
    group,
    road,
    segment: 0,
    t: 0,
    speed
  };

  vehicles.push(vehicle);
  return vehicle;
}

export function updateRouteVehicles() {
  vehicles.forEach((vehicle) => {
    const points = vehicle.road.points;
    const start = points[vehicle.segment];
    const end = points[vehicle.segment + 1];

    if (!start || !end) {
      vehicle.segment = 0;
      vehicle.t = 0;
      return;
    }

    const dx = end.x - start.x;
    const dz = end.z - start.z;
    const length = Math.sqrt(dx * dx + dz * dz);

    if (length < 0.001) return;

    vehicle.t += vehicle.speed / length;

    if (vehicle.t >= 1) {
      vehicle.t = 0;
      vehicle.segment += 1;

      if (vehicle.segment >= points.length - 1) {
        vehicle.segment = 0;
      }
    }

    const currentStart = points[vehicle.segment];
    const currentEnd = points[vehicle.segment + 1];

    if (!currentStart || !currentEnd) return;

    vehicle.group.position.x =
      currentStart.x + (currentEnd.x - currentStart.x) * vehicle.t;

    vehicle.group.position.z =
      currentStart.z + (currentEnd.z - currentStart.z) * vehicle.t;

    const angle = Math.atan2(
      currentEnd.x - currentStart.x,
      currentEnd.z - currentStart.z
    );

    vehicle.group.rotation.y = angle;
  });
}

export function getRouteVehicles() {
  return vehicles;
}

