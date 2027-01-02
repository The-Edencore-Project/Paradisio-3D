import * as THREE from 'three';

const RIPPLE_PARTICLE_COUNT = 220;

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

function makeGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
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
  gradient.addColorStop(0.32, 'rgba(255,255,255,0.62)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

function normalizeCoast(coast) {
  return coast.map((point) => Array.isArray(point)
    ? { x: point[0], z: point[1] }
    : { x: point?.x, z: point?.z });
}

function createCoastCurve(coast) {
  const count = coast.length;
  const cumulative = new Float32Array(count + 1);
  let centreX = 0;
  let centreZ = 0;

  for (let i = 0; i < count; i++) {
    const a = coast[i];
    const b = coast[(i + 1) % count];
    cumulative[i + 1] =
      cumulative[i] + Math.hypot(b.x - a.x, b.z - a.z);
    centreX += a.x;
    centreZ += a.z;
  }

  centreX /= count;
  centreZ /= count;

  return {
    total: cumulative[count],
    at(distance, out) {
      let low = 0;
      let high = count - 1;

      while (low < high) {
        const middle = (low + high + 1) >> 1;
        if (cumulative[middle] <= distance) low = middle;
        else high = middle - 1;
      }

      const a = coast[low];
      const b = coast[(low + 1) % count];
      const length = cumulative[low + 1] - cumulative[low] || 1;
      const t = (distance - cumulative[low]) / length;
      out.x = a.x + (b.x - a.x) * t;
      out.z = a.z + (b.z - a.z) * t;

      let tx = b.x - a.x;
      let tz = b.z - a.z;
      const tangentLength = Math.hypot(tx, tz) || 1;
      tx /= tangentLength;
      tz /= tangentLength;
      out.tx = tx;
      out.tz = tz;

      let nx = -tz;
      let nz = tx;
      if ((out.x - centreX) * nx + (out.z - centreZ) * nz < 0) {
        nx = -nx;
        nz = -nz;
      }
      out.nx = nx;
      out.nz = nz;
    }
  };
}

function buildFleckGeometry(
  coastCurve,
  random,
  count,
  offMin,
  offSpan,
  offPow,
  lenMin,
  lenSpan,
  widthMin,
  widthSpan,
  bowAmp,
  y
) {
  const segments = 5;
  const positions = [];
  const indices = [];
  const point = { x: 0, z: 0, tx: 0, tz: 0, nx: 0, nz: 0 };

  for (let i = 0; i < count; i++) {
    coastCurve.at(random() * coastCurve.total, point);
    const offset = offMin + Math.pow(random(), offPow) * offSpan;
    const baseX = point.x + point.nx * offset;
    const baseZ = point.z + point.nz * offset;
    const angle = Math.atan2(point.tx, point.tz) + (random() - 0.5) * 0.5;
    const dx = Math.sin(angle);
    const dz = Math.cos(angle);
    const px = dz;
    const pz = -dx;
    const length = lenMin + random() * lenSpan;
    const bow = (random() - 0.5) * bowAmp;
    const halfWidth = widthMin + random() * widthSpan;
    const base = positions.length / 3;

    for (let segment = 0; segment <= segments; segment++) {
      const t = segment / segments;
      const along = (t - 0.5) * length;
      const across = Math.sin(t * Math.PI) * bow;
      const taper = Math.pow(Math.sin(t * Math.PI), 0.7) * halfWidth;
      const x = baseX + dx * along + px * across;
      const z = baseZ + dz * along + pz * across;
      positions.push(x + px * taper, y, z + pz * taper);
      positions.push(x - px * taper, y, z - pz * taper);
    }

    for (let segment = 0; segment < segments; segment++) {
      const a = base + segment * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setIndex(indices);
  const normals = new Float32Array(positions.length);
  for (let i = 1; i < normals.length; i += 3) normals[i] = 1;
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  return geometry;
}

export function createCoastalWaterEffects({
  coast,
  seaLevel = 0,
  seed = 1,
  random: suppliedRandom,
  namePrefix = 'Coast'
} = {}) {
  if (!Array.isArray(coast) || coast.length < 3) {
    throw new Error('Coastal water effects: a coastline with at least 3 points is required');
  }

  if (!Number.isFinite(seaLevel)) {
    throw new Error('Coastal water effects: seaLevel must be finite');
  }

  const points = normalizeCoast(coast);
  if (points.some((point) => !Number.isFinite(point.x) || !Number.isFinite(point.z))) {
    throw new Error('Coastal water effects: coastline coordinates must be finite');
  }

  const random = suppliedRandom || seededRandom(seed);
  const coastCurve = createCoastCurve(points);
  const group = new THREE.Group();
  group.name = `${namePrefix}_Coastal_Water_Effects`;

  function addFlecks(name, geometry, material) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `${namePrefix}_${name}`;
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  const surfMaterial = new THREE.MeshBasicMaterial({
    color: 0xeaf8ff,
    transparent: true,
    opacity: 0.50,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  addFlecks(
    'Coast_Ripples',
    buildFleckGeometry(coastCurve, random, 340, 172, 120, 1.0, 16, 24, 0.9, 1.4, 5, seaLevel + 0.16),
    surfMaterial
  );

  const turquoiseMaterial = new THREE.MeshBasicMaterial({
    color: 0x35d6e2,
    transparent: true,
    opacity: 0.80,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  addFlecks(
    'Ripples_Turquoise',
    buildFleckGeometry(coastCurve, random, 1000, 176, 300, 1.8, 5, 6, 0.4, 0.35, 2.0, seaLevel + 0.14),
    turquoiseMaterial
  );

  const navyMaterial = new THREE.MeshBasicMaterial({
    color: 0x0b3552,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  addFlecks(
    'Ripples_Navy',
    buildFleckGeometry(coastCurve, random, 1100, 6, 80, 0.7, 5, 6, 0.4, 0.35, 2.0, seaLevel + 0.13),
    navyMaterial
  );

  const particleCount = RIPPLE_PARTICLE_COUNT;
  const particlePositions = new Float32Array(particleCount * 3);
  const particlePhases = new Float32Array(particleCount);
  const point = { x: 0, z: 0, tx: 0, tz: 0, nx: 0, nz: 0 };

  for (let i = 0; i < particleCount; i++) {
    coastCurve.at(random() * coastCurve.total, point);
    const offset = 8 + random() * 170;
    const along = (random() - 0.5) * 18;
    const index = i * 3;
    particlePositions[index] = point.x + point.nx * offset + point.tx * along;
    particlePositions[index + 1] = seaLevel + 0.16 + random() * 0.18;
    particlePositions[index + 2] = point.z + point.nz * offset + point.tz * along;
    particlePhases[i] = random() * Math.PI * 2;
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(particlePositions, 3)
  );
  const baseParticlePositions = particlePositions.slice();
  const particleMaterial = new THREE.PointsMaterial({
    size: 4.5,
    map: makeGlowTexture(),
    color: 0x8af7ff,
    transparent: true,
    opacity: 0.46,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: false
  });
  const particles = new THREE.Points(particleGeometry, particleMaterial);
  particles.name = `${namePrefix}_Water_Particles`;
  particles.frustumCulled = false;
  group.add(particles);

  let time = 0;
  function update(dt) {
    time += dt;
    surfMaterial.opacity = 0.50 + 0.16 * Math.sin(time * 0.8);
    turquoiseMaterial.opacity = 0.72 + 0.14 * Math.sin(time * 1.1 + 1.3);
    navyMaterial.opacity = 0.62 + 0.14 * Math.sin(time * 1.1 + 2.9);
    particleMaterial.opacity = 0.36 + 0.12 * Math.sin(time * 0.9 + 0.6);

    const positions = particleGeometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      const index = i * 3;
      const phase = particlePhases[i] + time * 0.45;
      positions[index] = baseParticlePositions[index] + Math.sin(phase) * 0.8;
      positions[index + 1] =
        baseParticlePositions[index + 1] + Math.sin(phase * 1.4) * 0.06;
      positions[index + 2] =
        baseParticlePositions[index + 2] + Math.cos(phase) * 0.8;
    }
    particleGeometry.attributes.position.needsUpdate = true;
  }

  update(0);
  group.userData.particles = particleCount;
  group.userData.update = update;

  return { group, update };
}
