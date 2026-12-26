import * as THREE from 'three';

const BUILDING_DENSITY_DIVISOR = {
  high: 80,
  medium: 140,
  low: 240
};

const WINDOW_COLORS = ['#ffd166', '#ffbe46', '#ffe9b0', '#ff9f43'];

function sampleRoads(worldData) {
  return worldData.roads.map((road) => {
    const points = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(
      points,
      Boolean(road.closed),
      'catmullrom',
      0.5
    );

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

    return {
      pts,
      minX,
      maxX,
      minZ,
      maxZ,
      halfWidth: road.width / 2
    };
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

function getDimensions(district, worldData) {
  const range =
    district.type === 'commercial'
      ? worldData.buildings.downtownHeightRange
      : district.type === 'industrial'
        ? worldData.buildings.industrialHeightRange
        : worldData.buildings.residentialHeightRange;

  const h = range[0] + Math.random() * (range[1] - range[0]);

  const sizeRange =
    district.type === 'commercial'
      ? [4, 8]
      : district.type === 'industrial'
        ? [5, 9]
        : [3, 6];

  const w = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]);
  const d = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]);

  return { w, d, h };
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

function addWindows(windowItems, x, z, topY, w, d, h, highDensity) {
  const rows = highDensity
    ? Math.max(1, Math.floor((h - 1.2) / 2.8))
    : Math.max(1, Math.floor(h / 3.2));
  const rowStep = (h - 1.2) / (rows + 0.4);
  const sy = highDensity ? Math.min(0.4, rowStep * 0.45) : Math.min(0.32, rowStep * 0.5);

  for (let row = 0; row < rows; row++) {
    const y = topY + 1.0 + (row + 0.5) * rowStep;

    let rowMode;
    if (highDensity) {
      const r = Math.random();
      rowMode = r < 0.18 ? 'dark' : r < 0.55 ? 'active' : 'sparse';
    } else {
      rowMode = row === 0 && Math.random() < 0.45 ? 'full' : 'sparse';
    }

    if (rowMode === 'dark') continue;

    for (let side = 0; side < 4; side++) {
      const faceWidth = side < 2 ? w : d;
      const cols = Math.max(1, Math.round(faceWidth / (highDensity ? 1.5 : 2.4)));
      const cell = faceWidth / cols;
      const winW = highDensity
        ? Math.max(0.2, Math.min(0.28, cell * 0.4))
        : Math.max(0.18, Math.min(0.22, cell * 0.45));
      const depth = highDensity ? 0.08 : 0.06;

      const mask = buildColumnMask(cols, rowMode);

      for (let c = 0; c < cols; c++) {
        if (!mask[c]) continue;

        const offset = -faceWidth / 2 + cell * (c + 0.5);

        const color = new THREE.Color(
          WINDOW_COLORS[(Math.random() * WINDOW_COLORS.length) | 0]
        );

        if (side < 2) {
          const dir = side === 0 ? 1 : -1;
          windowItems.push({
            x: x + offset,
            y,
            z: z + dir * (d / 2 + 0.04),
            sx: winW,
            sy,
            sz: depth,
            color
          });
        } else {
          const dir = side === 2 ? 1 : -1;
          windowItems.push({
            x: x + dir * (w / 2 + 0.04),
            y,
            z: z + offset,
            sx: depth,
            sy,
            sz: winW,
            color
          });
        }
      }
    }
  }
}

export function createBuildings(worldData, topY) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Buildings';

  const roadSamples = sampleRoads(worldData);
  const parks = worldData.parks || [];
  const maxIslandRadius = worldData.island.radiusX - 13;

  const placed = [];
  const buildingItems = [];
  const windowItems = [];

  const downtown = worldData.districts.find((d) => d.id === 'downtown');

  if (downtown) {
    const h = worldData.buildings.maxHeight || 48;
    const w = 8;
    const d = 8;
    const x = downtown.centre.x + 9;
    const z = downtown.centre.z - 10;

    buildingItems.push({
      x,
      z,
      w,
      h,
      d,
      color: new THREE.Color('#141b2d')
    });
    placed.push({ x, z, r: Math.max(w, d) * 0.6 });
    addWindows(windowItems, x, z, topY, w, d, h, true);

    const spireMat = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.6,
      metalness: 0.4
    });

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.35, 11, 6),
      spireMat
    );
    spire.position.set(x, topY + h + 5.5, z);
    group.add(spire);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#ff3344' })
    );
    beacon.position.set(x, topY + h + 11.2, z);
    group.add(beacon);
  }

  worldData.districts.forEach((district) => {
    const divisor = BUILDING_DENSITY_DIVISOR[district.density] || 180;
    const count = Math.max(
      4,
      Math.round((district.radius * district.radius) / divisor)
    );

    let placedCount = 0;

    for (let attempt = 0; attempt < count * 24 && placedCount < count; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.sqrt(Math.random()) * district.radius * 0.82;
      const x = district.centre.x + Math.cos(angle) * distance;
      const z = district.centre.z + Math.sin(angle) * distance;

      if (Math.hypot(x, z) > maxIslandRadius) continue;
      if (isInsidePark(x, z, parks)) continue;

      const { w, d, h } = getDimensions(district, worldData);
      const footprint = Math.max(w, d) / 2 + 1.4;

      if (isOnRoad(x, z, footprint, roadSamples)) continue;

      if (
        placed.some(
          (p) => Math.hypot(x - p.x, z - p.z) < p.r + footprint
        )
      ) {
        continue;
      }

      placed.push({ x, z, r: footprint });
      placedCount++;

      const color = new THREE.Color().setHSL(
        0.62 + Math.random() * 0.04,
        0.24,
        0.09 + Math.random() * 0.06
      );

      buildingItems.push({ x, z, w, h, d, color });
      const highDensity = district.type === 'commercial' || h >= 18;
      addWindows(windowItems, x, z, topY, w, d, h, highDensity);
    }
  });

  // ---- street-front low-rise pass ----
  const streetTypes = new Set(['street', 'local', 'industrial', 'back']);
  const MAX_STREET_FRONTS = 240;
  const MAX_PER_ROAD = 10;
  const STREET_STEP = 17;
  const dcx = downtown ? downtown.centre.x : 0;
  const dcz = downtown ? downtown.centre.z : 0;
  let streetPlaced = 0;

  for (const road of worldData.roads) {
    if (streetPlaced >= MAX_STREET_FRONTS) break;
    if (!streetTypes.has(road.type)) continue;

    const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'catmullrom', 0.5);
    const len = curve.getLength();
    if (len < 24) continue;

    let placedOnRoad = 0;

    for (
      let d = 8;
      d < len - 6 && placedOnRoad < MAX_PER_ROAD && streetPlaced < MAX_STREET_FRONTS;
      d += STREET_STEP
    ) {
      const t = d / len;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const nx = -tan.z;
      const nz = tan.x;

      for (const side of [1, -1]) {
        if (placedOnRoad >= MAX_PER_ROAD || streetPlaced >= MAX_STREET_FRONTS) break;

        const w = 4 + Math.random() * 3;
        const dpt = 4 + Math.random() * 3;
        const h = 3.5 + Math.random() * 6;
        const footprint = Math.max(w, dpt) / 2 + 1.4;

        const offset = road.width / 2 + footprint + 1.2;
        const x = p.x + nx * side * offset;
        const z = p.z + nz * side * offset;

        if (Math.hypot(x, z) > maxIslandRadius) continue;
        if (Math.hypot(x - dcx, z - dcz) < 120) continue;
        if (isInsidePark(x, z, parks)) continue;
        if (isOnRoad(x, z, footprint, roadSamples)) continue;
        if (placed.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + footprint)) continue;

        placed.push({ x, z, r: footprint });
        placedOnRoad++;
        streetPlaced++;

        const color = new THREE.Color().setHSL(
          0.6 + Math.random() * 0.06,
          0.22,
          0.1 + Math.random() * 0.05
        );

        buildingItems.push({ x, z, w, h, d: dpt, color });
        addWindows(windowItems, x, z, topY, w, dpt, h, false);
      }
    }
  }

  const dummy = new THREE.Object3D();

  const buildingGeometry = new THREE.BoxGeometry(1, 1, 1);
  const buildingMaterial = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.85,
    metalness: 0.1
  });

  const buildingsMesh = new THREE.InstancedMesh(
    buildingGeometry,
    buildingMaterial,
    buildingItems.length
  );
  buildingsMesh.name = 'City_Blocks';
  buildingsMesh.castShadow = true;
  buildingsMesh.receiveShadow = true;

  buildingItems.forEach((b, i) => {
    dummy.position.set(b.x, topY + b.h / 2, b.z);
    dummy.scale.set(b.w, b.h, b.d);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    buildingsMesh.setMatrixAt(i, dummy.matrix);
    buildingsMesh.setColorAt(i, b.color);
  });

  buildingsMesh.instanceMatrix.needsUpdate = true;
  if (buildingsMesh.instanceColor) buildingsMesh.instanceColor.needsUpdate = true;
  group.add(buildingsMesh);

  const windowGeometry = new THREE.BoxGeometry(1, 1, 1);
  const windowMaterial = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  const windowsMesh = new THREE.InstancedMesh(
    windowGeometry,
    windowMaterial,
    windowItems.length
  );
  windowsMesh.name = 'City_Windows';

  windowItems.forEach((w, i) => {
    dummy.position.set(w.x, w.y, w.z);
    dummy.scale.set(w.sx, w.sy, w.sz);
    dummy.rotation.set(0, 0, 0);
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