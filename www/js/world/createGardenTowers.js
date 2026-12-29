// www/js/world/createGardenTowers.js
// Paradisio-3D — G4/G13: the castle. The 20 amber keeps, every one lifted on four piers.
// G13: the small turquoise turrets are retired (their piers stood in the roads); the generator
// now emits keeps only, and the turret meshes below are simply skipped when none exist.
// Same recipe as the city spire: 4 corner piers -> gold soffit band -> transfer slab -> tower.
// All instanced: a handful of InstancedMeshes for the whole crown (well under 10k triangles).

import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

function makeInstanced(geo, mat, count, name) {
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, count));   // G13: never allocate 0 instances
  m.name = name;
  m.frustumCulled = false;   // the crown spans the whole city; skip per-frame sphere tests
  return m;
}

export function createGardenTowers(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenTowers';

  const topY = GARDEN.plainTopY;
  const T = GARDEN.gardenCity.towers;
  const towers = gardenWorld.gardenCity.towers;
  const keeps = towers.filter((t) => t.kind === 'keep');
  const turrets = towers.filter((t) => t.kind === 'turret');
  const nKeep = keeps.length, nTurret = turrets.length, nAll = towers.length;

  // ---- materials -------------------------------------------------------
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x2c323e, roughness: 1 });
  const slabMat = new THREE.MeshStandardMaterial({ color: 0x3a4250, roughness: 1 });
  const soffitMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffd166, emissiveIntensity: 0.75, roughness: 1 });
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x252c38, roughness: 0.85, emissive: 0x252c38, emissiveIntensity: 0.08 });
  const floorWarmMat = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffd9a0, emissiveIntensity: 0.85, roughness: 1 });
  const floorCoolMat = new THREE.MeshStandardMaterial({ color: 0xbfe9ff, emissive: 0xbfe9ff, emissiveIntensity: 0.75, roughness: 1 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x181d26, roughness: 1 });
  const crownMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffd166, emissiveIntensity: 0.95, roughness: 1 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x8fe6ff, emissive: 0x8fe6ff, emissiveIntensity: 1.0, roughness: 1 });
  const mastMat = new THREE.MeshStandardMaterial({ color: 0x1f2530, roughness: 1 });
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0xff5544, emissive: 0xff5544, emissiveIntensity: 1.0, roughness: 1 });

  const box = new THREE.BoxGeometry(1, 1, 1);

  const piers = makeInstanced(box, pierMat, nAll * 4, 'Tower_Piers');
  const slabs = makeInstanced(box, slabMat, nAll, 'Tower_Slabs');
  const soffits = makeInstanced(box, soffitMat, nAll, 'Tower_Soffit_Bands');
  const bodies = makeInstanced(box, bodyMat, nAll, 'Tower_Bodies');
  const floorsWarm = makeInstanced(box, floorWarmMat, nKeep * 3, 'Keep_Floor_Bands');
  const floorsCool = makeInstanced(box, floorCoolMat, nTurret * 3, 'Turret_Floor_Bands');
  const caps = makeInstanced(box, capMat, nKeep, 'Keep_Caps');
  const crowns = makeInstanced(box, crownMat, nKeep, 'Keep_Crowns');
  const tips = makeInstanced(box, tipMat, nTurret, 'Turret_Tips');
  const masts = makeInstanced(box, mastMat, nKeep, 'Keep_Masts');
  const beacons = makeInstanced(box, beaconMat, nKeep, 'Keep_Beacons');

  const dummy = new THREE.Object3D();
  let pi = 0, si = 0, bi = 0, fi = 0, fw = 0, fc = 0, ci = 0, cri = 0, ti = 0, mi = 0, bei = 0;

  for (const t of towers) {
    const lift = t.lift;
    const w = t.w, h = t.h;
    const ry = t.ry;
    const baseY = topY + lift;
    const slabSize = w + T.slabPad * 2;
    const isKeep = t.kind === 'keep';
    const pierS = isKeep ? T.pierSize : T.pierSize * 0.72;
    // G12: piers stand inside the tower footprint (under the body corners), not on the slab edge —
    // the columns visibly carry the tower they support.
    const d = Math.max(pierS, w / 2 - pierS / 2 - 2.0);
    const cr = Math.cos(ry), sr = Math.sin(ry);

    // four corner piers (rotated with the tower)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const lx = sx * d, lz = sz * d;
        const px = t.x + lx * cr + lz * sr;
        const pz = t.z - lx * sr + lz * cr;
        dummy.position.set(px, topY + lift / 2, pz);
        dummy.rotation.set(0, ry, 0);
        dummy.scale.set(pierS, lift, pierS);
        dummy.updateMatrix();
        piers.setMatrixAt(pi++, dummy.matrix);
      }
    }

    // gold soffit band just under the slab
    dummy.position.set(t.x, baseY - T.bandHeight / 2 + 0.05, t.z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(slabSize + 0.8, T.bandHeight, slabSize + 0.8);
    dummy.updateMatrix();
    soffits.setMatrixAt(bi++, dummy.matrix);

    // transfer slab
    dummy.position.set(t.x, baseY + T.slabHeight / 2, t.z);
    dummy.scale.set(slabSize, T.slabHeight, slabSize);
    dummy.updateMatrix();
    slabs.setMatrixAt(si++, dummy.matrix);

    // tower body
    const bodyY0 = baseY + T.slabHeight;
    dummy.position.set(t.x, bodyY0 + h / 2, t.z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(w, h, w);
    dummy.updateMatrix();
    bodies.setMatrixAt(fi++, dummy.matrix);

    // three lit floor bands per tower
    for (const f of [0.24, 0.50, 0.76]) {
      dummy.position.set(t.x, bodyY0 + h * f, t.z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(w + 0.35, 2.2, w + 0.35);
      dummy.updateMatrix();
      if (isKeep) floorsWarm.setMatrixAt(fw++, dummy.matrix);
      else floorsCool.setMatrixAt(fc++, dummy.matrix);
    }

    const topBody = bodyY0 + h;
    if (isKeep) {
      // crown ring, cap, mast and red beacon
      dummy.position.set(t.x, topBody + 1.2, t.z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(w * 0.94, 2.4, w * 0.94);
      dummy.updateMatrix();
      crowns.setMatrixAt(cri++, dummy.matrix);

      dummy.position.set(t.x, topBody + 2.4 + 3.2, t.z);
      dummy.scale.set(w * 0.78, 6.4, w * 0.78);
      dummy.updateMatrix();
      caps.setMatrixAt(ci++, dummy.matrix);

      const mastH = 18;
      dummy.position.set(t.x, topBody + 2.4 + 6.4 + mastH / 2, t.z);
      dummy.scale.set(1.0, mastH, 1.0);
      dummy.updateMatrix();
      masts.setMatrixAt(mi++, dummy.matrix);

      dummy.position.set(t.x, topBody + 2.4 + 6.4 + mastH + 1.1, t.z);
      dummy.scale.set(2.4, 2.4, 2.4);
      dummy.updateMatrix();
      beacons.setMatrixAt(bei++, dummy.matrix);
    } else {
      // glowing turret tip
      dummy.position.set(t.x, topBody + 1.6, t.z);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(w * 0.5, 3.2, w * 0.5);
      dummy.updateMatrix();
      tips.setMatrixAt(ti++, dummy.matrix);
    }
  }

  // G13: trim every mesh to what was actually written (0 turrets -> turret meshes draw nothing)
  floorsCool.count = fc;
  tips.count = ti;

  for (const m of [piers, slabs, soffits, bodies, floorsWarm, caps, crowns, masts, beacons]) {
    m.instanceMatrix.needsUpdate = true;
    group.add(m);
  }
  if (fc > 0) { floorsCool.instanceMatrix.needsUpdate = true; group.add(floorsCool); }
  if (ti > 0) { tips.instanceMatrix.needsUpdate = true; group.add(tips); }

  group.userData.keeps = nKeep;
  group.userData.turrets = nTurret;
  return group;
}
