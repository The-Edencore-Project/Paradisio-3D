import * as THREE from 'three';

const NEON_COLORS = ['#38bdf8', '#ff4fa8', '#ffd166', '#7ef7c8', '#b98cff'];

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
  const group = new THREE.Group();
  group.name = 'Paradisio_Neon';

  const rand = mulberry32(20261226);
  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  const edgeMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const frameItems = [];
  const EDGE = 0.08;

  buildings
    .filter((b) => b.h >= 16)
    .forEach((b) => {
      const color = new THREE.Color(NEON_COLORS[(rand() * NEON_COLORS.length) | 0]);
      const hw = b.w / 2;
      const hd = b.d / 2;
      const topBarY = topY + b.h + 0.05;

      [[hw, hd], [hw, -hd], [-hw, hd], [-hw, -hd]].forEach(([ox, oz]) => {
        frameItems.push({
          x: b.x + ox,
          y: topY + b.h / 2,
          z: b.z + oz,
          sx: EDGE,
          sy: b.h + 0.1,
          sz: EDGE,
          ry: 0,
          color
        });
      });

      frameItems.push({
        x: b.x, y: topBarY, z: b.z + hd,
        sx: b.w + EDGE, sy: EDGE, sz: EDGE, ry: 0, color
      });
      frameItems.push({
        x: b.x, y: topBarY, z: b.z - hd,
        sx: b.w + EDGE, sy: EDGE, sz: EDGE, ry: 0, color
      });
      frameItems.push({
        x: b.x + hw, y: topBarY, z: b.z,
        sx: EDGE, sy: EDGE, sz: b.d + EDGE, ry: 0, color
      });
      frameItems.push({
        x: b.x - hw, y: topBarY, z: b.z,
        sx: EDGE, sy: EDGE, sz: b.d + EDGE, ry: 0, color
      });
    });

  const frameMesh = makeInstancedBoxes(unitBox, frameItems, edgeMat);
  if (frameMesh) {
    frameMesh.name = 'Neon_Tower_Frames';
    group.add(frameMesh);
  }

  const signMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const signItems = [];

  buildings.forEach((b) => {
    if (b.h < 4) return;
    if (rand() > 0.55) return;

    const color = new THREE.Color(NEON_COLORS[(rand() * NEON_COLORS.length) | 0]);
    const side = (rand() * 4) | 0;
    const width = Math.min(b.w * 0.55, 2.6);
    const y = topY + 2.2 + rand() * Math.max(0.5, Math.min(3.2, b.h - 3.2));

    if (side < 2) {
      const dir = side === 0 ? 1 : -1;
      signItems.push({
        x: b.x + (rand() - 0.5) * b.w * 0.4,
        y,
        z: b.z + dir * (b.d / 2 + 0.12),
        sx: width,
        sy: 0.5,
        sz: 0.14,
        ry: 0,
        color
      });
    } else {
      const dir = side === 2 ? 1 : -1;
      signItems.push({
        x: b.x + dir * (b.w / 2 + 0.12),
        y,
        z: b.z + (rand() - 0.5) * b.d * 0.4,
        sx: width,
        sy: 0.5,
        sz: 0.14,
        ry: Math.PI / 2,
        color
      });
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
    const count = 450;
    const positions = new Float32Array(count * 3);

    let placed = 0;
    while (placed < count) {
      const angle = rand() * Math.PI * 2;
      const radius = rX * 1.03 + rand() * (rX * 0.52);

      if (angle >= 0 && angle <= 1 && radius < rX + 120) continue;

      positions[placed * 3] = Math.cos(angle) * radius;
      positions[placed * 3 + 1] = 0.12 + rand() * 0.1;
      positions[placed * 3 + 2] = Math.sin(angle) * radius;
      placed++;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 4,
      map: sparkleTex,
      color: phase === 0 ? '#bfe9ff' : '#ffd9a8',
      transparent: true,
      opacity: 0.5,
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
    edgeMat.opacity = 0.72 + 0.1 * Math.sin(time * 1.7);
    signMat.opacity = 0.78 + 0.2 * Math.sin(time * 2.6);
    sparkleA.material.opacity = 0.38 + 0.26 * Math.sin(time * 1.5);
    sparkleB.material.opacity = 0.38 + 0.26 * Math.sin(time * 1.5 + Math.PI);
  }

  return { group, update };
}