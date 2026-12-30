// www/js/world/createShallowBank.js
// Paradisio-3D — P1: the shared shallow turquoise bank around the archipelago ("the Bahamas" look).
//
// ONE flat sheet (two triangles) laid just above the sea plane. A single RGBA texture paints it:
// a signed-distance field around the island footprints gives bright turquoise shallows at the
// shore, grading through teal into the outer blue, which then fades out into the deep night sea.
// Because it is ONE mesh there are no overlapping bands to z-fight: the sheet floats 0.9 m above
// the sea plane, never writes depth, and is drawn before the harbour sparkles / moon streaks so
// they still read on top of the shallows.
//
// Island 3: add its footprint to `sdf()` below and re-enter the archipelago.

import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

// ---- the bank look (metres beyond the shore; sRGB colour bytes, alpha 0-255) -------------
const STOPS = [
  { d: 0,    rgb: [0x2a, 0xb6, 0xc9], a: 255 },   // at the shore — bright turquoise
  { d: 180,  rgb: [0x21, 0x9d, 0xb6], a: 255 },   // shallows
  { d: 480,  rgb: [0x18, 0x7f, 0x9d], a: 255 },   // teal
  { d: 850,  rgb: [0x12, 0x6a, 0x8c], a: 255 },   // deeper teal-blue
  { d: 1250, rgb: [0x0e, 0x53, 0x78], a: 255 },   // outer blue
  { d: 1600, rgb: [0x0e, 0x4c, 0x74], a: 255 },   // the old halo outer blue
  { d: 2150, rgb: [0x0e, 0x4c, 0x74], a: 0   }    // melts into the deep sea
];

const BANK = {
  // Metres above the sea plane. Depth precision at distance is ~z^2 / (near * 2^24): 0.9 m
  // clears the sea plane out to ~9 km, and stays 1.5 m under the island tops (topY 2.4) out
  // to ~11 km, so the sheet neither z-fights the sea nor covers the land.
  lift: 0.9,
  margin: 320,       // extra room beyond the fade for the edge wobble
  texW: 2048,
  texH: 1024
};

// Gentle organic wobble of the outer edge (metres, about +-200)
function edgeWobble(x, z) {
  return 140 * Math.sin(x * 0.00105 + 0.7) * Math.cos(z * 0.00125 + 1.4)
       + 80 * Math.sin((x * 0.6 + z) * 0.0021 + 2.3);
}

// Faint sand-bar pattern in the shallows: lightness +-8%, so the big bank is not a flat fill.
function bankPattern(x, z) {
  return 1 + 0.08 * Math.sin(x * 0.0031 + 1.1 * Math.sin(z * 0.0023 + 0.4)) * Math.cos(z * 0.0029 + 0.8);
}

export function createShallowBank(opts = {}) {
  const disc = opts.disc || { x: 0, z: 0, radius: 0 };

  // The island footprints the bank wraps: Garden City Island = two overlapping lobes
  // (GARDEN.island), Disc World = one circle. Signed distance: negative inside, metres outside.
  const lobeOff = GARDEN.island.lobeOffset;
  const lobeR = GARDEN.island.lobeRadius;

  function sdf(x, z) {
    const dGarden = Math.min(
      Math.hypot(x + lobeOff, z) - lobeR,
      Math.hypot(x - lobeOff, z) - lobeR
    );
    const dDisc = disc.radius > 0 ? Math.hypot(x - disc.x, z - disc.z) - disc.radius : Infinity;
    return Math.min(dGarden, dDisc);
  }

  // ---- the sheet's footprint in the world (x east, z south) ----------------------------
  const maxReach = STOPS[STOPS.length - 1].d + BANK.margin;
  const xMin = Math.min(-lobeOff - lobeR, disc.radius > 0 ? disc.x - disc.radius : Infinity) - maxReach;
  const xMax = Math.max(lobeOff + lobeR, disc.radius > 0 ? disc.x + disc.radius : -Infinity) + maxReach;
  const zMin = Math.min(-lobeR, disc.radius > 0 ? disc.z - disc.radius : Infinity) - maxReach;
  const zMax = Math.max(lobeR, disc.radius > 0 ? disc.z + disc.radius : -Infinity) + maxReach;
  const width = xMax - xMin;
  const depth = zMax - zMin;

  // ---- paint the RGBA texture -----------------------------------------------------------
  const W = BANK.texW, H = BANK.texH;
  const data = new Uint8Array(W * H * 4);
  const last = STOPS.length - 1;

  for (let r = 0; r < H; r++) {
    const v = r / (H - 1);
    const z = zMax - v * depth;            // data row 0 = v 0 = south edge (z = zMax)
    for (let c = 0; c < W; c++) {
      const u = c / (W - 1);
      const x = xMin + u * width;
      let d = sdf(x, z) + edgeWobble(x, z);
      if (d < 0) d = 0;

      let s = last - 1;
      for (let k = 0; k < last; k++) { if (d <= STOPS[k + 1].d) { s = k; break; } }
      const a0 = STOPS[s], a1 = STOPS[s + 1];
      const t = Math.max(0, Math.min(1, (d - a0.d) / (a1.d - a0.d)));
      const pat = bankPattern(x, z);
      const i = (r * W + c) * 4;
      data[i]     = Math.max(0, Math.min(255, Math.round((a0.rgb[0] + (a1.rgb[0] - a0.rgb[0]) * t) * pat)));
      data[i + 1] = Math.max(0, Math.min(255, Math.round((a0.rgb[1] + (a1.rgb[1] - a0.rgb[1]) * t) * pat)));
      data[i + 2] = Math.max(0, Math.min(255, Math.round((a0.rgb[2] + (a1.rgb[2] - a0.rgb[2]) * t) * pat)));
      data[i + 3] = Math.round(a0.a + (a1.a - a0.a) * t);
    }
  }

  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  // ---- one sheet, two triangles ------------------------------------------------------------
  const geo = new THREE.PlaneGeometry(width, depth, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    // units only (no slope factor): a slope factor at grazing angles would push the sheet in
    // front of the island tops and paint them turquoise.
    polygonOffset: true,
    polygonOffsetUnits: -1
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Archipelago_Shallow_Bank';
  mesh.position.set((xMin + xMax) / 2, (GARDEN.seaLevel || 0) + BANK.lift, (zMin + zMax) / 2);
  mesh.renderOrder = -1;   // before the sparkles / moon streaks (transparent pass sorts by renderOrder)
  return mesh;
}
