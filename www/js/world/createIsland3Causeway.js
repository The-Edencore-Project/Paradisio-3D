// www/js/world/createIsland3Causeway.js
// Paradisio-3D — A bridge link between Island 3 and Disc World.

import * as THREE from 'three';

const DECK_WIDTH = 18;
const DECK_DEPTH = 2.4;
const PARAPET_HEIGHT = 1.1;
const ARCH_HEIGHT = 18;
const SEGMENTS = 96;
const DECK_COLOUR = 0x414852;
const SLAB_COLOUR = 0x7d8794;
const PARAPET_COLOUR = 0xa7b0bb;
const LAMP_HEIGHT = 7;
const LAMP_EVERY = 8;

function cross(a, b) {
  return a.x * b.z - a.z * b.x;
}

function direction(from, to) {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const length = Math.hypot(dx, dz);

  if (length < 1e-8) {
    throw new Error('Island 3 Causeway: identical bridge endpoints');
  }

  return {
    x: dx / length,
    z: dz / length
  };
}

function coastlineShore(origin, directionOut, coastline) {
  let nearest = Infinity;

  for (let i = 0; i < coastline.length; i++) {
    const a = coastline[i];
    const b = coastline[(i + 1) % coastline.length];
    const edge = {
      x: b.x - a.x,
      z: b.z - a.z
    };
    const offset = {
      x: a.x - origin.x,
      z: a.z - origin.z
    };
    const denominator = cross(directionOut, edge);

    if (Math.abs(denominator) < 1e-8) continue;

    const distance = cross(offset, edge) / denominator;
    const alongEdge = cross(offset, directionOut) / denominator;

    if (
      distance > 0 &&
      alongEdge >= 0 &&
      alongEdge <= 1
    ) {
      nearest = Math.min(nearest, distance);
    }
  }

  if (!Number.isFinite(nearest)) {
    throw new Error('Island 3 Causeway: coastline intersection missing');
  }

  return {
    x: origin.x + directionOut.x * nearest,
    z: origin.z + directionOut.z * nearest
  };
}

function upFacingIndex(
  positions,
  indices,
  indexA,
  indexB,
  indexC
) {
  const ax = positions[indexA * 3];
  const az = positions[indexA * 3 + 2];
  const bx = positions[indexB * 3];
  const bz = positions[indexB * 3 + 2];
  const cx = positions[indexC * 3];
  const cz = positions[indexC * 3 + 2];

  const upward =
    (bz - az) * (cx - ax) -
    (bx - ax) * (cz - az);

  if (upward >= 0) {
    indices.push(indexA, indexB, indexC);
  } else {
    indices.push(indexA, indexC, indexB);
  }
}

function makeGlowTexture() {
  const canvas = document.createElement('canvas');
  const size = 64;

  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );

  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.35, 'rgba(255,228,173,0.7)');
  gradient.addColorStop(1, 'rgba(255,228,173,0)');

  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

export function createIsland3Causeway({
  island3,
  disc
}) {
  if (!island3 || !Array.isArray(island3.coast)) {
    throw new Error('Island 3 Causeway: island3.coast is required');
  }

  if (!island3.zone) {
    throw new Error('Island 3 Causeway: island3.zone is required');
  }

  if (!disc) {
    throw new Error('Island 3 Causeway: disc is required');
  }

  const source = island3.landings?.[1]?.here;

  if (!source) {
    throw new Error('Island 3 Causeway: Island 3 Disc landing is missing');
  }

  const discDestination = coastlineShore(
    disc,
    direction(disc, island3.zone),
    [{
      x: disc.x - disc.radius,
      z: disc.z
    }, {
      x: disc.x,
      z: disc.z - disc.radius
    }, {
      x: disc.x + disc.radius,
      z: disc.z
    }, {
      x: disc.x,
      z: disc.z + disc.radius
    }]
  );

  const start = new THREE.Vector3(source.x, 6, source.z);
  const end = new THREE.Vector3(discDestination.x, 6, discDestination.z);

  const midpoint = start.clone().lerp(end, 0.5);
  midpoint.y += ARCH_HEIGHT;

  const curve = new THREE.CubicBezierCurve3(
    start,
    new THREE.Vector3(
      start.x + (end.x - start.x) * 0.33,
      13,
      start.z + (end.z - start.z) * 0.33
    ),
    new THREE.Vector3(
      start.x + (end.x - start.x) * 0.67,
      13,
      start.z + (end.z - start.z) * 0.67
    ),
    end
  );

  const samples = curve.getSpacedPoints(SEGMENTS).map((point, index, points) => {
    const previous = points[Math.max(0, index - 1)];
    const next = points[Math.min(points.length - 1, index + 1)];

    const tangentX = next.x - previous.x;
    const tangentZ = next.z - previous.z;
    const tangentLength = Math.hypot(tangentX, tangentZ) || 1;

    const tangent = {
      x: tangentX / tangentLength,
      z: tangentZ / tangentLength
    };

    const normal = {
      x: -tangent.z,
      z: tangent.x
    };

    const fraction = index / SEGMENTS;
    const arch =
      start.y +
      (end.y - start.y) * fraction +
      ARCH_HEIGHT * Math.pow(Math.sin(Math.PI * fraction), 1.25);

    return {
      x: point.x,
      y: arch,
      z: point.z,
      nx: normal.x,
      nz: normal.z,
      tx: tangent.x,
      tz: tangent.z
    };
  });

  const group = new THREE.Group();
  group.name = 'Island_3_Disc_Causeway';

  // Deck
  const deckPositions = [];
  const deckIndices = [];
  const deckWidth = DECK_WIDTH / 2;

  for (const sample of samples) {
    deckPositions.push(
      sample.x + sample.nx * deckWidth,
      sample.y,
      sample.z + sample.nz * deckWidth
    );

    deckPositions.push(
      sample.x - sample.nx * deckWidth,
      sample.y,
      sample.z - sample.nz * deckWidth
    );
  }

  for (let i = 0; i < SEGMENTS; i++) {
    const left0 = i * 2;
    const right0 = left0 + 1;
    const left1 = left0 + 2;
    const right1 = left0 + 3;

    upFacingIndex(deckPositions, deckIndices, left0, left1, right0);
    upFacingIndex(deckPositions, deckIndices, right0, left1, right1);
  }

  const deckGeometry = new THREE.BufferGeometry();
  deckGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(deckPositions, 3)
  );
  deckGeometry.setIndex(deckIndices);
  deckGeometry.computeVertexNormals();

  const deck = new THREE.Mesh(
    deckGeometry,
    new THREE.MeshStandardMaterial({
      color: DECK_COLOUR,
      roughness: 0.86,
      metalness: 0.08,
      side: THREE.DoubleSide
    })
  );

  deck.name = 'Island_3_Causeway_Deck';
  group.add(deck);

  // Slab and parapets
  const slabPositions = [];
  const slabIndices = [];

  function addSlabQuad(a, b, c, d) {
    const base = slabPositions.length / 3;

    slabPositions.push(...a, ...b, ...c, ...d);
    slabIndices.push(
      base,
      base + 1,
      base + 2,
      base,
      base + 2,
      base + 3
    );
  }

  for (let i = 0; i < SEGMENTS; i++) {
    const a = samples[i];
    const b = samples[i + 1];

    const leftTopA = [
      a.x + a.nx * deckWidth,
      a.y,
      a.z + a.nz * deckWidth
    ];
    const rightTopA = [
      a.x - a.nx * deckWidth,
      a.y,
      a.z - a.nz * deckWidth
    ];
    const leftTopB = [
      b.x + b.nx * deckWidth,
      b.y,
      b.z + b.nz * deckWidth
    ];
    const rightTopB = [
      b.x - b.nx * deckWidth,
      b.y,
      b.z - b.nz * deckWidth
    ];

    const leftBottomA = [
      leftTopA[0],
      a.y - DECK_DEPTH,
      leftTopA[2]
    ];
    const rightBottomA = [
      rightTopA[0],
      a.y - DECK_DEPTH,
      rightTopA[2]
    ];
    const leftBottomB = [
      leftTopB[0],
      b.y - DECK_DEPTH,
      leftTopB[2]
    ];
    const rightBottomB = [
      rightTopB[0],
      b.y - DECK_DEPTH,
      rightTopB[2]
    ];

    addSlabQuad(
      leftBottomA,
      rightBottomA,
      rightBottomB,
      leftBottomB
    );
  }

  const slabGeometry = new THREE.BufferGeometry();
  slabGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(slabPositions, 3)
  );
  slabGeometry.setIndex(slabIndices);
  slabGeometry.computeVertexNormals();

  const slab = new THREE.Mesh(
    slabGeometry,
    new THREE.MeshStandardMaterial({
      color: SLAB_COLOUR,
      roughness: 0.8,
      metalness: 0.1,
      side: THREE.DoubleSide
    })
  );

  slab.name = 'Island_3_Causeway_Slab';
  group.add(slab);

  const parapetPositions = [];
  const parapetIndices = [];

  for (const side of [1, -1]) {
    const base = parapetPositions.length / 3;

    for (const sample of samples) {
      const x =
        sample.x +
        sample.nx * deckWidth * side;
      const z =
        sample.z +
        sample.nz * deckWidth * side;

      parapetPositions.push(
        x,
        sample.y,
        z,
        x,
        sample.y + PARAPET_HEIGHT,
        z
      );
    }

    for (let i = 0; i < SEGMENTS; i++) {
      const a = base + i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;

      parapetIndices.push(
        a,
        b,
        c,
        b,
        d,
        c
      );
    }
  }

  const parapetGeometry = new THREE.BufferGeometry();
  parapetGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(parapetPositions, 3)
  );
  parapetGeometry.setIndex(parapetIndices);
  parapetGeometry.computeVertexNormals();

  const parapets = new THREE.Mesh(
    parapetGeometry,
    new THREE.MeshStandardMaterial({
      color: PARAPET_COLOUR,
      roughness: 0.7,
      metalness: 0.15,
      side: THREE.DoubleSide
    })
  );

  parapets.name = 'Island_3_Causeway_Parapets';
  group.add(parapets);

  // Lamp posts
  const lampPositions = [];

  for (let i = 0; i <= SEGMENTS; i += LAMP_EVERY) {
    const sample = samples[i];

    for (const side of [1, -1]) {
      lampPositions.push(
        sample.x +
        sample.nx * (deckWidth - 0.9) * side,
        sample.y + LAMP_HEIGHT + 0.25,
        sample.z +
        sample.nz * (deckWidth - 0.9) * side
      );
    }
  }

  const lampGeometry = new THREE.BufferGeometry();
  lampGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(lampPositions, 3)
  );

  const lamps = new THREE.Points(
    lampGeometry,
    new THREE.PointsMaterial({
      size: 6,
      map: makeGlowTexture(),
      color: 0xffe2a8,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: false
    })
  );

  lamps.name = 'Island_3_Causeway_Lamps';
  lamps.frustumCulled = false;
  group.add(lamps);

  // Disc-local traffic road
  const roadPoints = [];

  for (let i = 0; i <= SEGMENTS; i += 6) {
    const sample = samples[i];

    roadPoints.push({
      x: sample.x - disc.x,
      y: sample.y,
      z: sample.z - disc.z
    });
  }

  if (SEGMENTS % 6 !== 0) {
    const finalSample = samples[SEGMENTS];

    roadPoints.push({
      x: finalSample.x - disc.x,
      y: finalSample.y,
      z: finalSample.z - disc.z
    });
  }

  const road = {
    id: 'island3-causeway',
    type: 'causeway',
    closed: false,
    width: DECK_WIDTH,
    elevated: true,
    points: roadPoints
  };

  // Flight-assist obstacles
  const obstacles = [];

  for (let i = 0; i <= SEGMENTS; i += 3) {
    const sample = samples[i];

    obstacles.push({
      x: sample.x,
      z: sample.z,
      r: 16,
      top: sample.y
    });
  }

  return {
    group,
    road,
    obstacles,
    length: curve.getLength(),
    samples: samples.length,
    start,
    end
  };
}