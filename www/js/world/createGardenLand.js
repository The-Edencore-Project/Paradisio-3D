// www/js/world/createGardenLand.js
// Paradisio-3D — G2: Garden City Island land (island, beaches, halos, volcano, crater lake).
// Pure geometry from www/data/garden_world.json (built by tools/garden/build_garden.mjs).
// Night-safe: halos, lake and the crater-rim glow are unlit (MeshBasicMaterial) so they
// keep their glow; the land uses deep night tones; the cone terraces are vertex-coloured
// in alternating dark basalt bands so the ziggurat reads from the air.

import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

const COL = {
  sand: 0x403d36,        // dark night shore, not daytime tan
  garden: 0x16332b,      // deep pine plain under the Garden City
  green: 0x0f3a2a,       // The Green
  beach: 0xc9ad72,       // warm pale crescent, catches the moon
  haloInner: 0x2ec4d6,
  haloOuter: 0x0e4c74,
  coneA: 0x362c27,       // basalt band A (even terraces)
  coneB: 0x6b5140,       // basalt band B (odd terraces)
  coneRiser: 0x201b1a,   // vertical riser faces, kept in shadow
  coneWarm: 0x8a5a3c,    // warm top band near the rim
  rim: 0xffb36b,         // glowing crater lip
  rimHalo: 0xff8a3d,     // additive glow around the rim
  lake: 0x1fc5d6,
  islet: 0x1b5a3a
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

// Alternating basalt bands: every terrace ledge gets its own tone, every riser stays
// in dark shadow, and the top bands lean warm toward the glowing rim. The lathe is
// expanded to non-indexed triangles so each face can take a flat, crisp colour.
function paintTerraces(geo, terraces) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  const pos = g.attributes.position;
  const nrm = g.attributes.normal;
  const colors = new Float32Array(pos.count * 3);
  const stops = terraces.map((t) => t.y).sort((a, b) => a - b);
  const cA = new THREE.Color(COL.coneA);
  const cB = new THREE.Color(COL.coneB);
  const cWarm = new THREE.Color(COL.coneWarm);
  const cRiser = new THREE.Color(COL.coneRiser);
  const c = new THREE.Color();
  for (let f = 0; f < pos.count; f += 3) {
    const ny = Math.abs(nrm.getY(f));
    const cy = (pos.getY(f) + pos.getY(f + 1) + pos.getY(f + 2)) / 3;
    let k = 0;
    while (k < stops.length && cy >= stops[k] - 0.001) k++;
    if (ny < 0.75) {
      // vertical face: riser or crater wall — dark shadow tone
      c.copy(cRiser);
    } else {
      c.copy(k % 2 === 0 ? cA : cB);
      if (k >= stops.length - 1) c.lerp(cWarm, 0.45);
    }
    for (let v = 0; v < 3; v++) {
      colors[(f + v) * 3] = c.r;
      colors[(f + v) * 3 + 1] = c.g;
      colors[(f + v) * 3 + 2] = c.b;
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

export function createGardenLand(gardenWorld, opts = {}) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenLand';
  const topY = GARDEN.plainTopY;
  // P1: the host can switch the per-island strips off when the shared turquoise bank is used.
  const halos = opts.halos !== false;

  // ---- materials -------------------------------------------------------
  const sandMat = new THREE.MeshStandardMaterial({ color: COL.sand, roughness: 1, emissive: COL.sand, emissiveIntensity: 0.04 });
  const gardenMat = new THREE.MeshStandardMaterial({ color: COL.garden, roughness: 1, emissive: COL.garden, emissiveIntensity: 0.06 });
  const greenMat = new THREE.MeshStandardMaterial({ color: COL.green, roughness: 1, emissive: COL.green, emissiveIntensity: 0.06 });
  const beachMat = new THREE.MeshStandardMaterial({ color: COL.beach, roughness: 1, emissive: COL.beach, emissiveIntensity: 0.14 });
  // P1: strips are the fallback look — lifted off the sea plane and polygon-offset so they stop z-fighting
  const haloInnerMat = new THREE.MeshBasicMaterial({ color: COL.haloInner, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const haloOuterMat = new THREE.MeshBasicMaterial({ color: COL.haloOuter, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const coneMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, vertexColors: true, roughness: 1, side: THREE.DoubleSide,
    emissive: 0x241a14, emissiveIntensity: 0.30
  });
  const rimMat = new THREE.MeshBasicMaterial({ color: COL.rim, side: THREE.DoubleSide });
  const rimHaloMat = new THREE.MeshBasicMaterial({
    color: COL.rimHalo, transparent: true, opacity: 0.22,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  const lakeMat = new THREE.MeshBasicMaterial({ color: COL.lake });
  const isletMat = new THREE.MeshStandardMaterial({ color: COL.islet, roughness: 1, emissive: COL.islet, emissiveIntensity: 0.08 });

  // ---- 1. island landmass (the 240-point coast polygon) ----------------
  group.add(flatPolygon(gardenWorld.coast.polygon, topY, sandMat, 'Island_Sand'));

  // ---- 2. turquoise shallow strips (fallback look — the shared bank replaces them in 'bank' mode) ----
  if (halos) {
    const coast = gardenWorld.coast.polygon;
    // P1: the bands used to sit 5-8 cm above the sea plane and z-fought it at every height.
    // Now they float higher and carry a polygon offset.
    const haloInner = new THREE.Mesh(bandGeometry(coast, gardenWorld.coast.haloInner, GARDEN.seaLevel + 0.26), haloInnerMat);
    haloInner.name = 'Shallow_Halo_Inner';
    group.add(haloInner);
    const haloOuter = new THREE.Mesh(bandGeometry(gardenWorld.coast.haloInner, gardenWorld.coast.haloOuter, GARDEN.seaLevel + 0.20), haloOuterMat);
    haloOuter.name = 'Shallow_Halo_Outer';
    group.add(haloOuter);
  }

  // ---- 3. warm crescent beaches in the coves ---------------------------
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

  const coneGeo = paintTerraces(new THREE.LatheGeometry(prof, 72), v.terraces);
  const cone = new THREE.Mesh(coneGeo, coneMat);
  cone.name = 'Volcano_Stepped_Cone';
  cone.position.set(v.centre.x, 0, v.centre.z);
  group.add(cone);

  // glowing crater lip (crisp warm ring) + soft additive aura around the rim
  const rimGeo = new THREE.RingGeometry(v.rimRadius - 14, v.rimRadius + 4, 72);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.name = 'Crater_Rim';
  rim.rotation.x = -Math.PI / 2;
  rim.position.set(v.centre.x, v.rimTopY + 0.15, v.centre.z);
  group.add(rim);

  const rimAuraGeo = new THREE.RingGeometry(v.rimRadius - 2, v.rimRadius + 38, 72);
  const rimAura = new THREE.Mesh(rimAuraGeo, rimHaloMat);
  rimAura.name = 'Crater_Rim_Aura';
  rimAura.rotation.x = -Math.PI / 2;
  rimAura.position.set(v.centre.x, v.rimTopY + 0.22, v.centre.z);
  group.add(rimAura);

  // vertical glow band so the rim also reads from the side / below
  const rimBandGeo = new THREE.CylinderGeometry(v.rimRadius + 4, v.rimRadius + 4, 14, 72, 1, true);
  const rimBand = new THREE.Mesh(rimBandGeo, rimHaloMat);
  rimBand.name = 'Crater_Rim_Glow_Band';
  rimBand.position.set(v.centre.x, v.rimTopY - 4, v.centre.z);
  group.add(rimBand);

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
