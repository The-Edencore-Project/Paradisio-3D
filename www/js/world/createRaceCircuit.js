// www/js/world/createRaceCircuit.js
// Paradisio-3D — G18: the Ring Circuit — car racing comes to Paradisio.
// Eight low-poly sports cars lap Disc World's coastal ring road (8.9 km) at ~140 mph,
// flat out, all in the same direction, headlights and tail-lights glowing. A lit
// start/finish gantry spans the road at the ring's east vertex (1525, 0).
//
// Everything is instanced or a single merged mesh: body, cabin, wing, wheels and the
// head/tail glow points = 6 draw calls, plus the gantry.
// (The bridge is the first leg of the Director's "world's largest race track": once a loop
// exists, this pack can be sent round the full circuit by swapping its road.)

import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

const CAR_COUNT = 8;
const CAR_COLORS = [0xff3b30, 0xffd60a, 0x30d5ff, 0xff4fa8, 0x7cff4f, 0xff8a1f, 0xf2f6ff, 0x3a6bff];
const LANE_SLOTS = [-6.3, -2.1, 2.1, 6.3];   // m either side of the centre line
const BASE_SPEED = 60;                        // m/s ≈ 134 mph
const CAR_W = 2.0, CAR_H = 0.42, CAR_L = 4.6;
const WHEEL_R = 0.34;

function makeGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,235,200,0.7)');
  g.addColorStop(1, 'rgba(255,235,200,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function createRaceCircuit(worldData, topY, sessionSeed) {
  const R = COCKPIT.roads;
  const group = new THREE.Group();
  group.name = 'Paradisio_RingCircuit';
  const noop = { group, update: () => {}, count: 0 };

  const ring = (worldData.roads || []).find((r) => r.id === 'coastal_ring');
  if (!ring) return noop;

  const curve = new THREE.CatmullRomCurve3(
    ring.points.map((p) => new THREE.Vector3(p.x, 0, p.z)), true, 'centripetal'
  );
  const length = curve.getLength();
  const width = R.widths[ring.type] || ring.width || 24;
  const surfaceY = topY + R.surfaceYOffset;

  let s = (sessionSeed ^ 0x51a7c0de) >>> 0;
  const rand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };

  const cars = [];
  for (let i = 0; i < CAR_COUNT; i++) {
    cars.push({
      dist: i * 24 + rand() * 8,                // a staggered grid at the line
      speed: BASE_SPEED + i * 0.9 + rand() * 1.2,   // 60…67 m/s — the pack slowly spreads
      offset: LANE_SLOTS[i % LANE_SLOTS.length],
      color: CAR_COLORS[i % CAR_COLORS.length],
      phase: rand() * Math.PI * 2,
      wheelAngle: 0
    });
  }

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const body = new THREE.InstancedMesh(unitBox, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35, metalness: 0.55 }), CAR_COUNT);
  body.name = 'Ring_Race_Bodies';
  body.frustumCulled = false;
  body.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const cabin = new THREE.InstancedMesh(unitBox, new THREE.MeshStandardMaterial({ color: '#0d1016', roughness: 0.2, metalness: 0.7 }), CAR_COUNT);
  cabin.name = 'Ring_Race_Cabins';
  cabin.frustumCulled = false;
  cabin.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const wing = new THREE.InstancedMesh(unitBox, new THREE.MeshStandardMaterial({ color: '#15181d', roughness: 0.5, metalness: 0.4 }), CAR_COUNT);
  wing.name = 'Ring_Race_Wings';
  wing.frustumCulled = false;
  wing.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const wheelGeo = new THREE.CylinderGeometry(1, 1, 1, 8);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheels = new THREE.InstancedMesh(wheelGeo, new THREE.MeshStandardMaterial({ color: '#0c0e12', roughness: 0.9 }), CAR_COUNT * 4);
  wheels.name = 'Ring_Race_Wheels';
  wheels.frustumCulled = false;
  wheels.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const glowTex = makeGlowTexture();
  const headPositions = new Float32Array(CAR_COUNT * 3);
  const tailPositions = new Float32Array(CAR_COUNT * 3);
  const headGeo = new THREE.BufferGeometry();
  headGeo.setAttribute('position', new THREE.BufferAttribute(headPositions, 3));
  const headGlow = new THREE.Points(headGeo, new THREE.PointsMaterial({
    size: 6, map: glowTex, color: '#fff6d8', transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false
  }));
  headGlow.name = 'Ring_Race_Headlights';
  headGlow.frustumCulled = false;
  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute('position', new THREE.BufferAttribute(tailPositions, 3));
  const tailGlow = new THREE.Points(tailGeo, new THREE.PointsMaterial({
    size: 4.5, map: glowTex, color: '#ff3344', transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false
  }));
  tailGlow.name = 'Ring_Race_Taillights';
  tailGlow.frustumCulled = false;

  const tmpColor = new THREE.Color();
  cars.forEach((c, i) => { tmpColor.setHex(c.color); body.setColorAt(i, tmpColor); });
  if (body.instanceColor) body.instanceColor.needsUpdate = true;

  group.add(body, cabin, wing, wheels, headGlow, tailGlow);

  // ---- start / finish gantry at the ring's east vertex ----
  const gp = curve.getPointAt(0);
  const gt = curve.getTangentAt(0);
  const gl = Math.hypot(gt.x, gt.z) || 1;
  const gnx = -gt.z / gl, gnz = gt.x / gl;          // lateral (left) normal
  const yawN = Math.atan2(-gnz, gnx);              // rotation.y that puts a box's local x along it
  const halfSpan = width / 2 + 2.2;
  const postMat = new THREE.MeshStandardMaterial({ color: '#262b33', roughness: 0.6, metalness: 0.5 });
  const beamMat = new THREE.MeshStandardMaterial({ color: '#1b2027', roughness: 0.55, metalness: 0.5 });
  const stripMat = new THREE.MeshBasicMaterial({ color: '#f2fff0' });
  const redMat = new THREE.MeshBasicMaterial({ color: '#ff3344' });

  const postGeo = new THREE.BoxGeometry(1.5, 10.4, 1.5);
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(gp.x + gnx * halfSpan * side, surfaceY + 5.2, gp.z + gnz * halfSpan * side);
    post.rotation.y = yawN;
    group.add(post);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), redMat);
    lamp.position.set(gp.x + gnx * halfSpan * side, surfaceY + 10.9, gp.z + gnz * halfSpan * side);
    group.add(lamp);
  }
  const beam = new THREE.Mesh(unitBox, beamMat);
  beam.position.set(gp.x, surfaceY + 9.9, gp.z);
  beam.rotation.y = yawN;
  beam.scale.set(halfSpan * 2 + 1.6, 1.7, 1.7);
  group.add(beam);
  const strip = new THREE.Mesh(unitBox, stripMat);
  strip.position.set(gp.x, surfaceY + 8.95, gp.z);
  strip.rotation.y = yawN;
  strip.scale.set(halfSpan * 2 - 1.2, 0.22, 0.9);
  group.add(strip);
  // a row of start-line bulbs along the gantry so it reads as a lit arch from a distance
  const bulbCount = 13;
  const bulbPos = new Float32Array(bulbCount * 3);
  for (let i = 0; i < bulbCount; i++) {
    const u = (i / (bulbCount - 1) - 0.5) * 2 * (halfSpan - 1.0);
    bulbPos[i * 3] = gp.x + gnx * u;
    bulbPos[i * 3 + 1] = surfaceY + 8.72;
    bulbPos[i * 3 + 2] = gp.z + gnz * u;
  }
  const bulbGeo = new THREE.BufferGeometry();
  bulbGeo.setAttribute('position', new THREE.BufferAttribute(bulbPos, 3));
  const bulbs = new THREE.Points(bulbGeo, new THREE.PointsMaterial({
    size: 7, map: makeGlowTexture(), color: '#f4fff0', transparent: true, opacity: 0.95,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false
  }));
  bulbs.name = 'Ring_Race_Gantry_Lights';
  bulbs.frustumCulled = false;
  group.add(bulbs);

  const dummy = new THREE.Object3D();
  const wheelDummy = new THREE.Object3D();
  wheelDummy.rotation.order = 'YXZ';

  function update(dt, elapsed = 0) {
    for (let i = 0; i < CAR_COUNT; i++) {
      const c = cars[i];
      // a slow breathing in speed keeps the pack from settling into a rigid procession
      const v = c.speed * (1 + 0.035 * Math.sin(elapsed * 0.37 + c.phase));
      c.dist = (c.dist + v * dt) % length;

      const t = c.dist / length;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const tl = Math.hypot(tan.x, tan.z) || 1;
      const tx = tan.x / tl, tz = tan.z / tl;
      const rx = -tz, rz = tx;
      const x = p.x + rx * c.offset;
      const z = p.z + rz * c.offset;
      const yaw = Math.atan2(tx, tz);

      const baseY = surfaceY + WHEEL_R;
      c.wheelAngle -= (v * dt) / WHEEL_R;

      dummy.position.set(x, baseY + CAR_H / 2, z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(CAR_W, CAR_H, CAR_L);
      dummy.updateMatrix();
      body.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x - Math.sin(yaw) * 0.35, baseY + CAR_H + 0.15, z - Math.cos(yaw) * 0.35);
      dummy.scale.set(CAR_W * 0.56, 0.30, CAR_L * 0.34);
      dummy.updateMatrix();
      cabin.setMatrixAt(i, dummy.matrix);

      // rear wing
      dummy.position.set(x - Math.sin(yaw) * (CAR_L / 2 - 0.35), baseY + CAR_H + 0.24, z - Math.cos(yaw) * (CAR_L / 2 - 0.35));
      dummy.scale.set(CAR_W * 0.94, 0.07, 0.42);
      dummy.updateMatrix();
      wing.setMatrixAt(i, dummy.matrix);

      const halfW = CAR_W * 0.5 + 0.02;
      const halfL = CAR_L * 0.5 - 0.95;
      const wheelOffsets = [[-halfW, halfL], [halfW, halfL], [-halfW, -halfL], [halfW, -halfL]];
      for (let k = 0; k < 4; k++) {
        const [lx, lz] = wheelOffsets[k];
        const wx = x + lx * Math.cos(yaw) + lz * Math.sin(yaw);
        const wz = z - lx * Math.sin(yaw) + lz * Math.cos(yaw);
        wheelDummy.position.set(wx, surfaceY + WHEEL_R, wz);
        wheelDummy.rotation.y = yaw;
        wheelDummy.rotation.x = c.wheelAngle;
        wheelDummy.scale.set(WHEEL_R * 0.75, WHEEL_R, WHEEL_R);
        wheelDummy.updateMatrix();
        wheels.setMatrixAt(i * 4 + k, wheelDummy.matrix);
      }

      const lightY = surfaceY + WHEEL_R + 0.26;
      const fz = CAR_L * 0.5 + 0.2, bz = -(CAR_L * 0.5 + 0.2);
      headPositions[i * 3] = x + fz * Math.sin(yaw);
      headPositions[i * 3 + 1] = lightY;
      headPositions[i * 3 + 2] = z + fz * Math.cos(yaw);
      tailPositions[i * 3] = x + bz * Math.sin(yaw);
      tailPositions[i * 3 + 1] = lightY;
      tailPositions[i * 3 + 2] = z + bz * Math.cos(yaw);
    }
    body.instanceMatrix.needsUpdate = true;
    cabin.instanceMatrix.needsUpdate = true;
    wing.instanceMatrix.needsUpdate = true;
    wheels.instanceMatrix.needsUpdate = true;
    headGeo.attributes.position.needsUpdate = true;
    tailGeo.attributes.position.needsUpdate = true;
  }

  update(0, 0);

  return { group, update, count: CAR_COUNT, length };
}
