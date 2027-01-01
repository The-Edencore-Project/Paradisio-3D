// www/js/world/createIsland4Causeway.js
// Island 4: Garden City connection, at world position (1700, -5200).

import * as THREE from 'three';

const DECK_WIDTH = 16;
const DECK_DEPTH = 2;
const PARAPET_HEIGHT = 1.2;
const ARCH_HEIGHT = 24;
const SEGMENTS = 96;

export function createIsland4Causeway({ island4, topY } = {}) {
  if (!island4?.landings?.[0]?.here || !island4.landings[0].there) {
    throw new Error('Island 4 Causeway: Island 4 landing data is required');
  }

  if (!Number.isFinite(topY)) {
    throw new Error('Island 4 Causeway: topY is required');
  }

  const landing = island4.landings[0];

  const start = new THREE.Vector3(
    landing.there.x,
    topY,
    landing.there.z
  );

  const end = new THREE.Vector3(
    landing.here.x,
    topY,
    landing.here.z
  );

  if (start.distanceTo(end) < 1) {
    throw new Error('Island 4 Causeway: endpoints are too close');
  }

  const samples = [];

  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS;
    const point = new THREE.Vector3().lerpVectors(start, end, t);
    point.y +=
      ARCH_HEIGHT * Math.pow(Math.sin(Math.PI * t), 1.25);

    const previousT = Math.max(0, t - 1 / SEGMENTS);
    const nextT = Math.min(1, t + 1 / SEGMENTS);

    const previous = new THREE.Vector3().lerpVectors(
      start,
      end,
      previousT
    );

    const next = new THREE.Vector3().lerpVectors(
      start,
      end,
      nextT
    );

    previous.y +=
      ARCH_HEIGHT *
      Math.pow(Math.sin(Math.PI * previousT), 1.25);

    next.y +=
      ARCH_HEIGHT *
      Math.pow(Math.sin(Math.PI * nextT), 1.25);

    const tangent = new THREE.Vector3().subVectors(
      next,
      previous
    );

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
  group.name = 'Island_4_Garden_Causeway';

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
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;

    deckIndices.push(
      a, c, b,
      b, c, d
    );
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
      color: 0x444b54,
      roughness: 0.85,
      metalness: 0.08,
      side: THREE.DoubleSide
    })
  );

  deck.name = 'Island_4_Causeway_Deck';
  group.add(deck);

  // Concrete underside.
  const slabPositions = [];
  const slabIndices = [];

  for (let i = 0; i < SEGMENTS; i++) {
    const a = samples[i];
    const b = samples[i + 1];

    const leftA = [
      a.x + a.nx * halfWidth,
      a.y - DECK_DEPTH,
      a.z + a.nz * halfWidth
    ];

    const rightA = [
      a.x - a.nx * halfWidth,
      a.y - DECK_DEPTH,
      a.z - a.nz * halfWidth
    ];

    const rightB = [
      b.x - b.nx * halfWidth,
      b.y - DECK_DEPTH,
      b.z - b.nz * halfWidth
    ];

    const leftB = [
      b.x + b.nx * halfWidth,
      b.y - DECK_DEPTH,
      b.z + b.nz * halfWidth
    ];

    const base = slabPositions.length / 3;

    slabPositions.push(
      ...leftA,
      ...rightA,
      ...rightB,
      ...leftB
    );

    slabIndices.push(
      base, base + 1, base + 2,
      base, base + 2, base + 3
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
      color: 0x737d89,
      roughness: 0.8,
      side: THREE.DoubleSide
    })
  );

  slab.name = 'Island_4_Causeway_Slab';
  group.add(slab);

  // Side parapets.
  const railPositions = [];
  const railIndices = [];

  for (const side of [1, -1]) {
    const base = railPositions.length / 3;

    for (const sample of samples) {
      const x = sample.x +
        sample.nx * halfWidth * side;
      const z = sample.z +
        sample.nz * halfWidth * side;

      railPositions.push(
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

      railIndices.push(
        a, a + 1, a + 2,
        a + 1, a + 3, a + 2
      );
    }
  }

  const railGeometry = new THREE.BufferGeometry();
  railGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(railPositions, 3)
  );
  railGeometry.setIndex(railIndices);
  railGeometry.computeVertexNormals();

  const rails = new THREE.Mesh(
    railGeometry,
    new THREE.MeshStandardMaterial({
      color: 0xa7b0bb,
      roughness: 0.7,
      metalness: 0.1,
      side: THREE.DoubleSide
    })
  );

  rails.name = 'Island_4_Causeway_Parapets';
  group.add(rails);

  // Flight-assist solids and bridge clearance.
  const obstacles = [];

  for (let i = 0; i <= SEGMENTS; i += 3) {
    const sample = samples[i];

    obstacles.push({
      x: sample.x,
      z: sample.z,
      r: 14,
      bottom: topY,
      top: sample.y + PARAPET_HEIGHT
    });
  }

  return {
    group,
    obstacles,
    start,
    end,
    length: start.distanceTo(end)
  };
}