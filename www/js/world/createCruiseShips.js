import * as THREE from 'three';

const SHIP_COUNT = 10;
const MIN_RADIUS = 570;
const MAX_RADIUS = 780;
const STREAKS_PER_SHIP = 11;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,235,200,0.7)');
  g.addColorStop(1, 'rgba(255,235,200,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function makeReflectionTexture() {
  const w = 64;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(1, 4);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 32);
  g.addColorStop(0, 'rgba(255,242,214,0.95)');
  g.addColorStop(0.35, 'rgba(255,222,168,0.45)');
  g.addColorStop(1, 'rgba(255,222,168,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-32, -32, 64, 64);
  ctx.restore();
  return new THREE.CanvasTexture(canvas);
}

function localToWorld(cx, cz, yaw, lx, lz) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  return {
    x: cx + lx * cosY + lz * sinY,
    z: cz - lx * sinY + lz * cosY
  };
}

export function createCruiseShips(worldData) {
  const group = new THREE.Group();
  group.name = 'Paradisio_CruiseShips';

  const rand = mulberry32(310319);
  const dummy = new THREE.Object3D();
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  const ships = [];
  for (let i = 0; i < SHIP_COUNT; i++) {
    const angle = (i / SHIP_COUNT) * Math.PI * 2 + (rand() - 0.5) * 0.45;
    const radius = MIN_RADIUS + rand() * (MAX_RADIUS - MIN_RADIUS);
    ships.push({
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      yaw: rand() * Math.PI * 2,
      len: 62 + rand() * 24,
      width: 10 + rand() * 3
    });
  }

  const hullMat = new THREE.MeshStandardMaterial({ color: '#060c14', roughness: 0.85 });
  const hulls = new THREE.InstancedMesh(unitBox, hullMat, ships.length);
  hulls.name = 'Cruise_Hulls';
  ships.forEach((s, i) => {
    dummy.position.set(s.x, 1.25, s.z);
    dummy.rotation.set(0, s.yaw, 0);
    dummy.scale.set(s.width, 5.5, s.len);
    dummy.updateMatrix();
    hulls.setMatrixAt(i, dummy.matrix);
  });
  hulls.instanceMatrix.needsUpdate = true;
  group.add(hulls);

  const superMat = new THREE.MeshStandardMaterial({ color: '#131c2b', roughness: 0.8 });
  const superItems = [];
  ships.forEach((s) => {
    superItems.push({ x: s.x, y: 5.8, z: s.z, yaw: s.yaw, sx: s.width * 0.86, sy: 3.6, sz: s.len * 0.72 });
    superItems.push({ x: s.x, y: 9.1, z: s.z, yaw: s.yaw, sx: s.width * 0.7, sy: 3.0, sz: s.len * 0.5 });
    const bridge = localToWorld(s.x, s.z, s.yaw, 0, -s.len * 0.16);
    superItems.push({ x: bridge.x, y: 11.9, z: bridge.z, yaw: s.yaw, sx: s.width * 0.5, sy: 2.6, sz: s.len * 0.24 });
  });
  const supers = new THREE.InstancedMesh(unitBox, superMat, superItems.length);
  supers.name = 'Cruise_Superstructures';
  superItems.forEach((it, i) => {
    dummy.position.set(it.x, it.y, it.z);
    dummy.rotation.set(0, it.yaw, 0);
    dummy.scale.set(it.sx, it.sy, it.sz);
    dummy.updateMatrix();
    supers.setMatrixAt(i, dummy.matrix);
  });
  supers.instanceMatrix.needsUpdate = true;
  group.add(supers);

  const funnelMat = new THREE.MeshStandardMaterial({ color: '#241d1a', roughness: 0.8 });
  const funnels = new THREE.InstancedMesh(unitBox, funnelMat, ships.length);
  funnels.name = 'Cruise_Funnels';
  ships.forEach((s, i) => {
    const wp = localToWorld(s.x, s.z, s.yaw, 0, s.len * 0.14);
    dummy.position.set(wp.x, 11.9, wp.z);
    dummy.rotation.set(0, s.yaw, 0);
    dummy.scale.set(2.2, 2.6, 2.8);
    dummy.updateMatrix();
    funnels.setMatrixAt(i, dummy.matrix);
  });
  funnels.instanceMatrix.needsUpdate = true;
  group.add(funnels);

  const tones = ['#ffe3a8', '#ffd27a', '#fff0cc'];
  const stripMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const stripItems = [];
  ships.forEach((s) => {
    const tone = new THREE.Color(tones[(rand() * tones.length) | 0]);
    const rows = [
      { y: 5.1, wf: 0.86, lf: 0.66, zOff: 0 },
      { y: 6.6, wf: 0.86, lf: 0.66, zOff: 0 },
      { y: 8.4, wf: 0.7, lf: 0.44, zOff: 0 },
      { y: 9.7, wf: 0.7, lf: 0.44, zOff: 0 },
      { y: 11.8, wf: 0.5, lf: 0.24, zOff: -s.len * 0.16 }
    ];
    rows.forEach((r) => {
      for (const side of [-1, 1]) {
        const lx = side * (s.width * r.wf / 2 + 0.12);
        const wp = localToWorld(s.x, s.z, s.yaw, lx, r.zOff);
        stripItems.push({
          x: wp.x, y: r.y, z: wp.z, yaw: s.yaw,
          sx: 0.25, sy: 0.6, sz: s.len * r.lf,
          color: tone
        });
      }
    });
  });
  const strips = new THREE.InstancedMesh(unitBox, stripMat, stripItems.length);
  strips.name = 'Cruise_Window_Strips';
  stripItems.forEach((it, i) => {
    dummy.position.set(it.x, it.y, it.z);
    dummy.rotation.set(0, it.yaw, 0);
    dummy.scale.set(it.sx, it.sy, it.sz);
    dummy.updateMatrix();
    strips.setMatrixAt(i, dummy.matrix);
    strips.setColorAt(i, it.color);
  });
  strips.instanceMatrix.needsUpdate = true;
  if (strips.instanceColor) strips.instanceColor.needsUpdate = true;
  group.add(strips);

  const glowTex = makeGlowTexture();
  const pointPositions = [];
  const pointColors = [];
  ships.forEach((s) => {
    for (let k = 0; k < 18; k++) {
      const lx = (rand() - 0.5) * s.width * 0.9;
      const lz = (rand() - 0.5) * s.len * 0.85;
      const y = 5.2 + rand() * 7.0;
      const wp = localToWorld(s.x, s.z, s.yaw, lx, lz);
      pointPositions.push(wp.x, y, wp.z);
      pointColors.push(1, 0.9, 0.68);
    }
  });
  const pointGeo = new THREE.BufferGeometry();
  pointGeo.setAttribute('position', new THREE.Float32BufferAttribute(pointPositions, 3));
  pointGeo.setAttribute('color', new THREE.Float32BufferAttribute(pointColors, 3));
  const pointMat = new THREE.PointsMaterial({
    size: 10,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
    fog: false
  });
  const deckLights = new THREE.Points(pointGeo, pointMat);
  deckLights.name = 'Cruise_Deck_Lights';
  deckLights.frustumCulled = false;
  group.add(deckLights);

  const reflTex = makeReflectionTexture();
  const reflGeo = new THREE.PlaneGeometry(1, 1);
  reflGeo.rotateX(-Math.PI / 2);
  const reflMat = new THREE.MeshBasicMaterial({
    map: reflTex,
    color: '#ffd9a0',
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });

  const reflections = new THREE.InstancedMesh(
    reflGeo,
    reflMat,
    ships.length * STREAKS_PER_SHIP
  );
  reflections.name = 'Cruise_Reflections';
  reflections.frustumCulled = false;

  let reflIndex = 0;
  ships.forEach((s) => {
    const dirX = -s.x;
    const dirZ = -s.z;
    const dirLen = Math.hypot(dirX, dirZ) || 1;
    const nx = dirX / dirLen;
    const nz = dirZ / dirLen;
    const yawStreak = Math.atan2(nx, nz);

    const axisX = Math.sin(s.yaw);
    const axisZ = Math.cos(s.yaw);

    for (let k = 0; k < STREAKS_PER_SHIP; k++) {
      const along = ((k / (STREAKS_PER_SHIP - 1)) - 0.5) * s.len * 0.85 + (rand() - 0.5) * 4;
      const startX = s.x + axisX * along;
      const startZ = s.z + axisZ * along;

      const streakLen = 26 + rand() * 30;
      const centerX = startX + nx * (streakLen * 0.5 + 4);
      const centerZ = startZ + nz * (streakLen * 0.5 + 4);
      const width = 1.6 + rand() * 1.6;

      dummy.position.set(centerX, 0.08, centerZ);
      dummy.rotation.set(0, yawStreak, 0);
      dummy.scale.set(width, 1, streakLen);
      dummy.updateMatrix();
      reflections.setMatrixAt(reflIndex++, dummy.matrix);
    }
  });
  reflections.instanceMatrix.needsUpdate = true;
  group.add(reflections);

  return group;
}