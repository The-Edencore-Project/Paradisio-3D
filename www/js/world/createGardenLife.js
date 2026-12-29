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

  // ======================================================================
  // 4. Coastal water detail (G12 + G13)
  //    - surf:  big pale tapers on the deep water just outside the shallow halo
  //    - small turquoise ripples on the dark blue sea (they echo the halo colour)
  //    - small dark blue ripples on the turquoise halo (they echo the deep sea)
  //    The two small sets follow the same coastline contour as the halo, so each
  //    colour leaks a little onto the other side and the hard edge softens.
  // ======================================================================
  const coast = gardenWorld.coast.polygon;
  const coastCurve = (() => {
    const cn = coast.length;
    const cum = new Float32Array(cn + 1);
    let ccx = 0, ccz = 0;
    for (let i = 0; i < cn; i++) {
      const a = coast[i], b = coast[(i + 1) % cn];
      cum[i + 1] = cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]);
      ccx += a[0]; ccz += a[1];
    }
    ccx /= cn; ccz /= cn;
    const total = cum[cn];
    return {
      total,
      at(s, out) {
        let lo = 0, hi = cn - 1;
        while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid - 1; }
        const a = coast[lo], b = coast[(lo + 1) % cn];
        const d = cum[lo + 1] - cum[lo] || 1;
        const t = (s - cum[lo]) / d;
        out.x = a[0] + (b[0] - a[0]) * t;
        out.z = a[1] + (b[1] - a[1]) * t;
        let tx = b[0] - a[0], tz = b[1] - a[1];
        const tl = Math.hypot(tx, tz) || 1;
        out.tx = tx / tl; out.tz = tz / tl;
        let nx = -out.tz, nz = out.tx;
        if ((out.x - ccx) * nx + (out.z - ccz) * nz < 0) { nx = -nx; nz = -nz; }   // outward, to sea
        out.nx = nx; out.nz = nz;
      }
    };
  })();

  // A cloud of tapered, slightly bowed flecks that follow the coast contour.
  // offMin/offSpan = distance seaward of the shore (m); offPow skews the spread.
  function buildFleckGeometry(count, offMin, offSpan, offPow, lenMin, lenSpan, wMin, wSpan, bowAmp, y) {
    const SEG = 5;
    const pos = [], idx = [];
    const p = { x: 0, z: 0, tx: 0, tz: 0, nx: 0, nz: 0 };
    for (let r = 0; r < count; r++) {
      coastCurve.at(rng() * coastCurve.total, p);
      const off = offMin + Math.pow(rng(), offPow) * offSpan;
      const bx = p.x + p.nx * off, bz = p.z + p.nz * off;
      const ang = Math.atan2(p.tx, p.tz) + (rng() - 0.5) * 0.5;
      const dx = Math.sin(ang), dz = Math.cos(ang);   // along the fleck
      const px = dz, pz = -dx;                         // across it
      const len = lenMin + rng() * lenSpan;
      const bow = (rng() - 0.5) * bowAmp;
      const w0 = wMin + rng() * wSpan;
      const base = pos.length / 3;
      for (let k = 0; k <= SEG; k++) {
        const t = k / SEG;
        const along = (t - 0.5) * len;
        const across = Math.sin(t * Math.PI) * bow;
        const taper = Math.pow(Math.sin(t * Math.PI), 0.7) * w0;   // tapers to a point at both ends
        const mx = bx + dx * along + px * across;
        const mz = bz + dz * along + pz * across;
        pos.push(mx + px * taper, y, mz + pz * taper);
        pos.push(mx - px * taper, y, mz - pz * taper);
      }
      for (let k = 0; k < SEG; k++) {
        const a = base + k * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    const nrm = new Float32Array(pos.length);
    for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
    geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    return geo;
  }

  function addFlecks(name, geo, mat) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = name;
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  }

  // surf — the big pale tapers stay: the Director says they read as breaking surf
  const surfMat = new THREE.MeshBasicMaterial({
    color: 0xeaf8ff, transparent: true, opacity: 0.50,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  addFlecks('Garden_Coast_Ripples',
    buildFleckGeometry(340, 172, 120, 1.0, 16, 24, 0.9, 1.4, 5, 0.16), surfMat);

  // small turquoise ripples on the dark blue sea — dense at the halo edge, thinning outward
  const turqMat = new THREE.MeshBasicMaterial({
    color: 0x35d6e2, transparent: true, opacity: 0.80, depthWrite: false, side: THREE.DoubleSide
  });
  addFlecks('Garden_Ripples_Turquoise',
    buildFleckGeometry(1000, 176, 300, 1.8, 5, 6, 0.4, 0.35, 2.0, 0.14), turqMat);

  // small dark blue ripples on the turquoise halo — dense toward the halo's outer edge
  const navyMat = new THREE.MeshBasicMaterial({
    color: 0x0b3552, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide
  });
  addFlecks('Garden_Ripples_Navy',
    buildFleckGeometry(1100, 6, 80, 0.7, 5, 6, 0.4, 0.35, 2.0, 0.13), navyMat);

  let rippleTime = 0;
  function update(dt) {
    rippleTime += dt;
    surfMat.opacity = 0.50 + 0.16 * Math.sin(rippleTime * 0.8);
    turqMat.opacity = 0.72 + 0.14 * Math.sin(rippleTime * 1.1 + 1.3);
    navyMat.opacity = 0.62 + 0.14 * Math.sin(rippleTime * 1.1 + 2.9);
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
