// www/js/world/createIsland5.js
// Paradisio-3D — Island 5: opposite Island 4, across Garden City.
// A steampunk, 5000 m five-peaked mountain island.

import * as THREE from 'three';

const I = {
  x: 1700,
  z: 5200,
  radiusX: 1900,
  radiusZ: 1450,
  segments: 160,
  peakHeight: 300,
  seabed: -90,
  seed: 5152027
};

const peaks = [
  { angle: 0.0,  radius: 680, height: 300, scale: 1.00 },
  { angle: 1.32, radius: 640, height: 277, scale: 0.92 },
  { angle: 2.52, radius: 720, height: 263, scale: 0.88 },
  { angle: 3.78, radius: 650, height: 274, scale: 0.91 },
  { angle: 5.05, radius: 610, height: 253, scale: 0.84 }
];

function seededNoise(x, z) {
  const value = Math.sin(x * 12.9898 + z * 78.233 + I.seed) * 43758.5453;
  return value - Math.floor(value);
}

function gaussian2d(x, z, cx, cz, spreadX, spreadZ) {
  const dx = (x - cx) / spreadX;
  const dz = (z - cz) / spreadZ;
  return Math.exp(-(dx * dx + dz * dz));
}

function surfaceHeight(x, z, topY) {
  const dx = (x - I.x) / I.radiusX;
  const dz = (z - I.z) / I.radiusZ;
  const footprint = Math.max(
    0,
    1 - Math.sqrt(dx * dx + dz * dz)
  );

  let height = 0;

  for (const peak of peaks) {
    const px =
      I.x +
      Math.cos(peak.angle) * peak.radius;
    const pz =
      I.z +
      Math.sin(peak.angle) * peak.radius;

    const influence = gaussian2d(
      x,
      z,
      px,
      pz,
      520,
      520
    );

    height = Math.max(height, peak.height * influence * peak.scale);
  }

  const baseRidge =
    gaussian2d(x, z, I.x, I.z, 1350, 1050) *
    900;

  const noise =
    (seededNoise(x * 0.012, z * 0.012) - 0.5) *
    180;

  return topY + footprint * (height + baseRidge + noise);
}

function mesh(name, positions, colors, indices, material) {
  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(colors, 3)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  const result = new THREE.Mesh(geometry, material);
  result.name = name;
  return result;
}

function closestPointOnGardenCoast(point, polygon) {
  let result = null;
  let minimum = Infinity;

  for (let i = 0; i < polygon.length; i++) {
    const a = {
      x: polygon[i][0],
      z: polygon[i][1]
    };
    const b = {
      x: polygon[(i + 1) % polygon.length][0],
      z: polygon[(i + 1) % polygon.length][1]
    };

    const abX = b.x - a.x;
    const abZ = b.z - a.z;
    const lengthSq = abX * abX + abZ * abZ || 1;

    const t = Math.max(
      0,
      Math.min(
        1,
        ((point.x - a.x) * abX + (point.z - a.z) * abZ) /
        lengthSq
      )
    );

    const candidate = {
      x: a.x + abX * t,
      z: a.z + abZ * t
    };

    const dx = candidate.x - point.x;
    const dz = candidate.z - point.z;
    const distance = dx * dx + dz * dz;

    if (distance < minimum) {
      minimum = distance;
      result = candidate;
    }
  }

  return result;
}

export function createIsland5({
  topY,
  gardenCoast,
  island1 = { x: 2600, z: 0 }
}) {
  if (!Number.isFinite(topY)) {
    throw new Error('Island 5: topY is required');
  }

  if (!Array.isArray(gardenCoast) || gardenCoast.length < 3) {
    throw new Error('Island 5: gardenCoast is required');
  }

  const coast = [];

  for (let i = 0; i < I.segments; i++) {
    const angle = (Math.PI * 2 * i) / I.segments;
    const wobble =
      1 +
      0.055 * Math.sin(3 * angle + 0.6) +
      0.032 * Math.cos(7 * angle - 0.4) +
      0.018 * Math.sin(11 * angle);

    coast.push({
      x: I.x + I.radiusX * wobble * Math.cos(angle),
      z: I.z + I.radiusZ * wobble * Math.sin(angle)
    });
  }

  const group = new THREE.Group();
  group.name = 'Island_5_Steampunk_Mountain';

  const rings = [0, 0.18, 0.34, 0.50, 0.66, 0.82, 1];
  const positions = [];
  const colors = [];
  const indices = [];

  const lowRock = new THREE.Color(0x34392f);
  const copperRock = new THREE.Color(0x73513a);
  const brassRock = new THREE.Color(0x9a7842);
  const snow = new THREE.Color(0xd2cfb5);
  const color = new THREE.Color();

  function addVertex(x, y, z) {
    const normalizedHeight =
      Math.max(0, y - topY) / I.peakHeight;

    if (normalizedHeight > 0.78) {
      color.copy(snow);
    } else if (normalizedHeight > 0.48) {
      color.copy(brassRock);
    } else if (normalizedHeight > 0.2) {
      color.copy(copperRock);
    } else {
      color.copy(lowRock);
    }

    positions.push(x, y, z);
    colors.push(color.r, color.g, color.b);
  }

  addVertex(I.x, topY, I.z);

  for (const ring of rings.slice(1)) {
    for (const point of coast) {
      const x = I.x + (point.x - I.x) * ring;
      const z = I.z + (point.z - I.z) * ring;
      const y = surfaceHeight(x, z, topY);

      addVertex(x, y, z);
    }
  }

  const count = coast.length;

  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count;
    indices.push(0, 1 + next, 1 + i);
  }

  for (let ring = 0; ring < rings.length - 2; ring++) {
    const inner = 1 + ring * count;
    const outer = inner + count;

    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count;

      indices.push(
        inner + i,
        inner + next,
        outer + i,
        inner + next,
        outer + next,
        outer + i
      );
    }
  }

  group.add(
    mesh(
      'Island_5_Mountain',
      positions,
      colors,
      indices,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.88,
        metalness: 0.12,
        emissive: 0x171711,
        emissiveIntensity: 0.28,
        side: THREE.DoubleSide
      })
    )
  );

  // Coast skirt.
  const skirtPositions = [];
  const skirtIndices = [];

  for (const point of coast) {
    skirtPositions.push(point.x, topY, point.z);
    skirtPositions.push(point.x, I.seabed, point.z);
  }

  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count;
    const a = i * 2;
    const b = a + 1;
    const c = next * 2;
    const d = c + 1;

    skirtIndices.push(a, c, b, b, c, d);
  }

  group.add(
    mesh(
      'Island_5_Coast',
      skirtPositions,
      [],
      skirtIndices,
      new THREE.MeshStandardMaterial({
        color: 0x353d38,
        roughness: 1,
        side: THREE.DoubleSide
      })
    )
  );

  // Steam-punk machinery: brass pipes, pressure tanks, smokestacks,
  // copper beacons, and ventilation wheels.
  const brass = new THREE.MeshStandardMaterial({
    color: 0x9a7040,
    roughness: 0.38,
    metalness: 0.75
  });

  const copper = new THREE.MeshStandardMaterial({
    color: 0x9a4f32,
    roughness: 0.32,
    metalness: 0.68
  });

  const darkIron = new THREE.MeshStandardMaterial({
    color: 0x252821,
    roughness: 0.72,
    metalness: 0.55
  });

  const boilers = [
    { x: -520, z: -120, y: 38, height: 28 },
    { x:  520, z:  180, y: 46, height: 32 },
    { x:  120, z: -680, y: 34, height: 24 }
  ];

  for (let i = 0; i < boilers.length; i++) {
    const boiler = boilers[i];

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(32, 38, boiler.height, 20),
      copper
    );

    body.position.set(
      I.x + boiler.x,
      topY + boiler.y,
      I.z + boiler.z
    );

    body.name = `Island_5_Boiler_${i}`;
    group.add(body);

    const stack = new THREE.Mesh(
      new THREE.CylinderGeometry(12, 15, 64, 16),
      darkIron
    );

    stack.position.set(
      I.x + boiler.x,
      topY + boiler.y + boiler.height * 0.5 + 32,
      I.z + boiler.z
    );

    stack.name = `Island_5_Stack_${i}`;
    group.add(stack);

    const gauge = new THREE.Mesh(
      new THREE.SphereGeometry(10, 16, 10),
      brass
    );

    gauge.position.set(
      I.x + boiler.x,
      topY + boiler.y + boiler.height * 0.15,
      I.z + boiler.z + 36
    );

    gauge.name = `Island_5_Pressure_Gauge_${i}`;
    group.add(gauge);
  }

  // Five summit machine hubs.
  for (let i = 0; i < peaks.length; i++) {
    const peak = peaks[i];
    const px =
      I.x +
      Math.cos(peak.angle) * peak.radius;
    const pz =
      I.z +
      Math.sin(peak.angle) * peak.radius;
    const py =
      surfaceHeight(px, pz, topY);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(36, 4, 8, 24),
      brass
    );

    ring.position.set(px, py + 18, pz);
    ring.rotation.x = Math.PI / 2;
    ring.name = `Island_5_Peak_Gear_${i}`;
    group.add(ring);

    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(8, 11, 34, 12),
      copper
    );

    beacon.position.set(px, py + 34, pz);
    beacon.name = `Island_5_Peak_Beacon_${i}`;
    group.add(beacon);

    const light = new THREE.PointLight(
      0xffc36a,
      3,
      180,
      2
    );

    light.position.set(px, py + 54, pz);
    light.name = `Island_5_Peak_Light_${i}`;
    group.add(light);
  }

  // Southern landing, facing central Island 1 (the volcano island).
  const directionToIsland1 = {
    x: island1.x - I.x,
    z: island1.z - I.z
  };

  const directionLength =
    Math.hypot(directionToIsland1.x, directionToIsland1.z) || 1;

  const direction = {
    x: directionToIsland1.x / directionLength,
    z: directionToIsland1.z / directionLength
  };

  let landingHere = null;
  let nearestProjection = -Infinity;

  for (const point of coast) {
    const projection =
      (point.x - I.x) * direction.x +
      (point.z - I.z) * direction.z;

    if (projection > nearestProjection) {
      nearestProjection = projection;
      landingHere = point;
    }
  }

  if (!landingHere) {
    throw new Error('Island 5: could not determine landing point');
  }

  const landingThere =
    closestPointOnGardenCoast(landingHere, gardenCoast);

  if (!landingThere) {
    throw new Error('Island 5: could not determine Garden landing');
  }

  const obstacles = [
    ...peaks.map((peak) => ({
      x:
        I.x +
        Math.cos(peak.angle) * peak.radius,
      z:
        I.z +
        Math.sin(peak.angle) * peak.radius,
      r: 420,
      bottom: topY,
      top: topY + peak.height
    })),
    {
      x: I.x,
      z: I.z,
      r: 1500,
      bottom: topY,
      top: topY + 300
    }
  ];

  return {
    group,
    zone: {
      x: I.x,
      z: I.z,
      radius: Math.max(I.radiusX, I.radiusZ) + 300
    },
    coast,
    peaks,
    landings: [{
      to: 'Island 1 - Volcano Island',
      here: landingHere,
      there: landingThere
    }],
    obstacles
  };
}