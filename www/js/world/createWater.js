import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

export function createWater(worldData) {
  const W = COCKPIT.water;
  const group = new THREE.Group();
  group.name = 'Paradisio_Water';

  const geometry = new THREE.PlaneGeometry(W.size, W.size, 1, 1);
  const material = new THREE.MeshStandardMaterial({
    color: W.color,
    roughness: W.roughness,
    metalness: W.metalness
  });

  const water = new THREE.Mesh(geometry, material);
  water.name = 'Harbour_Water';
  water.rotation.x = -Math.PI / 2;
  water.position.y = worldData.waterLevel;
  water.receiveShadow = true;
  group.add(water);

  const edgeMaterial = new THREE.MeshBasicMaterial({ color: W.edgeColor });
  const edgeGeometry = new THREE.RingGeometry(
    worldData.island.radiusX * W.edgeInnerFactor,
    worldData.island.radiusX * W.edgeOuterFactor,
    W.edgeSegments
  );
  const edge = new THREE.Mesh(edgeGeometry, edgeMaterial);
  edge.name = 'Coastal_Glow_Edge';
  edge.rotation.x = -Math.PI / 2;
  edge.position.y = worldData.waterLevel + W.edgeYOffset;
  group.add(edge);

  group.userData.water = water;
  return group;
}