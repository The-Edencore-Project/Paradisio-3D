// www/js/world/createShallowBank.js
// Paradisio-3D — shared shallow turquoise bank around the five-island group.

import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';

const STOPS = [
  { d: 0,    rgb: [0x2a, 0xb6, 0xc9], a: 255 },
  { d: 180,  rgb: [0x21, 0x9d, 0xb6], a: 255 },
  { d: 480,  rgb: [0x18, 0x7f, 0x9d], a: 255 },
  { d: 850,  rgb: [0x12, 0x6a, 0x8c], a: 255 },
  { d: 1250, rgb: [0x0e, 0x53, 0x78], a: 255 },
  { d: 1600, rgb: [0x0e, 0x4c, 0x74], a: 255 },
  { d: 2150, rgb: [0x0e, 0x4c, 0x74], a: 0 }
];

const BANK = {
  lift: 0.9,
  margin: 320,
  texW: 2048,
  texH: 1024
};

const ISLAND_3 = {
  x: 8780,
  z: 4580,
  radius: 2060
};

function edgeWobble(x, z) {
  return 140 * Math.sin(x * 0.00105 + 0.7) * Math.cos(z * 0.00125 + 1.4)
       + 80 * Math.sin((x * 0.6 + z) * 0.0021 + 2.3);
}

function bankPattern(x, z) {
  return 1 + 0.08
    * Math.sin(x * 0.0031 + 1.1 * Math.sin(z * 0.0023 + 0.4))
    * Math.cos(z * 0.0029 + 0.8);
}

export function createShallowBank(opts = {}) {
  const disc = opts.disc || { x: 0, z: 0, radius: 0 };
  const island3 = opts.island3 || ISLAND_3;
  const island4 = opts.island4 || { x: 0, z: 0, radius: 0 };
  const island5 = opts.island5 || { x: 0, z: 0, radius: 0 };

  const lobeOff = GARDEN.island.lobeOffset;
  const lobeR = GARDEN.island.lobeRadius;

  function sdf(x, z) {
    const dGarden = Math.min(
      Math.hypot(x + lobeOff, z) - lobeR,
      Math.hypot(x - lobeOff, z) - lobeR
    );

    const dDisc = disc.radius > 0
      ? Math.hypot(x - disc.x, z - disc.z) - disc.radius
      : Infinity;

    const dIsland3 = island3 && island3.radius > 0
      ? Math.hypot(x - island3.x, z - island3.z) - island3.radius
      : Infinity;

    const dIsland4 = island4.radius > 0
      ? Math.hypot(x - island4.x, z - island4.z) - island4.radius
      : Infinity;

    const dIsland5 = island5.radius > 0
      ? Math.hypot(x - island5.x, z - island5.z) - island5.radius
      : Infinity;

    return Math.min(dGarden, dDisc, dIsland3, dIsland4, dIsland5);
  }

  const maxReach = STOPS[STOPS.length - 1].d + BANK.margin;

  const islands = [
    { xMin: -lobeOff - lobeR, xMax: lobeOff + lobeR, zMin: -lobeR, zMax: lobeR }
  ];

  if (disc.radius > 0) {
    islands.push({
      xMin: disc.x - disc.radius,
      xMax: disc.x + disc.radius,
      zMin: disc.z - disc.radius,
      zMax: disc.z + disc.radius
    });
  }

  if (island3 && island3.radius > 0) {
    islands.push({
      xMin: island3.x - island3.radius,
      xMax: island3.x + island3.radius,
      zMin: island3.z - island3.radius,
      zMax: island3.z + island3.radius
    });
  }

  if (island4.radius > 0) {
    islands.push({
      xMin: island4.x - island4.radius,
      xMax: island4.x + island4.radius,
      zMin: island4.z - island4.radius,
      zMax: island4.z + island4.radius
    });
  }

  if (island5.radius > 0) {
    islands.push({
      xMin: island5.x - island5.radius,
      xMax: island5.x + island5.radius,
      zMin: island5.z - island5.radius,
      zMax: island5.z + island5.radius
    });
  }

  const xMin = Math.min(...islands.map((island) => island.xMin)) - maxReach;
  const xMax = Math.max(...islands.map((island) => island.xMax)) + maxReach;
  const zMin = Math.min(...islands.map((island) => island.zMin)) - maxReach;
  const zMax = Math.max(...islands.map((island) => island.zMax)) + maxReach;

  const width = xMax - xMin;
  const depth = zMax - zMin;

  const W = BANK.texW;
  const H = BANK.texH;
  const data = new Uint8Array(W * H * 4);
  const last = STOPS.length - 1;

  for (let row = 0; row < H; row++) {
    const v = row / (H - 1);
    const z = zMax - v * depth;

    for (let column = 0; column < W; column++) {
      const u = column / (W - 1);
      const x = xMin + u * width;

      let distance = sdf(x, z) + edgeWobble(x, z);
      distance = Math.max(0, distance);

      let stopIndex = last - 1;

      for (let k = 0; k < last; k++) {
        if (distance <= STOPS[k + 1].d) {
          stopIndex = k;
          break;
        }
      }

      const lower = STOPS[stopIndex];
      const upper = STOPS[stopIndex + 1];
      const blend = Math.max(
        0,
        Math.min(1, (distance - lower.d) / (upper.d - lower.d))
      );

      const pattern = bankPattern(x, z);
      const index = (row * W + column) * 4;

      data[index] = Math.max(
        0,
        Math.min(255, Math.round(
          (lower.rgb[0] + (upper.rgb[0] - lower.rgb[0]) * blend) * pattern
        ))
      );

      data[index + 1] = Math.max(
        0,
        Math.min(255, Math.round(
          (lower.rgb[1] + (upper.rgb[1] - lower.rgb[1]) * blend) * pattern
        ))
      );

      data[index + 2] = Math.max(
        0,
        Math.min(255, Math.round(
          (lower.rgb[2] + (upper.rgb[2] - lower.rgb[2]) * blend) * pattern
        ))
      );

      data[index + 3] = Math.round(
        lower.a + (upper.a - lower.a) * blend
      );
    }
  }

  const texture = new THREE.DataTexture(
    data,
    W,
    H,
    THREE.RGBAFormat
  );

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  const geometry = new THREE.PlaneGeometry(width, depth, 1, 1);
  geometry.rotateX(-Math.PI / 2);

  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetUnits: -1
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Archipelago_Shallow_Bank';
  mesh.position.set(
    (xMin + xMax) / 2,
    (GARDEN.seaLevel || 0) + BANK.lift,
    (zMin + zMax) / 2
  );
  mesh.renderOrder = -1;

  return mesh;
}