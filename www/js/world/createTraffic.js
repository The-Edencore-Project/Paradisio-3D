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

function pickWeighted(rand, weights) {
  let total = 0;
  for (let i = 0; i < weights.length; i++) total += weights[i];
  let r = rand() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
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

export function createTraffic(worldData, topY, sessionSeed, opts = {}) {
  const T = COCKPIT.traffic;
  const R = COCKPIT.roads;
  const group = new THREE.Group();
  group.name = 'Paradisio_Traffic';

  const wantedCars = [];
  const noop = { group, update: () => {}, wantedCars, count: 0 };

  if (!T || !T.enabled) return noop;

  // G18: 'causeway' (the bridge road, supplied through opts.extraRoads) carries traffic too.
  const allowedTypes = new Set([...(T.roadTypes || []), 'causeway']);
  const roads = [];

  // G18: extra roads come in already in this world's local coordinates. A road with
  // `elevated: true` carries its own height in points[i].y (the bridge deck); flat roads keep
  // the old behaviour (y ignored, topY + surfaceYOffset).
  (worldData.roads || []).concat(opts.extraRoads || []).forEach((road) => {
    if (!allowedTypes.has(road.type)) return;
    const pts = road.points.map((p) => new THREE.Vector3(p.x, p.y || 0, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'centripetal');
    const length = curve.getLength();
    if (length < 20) return;
    const width = R.widths[road.type] || road.width;
    roads.push({ road, curve, length, width, elevated: !!road.elevated });
  });

  if (roads.length === 0) return noop;

  // ---- G18: junction map — flow ----
  // Where an open road's end lands on another road, that end is a junction. A car reaching it
  // carries straight on along whichever road continues its heading best, instead of bouncing
  // back the way it came. Dangling ends (nothing within JUNCTION_RADIUS) still bounce.
  const JUNCTION_RADIUS = 14;        // m
  const JUNCTION_MIN_ALIGN = 0.15;   // cos of the sharpest turn a car will take at a junction
  const roadSamples = roads.map((rd) => {
    const n = Math.max(8, Math.min(6000, Math.ceil(rd.length / 1.5)));
    const arr = new Array(n + 1);
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const p = rd.curve.getPointAt(t);
      const tan = rd.curve.getTangentAt(t);
      arr[k] = { x: p.x, z: p.z, tx: tan.x, tz: tan.z, t };
    }
    return arr;
  });
  roads.forEach((rd, i) => {
    rd.links = [null, null];
    if (rd.road.closed) return;
    for (let end = 0; end < 2; end++) {
      const pts = roadSamples[i];
      const e = end === 0 ? pts[0] : pts[pts.length - 1];
      const hx = end === 0 ? -e.tx : e.tx;     // heading out of the road at this end
      const hz = end === 0 ? -e.tz : e.tz;
      let best = null;
      for (let j = 0; j < roads.length; j++) {
        if (j === i) continue;
        const other = roadSamples[j];
        let bk = -1, bd = JUNCTION_RADIUS * JUNCTION_RADIUS;
        for (let k = 0; k < other.length; k++) {
          const dx = other[k].x - e.x, dz = other[k].z - e.z;
          const d = dx * dx + dz * dz;
          if (d < bd) { bd = d; bk = k; }
        }
        if (bk < 0) continue;
        const c = other[bk];
        const dot = hx * c.tx + hz * c.tz;
        const align = Math.abs(dot);
        if (align < JUNCTION_MIN_ALIGN) continue;
        if (!best || align > best.align) best = { align, roadIndex: j, t: c.t, dir: dot >= 0 ? 1 : -1 };
      }
      rd.links[end] = best;
    }
  });

  const rand = mulberry32((sessionSeed ^ 0x9e3779b9) >>> 0);
  const count = T.count;
  const variantWeights = T.variants.map((v) => v.weight);
  const surfaceY = topY + R.surfaceYOffset;
  const cars = [];

  for (let i = 0; i < count; i++) {
    const roadEntry = roads[(rand() * roads.length) | 0];
    const variant = T.variants[pickWeighted(rand, variantWeights)];
    const color = T.palette[(rand() * T.palette.length) | 0];
    const dir = rand() < 0.5 ? 1 : -1;
    const dist = rand() * roadEntry.length;
    const speedFactor =
      variant.name === 'bike' ? 1.25 :
      variant.name === 'lorry' ? 0.75 :
      variant.name === 'van' ? 0.9 : 1.0;
    const speed = T.speed * speedFactor * (0.85 + rand() * 0.3);
    const laneOffset = roadEntry.width * T.laneOffsetFraction;
    const wanted = (i % T.wantedEvery === 0);

    const car = {
      roadEntry,
      variant,
      dir,
      dist,
      speed,
      laneOffset,
      color,
      wanted,
      x: 0,
      z: 0,
      yaw: 0,
      wheelAngle: 0
    };

    cars.push(car);
    if (wanted) wantedCars.push(car);
  }

  const dummy = new THREE.Object3D();
  const wheelDummy = new THREE.Object3D();
  wheelDummy.rotation.order = 'YXZ';

  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.55,
    metalness: 0.35
  });
  const body = new THREE.InstancedMesh(unitBox, bodyMat, count);
  body.name = 'Traffic_Bodies';
  body.frustumCulled = false;
  body.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const cabinMat = new THREE.MeshStandardMaterial({
    color: T.cabinColor,
    roughness: 0.35,
    metalness: 0.4
  });
  const cabin = new THREE.InstancedMesh(unitBox, cabinMat, count);
  cabin.name = 'Traffic_Cabins';
  cabin.frustumCulled = false;
  cabin.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const wheelGeo = new THREE.CylinderGeometry(1, 1, 1, 8);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({
    color: T.wheelColor,
    roughness: 0.9,
    metalness: 0.1
  });
  const wheels = new THREE.InstancedMesh(wheelGeo, wheelMat, count * 4);
  wheels.name = 'Traffic_Wheels';
  wheels.frustumCulled = false;
  wheels.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const shadowGeo = new THREE.PlaneGeometry(1, 1);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: '#000000',
    transparent: true,
    opacity: 0.42,
    depthWrite: false
  });
  const shadows = new THREE.InstancedMesh(shadowGeo, shadowMat, count);
  shadows.name = 'Traffic_Shadows';
  shadows.frustumCulled = false;
  shadows.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const glowTex = makeGlowTexture();

  const headPositions = new Float32Array(count * 3);
  const tailPositions = new Float32Array(count * 3);

  const headGeo = new THREE.BufferGeometry();
  headGeo.setAttribute('position', new THREE.BufferAttribute(headPositions, 3));
  const headMat = new THREE.PointsMaterial({
    size: T.glowSize,
    map: glowTex,
    color: T.headlightColor,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: false
  });
  const headGlow = new THREE.Points(headGeo, headMat);
  headGlow.name = 'Traffic_Headlight_Glow';
  headGlow.frustumCulled = false;

  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute('position', new THREE.BufferAttribute(tailPositions, 3));
  const tailMat = new THREE.PointsMaterial({
    size: T.glowSize * 0.75,
    map: glowTex,
    color: T.taillightColor,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: false
  });
  const tailGlow = new THREE.Points(tailGeo, tailMat);
  tailGlow.name = 'Traffic_Taillight_Glow';
  tailGlow.frustumCulled = false;

  const tmpColor = new THREE.Color();
  cars.forEach((c, i) => {
    tmpColor.set(c.color);
    body.setColorAt(i, tmpColor);
  });
  if (body.instanceColor) body.instanceColor.needsUpdate = true;

  group.add(body);
  group.add(cabin);
  group.add(wheels);
  group.add(shadows);
  group.add(headGlow);
  group.add(tailGlow);

  function update(dt) {
    for (let i = 0; i < count; i++) {
      const c = cars[i];
      const rd = c.roadEntry;

      c.dist += c.dir * c.speed * dt;

      if (rd.road.closed) {
        c.dist = ((c.dist % rd.length) + rd.length) % rd.length;
      } else if (c.dist > rd.length || c.dist < 0) {
        // G18 flow: at a junction the car carries on along the connected road…
        const link = rd.links[c.dist > rd.length ? 1 : 0];
        if (link) {
          const next = roads[link.roadIndex];
          c.roadEntry = next;
          c.dir = link.dir;
          c.dist = link.t * next.length;
          c.laneOffset = next.width * T.laneOffsetFraction;
        } else {
          // …a dangling end still turns the car round
          if (c.dist > rd.length) { c.dist = rd.length; c.dir = -1; } else { c.dist = 0; c.dir = 1; }
        }
      }

      const t = Math.max(0, Math.min(1, c.dist / rd.length));
      const p = rd.curve.getPointAt(t);
      const tan = rd.curve.getTangentAt(t);
      // G18: elevated roads (the causeway) carry their height on the curve itself
      const roadY = rd.elevated ? p.y : surfaceY;
      const tl = Math.hypot(tan.x, tan.z) || 1;
      const tx = (tan.x / tl) * c.dir;
      const tz = (tan.z / tl) * c.dir;

      const rx = -tz;
      const rz = tx;

      const x = p.x + rx * c.laneOffset;
      const z = p.z + rz * c.laneOffset;
      const yaw = Math.atan2(tx, tz);

      c.x = x;
      c.z = z;
      c.yaw = yaw;

      const v = c.variant;
      const isBike = v.name === 'bike';
      const bodyH = v.height;
      const baseY = roadY + v.wheelRadius;

      c.wheelAngle -= (c.speed * dt) / v.wheelRadius;

      // Body
      dummy.position.set(x, baseY + bodyH / 2, z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(v.width, bodyH, v.length);
      dummy.updateMatrix();
      body.setMatrixAt(i, dummy.matrix);

      // Cabin
      const cabinH = isBike ? bodyH * 0.55 : bodyH * 0.65;
      const cabinW = v.width * (isBike ? 0.5 : 0.78);
      const cabinL = v.length * (isBike ? 0.32 : 0.45);
      const cabinLz = v.length * 0.05;
      const cabinX = x + cabinLz * Math.sin(yaw);
      const cabinZ = z + cabinLz * Math.cos(yaw);
      dummy.position.set(cabinX, baseY + bodyH + cabinH / 2, cabinZ);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(cabinW, cabinH, cabinL);
      dummy.updateMatrix();
      cabin.setMatrixAt(i, dummy.matrix);

      // Wheels
      const halfW = v.width * 0.5 + 0.02;
      const halfL = v.length * 0.5 - v.wheelRadius * 1.5;
      const wheelOffsets = isBike
        ? [[0, halfL], [0, -halfL], [0, 0], [0, 0]]
        : [[-halfW, halfL], [halfW, halfL], [-halfW, -halfL], [halfW, -halfL]];

      for (let k = 0; k < 4; k++) {
        const [lx, lz] = wheelOffsets[k];
        const hidden = isBike && k >= 2;
        const wxw = x + lx * Math.cos(yaw) + lz * Math.sin(yaw);
        const wzw = z - lx * Math.sin(yaw) + lz * Math.cos(yaw);

        wheelDummy.position.set(wxw, roadY + v.wheelRadius, wzw);
        wheelDummy.rotation.y = yaw;
        wheelDummy.rotation.x = c.wheelAngle;

        if (hidden) {
          wheelDummy.scale.set(0.0001, 0.0001, 0.0001);
        } else {
          wheelDummy.scale.set(v.wheelRadius * 0.7, v.wheelRadius, v.wheelRadius);
        }

        wheelDummy.updateMatrix();
        wheels.setMatrixAt(i * 4 + k, wheelDummy.matrix);
      }

      // Shadow
      dummy.position.set(x, roadY + 0.025, z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(v.width * 1.15, 1, v.length * 1.15);
      dummy.updateMatrix();
      shadows.setMatrixAt(i, dummy.matrix);

      // Head / tail glow points
      const lightY = roadY + v.wheelRadius + 0.22;
      const fz = v.length * 0.5 + 0.15;
      const bz = -(v.length * 0.5 + 0.15);

      headPositions[i * 3] = x + fz * Math.sin(yaw);
      headPositions[i * 3 + 1] = lightY;
      headPositions[i * 3 + 2] = z + fz * Math.cos(yaw);

      tailPositions[i * 3] = x + bz * Math.sin(yaw);
      tailPositions[i * 3 + 1] = lightY;
      tailPositions[i * 3 + 2] = z + bz * Math.cos(yaw);
    }

    body.instanceMatrix.needsUpdate = true;
    cabin.instanceMatrix.needsUpdate = true;
    wheels.instanceMatrix.needsUpdate = true;
    shadows.instanceMatrix.needsUpdate = true;
    headGeo.attributes.position.needsUpdate = true;
    tailGeo.attributes.position.needsUpdate = true;
  }

  update(0);

  return { group, update, wantedCars, count };
}
