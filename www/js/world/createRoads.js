import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

export function createRoads(worldData, topY) {
  const R = COCKPIT.roads;
  const group = new THREE.Group();
  group.name = 'Paradisio_Roads';

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: R.roadColor,
    roughness: 0.9
  });
  const centreLineMaterial = new THREE.MeshBasicMaterial({
    color: R.centreLineColor
  });

  const islandRadius = worldData.island.radiusX;

  // REDUCED concentric ring count + WIDER variable spacing to fix spaghetti roads
  const ringCount = 9;
  const rings = [];
  for (let i = 1; i <= ringCount; i++) {
    const t = Math.pow(i / ringCount, 1.35);
    rings.push(islandRadius * t);
  }

  const spokeCount = R.spokeCount ?? 8;
  const roadWidth = R.roadWidth;
  const centreLineWidth = R.centreLineWidth;

  for (const radius of rings) {
    const roadGeo = new THREE.RingGeometry(radius - roadWidth / 2, radius + roadWidth / 2, 64);
    roadGeo.rotateX(-Math.PI / 2);
    const roadMesh = new THREE.Mesh(roadGeo, roadMaterial);
    roadMesh.position.y = topY;
    group.add(roadMesh);

    const lineGeo = new THREE.RingGeometry(radius - centreLineWidth / 2, radius + centreLineWidth / 2, 64);
    lineGeo.rotateX(-Math.PI / 2);
    const lineMesh = new THREE.Mesh(lineGeo, centreLineMaterial);
    lineMesh.position.y = topY + 0.01;
    group.add(lineMesh);
  }

  for (let s = 0; s < spokeCount; s++) {
    const angle = (s / spokeCount) * Math.PI * 2;
    const endX = Math.cos(angle) * islandRadius;
    const endZ = Math.sin(angle) * islandRadius;

    const roadGeo = new THREE.PlaneGeometry(islandRadius * 2, roadWidth);
    roadGeo.rotateX(-Math.PI / 2);
    const roadMesh = new THREE.Mesh(roadGeo, roadMaterial);
    roadMesh.position.set(endX / 2, topY, endZ / 2);
    roadMesh.rotation.y = angle;
    group.add(roadMesh);

    const lineGeo = new THREE.PlaneGeometry(islandRadius * 2, centreLineWidth);
    lineGeo.rotateX(-Math.PI / 2);
    const lineMesh = new THREE.Mesh(lineGeo, centreLineMaterial);
    lineMesh.position.set(endX / 2, topY + 0.01, endZ / 2);
    lineMesh.rotation.y = angle;
    group.add(lineMesh);
  }

  return group;
}
