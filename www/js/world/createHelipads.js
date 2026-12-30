// www/js/world/createHelipads.js
// Paradisio-3D — P3: the helipad network ("H pads everywhere").
//
// One glowing H pad per site: a mint ring, a soft additive halo and a bright H, all unlit
// (MeshBasicMaterial) so they read at night without touching the lighting. Built as three
// InstancedMeshes — the whole network is 3 draw calls whatever the pad count.
//
// This module also owns the site + obstacle lists for the flight assists:
//   gardenHelipadSites(gardenWorld) -> pads: 20 keep rooftops (beside each mast) + 6 ground pads
//   gardenObstacles(gardenWorld)    -> solid cylinders the gunship must never enter:
//                                      the 20 keeps (roof height), their masts, and the volcano
//                                      as one stacked ring per terrace (see createGardenLand.js)
// Disc World's own pads and obstacles come from createDiscWorld.js (its parks + its buildings).

import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

// Ground pads on Garden City Island (world metres). All checked clear of roads, keeps and the
// volcano base; the first one sits directly under the start position — the home pad.
export const GARDEN_GROUND_PADS = [
  { x: -2600, z: 1650, name: 'home' },
  { x: -4300, z: -900, name: 'west' },
  { x: -1500, z: -1900, name: 'south-west' },
  { x: -800, z: 1900, name: 'south' },
  { x: -1200, z: -2300, name: 'north' },
  { x: -4300, z: -1900, name: 'north-west' }
];

const PAD_R = 10;          // metres — ground pad ring radius
const KEEP_PAD_R = 9;      // metres — roof pads are a touch smaller to stay on the keep cap

// Where the roof pad sits on a keep: on the cap (top of the roof deck), stepped aside from the
// mast at the centre. Returns { x, z, y, r, kind } in world metres.
export function gardenHelipadSites(gardenWorld) {
  const topY = GARDEN.plainTopY;
  const T = GARDEN.gardenCity.towers;
  const sites = [];

  for (const t of gardenWorld.gardenCity.towers) {
    if (t.kind !== 'keep') continue;
    // Same arithmetic as createGardenTowers.js: body base -> slab -> body -> crown ring -> cap.
    const bodyBase = topY + t.lift + T.slabHeight;
    const capTop = bodyBase + t.h + 2.4 + 6.4;
    const off = t.w * 0.19;                     // step aside from the mast
    const cr = Math.cos(t.ry), sr = Math.sin(t.ry);
    sites.push({
      x: t.x + off * cr,
      z: t.z - off * sr,
      y: capTop,
      r: KEEP_PAD_R,
      kind: 'keep'
    });
  }

  for (const g of GARDEN_GROUND_PADS) {
    sites.push({ x: g.x, z: g.z, y: topY, r: PAD_R, kind: 'ground', name: g.name });
  }
  return sites;
}

// Solid cylinders for the flight assist. { x, z, r, top } — top is the highest solid point (m).
export function gardenObstacles(gardenWorld) {
  const topY = GARDEN.plainTopY;
  const T = GARDEN.gardenCity.towers;
  const list = [];

  for (const t of gardenWorld.gardenCity.towers) {
    if (t.kind !== 'keep') continue;
    const bodyBase = topY + t.lift + T.slabHeight;
    const capTop = bodyBase + t.h + 2.4 + 6.4;
    const slabHalf = (t.w + 2 * T.slabPad) / 2;
    // G19: every keep is lifted on four corner piers (createGardenTowers.js). The keep itself
    // is solid only from the underside of its slab upward — the open undercroft below is
    // flyable air — and the four piers stay solid from the ground to the slab.
    list.push({ x: t.x, z: t.z, r: slabHalf * 1.36, bottom: topY + t.lift, top: capTop });   // slab + keep + roof deck
    const pierS = T.pierSize;
    const pd = Math.max(pierS, t.w / 2 - pierS / 2 - 2.0);
    const cr = Math.cos(t.ry || 0), sr = Math.sin(t.ry || 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const lx = sx * pd, lz = sz * pd;
      list.push({ x: t.x + lx * cr + lz * sr, z: t.z - lx * sr + lz * cr, r: pierS * 0.72, top: topY + t.lift });
    }
    list.push({ x: t.x, z: t.z, r: 2.4, bottom: topY + t.lift, top: capTop + 18 + 2.4 + 2.4 });   // G19b: mast shares the keep's underside (one column)
  }

  // The volcano: one stacked ring per terrace (the land mesh is a stepped lathe — see
  // createGardenLand.js), plus the rim and the crater wall above the lake.
  const v = gardenWorld.volcano;
  for (const t of v.terraces) list.push({ x: v.centre.x, z: v.centre.z, r: t.radius + 3, top: t.y });
  list.push({ x: v.centre.x, z: v.centre.z, r: v.rimRadius + 8, top: v.rimTopY });

  return list;
}

// Build the glowing pads for a list of sites: [{ x, z, y, r }] in world metres.
export function createHelipads(pads) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Helipads';
  const n = pads.length;
  if (!n) { group.userData.pads = []; return group; }

  const ringGeo = new THREE.RingGeometry(0.93, 1.0, 48);
  ringGeo.rotateX(-Math.PI / 2);
  const glowGeo = new THREE.RingGeometry(0.76, 1.3, 48);
  glowGeo.rotateX(-Math.PI / 2);
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);

  const ringMat = new THREE.MeshBasicMaterial({ color: 0x4dffa6 });
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x2fe08c, transparent: true, opacity: 0.16,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  const hMat = new THREE.MeshBasicMaterial({ color: 0xeafff2 });

  const rings = new THREE.InstancedMesh(ringGeo, ringMat, n);
  rings.name = 'Helipad_Rings';
  const glows = new THREE.InstancedMesh(glowGeo, glowMat, n);
  glows.name = 'Helipad_Halos';
  glows.renderOrder = 1;
  const bars = new THREE.InstancedMesh(boxGeo, hMat, n * 3);
  bars.name = 'Helipad_H_Marks';
  rings.frustumCulled = false; glows.frustumCulled = false; bars.frustumCulled = false;

  // Visual lift above the pad's surface level: clears the road deck (+0.14) and its paint
  // (+0.20) so a ground pad painted across a boulevard still reads.
  const GLOW_Y = 0.18, RING_Y = 0.24, H_Y = 0.26;

  const dummy = new THREE.Object3D();
  let bi = 0;
  for (let i = 0; i < n; i++) {
    const p = pads[i];
    const r = p.r || PAD_R;
    const s = r / 10;

    dummy.position.set(p.x, p.y + RING_Y, p.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(r, 1, r);
    dummy.updateMatrix();
    rings.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + GLOW_Y, p.z);
    dummy.updateMatrix();
    glows.setMatrixAt(i, dummy.matrix);

    // The H: two uprights and a crossbar, lying flat just above the surface.
    const barH = 0.18;
    for (const sx of [-1, 1]) {
      dummy.position.set(p.x + sx * 2.3 * s, p.y + H_Y + barH / 2, p.z);
      dummy.scale.set(1.1 * s, barH, 7.4 * s);
      dummy.updateMatrix();
      bars.setMatrixAt(bi++, dummy.matrix);
    }
    dummy.position.set(p.x, p.y + H_Y + barH / 2, p.z);
    dummy.scale.set(4.6 * s, barH, 1.1 * s);
    dummy.updateMatrix();
    bars.setMatrixAt(bi++, dummy.matrix);
  }
  rings.instanceMatrix.needsUpdate = true;
  glows.instanceMatrix.needsUpdate = true;
  bars.instanceMatrix.needsUpdate = true;

  group.add(glows, rings, bars);
  group.userData.pads = pads;
  return group;
}
