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

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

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

function isOnRoad(x, z, radius, roadSamples) {
  for (const road of roadSamples) {
    const margin = radius + road.halfWidth;

    if (
      x < road.minX - margin ||
      x > road.maxX + margin ||
      z < road.minZ - margin ||
      z > road.maxZ + margin
    ) {
      continue;
    }

    for (let i = 0; i < road.pts.length - 1; i++) {
      const a = road.pts[i];
      const b = road.pts[i + 1];

      if (distToSegmentSq(x, z, a.x, a.z, b.x, b.z) < margin * margin) {
        return true;
      }
    }
  }

  return false;
}

function isInsidePark(x, z, parks) {
  return parks.some(
    (park) => Math.hypot(x - park.centre.x, z - park.centre.z) < park.radius + 2
  );
}

function buildColumnMask(cols, mode) {
  const mask = new Array(cols).fill(false);

  if (mode === 'full') {
    for (let i = 0; i < cols; i++) mask[i] = true;
    return mask;
  }

  if (mode === 'active') {
    const clusterCount = cols > 6 ? 2 : 1;
    for (let k = 0; k < clusterCount; k++) {
      const clen = Math.min(cols, 2 + ((Math.random() * 3) | 0));
      const start = (Math.random() * Math.max(1, cols - clen + 1)) | 0;
      for (let i = start; i < start + clen && i < cols; i++) mask[i] = true;
    }
    for (let i = 0; i < cols; i++) {
      if (!mask[i] && Math.random() < 0.1) mask[i] = true;
    }
    return mask;
  }

  for (let i = 0; i < cols; i++) mask[i] = Math.random() < 0.16;
  return mask;
}

function addWindows(windowItems, x, z, topY, w, d, h, highDensity, ry = 0) {
  const rows = highDensity
    ? Math.max(1, Math.floor((h - 1.2) / B.highWindowRowHeight))
    : Math.max(1, Math.floor(h / B.lowWindowRowHeight));
  const rowStep = (h - 1.2) / (rows + 0.4);
  const sy = highDensity
    ? Math.min(B.highWindowHeight, rowStep * B.highWindowHeightFactor)
    : Math.min(B.lowWindowHeight, rowStep * B.lowWindowHeightFactor);

  const cosR = Math.cos(ry);
  const sinR = Math.sin(ry);

  for (let row = 0; row < rows; row++) {
    const y = topY + 1.0 + (row + 0.5) * rowStep;

    let rowMode;
    if (highDensity) {
      const r = Math.random();
      rowMode = r < B.towerDarkFloorChance ? 'dark' : r < B.towerActiveThreshold ? 'active' : 'sparse';
    } else {
      rowMode = row === 0 && Math.random() < B.lowGroundLitChance ? 'full' : 'sparse';
    }

    if (rowMode === 'dark') continue;

    for (let side = 0; side < 4; side++) {
      const faceWidth = side < 2 ? w : d;
      const cols = Math.max(
        1,
        Math.round(faceWidth / (highDensity ? B.highWindowColSpacing : B.lowWindowColSpacing))
      );
      const cell = faceWidth / cols;
      const winW = highDensity
        ? Math.max(B.highWindowMinWidth, Math.min(B.highWindowMaxWidth, cell * B.highWindowWidthFactor))
        : Math.max(B.lowWindowMinWidth, Math.min(B.lowWindowMaxWidth, cell * B.lowWindowWidthFactor));
      const depth = highDensity ? B.highWindowDepth : B.lowWindowDepth;

      const mask = buildColumnMask(cols, rowMode);

      for (let c = 0; c < cols; c++) {
        if (!mask[c]) continue;

        const offset = -faceWidth / 2 + cell * (c + 0.5);
        let lx, lz, sx, sz;

        if (side < 2) {
          const dir = side === 0 ? 1 : -1;
          lx = offset;
          lz = dir * (d / 2 + 0.04);
          sx = winW;
          sz = depth;
        } else {
          const dir = side === 2 ? 1 : -1;
          lx = dir * (w / 2 + 0.04);
          lz = offset;
          sx = depth;
          sz = winW;
        }

        const wx = x + lx * cosR + lz * sinR;
        const wz = z - lx * sinR + lz * cosR;

        const color = new THREE.Color(
          B.windowColors[(Math.random() * B.windowColors.length) | 0]
        );

        windowItems.push({ x: wx, y, z: wz, sx, sy, sz, ry, color });
      }
    }
  }
}

export function createBuildings(worldData, topY) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Buildings';

  const roadSamples = sampleRoads(worldData);
  const parks = worldData.parks || [];
  const maxIslandRadius = worldData.island.radiusX - B.maxIslandRadiusMargin;
  const islandRadius = worldData.island.radiusX;

  const placed = [];
  const buildingItems = [];
  const windowItems = [];

  const downtown = worldData.districts.find((d) => d.id === 'downtown');
  const dcx = downtown ? downtown.centre.x : 0;
  const dcz = downtown ? downtown.centre.z : 0;

  {
    const h = (worldData.buildings.maxHeight || 85) + B.spireExtraHeight;
    const w = B.spireWidth;
    const d = B.spireDepth;
    const x = dcx + B.spireOffsetX;
    const z = dcz + B.spireOffsetZ;

    buildingItems.push({ x, z, w, h, d, ry: 0, color: new THREE.Color('#141b2d'), kind: 'tower' });
    placed.push({ x, z, r: Math.max(w, d) * 0.6 });
    addWindows(windowItems, x, z, topY, w, d, h, true, 0);

    const spireMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.6, metalness: 0.4 });
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.75, 22, 6), spireMat);
    spire.position.set(x, topY + h + 11, z);
    group.add(spire);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#ff3344' })
    );
    beacon.position.set(x, topY + h + 22.5, z);
    group.add(beacon);
  }

  for (const cluster of B.towerClusters) {
    const cx = cluster.useDowntown ? dcx : cluster.cx;
    const cz = cluster.useDowntown ? dcz : cluster.cz;
    let placedHere = 0;

    for (let attempt = 0; attempt < cluster.count * 60 && placedHere < cluster.count; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * cluster.radius;
      const x = cx + Math.cos(angle) * dist;
      const z = cz + Math.sin(angle) * dist;

      if (Math.hypot(x, z) > maxIslandRadius) continue;
      if (isInsidePark(x, z, parks)) continue;
      if (placed.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + B.towerSpacing)) continue;

      const w = 14 + Math.random() * 8;
      const d = 14 + Math.random() * 8;
      const h = cluster.hMin + Math.random() * (cluster.hMax - cluster.hMin);
      const footprint = Math.max(w, d) / 2 + 2;

      if (isOnRoad(x, z, footprint, roadSamples)) continue;

      placed.push({ x, z, r: footprint });
      buildingItems.push({
        x, z, w, h, d, ry: 0,
        color: new THREE.Color().setHSL(0.62 + Math.random() * 0.04, 0.24, 0.09 + Math.random() * 0.06),
        kind: 'tower'
      });
      addWindows(windowItems, x, z, topY, w, d, h, true, 0);
      placedHere++;
    }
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
      if (placed.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + B.shedSpacing)) continue;

      const w = 10 + Math.random() * 8;
      const d = 8 + Math.random() * 6;
      const h = cluster.hMin + Math.random() * (cluster.hMax - cluster.hMin);
      const footprint = Math.max(w, d) / 2 + 1.4;

      if (isOnRoad(x, z, footprint, roadSamples)) continue;

      placed.push({ x, z, r: footprint });
      buildingItems.push({
        x, z, w, h, d, ry: 0,
        color: new THREE.Color().setHSL(0.06 + Math.random() * 0.03, 0.2, 0.12 + Math.random() * 0.05),
        kind: 'shed'
      });
      addWindows(windowItems, x, z, topY, w, d, h, false, 0);
      placedHere++;
    }
  }

  for (let i = 0; i < B.villaCount; i++) {
    const a = (i / B.villaCount) * Math.PI * 2;
    const r = islandRadius * (B.villaRadiusBaseFactor + (i % 3) * B.villaRadiusStepFactor);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;

    const w = 12 + Math.random() * 4;
    const d = 8 + Math.random() * 2;
    const h = 5 + Math.random() * 3;
    const footprint = Math.max(w, d) / 2 + 1.2;

    if (isInsidePark(x, z, parks)) continue;
    if (isOnRoad(x, z, footprint, roadSamples)) continue;
    if (placed.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + footprint)) continue;

    const ry = Math.atan2(x, z);
    placed.push({ x, z, r: footprint });
    buildingItems.push({
      x, z, w, h, d, ry,
      color: new THREE.Color().setHSL(0.58 + Math.random() * 0.05, 0.2, 0.13 + Math.random() * 0.05),
      kind: 'villa'
    });
    addWindows(windowItems, x, z, topY, w, d, h, false, ry);
  }

  const streetTypes = new Set(B.streetTypes);
  const MAX_HOMES = B.maxHomes;
  let homesPlaced = 0;

  for (const road of worldData.roads) {
    if (homesPlaced >= MAX_HOMES) break;
    if (!streetTypes.has(road.type)) continue;

    const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'catmullrom', 0.5);
    const len = curve.getLength();
    if (len < B.homeMinLen) continue;

    let sideSign = 1;

    for (let d = B.homeStartD; d < len - B.homeEndMargin && homesPlaced < MAX_HOMES; d += B.homeStep) {
      sideSign = -sideSign;
      const units = B.homeUnitMin + ((Math.random() * B.homeUnitRange) | 0);
      const unitW = B.homeUnitWidthMin + Math.random() * B.homeUnitWidthRange;
      const unitD = B.homeUnitDepthMin + Math.random() * B.homeUnitDepthRange;
      const hBase = B.homeHeightMin + Math.random() * B.homeHeightRange;
      const sidewalk = road.width / 2 + B.homeSidewalkExtra + unitD / 2;

      const row = [];
      let ok = true;

      for (let u = 0; u < units; u++) {
        const along = d + (u + 0.5) * unitW;
        if (along > len - B.homeAlongMargin) { ok = false; break; }

        const t = along / len;
        const p = curve.getPointAt(t);
        const tan = curve.getTangentAt(t);
        const nx = -tan.z;
        const nz = tan.x;
        const x = p.x + nx * sideSign * sidewalk;
        const z = p.z + nz * sideSign * sidewalk;
        const footprint = Math.max(unitW, unitD) / 2 + B.homeFootprintPad;

        if (Math.hypot(x, z) > maxIslandRadius) { ok = false; break; }
        if (Math.hypot(x - dcx, z - dcz) < B.homeDowntownExclusion) { ok = false; break; }
        if (isInsidePark(x, z, parks)) { ok = false; break; }
        if (isOnRoad(x, z, footprint, roadSamples)) { ok = false; break; }
        if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + footprint)) { ok = false; break; }

        const ry = Math.atan2(-tan.z, tan.x);
        const h = hBase + Math.random() * B.homeHeightExtraRange;

        row.push({ x, z, w: unitW, d: unitD, h, ry, footprint });
      }

      if (!ok) continue;

      for (const unit of row) {
        placed.push({ x: unit.x, z: unit.z, r: unit.footprint });
        const color = new THREE.Color().setHSL(
          0.6 + Math.random() * 0.06,
          0.22,
          0.1 + Math.random() * 0.05
        );
        buildingItems.push({
          x: unit.x, z: unit.z, w: unit.w, h: unit.h, d: unit.d,
          ry: unit.ry, color, kind: 'home'
        });
        addWindows(windowItems, unit.x, unit.z, topY, unit.w, unit.d, unit.h, false, unit.ry);
        homesPlaced++;
        if (homesPlaced >= MAX_HOMES) break;
      }
    }
  }

  // Deterministic shuffle so budget-guard trimming removes a uniform subset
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

  const buildingGeometry = new THREE.BoxGeometry(1, 1, 1);
  const buildingMaterial = new THREE.MeshStandardMaterial({
    color: '#ffffff', roughness: 0.85, metalness: 0.1
  });

  const buildingsMesh = new THREE.InstancedMesh(buildingGeometry, buildingMaterial, buildingItems.length);
  buildingsMesh.name = 'City_Blocks';
  buildingsMesh.castShadow = true;
  buildingsMesh.receiveShadow = true;

  buildingItems.forEach((b, i) => {
    dummy.position.set(b.x, topY + b.h / 2, b.z);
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

  group.userData.buildings = buildingItems;
  return group;
}