// Island 5: central Island 1 (Volcano Island) connection.

import * as THREE from 'three';

const DECK_WIDTH = 18;
const DECK_DEPTH = 2.4;
const PARAPET_HEIGHT = 1.2;
const ARCH_HEIGHT = 18;
const SEGMENTS = 96;

export function createIsland5Causeway({ island5, topY } = {}) {
  if (!island5?.landings?.[0]?.here || !island5.landings[0].there) {
    throw new Error('Island 5 Causeway: Island 5 landing data is required');
  }

  if (!Number.isFinite(topY)) {
    throw new Error('Island 5 Causeway: topY is required');
  }

  const landing = island5.landings[0];
  const start = new THREE.Vector3(landing.there.x, topY, landing.there.z);
  const end = new THREE.Vector3(landing.here.x, topY, landing.here.z);

  if (start.distanceTo(end) < 1) {
    throw new Error('Island 5 Causeway: endpoints are too close');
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
  group.name = 'Island_5_Island_1_Causeway';
  const halfWidth = DECK_WIDTH / 2;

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
    deckIndices.push(a, c, b, b, c, d);
  }

  const deckGeometry = new THREE.BufferGeometry();
  deckGeometry.setAttribute('position', new THREE.Float32BufferAttribute(deckPositions, 3));
  deckGeometry.setIndex(deckIndices);
  deckGeometry.computeVertexNormals();

  const deck = new THREE.Mesh(deckGeometry, new THREE.MeshStandardMaterial({
    color: 0x3f454f,
    roughness: 0.86,
    metalness: 0.08,
    side: THREE.DoubleSide
  }));
  deck.name = 'Island_5_Causeway_Deck';
  group.add(deck);

  const slabPositions = [];
  const slabIndices = [];

  for (let i = 0; i < SEGMENTS; i++) {
    const a = samples[i];
    const b = samples[i + 1];
    const base = slabPositions.length / 3;

    slabPositions.push(
      a.x + a.nx * halfWidth, a.y - DECK_DEPTH, a.z + a.nz * halfWidth,
      a.x - a.nx * halfWidth, a.y - DECK_DEPTH, a.z - a.nz * halfWidth,
      b.x - b.nx * halfWidth, b.y - DECK_DEPTH, b.z - b.nz * halfWidth,
      b.x + b.nx * halfWidth, b.y - DECK_DEPTH, b.z + b.nz * halfWidth
    );

    slabIndices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  const slabGeometry = new THREE.BufferGeometry();
  slabGeometry.setAttribute('position', new THREE.Float32BufferAttribute(slabPositions, 3));
  slabGeometry.setIndex(slabIndices);
  slabGeometry.computeVertexNormals();

  const slab = new THREE.Mesh(slabGeometry, new THREE.MeshStandardMaterial({
    color: 0x7d8794,
    roughness: 0.8,
    metalness: 0.1,
    side: THREE.DoubleSide
  }));
  slab.name = 'Island_5_Causeway_Slab';
  group.add(slab);

  const railPositions = [];
  const railIndices = [];

  for (const side of [1, -1]) {
    const base = railPositions.length / 3;

    for (const sample of samples) {
      const x = sample.x + sample.nx * halfWidth * side;
      const z = sample.z + sample.nz * halfWidth * side;
      railPositions.push(x, sample.y, z, x, sample.y + PARAPET_HEIGHT, z);
    }

    for (let i = 0; i < SEGMENTS; i++) {
      const a = base + i * 2;
      railIndices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const railGeometry = new THREE.BufferGeometry();
  railGeometry.setAttribute('position', new THREE.Float32BufferAttribute(railPositions, 3));
  railGeometry.setIndex(railIndices);
  railGeometry.computeVertexNormals();

  const rails = new THREE.Mesh(railGeometry, new THREE.MeshStandardMaterial({
    color: 0x9a7040,
    roughness: 0.55,
    metalness: 0.6,
    side: THREE.DoubleSide
  }));
  rails.name = 'Island_5_Causeway_Brass_Rails';
  group.add(rails);

  const obstacles = [];

  for (let i = 0; i <= SEGMENTS; i += 3) {
    const sample = samples[i];
    obstacles.push({
      x: sample.x,
      z: sample.z,
      r: 16,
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
