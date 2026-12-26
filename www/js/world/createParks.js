import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

export function createParks(worldData, topY) {
  const P = COCKPIT.parks;
  const group = new THREE.Group();
  group.name = 'Paradisio_Parks';

  const grassMaterial = new THREE.MeshStandardMaterial({
    color: P.grassColor,
    roughness: 1
  });

  const pathMaterial = new THREE.MeshStandardMaterial({
    color: P.pathColor,
    roughness: 1
  });

  worldData.parks.forEach((park) => {
    const grass = new THREE.Mesh(
      new THREE.CircleGeometry(park.radius, P.segments),
      grassMaterial
    );

    grass.name = park.id;
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(
      park.centre.x,
      topY + P.grassYOffset,
      park.centre.z
    );
    grass.receiveShadow = true;
    group.add(grass);

    const path = new THREE.Mesh(
      new THREE.RingGeometry(
        park.radius * P.pathInnerFactor,
        park.radius * P.pathOuterFactor,
        P.segments
      ),
      pathMaterial
    );

    path.rotation.x = -Math.PI / 2;
    path.position.set(
      park.centre.x,
      topY + P.pathYOffset,
      park.centre.z
    );
    group.add(path);
  });

  return group;
}