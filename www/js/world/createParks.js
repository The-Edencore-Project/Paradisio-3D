import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

export function createParks(worldData, topY) {
  const P = COCKPIT.parks;
  const group = new THREE.Group();
  group.name = 'Paradisio_Parks';

  const grassMaterial = new THREE.MeshStandardMaterial({ color: P.grassColor, roughness: 1 });
  const pathMaterial = new THREE.MeshStandardMaterial({ color: P.pathColor, roughness: 1 });

  const grassGeo = new THREE.CircleGeometry(1, P.segments);
  grassGeo.rotateX(-Math.PI / 2);
  const pathGeo = new THREE.RingGeometry(P.pathInnerFactor, P.pathOuterFactor, P.segments);
  pathGeo.rotateX(-Math.PI / 2);

  const parks = worldData.parks || [];
  if (parks.length === 0) return group;

  for (const park of parks) {
    const grass = new THREE.Mesh(grassGeo, grassMaterial);
    grass.scale.setScalar(park.radius);
    grass.position.set(park.centre.x, topY, park.centre.z);
    group.add(grass);

    const path = new THREE.Mesh(pathGeo, pathMaterial);
    path.scale.setScalar(park.radius);
    path.position.set(park.centre.x, topY + 0.005, park.centre.z);
    group.add(path);
  }

  return group;
}
