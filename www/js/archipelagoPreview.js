// www/js/world/createIsland3GardenCauseway.js
// Bridge from Island 3 to Garden City at the volcano-facing coast.

import * as THREE from 'three';

const DECK_WIDTH = 18;
const DECK_DEPTH = 2.4;
const PARAPET_HEIGHT = 1.1;
const ARCH_HEIGHT = 18;
const SEGMENTS = 96;
const LAMP_EVERY = 8;

function upFacingIndex(positions, indices, a, b, c) {
  const ax = positions[a * 3];
  const az = positions[a * 3 + 2];
  const bx = positions[b * 3];
  const bz = positions[b * 3 + 2];
  const cx = positions[c * 3];
  const cz = positions[c * 3 + 2];

  const upward =
    (bz - az) * (cx - ax) -
    (bx - ax) * (cz - az);

  if (upward >= 0) {
    indices.push(a, b, c);
  } else {
    indices.push(a, c, b);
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

export function createIsland3GardenCauseway({ island3, topY }) {
  if (!island3 || !Array.isArray(island3.landings)) {
    throw new Error('Island 3 Garden Causeway: island3.landings is required');
  }

  if (!Number.isFinite(topY)) {
    throw new Error('Island 3 Garden Causeway: topY is required');
  }

  // Landing 0 is Island 3's Garden City / volcano-facing landing.
  const landing = island3.landings[0];

  if (!landing?.here || !landing?.there) {
    throw new Error('Island 3 Garden Causeway: Garden City landing is incomplete');
  }

  const start = new THREE.Vector3(landing.here.x, topY, landing.here.z);
  const end = new THREE.Vector3(landing.there.x, topY, landing.there.z);

  const distance = start.distanceTo(end);

  if (distance < 1) {
    throw new Error('Island 3 Garden Causeway: bridge endpoints are too close');
  }

  const samples = [];

  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS;
    const point = new THREE.Vector3().lerpVectors(start, end, t);

    point.y += ARCH_HEIGHT * Math.pow(Math.sin(Math.PI * t), 1.25);

    const previousT = Math.max(0, t - 1 / SEGMENTS);
    const nextT = Math.min(1, t + 1 / SEGMENTS);
    const previous = new THREE.Vector3().lerpVectors(start, end, previousT);
    const next = new THREE.Vector3().lerpVectors(start, end, nextT);

    previous.y += ARCH_HEIGHT * Math.pow(Math.sin(Math.PI * previousT), 1.25);
    next.y += ARCH_HEIGHT * Math.pow(Math.sin(Math.PI * nextT), 1.25);

    const tangent = new THREE.Vector3().subVectors(next, previous);
    tangent.y = 0;
    tangent.normalize();

    samples.push({
      x: point.x,
      y: point.y,
      z: point.z,
      nx: -tangent.z,
      nz: tangent.x
    });
  }

  const group = new THREE.Group();
  group.name = 'Island_3_Garden_Causeway';

  const halfWidth = DECK_WIDTH / 2;

  // Road deck.
  const deckPositions = [];
  const deckIndices = [];

  for (const sample of samples) {
    deckPositions.push(
      sample.x + sample.nx * halfWidth,
      sample.y,
      sample.z + sample.nz * halfWidth,
      sample.x - sample.nx * halfWidth,
      sample.y,
      sample.z - sample.nz * halfWidth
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
      color: '#3f454f',
      roughness: 0.86,
      metalness: 0.08,
      side: THREE.DoubleSide
    })
  );

  deck.name = 'Island_3_Garden_Causeway_Deck';
  group.add(deck);

  // Concrete underside.
  const slabPositions = [];
  const slabIndices = [];

  function addSlabQuad(a, b, c, d) {
    const base = slabPositions.length / 3;
    slabPositions.push(...a, ...b, ...c, ...d);
    slabIndices.push(
      base, base + 1, base + 2,
      base, base + 2, base + 3
    );
  }

  for (let i = 0; i < SEGMENTS; i++) {
    const a = samples[i];
    const b = samples[i + 1];

    const leftA = [a.x + a.nx * halfWidth, a.y, a.z + a.nz * halfWidth];
    const rightA = [a.x - a.nx * halfWidth, a.y, a.z - a.nz * halfWidth];
    const leftB = [b.x + b.nx * halfWidth, b.y, b.z + b.nz * halfWidth];
    const rightB = [b.x - b.nx * halfWidth, b.y, b.z - b.nz * halfWidth];

    addSlabQuad(
      [leftA[0], leftA[1] - DECK_DEPTH, leftA[2]],
      [rightA[0], rightA[1] - DECK_DEPTH, rightA[2]],
      [rightB[0], rightB[1] - DECK_DEPTH, rightB[2]],
      [leftB[0], leftB[1] - DECK_DEPTH, leftB[2]]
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
      color: '#7d8794',
      roughness: 0.8,
      metalness: 0.1,
      side: THREE.DoubleSide
    })
  );

  slab.name = 'Island_3_Garden_Causeway_Slab';
  group.add(slab);

  // Parapets on each side of the deck.
  const parapetPositions = [];
  const parapetIndices = [];

  for (const side of [1, -1]) {
    const base = parapetPositions.length / 3;

    for (const sample of samples) {
      const x = sample.x + sample.nx * halfWidth * side;
      const z = sample.z + sample.nz * halfWidth * side;

      parapetPositions.push(
        x, sample.y, z,
        x, sample.y + PARAPET_HEIGHT, z
      );
    }

    for (let i = 0; i < SEGMENTS; i++) {
      const a = base + i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;

      parapetIndices.push(a, b, c, b, d, c);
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
      color: '#a7b0bb',
      roughness: 0.7,
      metalness: 0.15,
      side: THREE.DoubleSide
    })
  );

  parapets.name = 'Island_3_Garden_Causeway_Parapets';
  group.add(parapets);

  // Lamp glows along both sides of the deck.
  const lampPositions = [];

  for (let i = 0; i <= SEGMENTS; i += LAMP_EVERY) {
    const sample = samples[i];

    for (const side of [1, -1]) {
      lampPositions.push(
        sample.x + sample.nx * (halfWidth - 0.9) * side,
        sample.y + 7.25,
        sample.z + sample.nz * (halfWidth - 0.9) * side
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
      color: '#ffe2a8',
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: false
    })
  );

  lamps.name = 'Island_3_Garden_Causeway_Lamps';
  lamps.frustumCulled = false;
  group.add(lamps);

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
    obstacles,
    start,
    end,
    length: distance,
    samples: samples.length
  };
}