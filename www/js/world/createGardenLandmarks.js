// www/js/world/createGardenLandmarks.js
// Paradisio-3D — G5: Garden City Island landmarks.
//   - the four cross piers on their decks, with piles and a warm light strip
//   - 8 cruise ships moored in the berths alongside the pier tips
//   - 8 timber jetties tucked into the deep coves
//   - the crater-lake island hotel (octagonal tower, lit rings, gold crown)
//   - the Mayor's cave mouth on the WSW flank, with its warm glow

import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

function makeInstanced(geo, mat, count, name) {
  const m = new THREE.InstancedMesh(geo, mat, count);
  m.name = name;
  m.frustumCulled = false;
  return m;
}

export function createGardenLandmarks(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenLandmarks';

  const box = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();

  const deckMat = new THREE.MeshStandardMaterial({ color: 0x5c5142, roughness: 1, emissive: 0x5c5142, emissiveIntensity: 0.08 });
  const pileMat = new THREE.MeshStandardMaterial({ color: 0x2e2c29, roughness: 1 });
  const stripMat = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffd9a0, emissiveIntensity: 0.8, roughness: 1 });
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xa8b3c2, roughness: 0.6, emissive: 0xa8b3c2, emissiveIntensity: 0.12 });
  const superMat = new THREE.MeshStandardMaterial({ color: 0xcfd8e3, roughness: 0.6, emissive: 0xcfd8e3, emissiveIntensity: 0.16 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffd9a0, emissiveIntensity: 0.9, roughness: 1 });
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x6e5840, roughness: 1, emissive: 0x6e5840, emissiveIntensity: 0.08 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 1 });
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xffb347, emissiveIntensity: 1.0, roughness: 1 });
  const hotelMat = new THREE.MeshStandardMaterial({ color: 0x2b3442, roughness: 0.8, emissive: 0x2b3442, emissiveIntensity: 0.08 });
  const hotelRingMat = new THREE.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x9fe8ff, emissiveIntensity: 0.85, roughness: 1 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffd166, emissiveIntensity: 0.85, roughness: 1 });

  // ---- 1. cross piers ----------------------------------------------------
  const piers = gardenWorld.piers;
  const decks = makeInstanced(box, deckMat, piers.length, 'Pier_Decks');
  const strips = makeInstanced(box, stripMat, piers.length, 'Pier_Light_Strips');
  const pileGeo = new THREE.CylinderGeometry(1.8, 1.8, 1, 10);
  const pilePos = [];
  piers.forEach((p, i) => {
    const mx = (p.root[0] + p.tip[0]) / 2, mz = (p.root[1] + p.tip[1]) / 2;
    const ry = -p.angle;
    dummy.position.set(mx, p.deckY, mz);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(p.length, 2.4, p.width);
    dummy.updateMatrix();
    decks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(mx, p.deckY + 1.5, mz);
    dummy.scale.set(p.length - 8, 0.5, 1.6);
    dummy.updateMatrix();
    strips.setMatrixAt(i, dummy.matrix);

    const cs = Math.cos(p.angle), sn = Math.sin(p.angle);
    const n = Math.floor(p.length / 55);
    for (let k = 1; k <= n; k++) {
      const d = 18 + (k - 1) * ((p.length - 36) / Math.max(1, n - 1));
      pilePos.push([p.root[0] + cs * d, p.root[1] + sn * d]);
    }
  });
  const piles = makeInstanced(pileGeo, pileMat, pilePos.length, 'Pier_Piles');
  pilePos.forEach((pp, i) => {
    dummy.position.set(pp[0], (piers[0].deckY - 2.4) / 2 - 2, pp[1]);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, piers[0].deckY + 4, 1);
    dummy.updateMatrix();
    piles.setMatrixAt(i, dummy.matrix);
  });
  group.add(decks, strips, piles);

  // ---- 2. cruise ships in the berths --------------------------------------
  const ships = gardenWorld.ships;
  const hulls = makeInstanced(box, hullMat, ships.length, 'Ship_Hulls');
  const supers = makeInstanced(box, superMat, ships.length * 2, 'Ship_Superstructure');
  const wins = makeInstanced(box, winMat, ships.length, 'Ship_Window_Bands');
  ships.forEach((s, i) => {
    const ry = -s.axisAngle;
    dummy.rotation.set(0, ry, 0);
    dummy.position.set(s.cx, 8, s.cz);
    dummy.scale.set(s.length, 18, s.width);
    dummy.updateMatrix();
    hulls.setMatrixAt(i, dummy.matrix);

    dummy.position.set(s.cx, 24, s.cz);
    dummy.scale.set(s.length * 0.72, 14, s.width * 0.72);
    dummy.updateMatrix();
    supers.setMatrixAt(i * 2, dummy.matrix);

    dummy.position.set(s.cx, 36, s.cz);
    dummy.scale.set(s.length * 0.42, 10, s.width * 0.55);
    dummy.updateMatrix();
    supers.setMatrixAt(i * 2 + 1, dummy.matrix);

    dummy.position.set(s.cx, 12.5, s.cz);
    dummy.scale.set(s.length * 0.82, 2.4, s.width + 0.6);
    dummy.updateMatrix();
    wins.setMatrixAt(i, dummy.matrix);
  });
  group.add(hulls, supers, wins);

  // ---- 3. cove jetties ----------------------------------------------------
  const jetties = gardenWorld.jetties;
  const jettyDecks = makeInstanced(box, timberMat, jetties.length, 'Cove_Jetties');
  jetties.forEach((j, i) => {
    const dx = j.x1 - j.x0, dz = j.z1 - j.z0;
    const len = Math.hypot(dx, dz);
    dummy.position.set((j.x0 + j.x1) / 2, 2.3, (j.z0 + j.z1) / 2);
    dummy.rotation.set(0, -Math.atan2(dz, dx), 0);
    dummy.scale.set(len, 1.2, j.width);
    dummy.updateMatrix();
    jettyDecks.setMatrixAt(i, dummy.matrix);
  });
  group.add(jettyDecks);

  // ---- 4. crater-lake island hotel ----------------------------------------
  const v = gardenWorld.volcano;
  const isl = v.island;
  const hotel = new THREE.Group();
  hotel.name = 'Crater_Island_Hotel';
  const hotelY = v.lake.y + 1.0;

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(isl.radius + 4, isl.radius + 10, 5, 12), deckMat);
  plinth.position.set(isl.cx, hotelY + 2.5, isl.cz);
  hotel.add(plinth);

  const towerH = isl.hotelHeight;
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(24, 30, towerH, 8), hotelMat);
  tower.position.set(isl.cx, hotelY + 5 + towerH / 2, isl.cz);
  hotel.add(tower);

  for (const f of [0.35, 0.68]) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(24 + (30 - 24) * (1 - f) + 0.8, 24 + (30 - 24) * (1 - f) + 0.8, 2.4, 8, 1, true), hotelRingMat);
    ring.position.set(isl.cx, hotelY + 5 + towerH * f, isl.cz);
    hotel.add(ring);
  }

  const hotelCrown = new THREE.Mesh(new THREE.CylinderGeometry(18, 24, 3, 8), goldMat);
  hotelCrown.position.set(isl.cx, hotelY + 5 + towerH + 1.5, isl.cz);
  hotel.add(hotelCrown);

  const hotelBeacon = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), new THREE.MeshStandardMaterial({ color: 0xff5544, emissive: 0xff5544, emissiveIntensity: 1.0 }));
  hotelBeacon.position.set(isl.cx, hotelY + 5 + towerH + 8, isl.cz);
  hotel.add(hotelBeacon);
  group.add(hotel);

  // ---- 5. Mayor's cave mouth (WSW flank) ----------------------------------
  const c = v.cave;
  const dirX = Math.cos(c.bearing), dirZ = Math.sin(c.bearing);
  const cave = new THREE.Group();
  cave.name = 'Mayors_Cave_Mouth';

  const portal = new THREE.Mesh(new THREE.BoxGeometry(c.width + 4, c.height + 4, 14), rockMat);
  portal.position.set(c.x + dirX * 1.5, c.y + c.height / 2, c.z + dirZ * 1.5);
  portal.rotation.y = -c.bearing;
  cave.add(portal);

  const glow = new THREE.Mesh(new THREE.BoxGeometry(c.width - 6, c.height - 8, 1.2), glowMat);
  glow.position.set(c.x + dirX * 9, c.y + c.height / 2, c.z + dirZ * 9);
  glow.rotation.y = -c.bearing;
  cave.add(glow);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(c.width + 8, 1.4, 2.2), goldMat);
  lintel.position.set(c.x + dirX * 10, c.y + c.height + 2.5, c.z + dirZ * 10);
  lintel.rotation.y = -c.bearing;
  cave.add(lintel);
  group.add(cave);

  group.userData.piers = piers.length;
  group.userData.ships = ships.length;
  group.userData.jetties = jetties.length;
  return group;
}
