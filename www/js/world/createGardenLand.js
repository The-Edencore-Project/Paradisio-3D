// Paradisio-3D — G2: Garden City Island land (island, beaches, halos, volcano, crater lake).
// Pure geometry from www/data/garden_world.json (built by tools/garden/build_garden.mjs).
// Night-safe: halos and lake are unlit (MeshBasicMaterial) so they keep their turquoise glow.

import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

const COL = {
  sand: 0xb2936b,
  garden: 0x1e7a45,
  green: 0x135c33,
  beach: 0xf2d377,
  haloInner: 0x2ec4d6,
  haloOuter: 0x0e4c74,
  cone: 0x8a6a4c,
  rim: 0xa98965,
  lake: 0x22e0ea,
  islet: 0x2c8f50
};

// [x, z] polygon -> flat shape lying on the ground (shape Y is flipped, then rotated down)
function shapeFromXZ(points) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points.length; i++) {
    const x = points[i][0], z = points[i][1];
    if (i === 0) shape.moveTo(x, -z); else shape.lineTo(x, -z);
  }
  shape.closePath();
  return shape;
}

function flatPolygon(points, y, material, name) {
  const geo = new THREE.ShapeGeometry(shapeFromXZ(points));
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  mesh.position.y = y;
  return mesh;
}

// ring band between two matching closed loops (same point count)
function bandGeometry(inner, outer, y) {
  const n = inner.length;
  const pos = new Float32Array(n * 2 * 3);
  const idx = [];
  for (let i = 0; i < n; i++) {
    pos[i * 6 + 0] = inner[i][0]; pos[i * 6 + 1] = y; pos[i * 6 + 2] = inner[i][1];
    pos[i * 6 + 3] = outer[i][0]; pos[i * 6 + 4] = y; pos[i * 6 + 5] = outer[i][1];
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const a = i * 2, b = i * 2 + 1, c = j * 2, d = j * 2 + 1;
    idx.push(a, c, b, b, c, d);   // wound so the normals face up (+y)
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function disc(radius, y, material, name, segments = 64) {
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, segments), material);
  mesh.name = name;
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  return mesh;
}

export function createGardenLand(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenLand';
  const topY = GARDEN.plainTopY;

  // ---- materials -------------------------------------------------------
  const sandMat = new THREE.MeshStandardMaterial({ color: COL.sand, roughness: 1, emissive: COL.sand, emissiveIntensity: 0.08 });
  const gardenMat = new THREE.MeshStandardMaterial({ color: COL.garden, roughness: 1, emissive: COL.garden, emissiveIntensity: 0.10 });
  const greenMat = new THREE.MeshStandardMaterial({ color: COL.green, roughness: 1, emissive: COL.green, emissiveIntensity: 0.08 });
  const beachMat = new THREE.MeshStandardMaterial({ color: COL.beach, roughness: 1, emissive: COL.beach, emissiveIntensity: 0.18 });
  const haloInnerMat = new THREE.MeshBasicMaterial({ color: COL.haloInner });
  const haloOuterMat = new THREE.MeshBasicMaterial({ color: COL.haloOuter });
  const coneMat = new THREE.MeshStandardMaterial({ color: COL.cone, roughness: 1, side: THREE.DoubleSide, emissive: COL.cone, emissiveIntensity: 0.06 });
  const rimMat = new THREE.MeshStandardMaterial({ color: COL.rim, roughness: 1, emissive: COL.rim, emissiveIntensity: 0.08, side: THREE.DoubleSide });
  const lakeMat = new THREE.MeshBasicMaterial({ color: COL.lake });
  const isletMat = new THREE.MeshStandardMaterial({ color: COL.islet, roughness: 1, emissive: COL.islet, emissiveIntensity: 0.12 });

  // ---- 1. island landmass (the 240-point coast polygon) ----------------
  group.add(flatPolygon(gardenWorld.coast.polygon, topY, sandMat, 'Island_Sand'));

  // ---- 2. turquoise shallow halo (two bands fading into the deep sea) --
  const coast = gardenWorld.coast.polygon;
  const haloInner = new THREE.Mesh(bandGeometry(coast, gardenWorld.coast.haloInner, GARDEN.seaLevel + 0.08), haloInnerMat);
  haloInner.name = 'Shallow_Halo_Inner';
  group.add(haloInner);
  const haloOuter = new THREE.Mesh(bandGeometry(gardenWorld.coast.haloInner, gardenWorld.coast.haloOuter, GARDEN.seaLevel + 0.05), haloOuterMat);
  haloOuter.name = 'Shallow_Halo_Outer';
  group.add(haloOuter);

  // ---- 3. yellow crescent beaches in the coves --------------------------
  for (const b of gardenWorld.beaches) {
    group.add(flatPolygon(b.polygon, topY + 0.08, beachMat, 'Beach_' + b.id));
  }

  // ---- 4. Garden City plain + The Green --------------------------------
  const gc = gardenWorld.gardenCity.centre;
  const plain = disc(1515, topY + 0.05, gardenMat, 'GardenCity_Plain', 72);
  plain.position.x = gc.x; plain.position.z = gc.z;
  group.add(plain);
  const green = disc(gardenWorld.gardenCity.greenRadius, topY + 0.10, greenMat, 'The_Green', 48);
  green.position.x = gc.x; green.position.z = gc.z;
  group.add(green);

  // ---- 5. the volcano: one stepped lathe profile ------------------------
  const v = gardenWorld.volcano;
  const prof = [];
  prof.push(new THREE.Vector2(v.baseRadius, 0));
  let prevY = 0;
  for (const t of v.terraces) {
    prof.push(new THREE.Vector2(t.radius, prevY)); // ledge out to this terrace's edge
    prof.push(new THREE.Vector2(t.radius, t.y));   // riser up to the terrace
    prevY = t.y;
  }
  prof.push(new THREE.Vector2(v.rimRadius, prevY));      // last ledge in to the rim
  prof.push(new THREE.Vector2(v.rimRadius, v.rimTopY));  // rim wall
  prof.push(new THREE.Vector2(v.lake.radius - 6, v.rimTopY)); // rim top in to the crater lip
  prof.push(new THREE.Vector2(v.lake.radius - 6, v.lake.y));  // crater inner wall down to the lake
  prof.push(new THREE.Vector2(0.01, v.lake.y));               // crater floor

  const coneGeo = new THREE.LatheGeometry(prof, 72);
  const cone = new THREE.Mesh(coneGeo, coneMat);
  cone.name = 'Volcano_Stepped_Cone';
  cone.position.set(v.centre.x, 0, v.centre.z);
  group.add(cone);

  // rim highlight ring (the crater lip)
  const rimGeo = new THREE.RingGeometry(v.rimRadius - 14, v.rimRadius + 4, 72);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.name = 'Crater_Rim';
  rim.rotation.x = -Math.PI / 2;
  rim.position.set(v.centre.x, v.rimTopY + 0.15, v.centre.z);
  group.add(rim);

  // ---- 6. crater lake + hotel islet -------------------------------------
  const lake = disc(v.lake.radius - 4, v.lake.y + 0.4, lakeMat, 'Crater_Lake', 64);
  lake.position.x = v.centre.x; lake.position.z = v.centre.z;
  group.add(lake);

  const islet = disc(v.island.radius, v.lake.y + 1.0, isletMat, 'Crater_Islet', 40);
  islet.position.x = v.island.cx; islet.position.z = v.island.cz;
  group.add(islet);

  group.userData.topY = topY;
  return group;
}
