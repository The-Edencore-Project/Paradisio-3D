import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';
import { transformGeo, paintGeo, mergeGeos } from './mergeGeometry.js';

const B = COCKPIT.buildings;
const R = COCKPIT.roads;
const PV = COCKPIT.pavement;

function effectiveHalfWidth(road) {
  const roadHalf = (R.widths[road.type] || road.width) / 2;
  const kerb = PV.kerbWidth || 0;
  const pave = PV.widths[road.type] || 0;
  return roadHalf + kerb + pave;
}

function sampleRoads(worldData) {
  return worldData.roads.map((road) => {
    const points = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(points, Boolean(road.closed), 'centripetal');
    const segments = road.closed ? Math.max(40, points.length * 8) : Math.max(20, points.length * 8);
    const pts = curve.getPoints(segments).map((v) => ({ x: v.x, z: v.z }));
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    return { pts, minX, maxX, minZ, maxZ, halfWidth: effectiveHalfWidth(road) };
  });
}

function distToSegmentSq(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq === 0) {
    const ex = px - ax, ez = pz - az;
    return ex * ex + ez * ez;
  }
  let t = ((px - ax) * dx + (pz - az) * dz) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx, cz = az + t * dz;
  const ex = px - cx, ez = pz - cz;
  return ex * ex + ez * ez;
}

function roadEdgeClearance(x, z, roadSamples) {
  let min = Infinity;
  for (const road of roadSamples) {
    const margin = 400;
    if (x < road.minX - margin || x > road.maxX + margin || z < road.minZ - margin || z > road.maxZ + margin) continue;
    for (let i = 0; i < road.pts.length - 1; i++) {
      const a = road.pts[i], b = road.pts[i + 1];
      const d = Math.sqrt(distToSegmentSq(x, z, a.x, a.z, b.x, b.z)) - road.halfWidth;
if (d < min) min = d;
    }
  }
  return min;
}

function isInsidePark(x, z, parks) {
  return parks.some((park) => Math.hypot(x - park.centre.x, z - park.centre.z) < park.radius + 2);
}

function boxCorners(x, z, w, d, ry) {
  const cos = Math.cos(ry), sin = Math.sin(ry);
  const hw = w / 2, hd = d / 2;
  return [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]].map(([lx, lz]) => ({
    x: x + lx * cos + lz * sin,
    z: z - lx * sin + lz * cos
  }));
}

function makeGableGeometry() {
  const g = new THREE.BufferGeometry();
  const verts = new Float32Array([
    -0.5, 0, -0.5,  0.5, 0, -0.5,  0.5, 1, 0,
    -0.5, 0, -0.5,  0.5, 1, 0,    -0.5, 1, 0,
    -0.5, 1, 0,    0.5, 1, 0,     0.5, 0, 0.5,
    -0.5, 1, 0,    0.5, 0, 0.5,  -0.5, 0, 0.5,
    -0.5, 0, -0.5, -0.5, 1, 0,   -0.5, 0, 0.5,
     0.5, 0, -0.5,  0.5, 0, 0.5,  0.5, 1, 0
  ]);
  g.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  g.computeVertexNormals();
  return g;
}

function pickColor(palette) {
  return new THREE.Color(palette[(Math.random() * palette.length) | 0]);
}

function pickWindowStyle(o, litScale) {
  const r = Math.random();
  let color;
  let wf = 1.0;
  let hf = 1.0;

  if (r < 0.50) {
    color = pickColor(B.palettes.warmBright);
  } else if (r < 0.75) {
    color = pickColor(B.palettes.warmDim);
    wf = 0.82 + Math.random() * 0.12;
    hf = 0.80 + Math.random() * 0.15;
  } else if (r < 0.92) {
    color = new THREE.Color(Math.random() > 0.45 ? '#8ec8f2' : '#a9dcff');
    wf = 0.75 + Math.random() * 0.2;
    hf = 0.7 + Math.random() * 0.2;
  } else {
    color = new THREE.Color('#fff2d0');
  }

  return { color, wf, hf };
}

function localToWorld(x, z, ry, lx, lz) {
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  return { x: x + lx * cos + lz * sin, z: z - lx * sin + lz * cos };
}

function addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, o, opts = {}) {
  const litScale = B.windowLitScale ?? 1;
  const baseOffset = o.baseOffset ?? 1.5;
  const floors = Math.max(1, Math.floor((h - baseOffset) / o.floorH));
  const cos = Math.cos(ry), sin = Math.sin(ry);
const depth = 0.12;

  const occBase = opts.occupancy ?? (0.35 + Math.random() * 0.45);
  const forceFloorLit = opts.forceBottomFloors ?? 0;

  for (let f = 0; f < floors; f++) {
    const isBottom = f < forceFloorLit;
    const floorActive = isBottom || Math.random() < occBase;
    if (!floorActive) continue;

    const floorDensity = isBottom ? 0.75 : (0.35 + Math.random() * 0.55) * occBase;
    const cy = topY + baseOffset + (f + 0.5) * o.floorH;

    for (let side = 0; side < 4; side++) {
      const faceW = side < 2 ? w : d;
      const cols = Math.max(1, Math.floor(faceW / o.colSpacing));
      const spacing = faceW / cols;

      let runLit = Math.random() < 0.55;
      for (let c = 0; c < cols; c++) {
        if (c % 3 === 0) runLit = Math.random() < floorDensity;
        if (!runLit) continue;

        const localChance = Math.min(0.85, Math.max(0.08, o.litChance * litScale * 4.2 * floorDensity));
        if (Math.random() > localChance) continue;

        const off = -faceW / 2 + (c + 0.5) * spacing;
let lx, lz, sx, sz;

        if (side === 0) { lx = off; lz = d / 2 + 0.06; sx = o.winW; sz = depth; }
        else if (side === 1) { lx = off; lz = -d / 2 - 0.06; sx = o.winW; sz = depth; }
        else if (side === 2) { lx = w / 2 + 0.06; lz = off; sx = depth; sz = o.winW; }
        else { lx = -w / 2 - 0.06; lz = off; sx = depth; sz = o.winW; }

        const style = pickWindowStyle(o, litScale);
        const wx = x + lx * cos + lz * sin;
        const wz = z - lx * sin + lz * cos;

        const scaledWinW = (side >= 2 ? o.winH * style.hf : o.winW * style.wf);
        const scaledWinH = (side >= 2 ? o.winW * style.wf : o.winH * style.hf);

        if (side < 2) {
          windowItems.push({ x: wx, y: cy, z: wz, sx: scaledWinW, sy: scaledWinH, sz, ry, color: style.color });
        } else {
          windowItems.push({ x: wx, y: cy, z: wz, sx, sy: scaledWinH, sz: scaledWinW, ry, color: style.color });
        }
      }
    }
  }
}

function addRibbonWindows(windowItems, x, z, topY, w, d, h, ry, o, palette = B.palettes.cool) {
const litScale = B.windowLitScale ?? 1;
  const cos = Math.cos(ry), sin = Math.sin(ry);
  const podium = o.podium ?? 8;
  const crown = o.crown ?? 5;
  const shaftH = h - podium - crown;
  if (shaftH <= 0) return;

  const floors = Math.max(1, Math.floor(shaftH / o.floorH));
  const bandH = o.bandH ?? 1.6;
  const bd = 0.18;
  const y0 = topY + podium;
  const occBase = 0.35 + Math.random() * 0.45;

  for (let f = 0; f < floors; f++) {
    if (Math.random() > occBase) continue;
    if (Math.random() > Math.min(0.85, o.floorLitChance * litScale * 4.5)) continue;

    const cy = y0 + (f + 0.5) * o.floorH;
    const r = Math.random();
    let color;
    if (r < 0.45) color = pickColor(palette);
    else if (r < 0.72) color = pickColor(B.palettes.warmDim);
    else if (r < 0.90) color = new THREE.Color('#9cc9e8');
    else color = new THREE.Color('#ffe8b8');

    const widthFactor = 0.85 + Math.random() * 0.1;

    const faces = [
      { lx: 0, lz: d / 2 + 0.1, sx: w * widthFactor, sz: bd },
{ lx: 0, lz: -d / 2 - 0.1, sx: w * widthFactor, sz: bd },
      { lx: w / 2 + 0.1, lz: 0, sx: bd, sz: d * widthFactor },
      { lx: -w / 2 - 0.1, lz: 0, sx: bd, sz: d * widthFactor }
    ];
    for (const face of faces) {
      const wx = x + face.lx * cos + face.lz * sin;
      const wz = z - face.lx * sin + face.lz * cos;
      windowItems.push({ x: wx, y: cy, z: wz, sx: face.sx, sy: bandH, sz: face.sz, ry, color });
    }
  }
}

function addTerraceWindows(windowItems, unit, topY) {
  const litScale = B.windowLitScale ?? 1;
  const ry = unit.ry;
  const cos = Math.cos(ry), sin = Math.sin(ry);
  const w = unit.w, d = unit.d;
  const fH = (unit.h - 0.6) / 2;
  const winH = Math.min(1.5, fH * 0.5);
  const occ = 0.30 + Math.random() * 0.45;

  for (let f = 0; f < 2; f++) {
    if (Math.random() > occ) continue;
    const cy = topY + 0.6 + (f + 0.5) * fH;
    for (const lx of [-w * 0.24, w * 0.24]) {
      if (Math.random() > Math.min(0.85, B.homeFrontLit * litScale * 4.0)) continue;
const lz = -d / 2 - 0.06;
      const wx = unit.x + lx * cos + lz * sin;
      const wz = unit.z - lx * sin + lz * cos;
      const style = pickWindowStyle({}, litScale);
      windowItems.push({
        x: wx, y: cy, z: wz,
        sx: 1.2 * style.wf, sy: winH * style.hf, sz: 0.12,
        ry, color: style.color
      });
    }
    if (Math.random() < Math.min(0.8, B.homeBackLit * litScale * 3.5)) {
      const lx = (Math.random() - 0.5) * w * 0.35;
      const lz = d / 2 + 0.06;
      const wx = unit.x + lx * cos + lz * sin;
      const wz = unit.z - lx * sin + lz * cos;
      const style = pickWindowStyle({}, litScale);
      windowItems.push({
        x: wx, y: cy, z: wz,
        sx: 1.2 * style.wf, sy: winH * style.hf, sz: 0.12,
        ry, color: style.color
      });
    }
  }
}

function addTowerCap(buildingItems, x, z, w, d, h, ry, topY, variant = 0) {
  const dark = new THREE.Color('#1f2229');
  const mid = new THREE.Color('#2a2d35');

  if (variant === 0) {
    buildingItems.push({ x, z, w: w + 0.8, h: 1.5, d: d + 0.8, ry, color: dark, kind: 'detail', baseY: topY + h - 0.9 });
buildingItems.push({ x, z, w: w * 0.42, h: 3.2, d: d * 0.42, ry, color: mid, kind: 'detail', baseY: topY + h + 0.6 });
  } else if (variant === 1) {
    buildingItems.push({ x, z, w: w * 0.76, h: 7.5, d: d * 0.76, ry, color: mid, kind: 'detail', baseY: topY + h });
    buildingItems.push({ x, z, w: w * 0.48, h: 5.2, d: d * 0.48, ry, color: dark, kind: 'detail', baseY: topY + h + 7.5 });
  } else if (variant === 2) {
    buildingItems.push({ x, z, w: w * 0.85, h: 1.2, d: d * 0.85, ry, color: dark, kind: 'detail', baseY: topY + h });
    const wx = x + Math.cos(ry) * (w * 0.22);
    const wz = z - Math.sin(ry) * (w * 0.22);
    buildingItems.push({ x: wx, z: wz, w: w * 0.28, h: 4.8, d: d * 0.28, ry, color: mid, kind: 'detail', baseY: topY + h + 1.2 });
  } else {
    buildingItems.push({ x, z, w: w + 0.4, h: 1.0, d: d + 0.4, ry, color: dark, kind: 'detail', baseY: topY + h - 0.5 });
    buildingItems.push({ x, z, w: w * 0.30, h: 5.0, d: d * 0.30, ry, color: mid, kind: 'detail', baseY: topY + h + 0.5 });
}
}

function addSignatureCrown(buildingItems, windowItems, beaconItems, x, z, w, d, h, ry, topY) {
  const c = B.signatureCrown;
  const cw = w * c.widthFactor;
  const cd = d * c.widthFactor;
  const ch = c.heightMin + Math.random() * c.heightRange;
  const dark = new THREE.Color('#181b22');

  buildingItems.push({ x, z, w: cw, h: ch, d: cd, ry, color: dark, kind: 'detail', baseY: topY + h });

  const cos = Math.cos(ry), sin = Math.sin(ry);
  const bandH = c.bandH;
  const bandY = topY + h + ch - bandH * 0.5 - 0.8;
  const color = new THREE.Color('#ffe2a8');

  const faces = [
    { lx: 0, lz: cd / 2 + 0.15, sx: cw * 0.92, sz: 0.3 },
    { lx: 0, lz: -cd / 2 - 0.15, sx: cw * 0.92, sz: 0.3 },
    { lx: cw / 2 + 0.15, lz: 0, sx: 0.3, sz: cd * 0.92 },
    { lx: -cw / 2 - 0.15, lz: 0, sx: 0.3, sz: cd * 0.92 }
  ];
  for (const face of faces) {
    const wx = x + face.lx * cos + face.lz * sin;
    const wz = z - face.lx * sin + face.lz * cos;
    windowItems.push({ x: wx, y: bandY, z: wz, sx: face.sx, sy: bandH, sz: face.sz, ry, color });
}

  beaconItems.push({ x, y: topY + h + ch + 0.6, z, scale: 0.6, color: '#ff3344' });
}

function addCivicLandmark(ctx, item, spot) {
  const { group, topY, windowItems, roofItems, groundItems, beaconItems } = ctx;
  const x = spot.x, z = spot.z, ry = item.ry || 0;
  const parts = [];
  const p = (geo, color, opts = {}) => parts.push(paintGeo(transformGeo(geo, opts), color));

  const signBox = (lx, ly, lz, sx, sy, sz, color) => {
    const w = localToWorld(x, z, ry, lx, lz);
    windowItems.push({ x: w.x, y: topY + ly, z: w.z, sx, sy, sz, ry, color: new THREE.Color(color) });
  };
  const beacon = (lx, ly, lz, scale, color) => {
    const w = localToWorld(x, z, ry, lx, lz);
    beaconItems.push({ x: w.x, y: topY + ly, z: w.z, scale, color });
  };
  const roof = (lx, ly, lz, w, h, d, color) => {
    const ww = localToWorld(x, z, ry, lx, lz);
    roofItems.push({ x: ww.x, y: topY + ly, z: ww.z, w, h, d, ry, color: new THREE.Color(color) });
  };
  const ground = (lx, ly, lz, sx, sy, sz, color) => {
const w = localToWorld(x, z, ry, lx, lz);
    groundItems.push({ x: w.x, y: topY + ly, z: w.z, sx, sy, sz, ry, color: new THREE.Color(color) });
  };

  switch (item.id) {
    case 'police_precinct': {
      const w = 40, d = 24, h = 12;
      p(new THREE.BoxGeometry(w, h, d), '#2b3545', { y: h / 2 });
      p(new THREE.BoxGeometry(w + 1, 1, d + 1), '#1a202c', { y: h + 0.5 });
      p(new THREE.BoxGeometry(12, 0.6, 4), '#3a4658', { y: 4.4, z: d / 2 + 2 });
      signBox(0, 9.6, d / 2 + 0.3, 14, 1.4, 0.4, '#38bdf8');
      addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, { floorH: 3.2, colSpacing: 4.4, winW: 1.8, winH: 1.5, litChance: 0.30, baseOffset: 0.9 }, { occupancy: 0.7, forceBottomFloors: 1 });
      beacon(0, h + 2, 0, 0.5, '#ff3344');
      break;
    }
    case 'city_hall': {
      const w = 44, d = 30, h = 16;
      p(new THREE.BoxGeometry(w, h, d), '#5b5c64', { y: h / 2 });
      p(new THREE.BoxGeometry(w + 2, 1, d + 2), '#43444c', { y: h + 0.5 });
      p(new THREE.BoxGeometry(26, 1, 8), '#6b6c75', { y: 0.5, z: d / 2 + 4 });
for (const cx of [-10, -3.3, 3.3, 10]) {
        p(new THREE.BoxGeometry(1, 9, 1), '#cfd4e0', { x: cx, y: 5.5, z: d / 2 + 4 });
      }
      p(new THREE.BoxGeometry(12, 14, 12), '#5b5c64', { y: h + 7 });
      p(new THREE.BoxGeometry(13, 1, 13), '#43444c', { y: h + 14.5 });
      signBox(0, h + 9, 6.3, 4, 4, 0.4, '#ffd166');
      addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, { floorH: 3.8, colSpacing: 5.0, winW: 2.2, winH: 2.4, litChance: 0.30, baseOffset: 1.0 }, { occupancy: 0.55 });
      beacon(0, h + 16, 0, 0.5, '#ffd166');
      break;
    }
    case 'hospital': {
      const w = 46, d = 28, h = 22;
      p(new THREE.BoxGeometry(w, h, d), '#b8bec6', { y: h / 2 });
      p(new THREE.BoxGeometry(24, 14, 18), '#a6adb6', { x: -30, y: 7 });
      p(new THREE.BoxGeometry(w + 1, 1, d + 1), '#7c858f', { y: h + 0.5 });
      signBox(0, h - 2, d / 2 + 0.3, 16, 1.6, 0.4, '#ff4b6b');
      addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, { floorH: 3.2, colSpacing: 4.5, winW: 2.0, winH: 1.8, litChance: 0.40, baseOffset: 0.9 }, { occupancy: 0.75, forceBottomFloors: 1 });
beacon(0, h + 1.8, 0, 0.6, '#ff5566');
      break;
    }
    case 'church': {
      const w = 16, d = 34, h = 12;
      p(new THREE.BoxGeometry(w, h, d), '#59555e', { y: h / 2 });
      p(new THREE.BoxGeometry(8, 22, 8), '#59555e', { y: 11, z: -19 });
      p(new THREE.ConeGeometry(4.5, 16, 8), '#38363c', { y: 30, z: -19 });
      p(new THREE.BoxGeometry(0.4, 3, 0.4), '#ffd166', { y: 39.5, z: -19 });
      roof(0, h, 0, 17, 5, 35, '#38363c');
      addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, { floorH: 6.0, colSpacing: 6.0, winW: 1.3, winH: 4.2, litChance: 0.40, baseOffset: 2.5 }, { occupancy: 0.7 });
      beacon(0, 38.5, -19, 0.4, '#ff3344');
      break;
    }
    case 'school_north':
    case 'school_south': {
      const w = 36, d = 22, h = 10;
      p(new THREE.BoxGeometry(w, h, d), '#4e5562', { y: h / 2 });
      p(new THREE.BoxGeometry(18, 7, 14), '#424955', { x: 24, y: 3.5, z: 2 });
      p(new THREE.BoxGeometry(0.3, 9, 0.3), '#cfd4e0', { x: 16, y: 4.5, z: -8 });
ground(0, 0.14, 24, 26, 0.1, 16, '#46484f');
      addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, { floorH: 3.4, colSpacing: 4.2, winW: 2.0, winH: 1.6, litChance: 0.24, baseOffset: 0.9 }, { occupancy: 0.45 });
      beacon(16, 9.8, -8, 0.3, '#ffd166');
      break;
    }
    case 'fire_station': {
      const w = 26, d = 18, h = 9;
      p(new THREE.BoxGeometry(w, h, d), '#6a3b36', { y: h / 2 });
      p(new THREE.BoxGeometry(8, 16, 8), '#572f2b', { x: 15, y: 8, z: -2 });
      for (const bx of [-8, 0, 8]) signBox(bx, 3.5, d / 2 + 0.2, 6, 6, 0.3, '#ff7a4d');
      addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, { floorH: 3.2, colSpacing: 5.0, winW: 1.6, winH: 1.4, litChance: 0.24, baseOffset: 0.9 }, { occupancy: 0.65, forceBottomFloors: 1 });
      beacon(15, 16.6, -2, 0.35, '#ff3344');
      break;
    }
    case 'museum': {
      const w = 40, d = 26, h = 14;
      p(new THREE.BoxGeometry(w, h, d), '#4d5663', { y: h / 2 });
      p(new THREE.BoxGeometry(w + 4, 0.8, d + 4), '#363d47', { y: h + 0.4 });
for (const cx of [-12, -4, 4, 12]) {
        p(new THREE.BoxGeometry(1, 10, 1), '#b8c2d6', { x: cx, y: 5, z: d / 2 + 1.5 });
      }
      signBox(0, 5, d / 2 + 0.3, 28, 7, 0.4, '#7fd7ff');
      addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, { floorH: 3.5, colSpacing: 5.5, winW: 2.0, winH: 2.0, litChance: 0.27, baseOffset: 1.2 }, { occupancy: 0.5, forceBottomFloors: 1 });
      break;
    }
    case 'ferry_terminal': {
      const w = 46, d = 20, h = 12;
      p(new THREE.BoxGeometry(w, h, d), '#46505e', { y: h / 2 });
      p(new THREE.BoxGeometry(w + 4, 1, d + 6), '#303742', { y: h + 0.6 });
      p(new THREE.BoxGeometry(18, 2, 10), '#525a68', { y: 1, z: -15 });
      signBox(0, h - 2, d / 2 + 0.3, 20, 1.4, 0.4, '#38bdf8');
      addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, { floorH: 3.6, colSpacing: 5.5, winW: 2.6, winH: 2.2, litChance: 0.37, baseOffset: 0.8 }, { occupancy: 0.7, forceBottomFloors: 1 });
      beacon(0, h + 1.6, 0, 0.45, '#38bdf8');
      break;
}
    case 'lighthouse': {
      p(new THREE.CylinderGeometry(8, 10, 1.5, 10), '#3a3d42', { y: 0.75 });
      p(new THREE.CylinderGeometry(3.2, 4.6, 20, 10), '#c9c2b4', { y: 11.5 });
      p(new THREE.CylinderGeometry(4.0, 4.0, 1.0, 10), '#3a3d42', { y: 22 });
      p(new THREE.CylinderGeometry(2.4, 2.4, 3.2, 8), '#3a3d42', { y: 24.6 });
      p(new THREE.ConeGeometry(3.4, 2.8, 8), '#3a3d42', { y: 27.6 });
      beacon(0, 24.8, 0, 1.5, '#ffe9a8');
      beacon(0, 29, 0, 0.35, '#ff3344');
      break;
    }
  }

  const merged = mergeGeos(parts);
  const geo = transformGeo(merged, { x, y: topY, z, ry });
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = `Civic_${item.id}`;
  mesh.receiveShadow = true;
  group.add(mesh);
}

export function createBuildings(worldData, topY) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Buildings';

  const roadSamples = sampleRoads(worldData);
  const parks = worldData.parks || [];
const islandRadius = worldData.island.radiusX;
  const maxIslandRadius = islandRadius - B.maxIslandRadiusMargin;

  const placed = [];
  const buildingItems = [];
  const windowItems = [];
  const roofItems = [];
  const groundItems = [];
  const beaconItems = [];

  const downtown = worldData.districts.find((d) => d.id === 'downtown');
  const dcx = downtown ? downtown.centre.x : 0;
  const dcz = downtown ? downtown.centre.z : 0;

  function reserveSpot(x, z, r) {
    const offsets = [
      [0, 0], [r + 8, 0], [-(r + 8), 0], [0, r + 8], [0, -(r + 8)],
      [r + 8, r + 8], [-(r + 8), -(r + 8)], [r + 8, -(r + 8)], [-(r + 8), r + 8]
    ];
    for (const [ox, oz] of offsets) {
      const px = x + ox, pz = z + oz;
      if (Math.hypot(px, pz) > maxIslandRadius - 30) continue;
      if (isInsidePark(px, pz, parks)) continue;
      if (roadEdgeClearance(px, pz, roadSamples) < 8) continue;
      if (placed.some((q) => Math.hypot(px - q.x, pz - q.z) < q.r + r)) continue;
      placed.push({ x: px, z: pz, r });
return { x: px, z: pz };
    }
    return null;
  }

  {
    const w = B.spireWidth, d = B.spireDepth, h = B.spireHeight;
    const x = dcx + B.spireOffsetX, z = dcz + B.spireOffsetZ;
    const lift = B.spireLift ?? 0;

    // The spire stands over the downtown crossroads. Instead of blocking it,
    // the tower is raised on four corner piers with a deep transfer slab:
    // an open undercroft, so the crossroads runs clean beneath it and the
    // tower appears to float above the traffic.
    if (lift > 0) {
      const slabH = B.spireSlabHeight ?? 4.0;
      const slabPad = B.spireSlabPad ?? 8.0;
      const pier = B.spirePierSize ?? 7.0;
      const pierCentre = w / 2 - (B.spirePierEdgeInset ?? 1.5) - pier / 2;
      const pierColor = new THREE.Color('#232833');
      const slabColor = new THREE.Color('#1d2129');

      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          buildingItems.push({
            x: x + sx * pierCentre,
            z: z + sz * pierCentre,
            w: pier, h: lift - slabH, d: pier,
            ry: 0, color: pierColor, kind: 'detail'
          });
        }
      }

      buildingItems.push({
        x, z, w: w + slabPad, h: slabH, d: d + slabPad,
        ry: 0, color: slabColor, kind: 'detail', baseY: topY + lift - slabH
      });

      // warm lobby light washing the underside edge of the slab
      const bandH = 1.5;
      const bandY = topY + lift - slabH - bandH / 2 - 0.1;
      const bandColor = new THREE.Color('#ffd9a0');
      const half = (w + slabPad) / 2;
      for (const [lx, lz, bsx, bsz] of [
        [0, half + 0.15, w + slabPad - 6, 0.3],
        [0, -half - 0.15, w + slabPad - 6, 0.3],
        [half + 0.15, 0, 0.3, d + slabPad - 6],
        [-half - 0.15, 0, 0.3, d + slabPad - 6]
      ]) {
        windowItems.push({ x: x + lx, y: bandY, z: z + lz, sx: bsx, sy: bandH, sz: bsz, ry: 0, color: bandColor });
      }
    }

    const baseTop = topY + lift;

    buildingItems.push({ x, z, w, h, d, ry: 0, color: new THREE.Color('#2c313c'), kind: 'tower', baseY: baseTop });
    placed.push({ x, z, r: Math.max(w, d) / 2 + 10 });

    addPunchedWindows(windowItems, x, z, baseTop, w, d, h, 0, B.signatureWindow, { occupancy: 0.45 });
    addTowerCap(buildingItems, x, z, w, d, h, 0, baseTop, 1);

    const spireMat = new THREE.MeshLambertMaterial({ color: '#222630' });
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.7, 46, 8), spireMat);
    mast.position.set(x, baseTop + h + B.towerCapExtra + 23, z);
    group.add(mast);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(1.6, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#ff3344' })
    );
    beacon.position.set(x, baseTop + h + B.towerCapExtra + 47.5, z);
    group.add(beacon);
  }

  function placeAlongRoads(cfg) {
const roadSet = cfg.roadIds ? new Set(cfg.roadIds) : null;
    const useFilter = typeof cfg.roadFilter === 'function';
    let placedCount = 0;
    const fallback = cfg.fallbackStep;
    const gap = cfg.gap;

    for (const road of worldData.roads) {
      if (placedCount >= cfg.count) break;
      if (useFilter) {
        if (!cfg.roadFilter(road)) continue;
      } else if (roadSet) {
        if (!roadSet.has(road.id)) continue;
      }

      const curve = new THREE.CatmullRomCurve3(road.points.map((p) => new THREE.Vector3(p.x, 0, p.z)), Boolean(road.closed), 'centripetal');
      const len = curve.getLength();
      if (len < 60) continue;

      const states = [
        { side: 1, dd: fallback * 0.5, done: false },
        { side: -1, dd: fallback * 1.15, done: false }
      ];

      let safety = 0;
      while (placedCount < cfg.count && safety < 1400) {
        safety++;
        let anyActive = false;

        for (const st of states) {
          if (placedCount >= cfg.count) break;
if (st.done) continue;
          if (st.dd >= len - 16) { st.done = true; continue; }
          anyActive = true;

          const t = st.dd / len;
          const p = curve.getPointAt(t);
          const tan = curve.getTangentAt(t);
          const nx = -tan.z, nz = tan.x;

          const res = cfg.build(road, st.side, p, tan, nx, nz);
          if (res && res.ok) {
            placedCount++;
            st.dd += res.width + gap + Math.random() * 6;
          } else {
            st.dd += fallback;
          }
          if (st.dd >= len - 16) st.done = true;
        }

        if (!anyActive) break;
      }
    }
    return placedCount;
  }

  function placeTowerSet(cfg) {
    return placeAlongRoads({
      roadIds: cfg.roadIds,
      count: cfg.count,
      fallbackStep: B.towerFallbackStep,
      gap: B.towerGap,
      build: (road, side, p, tan, nx, nz) => {
        const w = cfg.minW + Math.random() * cfg.wRange;
        const dpt = cfg.minD + Math.random() * cfg.dRange;
const h = cfg.minH + Math.random() * cfg.hRange;
        const effHalf = effectiveHalfWidth(road);
        const offset = effHalf + B.towerSetback + dpt / 2;
        const x = p.x + nx * side * offset;
        const z = p.z + nz * side * offset;
        const ry = Math.atan2(-tan.z, tan.x);
        const maxHalf = Math.max(w, dpt) / 2;
        const rCol = Math.min(w, dpt) / 2 + 3.0;

        if (Math.hypot(x, z) > maxIslandRadius - 25) return null;
        if (isInsidePark(x, z, parks)) return null;

        let blocked = false;
        for (const q of placed) {
          const dist = Math.hypot(x - q.x, z - q.z);
          if (q.isTower) {
            if (dist < q.rt + rCol + 12) { blocked = true; break; }
          } else {
            if (dist < q.r + maxHalf + 14) { blocked = true; break; }
          }
        }
        if (blocked) return null;

        for (const c of boxCorners(x, z, w, dpt, ry)) {
          if (Math.hypot(c.x, c.z) > maxIslandRadius - 12) return null;
          if (roadEdgeClearance(c.x, c.z, roadSamples) < B.towerCornerClearance) return null;
}

        placed.push({ x, z, r: maxHalf, rt: rCol, isTower: true });

        let hue, sat, light;
        if (cfg.palette === 'warmDim' || cfg.palette === 'mixed') {
          hue = 0.07 + Math.random() * 0.04;
          sat = 0.12 + Math.random() * 0.08;
          light = 0.20 + Math.random() * 0.08;
        } else if (cfg.palette === 'cool') {
          hue = 0.58 + Math.random() * 0.04;
          sat = 0.08 + Math.random() * 0.06;
          light = 0.18 + Math.random() * 0.08;
        } else {
          hue = 0.08 + Math.random() * 0.05;
          sat = 0.10 + Math.random() * 0.08;
          light = 0.20 + Math.random() * 0.08;
        }
        const color = new THREE.Color().setHSL(hue, sat, light);
        buildingItems.push({ x, z, w, h, d: dpt, ry, color, kind: 'tower' });

        const palette = B.palettes[cfg.palette];
        const doRibbon = cfg.ribbonChance && Math.random() < cfg.ribbonChance;

        if (doRibbon) {
          addPunchedWindows(windowItems, x, z, topY, w, dpt, cfg.podiumH ?? 6.4, ry, B.podium, { forceBottomFloors: 1 });
addRibbonWindows(windowItems, x, z, topY, w, dpt, h, ry, cfg.ribbon, palette);
        } else {
          addPunchedWindows(windowItems, x, z, topY, w, dpt, h, ry, cfg.window, {
            occupancy: 0.35 + Math.random() * 0.35,
            forceBottomFloors: 1
          });
        }

        if (cfg.signature) {
          addSignatureCrown(buildingItems, windowItems, beaconItems, x, z, w, dpt, h, ry, topY);
        } else {
          const variant = (Math.random() * 4) | 0;
          addTowerCap(buildingItems, x, z, w, dpt, h, ry, topY, variant);

          if (h > 110 && Math.random() < 0.45) {
            buildingItems.push({
              x, z,
              w: w * 0.68, h: 14 + Math.random() * 16, d: dpt * 0.68,
              ry, color: new THREE.Color().setHSL(hue, sat, light * 0.92),
              kind: 'tower', baseY: topY + h
            });
          }
        }

        if (B.towerPlinth) {
          groundItems.push({
            x, z,
            y: topY + B.towerPlinth.height / 2,
sx: w + B.towerPlinth.pad * 2,
            sy: B.towerPlinth.height,
            sz: dpt + B.towerPlinth.pad * 2,
            ry,
            color: B.towerPlinth.color
          });
        }

        return { ok: true, width: w };
      }
    });
  }

  placeTowerSet({
    roadIds: B.signatureRoadIds,
    count: B.signatureCount,
    minW: B.signatureMinW, wRange: B.signatureWRange,
    minD: B.signatureMinD, dRange: B.signatureDRange,
    minH: B.signatureMinH, hRange: B.signatureHRange,
    window: B.signatureWindow,
    palette: 'mixed',
    signature: true
  });

  placeTowerSet({
    roadIds: B.financialRoadIds,
    count: B.financialCount,
    minW: B.financialMinW, wRange: B.financialWRange,
    minD: B.financialMinD, dRange: B.financialDRange,
    minH: B.financialMinH, hRange: B.financialHRange,
    window: B.financialWindow,
    ribbonChance: B.financialRibbonChance,
    ribbon: B.financialRibbon,
    podiumH: B.financialRibbon.podium,
    palette: 'cool'
  });
placeTowerSet({
    roadIds: B.luxuryRoadIds,
    count: B.luxuryCount,
    minW: B.luxuryMinW, wRange: B.luxuryWRange,
    minD: B.luxuryMinD, dRange: B.luxuryDRange,
    minH: B.luxuryMinH, hRange: B.luxuryHRange,
    window: B.luxuryWindow,
    palette: 'warmDim'
  });

  placeAlongRoads({
    roadIds: B.hotelRoadIds,
    count: B.hotelCount,
    fallbackStep: B.hotelFallbackStep,
    gap: B.hotelGap,
    build: (road, side, p, tan, nx, nz) => {
      const w = B.hotelMinW + Math.random() * B.hotelWRange;
      const dpt = B.hotelMinD + Math.random() * B.hotelDRange;
      const h = B.hotelMinH + Math.random() * B.hotelHRange;
      const effHalf = effectiveHalfWidth(road);
      const offset = effHalf + B.hotelSetback + dpt / 2;
      const x = p.x + nx * side * offset;
      const z = p.z + nz * side * offset;
      const ry = Math.atan2(-tan.z, tan.x);
      const rCol = Math.max(w, dpt) / 2;

      if (Math.hypot(x, z) > maxIslandRadius - 25) return null;
      if (isInsidePark(x, z, parks)) return null;
if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + rCol + 10)) return null;

      for (const c of boxCorners(x, z, w, dpt, ry)) {
        if (Math.hypot(c.x, c.z) > maxIslandRadius - 12) return null;
        if (roadEdgeClearance(c.x, c.z, roadSamples) < 4) return null;
      }

      placed.push({ x, z, r: rCol });

      const color = new THREE.Color().setHSL(0.09 + Math.random() * 0.03, 0.16, 0.24 + Math.random() * 0.08);
      buildingItems.push({ x, z, w, h, d: dpt, ry, color, kind: 'hotel' });

      addPunchedWindows(windowItems, x, z, topY, w, dpt, B.hotelLobbyH, ry, B.hotelLobby, { forceBottomFloors: 1, occupancy: 0.8 });
      addPunchedWindows(windowItems, x, z, topY, w, dpt, h, ry, B.hotelWindow, { occupancy: 0.45 + Math.random() * 0.25 });

      if (B.hotelPlinth) {
        groundItems.push({
          x, z,
          y: topY + B.hotelPlinth.height / 2,
          sx: w + B.hotelPlinth.pad * 2,
          sy: B.hotelPlinth.height,
          sz: dpt + B.hotelPlinth.pad * 2,
ry,
          color: B.hotelPlinth.color
        });
      }

      buildingItems.push({
        x, z,
        w: w * 0.45, h: 3.4, d: dpt * 0.45,
        ry, color: new THREE.Color('#383a40'),
        kind: 'detail', baseY: topY + h
      });

      return { ok: true, width: w };
    }
  });

  placeAlongRoads({
    roadIds: B.apartmentRoadIds,
    count: B.apartmentCount,
    fallbackStep: B.apartmentFallbackStep,
    gap: B.apartmentGap,
    build: (road, side, p, tan, nx, nz) => {
      const w = B.apartmentMinW + Math.random() * B.apartmentWRange;
      const dpt = B.apartmentMinD + Math.random() * B.apartmentDRange;
      const h = B.apartmentMinH + Math.random() * B.apartmentHRange;
      const effHalf = effectiveHalfWidth(road);
      const offset = effHalf + B.apartmentSetback + dpt / 2;
      const x = p.x + nx * side * offset;
      const z = p.z + nz * side * offset;
      const ry = Math.atan2(-tan.z, tan.x);
      const rCol = Math.max(w, dpt) / 2;

      if (Math.hypot(x, z) > maxIslandRadius - 25) return null;
if (Math.hypot(x - dcx, z - dcz) < B.apartmentDowntownExclusion) return null;
      if (isInsidePark(x, z, parks)) return null;
      if (roadEdgeClearance(x, z, roadSamples) < B.apartmentClearance) return null;
      if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + rCol + 10)) return null;

      for (const c of boxCorners(x, z, w, dpt, ry)) {
        if (Math.hypot(c.x, c.z) > maxIslandRadius - 12) return null;
        if (roadEdgeClearance(c.x, c.z, roadSamples) < (B.apartmentCornerClearance ?? 4.0)) return null;
      }

      placed.push({ x, z, r: rCol });

      const color = new THREE.Color().setHSL(0.06 + Math.random() * 0.04, 0.16, 0.22 + Math.random() * 0.08);
      buildingItems.push({ x, z, w, h, d: dpt, ry, color, kind: 'apartment' });

      addPunchedWindows(windowItems, x, z, topY, w, dpt, h, ry, B.apartmentWindow, { occupancy: 0.40 + Math.random() * 0.30 });

      if (Math.random() < 0.5) {
        buildingItems.push({
          x, z, w: w * 0.55, h: 2.8, d: dpt * 0.55,
ry, color: new THREE.Color('#35373d'), kind: 'detail', baseY: topY + h
        });
      } else {
        addTowerCap(buildingItems, x, z, w, dpt, h, ry, topY, 2);
      }

      return { ok: true, width: w };
    }
  });

  const northDistrict = worldData.districts.find((d) => d.id === B.houseDistrictId);
  if (northDistrict) {
    const houseRoadTypes = new Set(B.houseRoadTypes || []);
    placeAlongRoads({
      roadFilter: (road) => houseRoadTypes.has(road.type),
      count: B.houseCount,
      fallbackStep: B.houseFallbackStep,
      gap: B.houseGap,
      build: (road, side, p, tan, nx, nz) => {
        const w = B.houseMinW + Math.random() * B.houseWRange;
        const dpt = B.houseMinD + Math.random() * B.houseDRange;
        const h = B.houseMinH + Math.random() * B.houseHRange;
        const roofH = B.houseRoofMin + Math.random() * B.houseRoofRange;
        const pad = B.houseGardenPad;
        const effHalf = effectiveHalfWidth(road);
        const offset = effHalf + (B.houseSetback ?? 12) + dpt / 2;
const x = p.x + nx * side * offset;
        const z = p.z + nz * side * offset;

        const distN = Math.hypot(x - northDistrict.centre.x, z - northDistrict.centre.z);
        if (distN > northDistrict.radius * (B.houseDistrictRadiusFactor ?? 0.95)) return null;
        if (Math.hypot(x, z) > maxIslandRadius) return null;
        if (isInsidePark(x, z, parks)) return null;
        if (roadEdgeClearance(x, z, roadSamples) < B.houseClearance) return null;

        const r = Math.max(w + pad * 2, dpt + pad * 2) / 2;
        if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + r)) return null;

        const ry = Math.atan2(-tan.z, tan.x);
        placed.push({ x, z, r });

        buildingItems.push({
          x, z, w, h, d: dpt, ry,
          color: new THREE.Color().setHSL(0.06 + Math.random() * 0.05, 0.14, 0.20 + Math.random() * 0.08),
          kind: 'house'
        });
        roofItems.push({
          x, y: topY + h, z, w: w + 0.6, h: roofH, d: dpt + 0.8,
          ry, color: new THREE.Color(B.homeRoofColor)
});
        groundItems.push({
          x, z, y: topY + 0.14,
          sx: w + pad * 2, sy: 0.1, sz: dpt + pad * 2,
          ry, color: B.homeGardenColor
        });
        addPunchedWindows(windowItems, x, z, topY, w, dpt, h, ry, B.houseWindow, { occupancy: 0.45 });

        return { ok: true, width: w };
      }
    });
  }

  for (const cluster of B.shedClusters) {
    let placedHere = 0;
    for (let attempt = 0; attempt < cluster.count * 60 && placedHere < cluster.count; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * cluster.radius;
      const x = cluster.cx + Math.cos(angle) * dist;
      const z = cluster.cz + Math.sin(angle) * dist;

      if (Math.hypot(x, z) > maxIslandRadius) continue;
      if (isInsidePark(x, z, parks)) continue;

      const w = B.shedMinW + Math.random() * B.shedWRange;
      const d = B.shedMinD + Math.random() * B.shedDRange;
      const h = cluster.hMin + Math.random() * (cluster.hMax - cluster.hMin);
if (roadEdgeClearance(x, z, roadSamples) < B.shedClearance) continue;
      const footprint = Math.max(w, d) / 2;
      if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + footprint + B.shedSpacing)) continue;

      placed.push({ x, z, r: footprint });
      placedHere++;

      buildingItems.push({
        x, z, w, h, d, ry: 0,
        color: new THREE.Color().setHSL(0.07 + Math.random() * 0.03, 0.12, 0.18 + Math.random() * 0.06),
        kind: 'shed'
      });
      addPunchedWindows(windowItems, x, z, topY, w, d, h, 0, B.shedWindow, { occupancy: 0.30 });
    }
  }

  const ring = worldData.roads.find((r) => r.id === 'coastal_ring');
  if (ring) {
    const ringCurve = new THREE.CatmullRomCurve3(
      ring.points.map((p) => new THREE.Vector3(p.x, 0, p.z)), true, 'centripetal'
    );
    const effHalf = effectiveHalfWidth(ring);

    for (let i = 0; i < B.villaCount; i++) {
      const t = (i + 0.5) / B.villaCount;
      const p = ringCurve.getPointAt(t);
      const tan = ringCurve.getTangentAt(t);
let nx = -tan.z, nz = tan.x;
      if (nx * p.x + nz * p.z < 0) { nx = -nx; nz = -nz; }

      const w = B.villaMinW + Math.random() * B.villaWRange;
      const d = B.villaMinD + Math.random() * B.villaDRange;
      const h = B.villaMinH + Math.random() * B.villaHRange;
      const driveLen = B.villaDrivewayMin + Math.random() * B.villaDrivewayRange;
      const gDepth = B.villaGardenMin + Math.random() * B.villaGardenRange;

      const offset = effHalf + driveLen + d / 2;
      const x = p.x + nx * offset;
      const z = p.z + nz * offset;

      if (Math.hypot(x, z) > islandRadius - 45) continue;
      if (isInsidePark(x, z, parks)) continue;
      if (roadEdgeClearance(x, z, roadSamples) < 4) continue;
      const r = Math.max(w, d) / 2;
      if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + r + 8)) continue;

      placed.push({ x, z, r });
      const ry = Math.atan2(nx, nz);

      buildingItems.push({
        x, z, w, h, d, ry,
        color: new THREE.Color().setHSL(0.10 + Math.random() * 0.03, 0.14, 0.30 + Math.random() * 0.08),
kind: 'villa'
      });
      addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, B.villaWindow, { occupancy: 0.50 });

      const drCenter = effHalf + driveLen / 2;
      groundItems.push({
        x: p.x + nx * drCenter, z: p.z + nz * drCenter, y: topY + 0.17,
        sx: 5.0, sy: 0.10, sz: driveLen, ry, color: B.villaDrivewayColor
      });

      const gCenter = effHalf + driveLen + d + gDepth / 2;
      groundItems.push({
        x: p.x + nx * gCenter, z: p.z + nz * gCenter, y: topY + 0.16,
        sx: w + 6, sy: 0.10, sz: gDepth, ry, color: B.villaGardenColor
      });

      if (Math.random() < B.villaPoolChance) {
        const pCenter = effHalf + driveLen + d + 10;
        groundItems.push({
          x: p.x + nx * pCenter, z: p.z + nz * pCenter, y: topY + 0.19,
          sx: 8.0, sy: 0.10, sz: 4.0, ry, color: B.villaPoolColor
        });
      }
    }
  }

  const streetTypes = new Set(B.streetTypes);
  const MAX_HOMES = B.maxHomes;
  let homesPlaced = 0;

  for (const road of worldData.roads) {
if (homesPlaced >= MAX_HOMES) break;
    if (!streetTypes.has(road.type)) continue;

    const effHalf = effectiveHalfWidth(road);
    const curve = new THREE.CatmullRomCurve3(road.points.map((p) => new THREE.Vector3(p.x, 0, p.z)), Boolean(road.closed), 'centripetal');
    const len = curve.getLength();
    if (len < B.homeMinLen) continue;

    let sideSign = 1;

    for (let dd = B.homeStartD; dd < len - B.homeEndMargin && homesPlaced < MAX_HOMES; dd += B.homeStep) {
      sideSign = -sideSign;

      const units = B.homeUnitMin + ((Math.random() * B.homeUnitRange) | 0);
      const unitW = B.homeUnitWidthMin + Math.random() * B.homeUnitWidthRange;
      const unitD = B.homeUnitDepthMin + Math.random() * B.homeUnitDepthRange;
      const hBase = B.homeHeightMin + Math.random() * B.homeHeightRange;
      const roofBase = B.homeRoofMin + Math.random() * B.homeRoofRange;
      const sidewalk = effHalf + B.homeSidewalkExtra + unitD / 2;

      const row = [];
      let ok = true;

      for (let u = 0; u < units; u++) {
const along = dd + (u + 0.5) * unitW;
        if (along > len - B.homeAlongMargin) { ok = false; break; }

        const t = along / len;
        const p = curve.getPointAt(t);
        const tan = curve.getTangentAt(t);
        const nx = -tan.z, nz = tan.x;
        const x = p.x + nx * sideSign * sidewalk;
        const z = p.z + nz * sideSign * sidewalk;
        const footprint = Math.max(unitW, unitD) / 2;

        if (Math.hypot(x, z) > maxIslandRadius) { ok = false; break; }
        if (Math.hypot(x - dcx, z - dcz) < B.homeDowntownExclusion) { ok = false; break; }
        if (isInsidePark(x, z, parks)) { ok = false; break; }
        if (roadEdgeClearance(x, z, roadSamples) < B.homeClearance) { ok = false; break; }
        if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + footprint + 1.0)) { ok = false; break; }

        let ry = Math.atan2(-tan.z, tan.x);
        if (sideSign < 0) ry += Math.PI;

        const h = hBase + Math.random() * B.homeHeightExtraRange;
        const roofH = roofBase + Math.random() * 0.8;
const gDepth = B.homeGardenMin + Math.random() * B.homeGardenRange;

        row.push({ x, z, w: unitW, d: unitD, h, ry, footprint, roofH, gDepth });
      }

      if (!ok) continue;

      for (const unit of row) {
        placed.push({ x: unit.x, z: unit.z, r: unit.footprint });

        const color = new THREE.Color().setHSL(0.06 + Math.random() * 0.05, 0.16, 0.20 + Math.random() * 0.07);
        buildingItems.push({
          x: unit.x, z: unit.z, w: unit.w, h: unit.h, d: unit.d,
          ry: unit.ry, color, kind: 'home'
        });
        roofItems.push({
          x: unit.x, y: topY + unit.h, z: unit.z,
          w: unit.w + 0.4, h: unit.roofH, d: unit.d + 0.5,
          ry: unit.ry, color: new THREE.Color(B.homeRoofColor)
        });
        addTerraceWindows(windowItems, unit, topY);

        const gx = unit.x + Math.sin(unit.ry) * (unit.d / 2 + unit.gDepth / 2);
        const gz = unit.z + Math.cos(unit.ry) * (unit.d / 2 + unit.gDepth / 2);
        groundItems.push({
x: gx, z: gz, y: topY + 0.16,
          sx: unit.w, sy: 0.10, sz: unit.gDepth,
          ry: unit.ry, color: B.homeGardenColor
        });

        homesPlaced++;
        if (homesPlaced >= MAX_HOMES) break;
      }
    }
  }

  let civicPlaced = 0;
  const ctx = { group, topY, windowItems, roofItems, groundItems, beaconItems };
  for (const item of B.civicLandmarks) {
    const spot = reserveSpot(item.x, item.z, 28);
    if (!spot) continue;
    addCivicLandmark(ctx, item, spot);
    civicPlaced++;
  }

  if (B.helipads && B.helipads.length > 0) {
    const padRingGeo = new THREE.RingGeometry(6.2, 7.0, 24);
    padRingGeo.rotateX(-Math.PI / 2);
    const padRingMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8', transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false
    });
    const rings = new THREE.InstancedMesh(padRingGeo, padRingMat, B.helipads.length);
    rings.name = 'Helipad_Rings';

    const barGeo = new THREE.BoxGeometry(1, 1, 1);
const barMat = new THREE.MeshBasicMaterial({ color: '#ffe9a8' });
    const bars = new THREE.InstancedMesh(barGeo, barMat, B.helipads.length * 3);
    bars.name = 'Helipad_Bars';

    const dummy = new THREE.Object3D();
    B.helipads.forEach((h, i) => {
      dummy.position.set(h.x, topY + 0.08, h.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      rings.setMatrixAt(i, dummy.matrix);

      const barDefs = [
        { x: -1.3, z: 0, sx: 0.7, sz: 4.4 },
        { x: 1.3, z: 0, sx: 0.7, sz: 4.4 },
        { x: 0, z: 0, sx: 3.3, sz: 0.7 }
      ];
      barDefs.forEach((b, k) => {
        dummy.position.set(h.x + b.x, topY + 0.10, h.z + b.z);
        dummy.scale.set(b.sx, 0.05, b.sz);
        dummy.updateMatrix();
        bars.setMatrixAt(i * 3 + k, dummy.matrix);
      });
    });

    rings.instanceMatrix.needsUpdate = true;
    bars.instanceMatrix.needsUpdate = true;
    group.add(rings);
    group.add(bars);
  }

  // deterministic shuffle so budget guard trims a uniform subset
{
    let s = 20261226 >>> 0;
    const rnd = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = windowItems.length - 1; i > 0; i--) {
      const j = (rnd() * (i + 1)) | 0;
      const tmp = windowItems[i];
      windowItems[i] = windowItems[j];
      windowItems[j] = tmp;
    }
  }

  // night-life metadata
  for (const w of windowItems) {
    const c = w.color;
    const isTV = (c.b > c.r * 1.15 && c.b > c.g * 1.02);
    w.isTV = isTV;
    w.sleepAt = isTV
      ? (COCKPIT.nightLife.tvSleepBase + Math.random() * COCKPIT.nightLife.tvSleepRange)
      : (COCKPIT.nightLife.normalSleepBase + Math.random() * COCKPIT.nightLife.normalSleepRange);
    w.state = true;
  }

  const dummy = new THREE.Object3D();

  const buildingGeometry = new THREE.BoxGeometry(1, 1, 1);
  const buildingMaterial = new THREE.MeshLambertMaterial({ color: '#ffffff' });
const buildingsMesh = new THREE.InstancedMesh(buildingGeometry, buildingMaterial, buildingItems.length);
  buildingsMesh.name = 'City_Blocks';
  buildingsMesh.castShadow = true;
  buildingsMesh.receiveShadow = false;

  buildingItems.forEach((b, i) => {
    dummy.position.set(b.x, (b.baseY ?? topY) + b.h / 2, b.z);
    dummy.scale.set(b.w, b.h, b.d);
    dummy.rotation.set(0, b.ry || 0, 0);
    dummy.updateMatrix();
    buildingsMesh.setMatrixAt(i, dummy.matrix);
    buildingsMesh.setColorAt(i, b.color);
  });
  buildingsMesh.instanceMatrix.needsUpdate = true;
  if (buildingsMesh.instanceColor) buildingsMesh.instanceColor.needsUpdate = true;
  group.add(buildingsMesh);

  const windowGeometry = new THREE.BoxGeometry(1, 1, 1);
  const windowMaterial = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const windowsMesh = new THREE.InstancedMesh(windowGeometry, windowMaterial, windowItems.length);
  windowsMesh.name = 'City_Windows';

  windowItems.forEach((w, i) => {
    dummy.position.set(w.x, w.y, w.z);
dummy.scale.set(w.sx, w.sy, w.sz);
    dummy.rotation.set(0, w.ry || 0, 0);
    dummy.updateMatrix();
    windowsMesh.setMatrixAt(i, dummy.matrix);
    windowsMesh.setColorAt(i, w.color);
  });
  windowsMesh.instanceMatrix.needsUpdate = true;
  if (windowsMesh.instanceColor) windowsMesh.instanceColor.needsUpdate = true;
  group.add(windowsMesh);

  group.userData.windowItems = windowItems;
  group.userData.windowsMesh = windowsMesh;

  if (roofItems.length > 0) {
    const roofGeometry = makeGableGeometry();
    const roofMaterial = new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide });
    const roofsMesh = new THREE.InstancedMesh(roofGeometry, roofMaterial, roofItems.length);
    roofsMesh.name = 'City_Roofs';

    roofItems.forEach((r, i) => {
      dummy.position.set(r.x, r.y, r.z);
      dummy.scale.set(r.w, r.h, r.d);
      dummy.rotation.set(0, r.ry || 0, 0);
      dummy.updateMatrix();
      roofsMesh.setMatrixAt(i, dummy.matrix);
      roofsMesh.setColorAt(i, r.color);
});
    roofsMesh.instanceMatrix.needsUpdate = true;
    if (roofsMesh.instanceColor) roofsMesh.instanceColor.needsUpdate = true;
    group.add(roofsMesh);
  }

  if (groundItems.length > 0) {
    const groundGeometry = new THREE.BoxGeometry(1, 1, 1);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: '#ffffff' });
    const groundMesh = new THREE.InstancedMesh(groundGeometry, groundMaterial, groundItems.length);
    groundMesh.name = 'City_Groundworks';

    groundItems.forEach((g, i) => {
      dummy.position.set(g.x, g.y, g.z);
      dummy.scale.set(g.sx, g.sy, g.sz);
      dummy.rotation.set(0, g.ry || 0, 0);
      dummy.updateMatrix();
      groundMesh.setMatrixAt(i, dummy.matrix);
      groundMesh.setColorAt(i, new THREE.Color(g.color));
    });
    groundMesh.instanceMatrix.needsUpdate = true;
    if (groundMesh.instanceColor) groundMesh.instanceColor.needsUpdate = true;
    group.add(groundMesh);
  }

  if (beaconItems.length > 0) {
    const beaconGeo = new THREE.SphereGeometry(1, 8, 8);
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const beaconMesh = new THREE.InstancedMesh(beaconGeo, beaconMat, beaconItems.length);
    beaconMesh.name = 'City_Beacons';

    beaconItems.forEach((b, i) => {
      dummy.position.set(b.x, b.y, b.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(b.scale ?? 0.5);
      dummy.updateMatrix();
      beaconMesh.setMatrixAt(i, dummy.matrix);
      beaconMesh.setColorAt(i, new THREE.Color(b.color));
    });
    beaconMesh.instanceMatrix.needsUpdate = true;
    if (beaconMesh.instanceColor) beaconMesh.instanceColor.needsUpdate = true;
    group.add(beaconMesh);
  }

  group.userData.buildings = buildingItems;
  group.userData.civicCount = civicPlaced;
  return group;
}
