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
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const edgeItems = [];
  const crownItems = [];

  buildings
    .filter((b) => b.h >= 16)
    .forEach((b) => {
      const color = new THREE.Color(NEON_COLORS[(rand() * NEON_COLORS.length) | 0]);
      const hw = b.w / 2;
      const hd = b.d / 2;

      [[hw, hd], [hw, -hd], [-hw, hd], [-hw, -hd]].forEach(([ox, oz]) => {
        edgeItems.push({
          x: b.x + ox,
          y: topY + b.h / 2,
          z: b.z + oz,
          sx: 0.14,
          sy: b.h + 0.2,
          sz: 0.14,
          ry: 0,
          color
        });
      });

      crownItems.push({
        x: b.x,
        y: topY + b.h + 0.08,
        z: b.z,
        sx: b.w + 0.3,
        sy: 0.16,
        sz: b.d + 0.3,
        ry: 0,
        color
      });
    });

  const edgeMesh = makeInstancedBoxes(unitBox, edgeItems, edgeMat);
  if (edgeMesh) {
    edgeMesh.name = 'Neon_Tower_Edges';
    group.add(edgeMesh);
  }

  const crownMesh = makeInstancedBoxes(unitBox, crownItems, edgeMat);
  if (crownMesh) {
    crownMesh.name = 'Neon_Tower_Crowns';
    group.add(crownMesh);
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

  const dashMat = new THREE.MeshBasicMaterial({
    color: '#ffbe46',
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const dashItems = [];
  const dashTypes = new Set(['coastal', 'arterial']);

  (worldData.roads || []).forEach((road) => {
    if (!dashTypes.has(road.type)) return;

    const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(
      pts,
      Boolean(road.closed),
      'catmullrom',
      0.5
    );

    const len = curve.getLength();
    const count = Math.max(6, Math.floor(len / 6));

    for (let i = 0; i < count; i++) {
      if (rand() > 0.4) continue;

      const t = rand();
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);

      dashItems.push({
        x: p.x,
        y: topY + 0.15,
        z: p.z,
        sx: 0.45,
        sy: 0.05,
        sz: 1.5,
        ry: Math.atan2(tan.x, tan.z),
        color: null
      });
    }
  });

  const dashMesh = makeInstancedBoxes(unitBox, dashItems, dashMat);
  if (dashMesh) {
    dashMesh.name = 'Neon_Road_Glints';
    group.add(dashMesh);
  }

  const sparkleTex = makeSparkleTexture();
  const rX = worldData.island.radiusX;

  function buildSparkle(phase) {
    const count = 340;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const angle = 0.02 + rand() * 1.2;
      const radius = rX * 1.1 + rand() * rX * 0.65;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 0.12 + rand() * 0.1;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 6.5,
      map: sparkleTex,
      color: phase === 0 ? '#bfe9ff' : '#ffd9a8',
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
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
    edgeMat.opacity = 0.8 + 0.12 * Math.sin(time * 1.7);
    signMat.opacity = 0.78 + 0.2 * Math.sin(time * 2.6);
    dashMat.opacity = 0.55 + 0.25 * Math.sin(time * 2.0);
    sparkleA.material.opacity = 0.38 + 0.26 * Math.sin(time * 1.5);
    sparkleB.material.opacity = 0.38 + 0.26 * Math.sin(time * 1.5 + Math.PI);
  }

  return { group, update };
}