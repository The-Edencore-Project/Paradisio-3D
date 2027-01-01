// www/js/world/createIsland3NeonPunk.js
// Optional, deterministic neon-punk settlement layer for Island 3.

import * as THREE from 'three';

const DEFAULT_SEED = 3032027;
const BUILDING_COUNT = 42;
const HUT_COUNT = 12;
const BEACON_COUNT = 9;

const NEON = [
  0xff36c8, // pink
  0x26e6ff, // cyan
  0xb9ff38, // acid green
  0xff8b35  // orange
];

function seededRandom(seed) {
  let state = seed >>> 0;

  return function random() {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function pointInPolygon(x, z, polygon) {
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];

    const crosses =
      (a.z > z) !== (b.z > z) &&
      x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x;

    if (crosses) inside = !inside;
  }

  return inside;
}

function makeGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;

  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);

  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.22, 'rgba(255,120,225,0.85)');
  gradient.addColorStop(1, 'rgba(255,80,210,0)');

  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);

  return new THREE.CanvasTexture(canvas);
}

function addRoadQuad(positions, indices, a, b, width) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const length = Math.hypot(dx, dz);

  if (length < 0.01) return;

  const nx = (-dz / length) * width * 0.5;
  const nz = (dx / length) * width * 0.5;
  const base = positions.length / 3;

  positions.push(
    a.x + nx, a.y, a.z + nz,
    a.x - nx, a.y, a.z - nz,
    b.x - nx, b.y, b.z - nz,
    b.x + nx, b.y, b.z + nz
  );

  indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

export function createIsland3NeonPunk({
  island3,
  topY,
  seed = DEFAULT_SEED
} = {}) {
  if (!island3 || !Array.isArray(island3.coast) || island3.coast.length < 3) {
    throw new Error('Island 3 Neon Punk: island3.coast is required');
  }

  if (!Number.isFinite(topY)) {
    throw new Error('Island 3 Neon Punk: topY is required');
  }

  const centre = island3.zone;

  if (!centre || !Number.isFinite(centre.x) || !Number.isFinite(centre.z)) {
    throw new Error('Island 3 Neon Punk: island3.zone is required');
  }

  const random = seededRandom(seed);
  const group = new THREE.Group();
  group.name = `Island_3_Neon_Punk_${seed}`;

  const coast = island3.coast;
  const obstacles = [];

  const neonMaterials = NEON.map((color) =>
    new THREE.MeshBasicMaterial({ color })
  );

  const buildingMaterials = NEON.map((color) =>
    new THREE.MeshStandardMaterial({
      color: 0x171725,
      roughness: 0.82,
      metalness: 0.25,
      emissive: color,
      emissiveIntensity: 0.22
    })
  );

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x191923,
    roughness: 0.92,
    metalness: 0.08
  });

  const roadGlowMaterial = new THREE.LineBasicMaterial({
    color: 0x23dfff,
    transparent: true,
    opacity: 0.8
  });

  const hutMaterial = new THREE.MeshStandardMaterial({
    color: 0x58453a,
    roughness: 0.95,
    emissive: 0x24130e,
    emissiveIntensity: 0.3
  });

  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x24162c,
    roughness: 0.88,
    emissive: 0x65164f,
    emissiveIntensity: 0.4
  });

  const flameMaterial = new THREE.MeshBasicMaterial({
    color: 0xff6038
  });

  const emberMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd24a
  });

  const glowTexture = makeGlowTexture();

  function localPoint(u, v) {
    return {
      x: centre.x + u,
      z: centre.z + v
    };
  }

  function insideIsland(point) {
    return pointInPolygon(point.x, point.z, coast);
  }

  function randomPointInRange(minRadius, maxRadius) {
    // Island 3 is an irregular, rotated ellipse. These ranges are conservative
    // so generated props stay inside its coastline.
    for (let attempt = 0; attempt < 500; attempt++) {
      const angle = random() * Math.PI * 2;
      const radius =
        Math.sqrt(
          minRadius * minRadius +
          random() * (maxRadius * maxRadius - minRadius * minRadius)
        );

      const localX = Math.cos(angle) * radius * 0.82;
      const localZ = Math.sin(angle) * radius * 0.66;

      const point = localPoint(localX, localZ);

      if (insideIsland(point)) return point;
    }

    return { x: centre.x, z: centre.z };
  }

  // Dark, compact road grid. Segments are clipped against the island coastline.
  const roadPositions = [];
  const roadIndices = [];
  const roadEdgePoints = [];

  const roadAxes = [
    { x: 1, z: 0 },
    { x: 0, z: 1 }
  ];

  for (const axis of roadAxes) {
    for (let line = -3; line <= 3; line++) {
      const offset = line * 170;

      for (let step = -18; step < 18; step++) {
        const startDistance = step * 38;
        const endDistance = (step + 1) * 38;

        const a = axis.x
          ? localPoint(startDistance, offset)
          : localPoint(offset, startDistance);

        const b = axis.x
          ? localPoint(endDistance, offset)
          : localPoint(offset, endDistance);

        const midpoint = {
          x: (a.x + b.x) * 0.5,
          z: (a.z + b.z) * 0.5
        };

        if (!insideIsland(a) || !insideIsland(b) || !insideIsland(midpoint)) {
          continue;
        }

        const roadA = { ...a, y: topY + 0.12 };
        const roadB = { ...b, y: topY + 0.12 };

        addRoadQuad(roadPositions, roadIndices, roadA, roadB, 17);

        // Fine cyan lane-edge accent, in short sections so it also follows
        // the clipped road segments.
        roadEdgePoints.push(
          new THREE.Vector3(roadA.x, roadA.y + 0.05, roadA.z),
          new THREE.Vector3(roadB.x, roadB.y + 0.05, roadB.z)
        );
      }
    }
  }

  if (roadPositions.length) {
    const roadGeometry = new THREE.BufferGeometry();
    roadGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(roadPositions, 3)
    );
    roadGeometry.setIndex(roadIndices);
    roadGeometry.computeVertexNormals();

    const roads = new THREE.Mesh(roadGeometry, roadMaterial);
    roads.name = 'Island_3_Neon_Punk_Roads';
    group.add(roads);
  }

  if (roadEdgePoints.length) {
    const roadLines = new THREE.BufferGeometry().setFromPoints(roadEdgePoints);
    const lines = new THREE.LineSegments(roadLines, roadGlowMaterial);
    lines.name = 'Island_3_Neon_Punk_Road_Glow';
    group.add(lines);
  }

  // Neon-lit compact towers in the central settlement.
  for (let i = 0; i < BUILDING_COUNT; i++) {
    const point = randomPointInRange(90, 790);
    const width = 20 + random() * 28;
    const depth = 20 + random() * 28;
    const height = 24 + random() * 105;
    const paletteIndex = Math.floor(random() * NEON.length);
    const bodyMaterial = buildingMaterials[paletteIndex];
    const neonMaterial = neonMaterials[paletteIndex];

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      bodyMaterial
    );

    body.position.set(point.x, topY + height * 0.5, point.z);
    body.rotation.y = random() * Math.PI;
    body.name = `Island_3_Neon_Building_${i + 1}`;
    group.add(body);

    const outline = new THREE.LineSegments(
      new THREE.EdgesGeometry(body.geometry),
      new THREE.LineBasicMaterial({
        color: NEON[paletteIndex],
        transparent: true,
        opacity: 0.9
      })
    );

    outline.position.copy(body.position);
    outline.rotation.copy(body.rotation);
    group.add(outline);

    // Flat neon roof sign.
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.62, 1.2, 2.2),
      neonMaterial
    );

    sign.position.set(
      point.x,
      topY + height + 1.5,
      point.z
    );
    sign.rotation.y = body.rotation.y;
    group.add(sign);

    obstacles.push({
      x: point.x,
      z: point.z,
      r: Math.max(width, depth) * 0.72,
      top: topY + height
    });
  }

  // Small huts around the city edge, but still safely inland.
  for (let i = 0; i < HUT_COUNT; i++) {
    const point = randomPointInRange(820, 1180);
    const width = 16 + random() * 10;
    const depth = 14 + random() * 9;
    const wallHeight = 8 + random() * 5;
    const paletteIndex = Math.floor(random() * NEON.length);

    const hut = new THREE.Mesh(
      new THREE.BoxGeometry(width, wallHeight, depth),
      hutMaterial
    );

    hut.position.set(point.x, topY + wallHeight * 0.5, point.z);
    hut.rotation.y = random() * Math.PI;
    hut.name = `Island_3_Neon_Hut_${i + 1}`;
    group.add(hut);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(width, depth) * 0.72, 8, 4),
      roofMaterial
    );

    roof.position.set(point.x, topY + wallHeight + 4, point.z);
    roof.rotation.y = Math.PI / 4;
    group.add(roof);

    const doorway = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 4.5, 0.35),
      neonMaterials[paletteIndex]
    );

    doorway.position.set(
      point.x,
      topY + 2.25,
      point.z + depth * 0.51
    );
    group.add(doorway);

    obstacles.push({
      x: point.x,
      z: point.z,
      r: Math.max(width, depth) * 0.7,
      top: topY + wallHeight + 8
    });
  }

  // Static fire beacons: visible emissive flames and glow sprites, with no
  // particle simulation, animated light, or life-system dependency.
  const glowPositions = [];

  for (let i = 0; i < BEACON_COUNT; i++) {
    const point = randomPointInRange(1060, 1280);

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.8, 7, 6),
      new THREE.MeshStandardMaterial({
        color: 0x25232c,
        roughness: 0.9,
        metalness: 0.15
      })
    );

    post.position.set(point.x, topY + 3.5, point.z);
    group.add(post);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(2.5, 8, 6),
      flameMaterial
    );

    flame.position.set(point.x, topY + 10, point.z);
    group.add(flame);

    const ember = new THREE.Mesh(
      new THREE.SphereGeometry(1.2, 6, 5),
      emberMaterial
    );

    ember.position.set(point.x, topY + 12.8, point.z);
    group.add(ember);

    glowPositions.push(point.x, topY + 12, point.z);

    obstacles.push({
      x: point.x,
      z: point.z,
      r: 3.5,
      top: topY + 14
    });
  }

  const glowGeometry = new THREE.BufferGeometry();
  glowGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(glowPositions, 3)
  );

  const glows = new THREE.Points(
    glowGeometry,
    new THREE.PointsMaterial({
      size: 30,
      map: glowTexture,
      color: 0xff7040,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: false
    })
  );

  glows.name = 'Island_3_Neon_Punk_Fire_Glow';
  glows.frustumCulled = false;
  group.add(glows);

  // Double coral shoreline accents. The original Island 3 coastline and its
  // bridge landing markers remain untouched.
  const shoreline = [];

  for (const scale of [0.982, 0.958]) {
    for (const point of coast) {
      shoreline.push(
        centre.x + (point.x - centre.x) * scale,
        topY + 0.35,
        centre.z + (point.z - centre.z) * scale
      );
    }
  }

  const shorelineGeometry = new THREE.BufferGeometry();
  shorelineGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(shoreline, 3)
  );

  const coastCount = coast.length;

  for (let ring = 0; ring < 2; ring++) {
    const positions = shoreline.slice(
      ring * coastCount * 3,
      (ring + 1) * coastCount * 3
    );

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );

    const line = new THREE.LineLoop(
      geometry,
      new THREE.LineBasicMaterial({
        color: ring === 0 ? 0xff42c8 : 0xff8054,
        transparent: true,
        opacity: ring === 0 ? 0.92 : 0.72
      })
    );

    line.name = `Island_3_Neon_Punk_Coral_Shore_${ring + 1}`;
    group.add(line);
  }

  return {
    group,
    seed,
    obstacles
  };
} 