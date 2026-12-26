import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

export function createIsland(worldData) {
  const I = COCKPIT.island;
  const group = new THREE.Group();
  group.name = 'Paradisio_Island';

  const island = worldData.island;
  const topY = island.topY;

  const landGeometry = new THREE.CylinderGeometry(
    island.radiusX,
    island.radiusX * 1.0,
    island.height,
    I.landSegments
  );

  const landMaterial = new THREE.MeshStandardMaterial({
    color: I.landColor,
    roughness: 0.95,
    metalness: 0.0
  });

  const land = new THREE.Mesh(landGeometry, landMaterial);
  land.name = 'Main_Landmass';
  land.position.y = topY - (island.height / 2);
  land.receiveShadow = true;
  group.add(land);

  const skirtHeight = island.height + I.skirtExtraHeight;
  const beachSkirtGeometry = new THREE.CylinderGeometry(
    island.radiusX * I.skirtTopFactor,
    island.radiusX * I.skirtBottomFactor,
    skirtHeight,
    I.skirtSegments,
    1,
    true
  );

  const beachMaterial = new THREE.MeshStandardMaterial({
    color: I.sandColor,
    roughness: 1.0,
    side: THREE.DoubleSide
  });

  const beachSkirt = new THREE.Mesh(beachSkirtGeometry, beachMaterial);
  beachSkirt.name = 'Coastal_Beach_Skirt';
  beachSkirt.position.y = topY - skirtHeight / 2;
  group.add(beachSkirt);

  const rimGeometry = new THREE.RingGeometry(
    island.radiusX * I.rimInnerFactor,
    island.radiusX * I.rimOuterFactor,
    I.rimSegments
  );
  const rim = new THREE.Mesh(rimGeometry, beachMaterial);
  rim.name = 'Coastal_Beach_Rim';
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = topY + I.rimYOffset;
  group.add(rim);

  group.userData.topY = topY;
  return group;
}