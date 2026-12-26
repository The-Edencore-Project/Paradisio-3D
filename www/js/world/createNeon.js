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
    .filter((b) => b.h >= 16)
    .forEach((b) => {
      const color = new THREE.Color(N.colors[(rand() * N.colors.length) | 0]);
      const hw = b.w / 2;
      const hd = b.d / 2;
      const topBarY = topY + b.h + 0.08;

      [[hw, hd], [hw, -hd], [-hw, hd], [-hw, -hd]].forEach(([ox, oz]) => {
        frameItems.push({
          x: b.x + ox,
          y: topY + b.h / 2,
          z: b.z + oz,
          sx: EDGE,
          sy: b.h + 0.2,
          sz: EDGE,
          ry: 0,
          color
        });
      });

      frameItems.push({ x: b.x, y: topBarY, z: b.z + hd