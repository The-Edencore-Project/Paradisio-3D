// www/js/world/createIsland3NeonPunk.js
// Optional, deterministic neon-punk settlement layer for Island 3.

import * as THREE from 'three';

const DEFAULT_SEED = 3032027;
const BUILDING_COUNT = 42;
const HUT_COUNT = 12;
const BEACON_COUNT = 9;
const KERB_WIDTH = 0.4;
const BUILDING_SETBACK = 8;
const ROAD_LIFT = 0.14;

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

function ellipsePoint(rx, rz, angle) {
  return {
    x: Math.cos(angle) * rx,
    z: Math.sin(angle) * rz
  };
}

function pushUpwardTriangle(positions, indices, a, b, c) {
  const ax = positions[a * 3];
  const az = positions[a * 3 + 2];
  const bx = positions[b * 3];
  const bz = positions[b * 3 + 2];
  const cx = positions[c * 3];
  const cz = positions[c * 3 + 2];
  const normalY = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);

  if (normalY >= 0) indices.push(a, b, c);
  else indices.push(a, c, b);
}

function appendOffsetRibbon(positions, indices, points, offsetA, offsetB, y, closed) {
  const count = points.length;
  if (count < 2) return;

  const base = positions.length / 3;

  for (let i = 0; i < count; i++) {
    const previous = points[closed ? (i - 1 + count) % count : Math.max(i - 1, 0)];
    const next = points[closed ? (i + 1) % count : Math.min(i + 1, count - 1)];
    let tx = next.x - previous.x;
    let tz = next.z - previous.z;
    const length = Math.hypot(tx, tz) || 1;
    tx /= length;
    tz /= length;

    const nx = -tz;
    const nz = tx;
    positions.push(
      points[i].x + nx * offsetA, y, points[i].z + nz * offsetA,
      points[i].x + nx * offsetB, y, points[i].z + nz * offsetB
    );
  }

  const segmentCount = closed ? count : count - 1;

  for (let i = 0; i < segmentCount; i++) {
    const next = (i + 1) % count;
    const a = base + i * 2;
    const b = a + 1;
    const c = base + next * 2;
    const d = c + 1;
    pushUpwardTriangle(positions, indices, a, b, c);
    pushUpwardTriangle(positions, indices, b, d, c);
  }
}

function createRoadNetwork(island3, topY) {
  const centre = island3.zone;
  const paths = [];

  function addPath(id, localPoints, {
    width,
    pavementWidth,
    closed = false,
    transitCorridor = false
  }) {
    const points = localPoints.map((point) => new THREE.Vector3(
      centre.x + point.x,
      topY + ROAD_LIFT,
      centre.z + point.z
    ));
    const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
    const sampleCount = Math.max(24, Math.ceil(curve.getLength() / 18));
    const samples = curve.getSpacedPoints(sampleCount);

    if (
      closed &&
      samples[0].distanceToSquared(samples[samples.length - 1]) < 0.001
    ) {
      samples.pop();
    }

    paths.push({
      id,
      width,
      pavementWidth,
      closed,
      transitCorridor,
      points,
      curve,
      samples
    });
  }

  const outerLoop = Array.from({ length: 32 }, (_, i) =>
    ellipsePoint(1120, 760, (Math.PI * 2 * i) / 32)
  );
  addPath('lantern-loop', outerLoop, {
    width: 26,
    pavementWidth: 9,
    closed: true,
    transitCorridor: true
  });

  const innerLoop = Array.from({ length: 24 }, (_, i) =>
    ellipsePoint(580, 390, (Math.PI * 2 * i) / 24)
  );
  addPath('market-loop', innerLoop, {
    width: 18,
    pavementWidth: 7,
    closed: true
  });

  // Only the outer loop and causeway boulevards are future transit corridors.
  // The road network stores their curves; no tram or rail tracks are built here.
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    const inner = ellipsePoint(580, 390, angle);
    const outer = ellipsePoint(1120, 760, angle);
    const middle = {
      x: (inner.x + outer.x) * 0.5 - Math.sin(angle) * (i % 2 ? 38 : -38),
      z: (inner.z + outer.z) * 0.5 + Math.cos(angle) * (i % 2 ? 38 : -38)
    };

    addPath(`district-link-${i + 1}`, [inner, middle, outer], {
      width: 16,
      pavementWidth: 6
    });
  }

  for (const landing of island3.landings) {
    const localLanding = {
      x: landing.here.x - centre.x,
      z: landing.here.z - centre.z
    };
    const angle = Math.atan2(localLanding.z / 760, localLanding.x / 1120);
    const loopPoint = ellipsePoint(1120, 760, angle);
    const dx = loopPoint.x - localLanding.x;
    const dz = loopPoint.z - localLanding.z;
    const length = Math.hypot(dx, dz) || 1;
    const bend = landing.to === 'Garden City' ? 36 : -36;
    const control = {
      x: (localLanding.x + loopPoint.x) * 0.5 - (dz / length) * bend,
      z: (localLanding.z + loopPoint.z) * 0.5 + (dx / length) * bend
    };
    const destination = landing.to === 'Garden City' ? 'garden' : 'disc';

    addPath(`causeway-${destination}-boulevard`, [
      localLanding,
      control,
      loopPoint
    ], {
      width: 20,
      pavementWidth: 8,
      transitCorridor: true
    });
  }

  return paths;
}

function addRoadGeometry(group, paths, topY) {
  const roads = { positions: [], indices: [] };
  const pavements = { positions: [], indices: [] };
  const kerbs = { positions: [], indices: [] };
  const markings = { positions: [], indices: [] };

  for (const path of paths) {
    const halfRoad = path.width / 2;
    const kerbOut = halfRoad + KERB_WIDTH;

    appendOffsetRibbon(
      roads.positions, roads.indices, path.samples,
      halfRoad, -halfRoad, topY + ROAD_LIFT, path.closed
    );

    for (const side of [-1, 1]) {
      appendOffsetRibbon(
        kerbs.positions, kerbs.indices, path.samples,
        side * halfRoad, side * kerbOut, topY + 0.48, path.closed
      );
      appendOffsetRibbon(
        pavements.positions, pavements.indices, path.samples,
        side * kerbOut,
        side * (kerbOut + path.pavementWidth),
        topY + 0.42,
        path.closed
      );
    }

    if (path.transitCorridor) {
      appendOffsetRibbon(
        markings.positions, markings.indices, path.samples,
        0.45, -0.45, topY + 0.20, path.closed
      );
    }
  }

  function addMesh(accumulator, color, name, emissive = 0x000000) {
    if (!accumulator.indices.length) return;

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(accumulator.positions, 3)
    );
    geometry.setIndex(accumulator.indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();

    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.94,
        emissive,
        emissiveIntensity: emissive ? 0.24 : 0,
        side: THREE.DoubleSide
      })
    );
    mesh.name = name;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  addMesh(roads, 0x3c424d, 'Island_3_Road_Surfaces');
  addMesh(kerbs, 0x848076, 'Island_3_Road_Kerbs');
  addMesh(pavements, 0x5c5952, 'Island_3_Wide_Pavements');
  addMesh(markings, 0xffe2b0, 'Island_3_Transit_Corridor_Markings', 0xffd9a0);
}

function pointToSegmentDistanceSq(point, a, b) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const lengthSq = dx * dx + dz * dz;
  const t = lengthSq
    ? Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.z - a.z) * dz) / lengthSq))
    : 0;
  const x = a.x + dx * t;
  const z = a.z + dz * t;
  return (point.x - x) ** 2 + (point.z - z) ** 2;
}

function boxCorners(point, width, depth, rotation) {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  return [
    [-width / 2, -depth / 2],
    [width / 2, -depth / 2],
    [-width / 2, depth / 2],
    [width / 2, depth / 2]
  ].map(([x, z]) => ({
    x: point.x + x * cos + z * sin,
    z: point.z - x * sin + z * cos
  }));
}

function createFrontageLots(path, count, sizeForLot, paths, coast, occupied) {
  const lots = [];
  const sideCounts = [Math.ceil(count / 2), Math.floor(count / 2)];
  const otherPaths = paths.filter((other) => other.id !== path.id);

  for (let sideIndex = 0; sideIndex < sideCounts.length; sideIndex++) {
    const side = sideIndex === 0 ? 1 : -1;
    const sideCount = sideCounts[sideIndex];
    const slotCount = sideCount * 3 + 12;
    const candidates = [];

    for (let slot = 0; slot < slotCount; slot++) {
      const t = (slot + 0.5) / slotCount;
      const centreline = path.curve.getPointAt(t);
      const tangent = path.curve.getTangentAt(t);
      const normalX = -tangent.z;
      const normalZ = tangent.x;
      const { width, depth } = sizeForLot();
      const offset =
        path.width / 2 +
        KERB_WIDTH +
        path.pavementWidth +
        BUILDING_SETBACK +
        depth / 2;
      const point = {
        x: centreline.x + normalX * side * offset,
        z: centreline.z + normalZ * side * offset
      };
      const rotation = Math.atan2(-tangent.z, tangent.x);
      const corners = boxCorners(point, width, depth, rotation);

      if (!corners.every((corner) => pointInPolygon(corner.x, corner.z, coast))) {
        continue;
      }

      const clearance = Math.max(width, depth) / 2 + 4;
      const touchesOtherRoad = otherPaths.some((otherPath) => {
        const samples = otherPath.samples;
        const segmentCount = otherPath.closed ? samples.length : samples.length - 1;

        for (let i = 0; i < segmentCount; i++) {
          if (
            pointToSegmentDistanceSq(
              point,
              samples[i],
              samples[(i + 1) % samples.length]
            ) <
            (clearance + 10) ** 2
          ) {
            return true;
          }
        }
        return false;
      });

      if (touchesOtherRoad) continue;

      candidates.push({
        ...point,
        width,
        depth,
        rotation,
        clearance
      });
    }

    if (candidates.length < sideCount) {
      throw new Error(
        `Island 3 Neon Punk: insufficient road frontage for ${path.id}`
      );
    }

    for (let i = 0; i < sideCount; i++) {
      const start = Math.floor((i * candidates.length) / sideCount);
      const end = Math.floor(((i + 1) * candidates.length) / sideCount);
      let lot = null;

      for (let candidateIndex = start; candidateIndex < end; candidateIndex++) {
        const candidate = candidates[candidateIndex];
        const overlapsBuilding = occupied.some((other) =>
          Math.hypot(candidate.x - other.x, candidate.z - other.z) <
          candidate.clearance + other.clearance
        );

        if (!overlapsBuilding) {
          lot = candidate;
          break;
        }
      }

      if (!lot) {
        throw new Error(
          `Island 3 Neon Punk: road frontage overlaps near ${path.id}`
        );
      }

      lots.push(lot);
      occupied.push(lot);
    }
  }

  if (lots.length !== count) {
    throw new Error(
      `Island 3 Neon Punk: expected ${count} road-frontage lots, found ${lots.length}`
    );
  }

  return lots;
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

  if (!Array.isArray(island3.landings) || island3.landings.length < 2) {
    throw new Error('Island 3 Neon Punk: island3.landings are required');
  }

  const random = seededRandom(seed);
  const group = new THREE.Group();
  group.name = `Island_3_Neon_Punk_${seed}`;

  const coast = island3.coast;
  const obstacles = [];
  const roadPaths = createRoadNetwork(island3, topY);
  addRoadGeometry(group, roadPaths, topY);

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

  const occupiedLots = [];
  const towerLots = createFrontageLots(
    roadPaths[0],
    BUILDING_COUNT,
    () => ({
      width: 20 + random() * 28,
      depth: 20 + random() * 28
    }),
    roadPaths,
    coast,
    occupiedLots
  );
  const hutLots = createFrontageLots(
    roadPaths[1],
    HUT_COUNT,
    () => ({
      width: 16 + random() * 10,
      depth: 14 + random() * 9
    }),
    roadPaths,
    coast,
    occupiedLots
  );

  // Neon-lit compact towers in the central settlement.
  for (let i = 0; i < BUILDING_COUNT; i++) {
    const lot = towerLots[i];
    const point = lot;
    const { width, depth } = lot;
    const height = 24 + random() * 105;
    const paletteIndex = Math.floor(random() * NEON.length);
    const bodyMaterial = buildingMaterials[paletteIndex];
    const neonMaterial = neonMaterials[paletteIndex];

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      bodyMaterial
    );

    body.position.set(point.x, topY + height * 0.5, point.z);
    body.rotation.y = lot.rotation;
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
    sign.rotation.y = lot.rotation;
    group.add(sign);

    obstacles.push({
      x: point.x,
      z: point.z,
      r: Math.max(width, depth) * 0.72,
      top: topY + height
    });
  }

  // Small homes face the inner market loop from its wide pavements.
  for (let i = 0; i < HUT_COUNT; i++) {
    const lot = hutLots[i];
    const point = lot;
    const { width, depth } = lot;
    const wallHeight = 8 + random() * 5;
    const paletteIndex = Math.floor(random() * NEON.length);

    const hut = new THREE.Mesh(
      new THREE.BoxGeometry(width, wallHeight, depth),
      hutMaterial
    );

    hut.position.set(point.x, topY + wallHeight * 0.5, point.z);
    hut.rotation.y = lot.rotation;
    hut.name = `Island_3_Neon_Hut_${i + 1}`;
    group.add(hut);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(width, depth) * 0.72, 8, 4),
      roofMaterial
    );

    roof.position.set(point.x, topY + wallHeight + 4, point.z);
    roof.rotation.y = lot.rotation + Math.PI / 4;
    group.add(roof);

    const doorway = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 4.5, 0.35),
      neonMaterials[paletteIndex]
    );

    const doorwayPosition = {
      x: point.x + Math.sin(lot.rotation) * depth * 0.51,
      z: point.z + Math.cos(lot.rotation) * depth * 0.51
    };
    doorway.position.set(doorwayPosition.x, topY + 2.25, doorwayPosition.z);
    doorway.rotation.y = lot.rotation;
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
    obstacles,
    roadNetwork: roadPaths.map((path) => ({
      id: path.id,
      points: path.points.map(({ x, y, z }) => ({ x, y, z })),
      width: path.width,
      pavementWidth: path.pavementWidth,
      closed: path.closed,
      curveType: 'centripetal',
      transitCorridor: path.transitCorridor
    }))
  };
} 