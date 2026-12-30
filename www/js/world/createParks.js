import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

export function createParks(worldData, topY) {
  const P = COCKPIT.parks;
  const group = new THREE.Group();
  group.name = 'Paradisio_Parks';

  const parks = worldData.parks || [];
  if (parks.length === 0) return group;

  const grassMaterial = new THREE.MeshStandardMaterial({ color: P.grassColor, roughness: 1 });
  const pathMaterial = new THREE.MeshStandardMaterial({ color: P.pathColor, roughness: 1 });

  const grassGeo = new THREE.CircleGeometry(1, P.segments);
  grassGeo.rotateX(-Math.PI / 2);
  const pathGeo = new THREE.RingGeometry(P.pathInnerFactor, P.pathOuterFactor, P.segments);
  pathGeo.rotateX(-Math.PI / 2);

  const grassMesh = new THREE.InstancedMesh(grassGeo, grassMaterial, parks.length);
  grassMesh.name = 'Park_Grass';
  grassMesh.receiveShadow = true;

  const pathMesh = new THREE.InstancedMesh(pathGeo, pathMaterial, parks.length);
  pathMesh.name = 'Park_Path';

  const dummy = new THREE.Object3D();

  parks.forEach((park, i) => {
    dummy.position.set(park.centre.x, topY + P.grassYOffset, park.centre.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(park.radius, 1, park.radius);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(i, dummy.matrix);

    dummy.position.set(park.centre.x, topY + P.pathYOffset, park.centre.z);
    dummy.updateMatrix();
    pathMesh.setMatrixAt(i, dummy.matrix);
  });

  grassMesh.instanceMatrix.needsUpdate = true;
  pathMesh.instanceMatrix.needsUpdate = true;

  group.add(grassMesh);
  group.add(pathMesh);
  return group;
}