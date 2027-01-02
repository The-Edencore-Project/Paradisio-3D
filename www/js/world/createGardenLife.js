// www/js/world/createGardenLife.js   <-- NEW FILE
// Paradisio-3D — Garden City Island life layer (G7).
// Brings the 66 km² night city to life:
//   - street lamps along the Garden City rings, axes, coastal ring, cone rings and spokes
//   - warm corner lights on the 20 keeps + glow points on every keep mast
//   - coastal water detail (G12/G13): surf tapers, small turquoise + navy ripples
//   - two-way traffic circulating the five ring roads and the coastal ring
// Everything is instanced or a single Points cloud: a handful of draw calls for ~1,500 lamps and ~300 cars.

import * as THREE from 'three';
import { GARDEN } from '../cockpit/garden.js';
import { createCoastalWaterEffects } from './createCoastalWaterEffects.js';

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

// Neutral white radial glow: vertex colours decide the hue.
function makeGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.32, 'rgba(255,255,255,0.62)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

// Polyline path with arc-length lookup. at(s, out) fills out.{x,y,z,tx,tz}.
function buildPath(points, closed) {
  const n = points.length;
  const segs = closed ? n : n - 1;
  const cum = new Float32Array(segs + 1);
  for (let i = 0; i < segs; i++) {
    const a = points[i], b = points[(i + 1) % n];
    cum[i + 1] = cum[i] + Math.hypot(b[0] - a[0], b[2] - a[2]);
  }
  const total = cum[segs];
  return {
    points, n, segs, cum, total, closed,
    at(s, out) {
      if (closed) s = ((s % total) + total) % total;
      else s = Math.max(0, Math.min(total - 0.001, s));
      let lo = 0, hi = segs - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (cum[mid] <= s) lo = mid; else hi = mid - 1;
      }
      const a = points[lo], b = points[(lo + 1) % n];
      const d = cum[lo + 1] - cum[lo] || 1;
      const t = (s - cum[lo]) / d;
      let tx = b[0] - a[0], tz = b[2] - a[2];
      const tl = Math.hypot(tx, tz) || 1;
      out.x = a[0] + (b[0] - a[0]) * t;
      out.y = a[1] + (b[1] - a[1]) * t;
      out.z = a[2] + (b[2] - a[2]) * t;
      out.tx = tx / tl;
      out.tz = tz / tl;
    }
  };
}

export function createGardenLife(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenLife';
  const topY = GARDEN.plainTopY;
  const T = GARDEN.gardenCity.towers;
  const rng = mulberry32((gardenWorld.seed ^ 0x51ed270b) >>> 0);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();
  const sample = { x: 0, y: 0, z: 0, tx: 0, tz: 0 };

  // ======================================================================
  // 1. Street lamps
  // ======================================================================
  // spacing (m), sides: 'both' = two rows, 'inner' = one row on the island side
  // G12: wider spacing — fewer, better-spaced lamps (the Director's playtest note H)
  const LAMP_ROADS = {
    ring:         { spacing: 135, sides: 'both',  ref: null },
    axis:         { spacing: 125, sides: 'both',  ref: null },
    coastal_ring: { spacing: 115, sides: 'inner', ref: [0, 0] },
    cone_ring:    { spacing: 200, sides: 'inner', ref: [gardenWorld.volcano.centre.x, gardenWorld.volcano.centre.z] },
    cone_spoke:   { spacing: 165, sides: 'both',  ref: null }
  };
  const lampPositions = [];
  for (const rd of gardenWorld.roads) {
    const spec = LAMP_ROADS[rd.type];
    if (!spec) continue;
    const path = buildPath(rd.points, !!rd.closed);
    if (path.total < 40) continue;
    const off = rd.width / 2 + 3.0;
    const phase = rng() * spec.spacing;
    for (let s = phase; s < path.total; s += spec.spacing) {
      path.at(s, sample);
      const nx = -sample.tz, nz = sample.tx;   // left normal
      if (spec.sides === 'both') {
        lampPositions.push({ x: sample.x + nx * off, y: sample.y, z: sample.z + nz * off });
        lampPositions.push({ x: sample.x - nx * off, y: sample.y, z: sample.z - nz * off });
      } else {
        const ax = sample.x + nx * off, az = sample.z + nz * off;
        const bx = sample.x - nx * off, bz = sample.z - nz * off;
        const da = (ax - spec.ref[0]) ** 2 + (az - spec.ref[1]) ** 2;
        const db = (bx - spec.ref[0]) ** 2 + (bz - spec.ref[1]) ** 2;
        lampPositions.push(da <= db ? { x: ax, y: sample.y, z: az } : { x: bx, y: sample.y, z: bz });
      }
    }
  }

  const nLamps = lampPositions.length;
  if (nLamps > 0) {
    // G12: slender poles (was 0.5-0.75 m radius — far too heavy) and a smaller bulb
    const poleGeo = new THREE.CylinderGeometry(0.24, 0.34, 10, 5, 1, true);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1c222d, roughness: 0.8, metalness: 0.2 });
    const poles = new THREE.InstancedMesh(poleGeo, poleMat, nLamps);
    poles.name = 'Garden_Lamp_Poles';
    poles.frustumCulled = false;

    const bulbGeo = new THREE.SphereGeometry(1.1, 5, 3);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe2b4 });
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, nLamps);
    bulbs.name = 'Garden_Lamp_Bulbs';
    bulbs.frustumCulled = false;

    // G12: concrete collar at the foot of every lamp, like the palm discs of the old city
    const baseGeo = new THREE.CylinderGeometry(2.4, 2.4, 0.35, 10);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x5d6470, roughness: 1, emissive: 0x5d6470, emissiveIntensity: 0.12 });
    const bases = new THREE.InstancedMesh(baseGeo, baseMat, nLamps);
    bases.name = 'Garden_Lamp_Bases';
    bases.frustumCulled = false;

    for (let i = 0; i < nLamps; i++) {
      const p = lampPositions[i];
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(p.x, p.y + 5.0, p.z);
      dummy.updateMatrix();
      poles.setMatrixAt(i, dummy.matrix);
      dummy.position.set(p.x, p.y + 10.2, p.z);
      dummy.updateMatrix();
      bulbs.setMatrixAt(i, dummy.matrix);
      dummy.position.set(p.x, p.y + 0.175, p.z);
      dummy.updateMatrix();
      bases.setMatrixAt(i, dummy.matrix);
    }
    poles.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    bases.instanceMatrix.needsUpdate = true;
    group.add(poles, bulbs, bases);
  }

  // ======================================================================
  // 2. Tower accents + skyline glow points
  // ======================================================================
  const towers = gardenWorld.gardenCity.towers;
  const keeps = towers.filter((t) => t.kind === 'keep');
  const turrets = towers.filter((t) => t.kind === 'turret');

  // warm vertical corner strips on the keeps
  const stripMat = new THREE.MeshStandardMaterial({
    color: 0xffe2b4, emissive: 0xffd9a0, emissiveIntensity: 0.55, roughness: 1
  });
  const strips = new THREE.InstancedMesh(box, stripMat, Math.max(1, keeps.length * 4));
  strips.name = 'Keep_Corner_Lights';
  strips.frustumCulled = false;
  let si = 0;
  for (const t of keeps) {
    const bodyY0 = topY + t.lift + T.slabHeight;
    const cr = Math.cos(t.ry), sr = Math.sin(t.ry);
    const d = t.w / 2 - 0.5;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const lx = sx * d, lz = sz * d;
        dummy.position.set(t.x + lx * cr + lz * sr, bodyY0 + t.h / 2, t.z - lx * sr + lz * cr);
        dummy.rotation.set(0, t.ry, 0);
        dummy.scale.set(1.2, t.h * 0.86, 1.2);
        dummy.updateMatrix();
        strips.setMatrixAt(si++, dummy.matrix);
      }
    }
  }
  strips.count = si;
  strips.instanceMatrix.needsUpdate = true;
  group.add(strips);

  // one static glow cloud: lamp bulbs + keep beacons + hotel beacon (G13: turret tips retired)
  const glowItems = [];
  const lampColour = new THREE.Color(0xffe2b4);
  for (const p of lampPositions) glowItems.push({ x: p.x, y: p.y + 10.2, z: p.z, c: lampColour });
  const keepColour = new THREE.Color(0xffd166);
  for (const t of keeps) {
    const topBody = topY + t.lift + T.slabHeight + t.h;
    glowItems.push({ x: t.x, y: topBody + 28.5, z: t.z, c: keepColour });
  }
  const tipColour = new THREE.Color(0x8fe6ff);
  for (const t of turrets) {
    const topBody = topY + t.lift + T.slabHeight + t.h;
    glowItems.push({ x: t.x, y: topBody + 2.6, z: t.z, c: tipColour });
  }
  {
    const v = gardenWorld.volcano;
    glowItems.push({
      x: v.island.cx, y: v.lake.y + 1 + 5 + v.island.hotelHeight + 8, z: v.island.cz,
      c: new THREE.Color(0x9fe8ff)
    });
  }
  const glowGeo = new THREE.BufferGeometry();
  {
    const pos = new Float32Array(glowItems.length * 3);
    const col = new Float32Array(glowItems.length * 3);
    glowItems.forEach((g, i) => {
      pos[i * 3] = g.x; pos[i * 3 + 1] = g.y; pos[i * 3 + 2] = g.z;
      col[i * 3] = g.c.r; col[i * 3 + 1] = g.c.g; col[i * 3 + 2] = g.c.b;
    });
    glowGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    glowGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  const glowMat = new THREE.PointsMaterial({
    size: 4.0,
    map: makeGlowTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: false
  });
  const staticGlow = new THREE.Points(glowGeo, glowMat);
  staticGlow.name = 'Garden_Light_Glow';
  staticGlow.frustumCulled = false;
  group.add(staticGlow);

  // ======================================================================
  // 3. Traffic on the ring roads + coastal ring
  // ======================================================================
  const cars = [];
  for (const rd of gardenWorld.roads) {
    if (rd.type !== 'ring' && rd.type !== 'coastal_ring') continue;
    const path = buildPath(rd.points, true);
    const spacing = rd.type === 'coastal_ring' ? 210 : 170;
    const count = Math.max(4, Math.round(path.total / spacing));
    const lane = rd.width * 0.22;
    for (let i = 0; i < count; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      cars.push({
        path, dir, lane,
        s: (i / count) * path.total + (rng() - 0.5) * 40,
        speed: 13 + rng() * 7
      });
    }
  }

  const nCars = cars.length;
  const carMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.2 });
  const carMesh = new THREE.InstancedMesh(box, carMat, Math.max(1, nCars));
  carMesh.name = 'Garden_Traffic_Cars';
  carMesh.frustumCulled = false;
  const CAR_COLS = [0x2b3038, 0x8a94a3, 0x7a2e2e, 0x27406b, 0xb08a2e, 0x3a4a3e, 0x9a6a3a];
  const carCol = new THREE.Color();
  cars.forEach((c, i) => carMesh.setColorAt(i, carCol.setHex(CAR_COLS[Math.floor(rng() * CAR_COLS.length)])));
  if (carMesh.instanceColor) carMesh.instanceColor.needsUpdate = true;

  const trafficGeo = new THREE.BufferGeometry();
  const trafficPos = new Float32Array(Math.max(1, nCars) * 6);
  const trafficCol = new Float32Array(Math.max(1, nCars) * 6);
  for (let i = 0; i < nCars; i++) {
    trafficCol[i * 6] = 1.0; trafficCol[i * 6 + 1] = 0.93; trafficCol[i * 6 + 2] = 0.78;   // headlights
    trafficCol[i * 6 + 3] = 1.0; trafficCol[i * 6 + 4] = 0.18; trafficCol[i * 6 + 5] = 0.12; // tail lights
  }
  trafficGeo.setAttribute('position', new THREE.BufferAttribute(trafficPos, 3));
  trafficGeo.setAttribute('color', new THREE.BufferAttribute(trafficCol, 3));
  const trafficMat = new THREE.PointsMaterial({
    size: 4.0,
    map: glowMat.map,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: false
  });
  const trafficGlow = new THREE.Points(trafficGeo, trafficMat);
  trafficGlow.name = 'Garden_Traffic_Lights';
  trafficGlow.frustumCulled = false;

  const coastalWater = createCoastalWaterEffects({
    coast: gardenWorld.coast.polygon,
    seaLevel: GARDEN.seaLevel,
    random: rng,
    namePrefix: 'Garden'
  });
  group.add(coastalWater.group);

  function update(dt) {
    coastalWater.update(dt);
    if (nCars === 0) return;
    const d = Math.min(dt, 0.1);
    for (let i = 0; i < nCars; i++) {
      const c = cars[i];
      c.s += c.dir * c.speed * d;
      c.path.at(c.s, sample);
      const fx = sample.tx * c.dir, fz = sample.tz * c.dir;
      const nx = -sample.tz, nz = sample.tx;        // left normal of the path
      const lat = -c.dir * c.lane;                  // keep right for the direction of travel
      const x = sample.x + nx * lat;
      const z = sample.z + nz * lat;
      dummy.position.set(x, sample.y + 1.05, z);
      dummy.rotation.set(0, Math.atan2(fx, fz), 0);
      dummy.scale.set(2.0, 1.4, 4.4);
      dummy.updateMatrix();
      carMesh.setMatrixAt(i, dummy.matrix);

      const j = i * 6;
      trafficPos[j] = x + fx * 2.6; trafficPos[j + 1] = sample.y + 1.15; trafficPos[j + 2] = z + fz * 2.6;
      trafficPos[j + 3] = x - fx * 2.6; trafficPos[j + 4] = sample.y + 1.15; trafficPos[j + 5] = z - fz * 2.6;
    }
    carMesh.instanceMatrix.needsUpdate = true;
    trafficGeo.attributes.position.needsUpdate = true;
  }

  group.add(carMesh, trafficGlow);
  update(0);

  group.userData.lamps = nLamps;
  group.userData.cars = nCars;
  group.userData.glowPoints = glowItems.length;
  group.userData.update = update;
  return { group, update };
}
