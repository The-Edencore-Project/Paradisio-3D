// Island 4: irregular ridge island north of Garden City.
// Coordinates are world metres; +X is east and -Z is north.
import * as THREE from 'three';

const ISLAND = {
  x: 1700,
  z: -5200,
  radiusX: 1800,
  radiusZ: 1350,
  segments: 128,
  ridgeHeight: 220,
  ridgeHalfWidth: 340,
  seabed: -80
};

function coastPoint(i) {
  const angle = (Math.PI * 2 * i) / ISLAND.segments;
  const wobble =
    1 +
    0.055 * Math.sin(3 * angle + 0.7) +
    0.035 * Math.cos(5 * angle - 1.2) +
    0.018 * Math.sin(9 * angle + 0.2);

  const localX = ISLAND.radiusX * wobble * Math.cos(angle);
  const localZ = ISLAND.radiusZ * wobble * Math.sin(angle);

  return {
    x: ISLAND.x + localX,
    z: ISLAND.z + localZ
  };
}

function closestPointOnCoast(point, polygon) {
  let best = null;
  let bestDistanceSq = Infinity;

  for (let i = 0; i < polygon.length; i++) {
    const a = { x: polygon[i][0], z: polygon[i][1] };
    const b = {
      x: polygon[(i + 1) % polygon.length][0],
      z: polygon[(i + 1) % polygon.length][1]
    };

    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lengthSq = dx * dx + dz * dz || 1;
    const t = Math.max(
      0,
      Math.min(
        1,
        ((point.x - a.x) * dx + (point.z - a.z) * dz) / lengthSq
      )
    );

    const candidate = {
      x: a.x + dx * t,
      z: a.z + dz * t
    };

    const distanceSq =
      (candidate.x - point.x) ** 2 +
      (candidate.z - point.z) ** 2;

    if (distanceSq < bestDistanceSq) {
      bestDistanceSq = distanceSq;
      best = candidate;
    }
  }

  return best;
}

function surfaceHeight(z, scale, topY) {
  const ridge =
    Math.exp(-((z - ISLAND.z) / ISLAND.ridgeHalfWidth) ** 2) *
    Math.sin(Math.PI * scale);

  return topY + ISLAND.ridgeHeight * ridge;
}

export function createIsland4({ topY, gardenCoast } = {}) {
  if (!Number.isFinite(topY)) {
    throw new Error('Island 4: topY is required');
  }

  if (!Array.isArray(gardenCoast) || gardenCoast.length < 3) {
    throw new Error('Island 4: gardenCoast is required');
  }

  const coast = Array.from(
    { length: ISLAND.segments },
    (_, i) => coastPoint(i)
  );

  const group = new THREE.Group();
  group.name = 'Island_4';

  // Radial terrain rings rise into a broad ridge, with a short underwater skirt.
  const scales = [0, 0.2, 0.42, 0.64, 0.82, 1];
  const positions = [];
  const colors = [];
  const indices = [];
  const innerColor = new THREE.Color(0x344b3d);
  const lowColor = new THREE.Color(0x526352);
  const highColor = new THREE.Color(0x746b55);
  const color = new THREE.Color();

  function addVertex(x, y, z, heightAboveTop) {
    positions.push(x, y, z);

    if (heightAboveTop > 90) {
      color.copy(highColor);
    } else if (heightAboveTop > 20) {
      color.copy(lowColor);
    } else {
      color.copy(innerColor);
    }

    colors.push(color.r, color.g, color.b);
  }

  // Center vertex.
  addVertex(ISLAND.x, topY, ISLAND.z, 0);

  // Terrain rings.
  for (const scale of scales.slice(1)) {
    for (const point of coast) {
      const x = ISLAND.x + (point.x - ISLAND.x) * scale;
      const z = ISLAND.z + (point.z - ISLAND.z) * scale;
      const y = surfaceHeight(z, scale, topY);
      addVertex(x, y, z, y - topY);
    }
  }

  const n = coast.length;

  // Center fan.
  const firstRing = 1;
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    indices.push(0, firstRing + next, firstRing + i);
  }

  // Connect terrain rings.
  for (let ring = 0; ring < scales.length - 2; ring++) {
    const innerStart = 1 + ring * n;
    const outerStart = innerStart + n;

    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      const a = innerStart + i;
      const b = innerStart + next;
      const c = outerStart + i;
      const d = outerStart + next;
      indices.push(a, b, c, b, d, c);
    }
  }

  const terrainGeometry = new THREE.BufferGeometry();
  terrainGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  terrainGeometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(colors, 3)
  );
  terrainGeometry.setIndex(indices);
  terrainGeometry.computeVertexNormals();

  const terrain = new THREE.Mesh(
    terrainGeometry,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 1,
      side: THREE.DoubleSide,
      emissive: 0x152018,
      emissiveIntensity: 0.18
    })
  );
  terrain.name = 'Island_4_Terrain';
  group.add(terrain);

  // Coast skirt down to the seabed.
  const skirtPositions = [];
  const skirtIndices = [];

  for (const point of coast) {
    skirtPositions.push(point.x, topY, point.z);
    skirtPositions.push(point.x, ISLAND.seabed, point.z);
  }

  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    const a = i * 2;
    const b = a + 1;
    const c = next * 2;
    const d = c + 1;
    skirtIndices.push(a, c, b, b, c, d);
  }

  const skirtGeometry = new THREE.BufferGeometry();
  skirtGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(skirtPositions, 3)
  );
  skirtGeometry.setIndex(skirtIndices);
  skirtGeometry.computeVertexNormals();

  const skirt = new THREE.Mesh(
    skirtGeometry,
    new THREE.MeshStandardMaterial({
      color: 0x303c38,
      roughness: 1,
      side: THREE.DoubleSide
    })
  );
  skirt.name = 'Island_4_Coast';
  group.add(skirt);

  // Face the landing toward Garden City and find its nearest Garden shoreline point.
  const dx = -ISLAND.x;
  const dz = -ISLAND.z;
  const length = Math.hypot(dx, dz) || 1;
  const direction = { x: dx / length, z: dz / length };

  let landingHere = null;
  let nearest = Infinity;

  for (const point of coast) {
    const projection =
      (point.x - ISLAND.x) * direction.x +
      (point.z - ISLAND.z) * direction.z;

    if (projection > 0 && projection < nearest) {
      nearest = projection;
      landingHere = point;
    }
  }

  const landingThere = closestPointOnCoast(landingHere, gardenCoast);

  if (!landingHere || !landingThere) {
    throw new Error('Island 4: could not determine Garden landing points');
  }

  const zone = {
    x: ISLAND.x,
    z: ISLAND.z,
    radius: Math.max(ISLAND.radiusX, ISLAND.radiusZ) + 100
  };

  // Flight-assist obstacle for the ridge. Its height is deliberately conservative.
  const obstacles = [{
    x: ISLAND.x,
    z: ISLAND.z,
    r: 420,
    bottom: topY,
    top: topY + ISLAND.ridgeHeight
  }];

  return {
    group,
    zone,
    coast,
    landings: [{
      to: 'Garden City',
      here: landingHere,
      there: landingThere
    }],
    obstacles
  };
}