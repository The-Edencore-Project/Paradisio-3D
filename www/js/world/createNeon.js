import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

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

function makeSparkleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(190,235,255,0.65)');
  grad.addColorStop(1, 'rgba(190,235,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function makeInstancedBoxes(geometry, items, material) {
  if (!items || items.length === 0) return null;
  const mesh = new THREE.InstancedMesh(geometry, material, items.length);
  const dummy = new THREE.Object3D();
  const useColor = Boolean(items[0].color);
  items.forEach((it, i) => {
    dummy.position.set(it.x, it.y, it.z);
    dummy.rotation.set(0, it.ry || 0, 0);
    dummy.scale.set(it.sx, it.sy, it.sz);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if (useColor) mesh.setColorAt(i, it.color);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

export function createNeon(worldData, topY, buildings = []) {
  const N = COCKPIT.neon;
  const NL = N.nightlife;
  const group = new THREE.Group();
  group.name = 'Paradisio_Neon';

  const rand = mulberry32(20261226);
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  const edgeMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: N.edgeOpacityBase,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const frameItems = [];
  const EDGE = N.edgeWidth;

  buildings
    .filter((b) => b.kind === 'tower' && b.h >= 55)
    .forEach((b) => {
      const color = new THREE.Color(N.colors[(rand() * N.colors.length) | 0]);
      const ry = b.ry || 0;
      const cos = Math.cos(ry);
      const sin = Math.sin(ry);
      const hw = b.w / 2;
      const hd = b.d / 2;
      const topBarY = topY + (b.baseY ?? topY) + b.h + 0.08;

      [[hw, hd], [hw, -hd], [-hw, hd], [-hw, -hd]].forEach(([ox, oz]) => {
        const wx = b.x + ox * cos + oz * sin;
        const wz = b.z - ox * sin + oz * cos;
        frameItems.push({
          x: wx,
          y: (b.baseY ?? topY) + b.h / 2,
          z: wz,
          sx: EDGE,
          sy: b.h + 0.2,
          sz: EDGE,
          ry,
          color
        });
      });

      for (const oz of [hd, -hd]) {
        const wx = b.x + oz * sin;
        const wz = b.z + oz * cos;
        frameItems.push({ x: wx, y: topBarY, z: wz, sx: b.w + EDGE, sy: EDGE, sz: EDGE, ry, color });
      }
      for (const ox of [hw, -hw]) {
        const wx = b.x + ox * cos;
        const wz = b.z - ox * sin;
        frameItems.push({ x: wx, y: topBarY, z: wz, sx: EDGE, sy: EDGE, sz: b.d + EDGE, ry, color });
      }
    });

  const frameMesh = makeInstancedBoxes(unitBox, frameItems, edgeMat);
  if (frameMesh) {
    frameMesh.name = 'Neon_Tower_Frames';
    group.add(frameMesh);
  }

  const signMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const signItems = [];

  buildings.forEach((b) => {
    if (b.kind === 'shed' || b.kind === 'detail') return;
    if (b.h < 12) return;

    const inNightlife = NL && Math.hypot(b.x - NL.cx, b.z - NL.cz) <= NL.radius;
    if (!inNightlife && rand() > (1 - N.signSkipChance)) return;

    const signCount = inNightlife ? (NL.signBoost || 1) : 1;
    const baseSide = (rand() * 4) | 0;
    const ry = b.ry || 0;
    const cos = Math.cos(ry);
    const sin = Math.sin(ry);
    const baseOffset = b.baseY ?? topY;
    const maxY = Math.max(3.2, b.h - 1.8);
    const baseWidth = Math.min(b.w * 0.42, N.signMaxWidth) * (inNightlife ? NL.signSizeFactor : 1);
    const y = baseOffset + Math.min(4.2 + rand() * 3, maxY);

    for (let k = 0; k < signCount; k++) {
      const side = (baseSide + k * 2) % 4;
      const color = new THREE.Color(N.colors[(rand() * N.colors.length) | 0]);
      let lx, lz, sx, sz;

      if (side === 0) {
        lx = (rand() - 0.5) * b.w * 0.35;
        lz = b.d / 2 + N.signDepth;
        sx = baseWidth; sz = N.signDepth;
      } else if (side === 1) {
        lx = (rand() - 0.5) * b.w * 0.35;
        lz = -b.d / 2 - N.signDepth;
        sx = baseWidth; sz = N.signDepth;
      } else if (side === 2) {
        lx = b.w / 2 + N.signDepth;
        lz = (rand() - 0.5) * b.d * 0.35;
        sx = N.signDepth; sz = baseWidth;
      } else {
        lx = -b.w / 2 - N.signDepth;
        lz = (rand() - 0.5) * b.d * 0.35;
        sx = N.signDepth; sz = baseWidth;
      }

      const wx = b.x + lx * cos + lz * sin;
      const wz = b.z - lx * sin + lz * cos;
      signItems.push({ x: wx, y, z: wz, sx, sy: N.signHeight, sz, ry, color });
    }
  });

  const signMesh = makeInstancedBoxes(unitBox, signItems, signMat);
  if (signMesh) {
    signMesh.name = 'Neon_Shop_Signs';
    group.add(signMesh);
  }

  const sparkleTex = makeSparkleTexture();
  const rX = worldData.island.radiusX;

  function buildSparkle(phase) {
    const count = N.sparkleCount;
    const positions = new Float32Array(count * 3);

    let placed = 0;
    let guard = 0;
    while (placed < count && guard < count * 8) {
      guard++;
      const angle = rand() * Math.PI * 2;
      const radius = rX * N.sparkleRadiusMinFactor + rand() * (rX * N.sparkleRadiusSpreadFactor);

      if (angle < N.sparklePierExcludeAngle && radius < rX + N.sparklePierExcludeExtra) continue;

      positions[placed * 3] = Math.cos(angle) * radius;
      positions[placed * 3 + 1] = N.sparkleYBase + rand() * N.sparkleYSpread;
      positions[placed * 3 + 2] = Math.sin(angle) * radius;
      placed++;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: N.sparkleSize,
      map: sparkleTex,
      color: phase === 0 ? N.sparkleColors[0] : N.sparkleColors[1],
      transparent: true,
      opacity: N.sparkleInitialOpacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: false
    });

    return new THREE.Points(geo, mat);
  }

  const sparkleA = buildSparkle(0);
  sparkleA.name = 'Water_Sparkle_A';
  group.add(sparkleA);

  const sparkleB = buildSparkle(1);
  sparkleB.name = 'Water_Sparkle_B';
  group.add(sparkleB);

  function update(time) {
    edgeMat.opacity = N.edgeOpacityBase + N.edgePulseAmp * Math.sin(time * N.edgePulseFreq);
    signMat.opacity = N.signOpacityBase + N.signPulseAmp * Math.sin(time * N.signPulseFreq);
    sparkleA.material.opacity = N.sparkleOpacityBase + N.sparklePulseAmp * Math.sin(time * N.sparklePulseFreq);
    sparkleB.material.opacity = N.sparkleOpacityBase + N.sparklePulseAmp * Math.sin(time * N.sparklePulseFreq + Math.PI);
  }

  return { group, update };
}