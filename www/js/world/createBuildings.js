import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

const B = COCKPIT.buildings;

function sampleRoads(worldData) {
  return worldData.roads.map((road) => {
    const points = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(points, Boolean(road.closed), 'catmullrom', 0.5);
    const segments = road.closed
      ? Math.max(40, points.length * 8)
      : Math.max(20, points.length * 8);
    const pts = curve.getPoints(segments).map((v) => ({ x: v.x, z: v.z }));

    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    return { pts, minX, maxX, minZ, maxZ, halfWidth: road.width / 2 };
  });
}

function distToSegmentSq(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq === 0) {
    const ex = px - ax;
    const ez = pz - az;
    return ex * ex + ez * ez;
  }
  let t = ((px - ax) * dx + (pz - az) * dz) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx;
  const cz = az + t * dz;
  const ex = px - cx;
  const ez = pz - cz;
  return ex * ex + ez * ez;
}

function roadEdgeClearance(x, z, roadSamples) {
  let min = Infinity;
  for (const road of roadSamples) {
    const margin = 400;
    if (
      x < road.minX - margin || x > road.maxX + margin ||
      z < road.minZ - margin || z > road.maxZ + margin
    ) continue;
    for (let i = 0; i < road.pts.length - 1; i++) {
      const a = road.pts[i];
      const b = road.pts[i + 1];
      const d = Math.sqrt(distToSegmentSq(x, z, a.x, a.z, b.x, b.z)) - road.halfWidth;
      if (d < min) min = d;
    }
  }
  return min;
}

function isInsidePark(x, z, parks) {
  return parks.some(
    (park) => Math.hypot(x - park.centre.x, z - park.centre.z) < park.radius + 2
  );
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

function pickWindowColor() {
  return new THREE.Color(B.windowColors[(Math.random() * B.windowColors.length) | 0]);
}

function addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, o) {
  const baseOffset = o.baseOffset ?? 1.5;
  const floors = Math.max(1, Math.floor((h - baseOffset) / o.floorH));
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  const depth = 0.12;

  for (let f = 0; f < floors; f++) {
    const cy = topY + baseOffset + (f + 0.5) * o.floorH;
    const floorBoost = 0.7 + Math.random() * 0.6;

    for (let side = 0; side < 4; side++) {
      const faceW = side < 2 ? w : d;
      const cols = Math.max(1, Math.floor(faceW / o.colSpacing));
      const spacing = faceW / cols;

      for (let c = 0; c < cols; c++) {
        if (Math.random() > o.litChance * floorBoost) continue;
        const off = -faceW / 2 + (c + 0.5) * spacing;

        let lx, lz, sx, sz;
        if (side === 0) { lx = off; lz = d / 2 + 0.06; sx = o.winW; sz = depth; }
        else if (side === 1) { lx = off; lz = -d / 2 - 0.06; sx = o.winW; sz = depth; }
        else if (side === 2) { lx = w / 2 + 0.06; lz = off; sx = depth; sz = o.winW; }
        else { lx = -w / 2 - 0.06; lz = off; sx = depth; sz = o.winW; }

        const wx = x + lx * cos + lz * sin;
        const wz = z - lx * sin + lz * cos;
        windowItems.push({ x: wx, y: cy, z: wz, sx, sy: o.winH, sz, ry, color: pickWindowColor() });
      }
    }
  }
}

function addRibbonWindows(windowItems, x, z, topY, w, d, h, ry, o) {
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  const podium = o.podium ?? 8;
  const crown = o.crown ?? 5;
  const shaftH = h - podium - crown;
  if (shaftH <= 0) return;

  const floors = Math.max(1, Math.floor(shaftH / o.floorH));
  const bandH = o.bandH ?? 1.6;
  const bd = 0.18;
  const y0 = topY + podium;

  for (let f = 0; f < floors; f++) {
    if (Math.random() > o.floorLitChance) continue;
    const cy = y0 + (f + 0.5) * o.floorH;
    const color = pickWindowColor();

    const faces = [
      { lx: 0, lz: d / 2 + 0.1, sx: w * 0.92, sz: bd },
      { lx: 0, lz: -d / 2 - 0.1, sx: w * 0.92, sz: bd },
      { lx: w / 2 + 0.1, lz: 0, sx: bd, sz: d * 0.92 },
      { lx: -w / 2 - 0.1, lz: 0, sx: bd, sz: d * 0.92 }
    ];
    for (const face of faces) {
      const wx = x + face.lx * cos + face.lz * sin;
      const wz = z - face.lx * sin + face.lz * cos;
      windowItems.push({ x: wx, y: cy, z: wz, sx: face.sx, sy: bandH, sz: face.sz, ry, color });
    }
  }
}

function addTerraceWindows(windowItems, unit, topY) {
  const ry = unit.ry;
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  const w = unit.w;
  const d = unit.d;
  const fH = (unit.h - 0.6) / 2;
  const winH = Math.min(1.5, fH * 0.5);

  for (let f = 0; f < 2; f++) {
    const cy = topY + 0.6 + (f + 0.5) * fH;

    for (const lx of [-w * 0.24, w * 0.24]) {
      if (Math.random() < 0.4) continue;
      const lz = -d / 2 - 0.06;
      const wx = unit.x + lx * cos + lz * sin;
      const wz = unit.z - lx * sin + lz * cos;
      windowItems.push({ x: wx, y: cy, z: wz, sx: 1.2, sy: winH, sz: 0.12, ry, color: pickWindowColor() });
    }

    if (Math.random() < 0.55) {
      const lx = (Math.random() - 0.5) * w * 0.35;
      const lz = d / 2 + 0.06;
      const wx = unit.x + lx * cos + lz * sin;
      const wz = unit.z - lx * sin + lz * cos;
      windowItems.push({ x: wx, y: cy, z: wz, sx: 1.2, sy: winH, sz: 0.12, ry, color: pickWindowColor() });
    }
  }
}

function addTowerCap(buildingItems, x, z, w, d, h, ry, topY) {
  const dark = new THREE.Color('#0b101c');
  buildingItems.push({ x, z, w: w + 0.8, h: 1.6, d: d + 0.8, ry, color: dark, kind: 'detail', baseY: topY + h - 1.0 });
  buildingItems.push({ x, z, w: w * 0.36, h: 3.6, d: d * 0.36, ry, color: dark, kind: 'detail', baseY: topY + h + 0.6 });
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

  const downtown = worldData.districts.find((d) => d.id === 'downtown');
  const dcx = downtown ? downtown.centre.x : 0;
  const dcz = downtown ? downtown.centre.z : 0;

  // ---------- spire landmark ----------
  {
    const w = B.spireWidth;
    const d = B.spireDepth;
    const h = B.spireHeight;
    const x = dcx + B.spireOffsetX;
    const z = dcz + B.spireOffsetZ;

    buildingItems.push({ x, z, w, h, d, ry: 0, color: new THREE.Color('#141b2d'), kind: 'tower' });
    placed.push({ x, z, r: Math.max(w, d) / 2 });

    addPunchedWindows(windowItems, x, z, topY, w, d, B.spirePodiumH, 0, B.podium);
    addRibbonWindows(windowItems, x, z, topY, w, d, h, 0, B.ribbon);
    addTowerCap(buildingItems, x, z, w, d, h, 0, topY);

    const spireMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.6, metalness: 0.4 });
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.7, 46, 8), spireMat);
    mast.position.set(x, topY + h + B.towerCapExtra + 23, z);
    group.add(mast);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(1.6, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#ff3344' })
    );
    beacon.position.set(x, topY + h + B.towerCapExtra + 47.5, z);
    group.add(beacon);
  }

  // ---------- towers fronting downtown roads ----------
  const towerRoadIds = new Set(B.towerRoadIds);
  const MAX_TOWERS = B.towerCount - 1;
  let towersPlaced = 0;

  for (const road of worldData.roads) {
    if (towersPlaced >= MAX_TOWERS) break;
    if (!towerRoadIds.has(road.id)) continue;

    const curve = new THREE.CatmullRomCurve3(
      road.points.map((p) => new THREE.Vector3(p.x, 0, p.z)),
      Boolean(road.closed),
      'catmullrom',
      0.5
    );
    const len = curve.getLength();
    const pitch = B.towerPitch;

    for (let dd = pitch * 0.5; dd < len - 12 && towersPlaced < MAX_TOWERS; dd += pitch) {
      const t = dd / len;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const nx = -tan.z;
      const nz = tan.x;

      for (const side of [1, -1]) {
        if (towersPlaced >= MAX_TOWERS) break;

        const w = B.towerMinW + Math.random() * B.towerWRange;
        const dpt = B.towerMinD + Math.random() * B.towerDRange;
        const h = B.towerMinH + Math.random() * B.towerHRange;
        const offset = road.width / 2 + B.towerSetback + dpt / 2;
        const x = p.x + nx * side * offset;
        const z = p.z + nz * side * offset;

        if (Math.hypot(x, z) > maxIslandRadius - 20) continue;
        if (isInsidePark(x, z, parks)) continue;
        if (roadEdgeClearance(x, z, roadSamples) < B.towerClearance) continue;
        const r = Math.max(w, dpt) / 2;
        if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + r + 4)) continue;

        placed.push({ x, z, r });
        towersPlaced++;

        const ry = Math.atan2(-tan.z, tan.x);
        const color = new THREE.Color().setHSL(0.62 + Math.random() * 0.04, 0.22, 0.08 + Math.random() * 0.05);
        buildingItems.push({ x, z, w, h, d: dpt, ry, color, kind: 'tower' });

        if (Math.random() < B.towerRibbonChance) {
          addPunchedWindows(windowItems, x, z, topY, w, dpt, 6.4, ry, B.podium);
          addRibbonWindows(windowItems, x, z, topY, w, dpt, h, ry, B.ribbon);
        } else {
          addPunchedWindows(windowItems, x, z, topY, w, dpt, h, ry, B.punchedTower);
        }
        addTowerCap(buildingItems, x, z, w, dpt, h, ry, topY);
      }
    }
  }

  // ---------- hotels ----------
  const hotelRoadIds = new Set(B.hotelRoadIds);
  let hotelsPlaced = 0;

  for (const road of worldData.roads) {
    if (hotelsPlaced >= B.hotelCount) break;
    if (!hotelRoadIds.has(road.id)) continue;

    const curve = new THREE.CatmullRomCurve3(
      road.points.map((p) => new THREE.Vector3(p.x, 0, p.z)),
      Boolean(road.closed),
      'catmullrom',
      0.5
    );
    const len = curve.getLength();
    const pitch = B.hotelPitch;

    for (let dd = pitch * 0.5; dd < len - 12 && hotelsPlaced < B.hotelCount; dd += pitch) {
      const t = dd / len;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const nx = -tan.z;
      const nz = tan.x;

      for (const side of [1, -1]) {
        if (hotelsPlaced >= B.hotelCount) break;

        const w = B.hotelMinW + Math.random() * B.hotelWRange;
        const dpt = B.hotelMinD + Math.random() * B.hotelDRange;
        const h = B.hotelMinH + Math.random() * B.hotelHRange;
        const offset = road.width / 2 + B.hotelSetback + dpt / 2;
        const x = p.x + nx * side * offset;
        const z = p.z + nz * side * offset;

        if (Math.hypot(x, z) > maxIslandRadius - 20) continue;
        if (isInsidePark(x, z, parks)) continue;
        if (roadEdgeClearance(x, z, roadSamples) < B.hotelClearance) continue;
        const r = Math.max(w, dpt) / 2;
        if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + r + 4)) continue;

        placed.push({ x, z, r });
        hotelsPlaced++;

        const ry = Math.atan2(-tan.z, tan.x);
        const color = new THREE.Color().setHSL(0.6 + Math.random() * 0.04, 0.2, 0.12 + Math.random() * 0.05);
        buildingItems.push({ x, z, w, h, d: dpt, ry, color, kind: 'hotel' });

        addPunchedWindows(windowItems, x, z, topY, w, dpt, B.hotelLobbyH, ry, B.hotelLobby);
        addPunchedWindows(windowItems, x, z, topY, w, dpt, h, ry, B.hotelWindow);
      }
    }
  }

  // ---------- sheds (docks / harbour / industrial) ----------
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

      const ry = 0;
      buildingItems.push({
        x, z, w, h, d, ry,
        color: new THREE.Color().setHSL(0.06 + Math.random() * 0.03, 0.2, 0.12 + Math.random() * 0.05),
        kind: 'shed'
      });
      addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, B.shedWindow);
    }
  }

  // ---------- beach villas snapped to coastal ring ----------
  const ring = worldData.roads.find((r) => r.id === 'coastal_ring');
  if (ring) {
    const ringCurve = new THREE.CatmullRomCurve3(
      ring.points.map((p) => new THREE.Vector3(p.x, 0, p.z)),
      true,
      'catmullrom',
      0.5
    );

    for (let i = 0; i < B.villaCount; i++) {
      const t = (i + 0.5) / B.villaCount;
      const p = ringCurve.getPointAt(t);
      const tan = ringCurve.getTangentAt(t);
      let nx = -tan.z;
      let nz = tan.x;
      if (nx * p.x + nz * p.z < 0) { nx = -nx; nz = -nz; }

      const w = B.villaMinW + Math.random() * B.villaWRange;
      const d = B.villaMinD + Math.random() * B.villaDRange;
      const h = B.villaMinH + Math.random() * B.villaHRange;
      const driveLen = B.villaDrivewayMin + Math.random() * B.villaDrivewayRange;
      const gDepth = B.villaGardenMin + Math.random() * B.villaGardenRange;

      const offset = ring.width / 2 + driveLen + d / 2;
      const x = p.x + nx * offset;
      const z = p.z + nz * offset;

      if (Math.hypot(x, z) > islandRadius - 40) continue;
      if (isInsidePark(x, z, parks)) continue;
      if (roadEdgeClearance(x, z, roadSamples) < 3) continue;
      const r = Math.max(w, d) / 2;
      if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + r + 4)) continue;

      placed.push({ x, z, r });
      const ry = Math.atan2(nx, nz);

      buildingItems.push({
        x, z, w, h, d, ry,
        color: new THREE.Color().setHSL(0.58 + Math.random() * 0.05, 0.2, 0.14 + Math.random() * 0.05),
        kind: 'villa'
      });
      addPunchedWindows(windowItems, x, z, topY, w, d, h, ry, B.villaWindow);

      // driveway from ring edge to villa front
      const drCenter = ring.width / 2 + driveLen / 2;
      groundItems.push({
        x: p.x + nx * drCenter,
        z: p.z + nz * drCenter,
        y: topY + 0.17,
        sx: 5.0,
        sy: 0.10,
        sz: driveLen,
        ry,
        color: B.villaDrivewayColor
      });

      // garden behind villa toward beach
      const gCenter = ring.width / 2 + driveLen + d + gDepth / 2;
      groundItems.push({
        x: p.x + nx * gCenter,
        z: p.z + nz * gCenter,
        y: topY + 0.16,
        sx: w + 6,
        sy: 0.10,
        sz: gDepth,
        ry,
        color: B.villaGardenColor
      });

      if (Math.random() < B.villaPoolChance) {
        const pCenter = ring.width / 2 + driveLen + d + 10;
        groundItems.push({
          x: p.x + nx * pCenter,
          z: p.z + nz * pCenter,
          y: topY + 0.19,
          sx: 8.0,
          sy: 0.10,
          sz: 4.0,
          ry,
          color: B.villaPoolColor
        });
      }
    }
  }

  // ---------- terraced homes with attached rear gardens ----------
  const streetTypes = new Set(B.streetTypes);
  const MAX_HOMES = B.maxHomes;
  let homesPlaced = 0;

  for (const road of worldData.roads) {
    if (homesPlaced >= MAX_HOMES) break;
    if (!streetTypes.has(road.type)) continue;

    const curve = new THREE.CatmullRomCurve3(
      road.points.map((p) => new THREE.Vector3(p.x, 0, p.z)),
      Boolean(road.closed),
      'catmullrom',
      0.5
    );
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
      const sidewalk = road.width / 2 + B.homeSidewalkExtra + unitD / 2;

      const row = [];
      let ok = true;

      for (let u = 0; u < units; u++) {
        const along = dd + (u + 0.5) * unitW;
        if (along > len - B.homeAlongMargin) { ok = false; break; }

        const t = along / len;
        const p = curve.getPointAt(t);
        const tan = curve.getTangentAt(t);
        const nx = -tan.z;
        const nz = tan.x;
        const x = p.x + nx * sideSign * sidewalk;
        const z = p.z + nz * sideSign * sidewalk;
        const footprint = Math.max(unitW, unitD) / 2;

        if (Math.hypot(x, z) > maxIslandRadius) { ok = false; break; }
        if (Math.hypot(x - dcx, z - dcz) < B.homeDowntownExclusion) { ok = false; break; }
        if (isInsidePark(x, z, parks)) { ok = false; break; }
        if (roadEdgeClearance(x, z, roadSamples) < B.homeClearance) { ok = false; break; }
        if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + footprint + 0.2)) { ok = false; break; }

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

        const color = new THREE.Color().setHSL(
          0.6 + Math.random() * 0.06,
          0.2,
          0.1 + Math.random() * 0.05
        );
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

        // attached rear garden (local +Z side)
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

  // deterministic shuffle so budget-guard trims a uniform subset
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

  const dummy = new THREE.Object3D();

  // ---- buildings ----
  const buildingGeometry = new THREE.BoxGeometry(1, 1, 1);
  const buildingMaterial = new THREE.MeshStandardMaterial({
    color: '#ffffff', roughness: 0.85, metalness: 0.1
  });
  const buildingsMesh = new THREE.InstancedMesh(buildingGeometry, buildingMaterial, buildingItems.length);
  buildingsMesh.name = 'City_Blocks';
  buildingsMesh.castShadow = true;
  buildingsMesh.receiveShadow = true;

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

  // ---- windows ----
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

  // ---- roofs (pitched prisms) ----
  if (roofItems.length > 0) {
    const roofGeometry = makeGableGeometry();
    const roofMaterial = new THREE.MeshStandardMaterial({
      color: '#ffffff', roughness: 0.9, side: THREE.DoubleSide
    });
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

  // ---- groundworks (gardens, driveways, pools) ----
  if (groundItems.length > 0) {
    const groundGeometry = new THREE.BoxGeometry(1, 1, 1);
    const groundMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1.0 });
    const groundMesh = new THREE.InstancedMesh(groundGeometry, groundMaterial, groundItems.length);
    groundMesh.name = 'City_Groundworks';

    groundItems.forEach((g, i) => {
      dummy.position.set(g.x, g.y, g.z);
      dummy.scale.set(g.sx, g.sy, g.sz);
      dummy.rotation.set(0, g.ry || 0, 0);
      dummy.updateMatrix();
      groundMesh.setMatrixAt(i, dummy.matrix);
      groundMesh.setColorAt(i, g.color);
    });
    groundMesh.instanceMatrix.needsUpdate = true;
    if (groundMesh.instanceColor) groundMesh.instanceColor.needsUpdate = true;
    group.add(groundMesh);
  }

  group.userData.buildings = buildingItems;
  return group;
}