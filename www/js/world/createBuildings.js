import * as THREE from 'three';

const WINDOW_COLORS = ['#ffd166', '#ffbe46', '#ffe9b0', '#ff9f43'];

const HEIGHT_OVERRIDES = {
  waterfront: [6, 16]
};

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
      id: road.id,
      road,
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

function isOnRoad(x, z, radius, roadSamples, excludeId) {
  for (const road of roadSamples) {
    if (excludeId && road.id === excludeId) continue;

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

function isInPark(x, z, radius, parks) {
  return parks.some(
    (park) => Math.hypot(x - park.centre.x, z - park.centre.z) < park.radius + radius
  );
}

function districtFor(x, z, districts) {
  let best = null;
  let bestRatio = Infinity;

  for (const district of districts) {
    const ratio =
      Math.hypot(x - district.centre.x, z - district.centre.z) /
      district.radius;

    if (ratio < bestRatio) {
      bestRatio = ratio;
      best = district;
    }
  }

  if (!best || bestRatio > 2.1) return null;
  return best;
}

function dimensionsFor(district, worldData) {
  const heights =
    district.type === 'commercial'
      ? worldData.buildings.downtownHeightRange
      : district.type === 'industrial'
        ? worldData.buildings.industrialHeightRange
        : district.type === 'waterfront'
          ? HEIGHT_OVERRIDES.waterfront
          : worldData.buildings.residentialHeightRange;

  const sizes =
    district.type === 'commercial'
      ? [4.5, 8]
      : district.type === 'industrial'
        ? [5, 9]
        : district.type === 'waterfront'
          ? [4, 7]
          : [3, 6];

  const h = heights[0] + Math.random() * (heights[1] - heights[0]);
  const w = sizes[0] + Math.random() * (sizes[1] - sizes[0]);
  const d = sizes[0] + Math.random() * (sizes[1] - sizes[0]);

  return { w, d, h };
}

function addWindows(windowItems, x, z, topY, w, d, h, rot) {
  const rows = Math.max(1, Math.floor(h / 3.2));
  const rowStep = (h - 1.2) / (rows + 0.4);
  const sy = Math.min(0.65, rowStep * 0.45);

  const cos = Math.cos(rot);
  const sin = Math.sin(rot);

  for (let row = 0; row < rows; row++) {
    const y = topY + 1.0 + (row + 0.5) * rowStep;

    for (let side = 0; side < 4; side++) {
      for (const sign of [-1, 1]) {
        if (Math.random() < 0.22) continue;

        const color = new THREE.Color(
          WINDOW_COLORS[(Math.random() * WINDOW_COLORS.length) | 0]
        );

        let lx;
        let lz;
        let sx;
        let sz;

        if (side === 0 || side === 1) {
          const dir = side === 0 ? 1 : -1;
          lx = sign * w * 0.22;
          lz = dir * (d / 2 + 0.06);
          sx = w * 0.28;
          sz = 0.1;
        } else {
          const dir = side === 2 ? 1 : -1;
          lx = dir * (w / 2 + 0.06);
          lz = sign * d * 0.22;
          sx = 0.1;
          sz = d * 0.28;
        }

        const wx = x + lx * cos + lz * sin;
        const wz = z - lx * sin + lz * cos;

        windowItems.push({ x: wx, y, z: wz, sx, sy, sz, color, rot });
      }
    }
  }
}

export function createBuildings(worldData, topY) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Buildings';

  const roadSamples = sampleRoads(worldData);
  const parks = worldData.parks || [];
  const districts = worldData.districts || [];
  const landRadius = (worldData.island?.radiusX ?? 135) * 0.92;

  const placed = [];
  const buildingItems = [];
  const windowItems = [];

  function canPlace(x, z, r, excludeRoadId) {
    if (Math.hypot(x, z) + r > landRadius) return false;
    if (isInPark(x, z, r, parks)) return false;
    if (isOnRoad(x, z, r + 0.3, roadSamples, excludeRoadId)) return false;

    for (const p of placed) {
      const dx = x - p.x;
      const dz = z - p.z;
      const min = r + p.r + 0.35;
      if (dx * dx + dz * dz < min * min) return false;
    }

    return true;
  }

  function addBuilding(x, z, dims, rot) {
    const { w, d, h } = dims;
    const r = 0.5 * Math.hypot(w, d);
    placed.push({ x, z, r });

    const color = new THREE.Color().setHSL(
      0.62 + Math.random() * 0.04,
      0.24,
      0.09 + Math.random() * 0.07
    );

    buildingItems.push({ x, z, w, h, d, color, rot });
    addWindows(windowItems, x, z, topY, w, d, h, rot);
  }

  const downtown = districts.find((d) => d.id === 'downtown');

  if (downtown) {
    const h = worldData.buildings.maxHeight || 48;
    const w = 8;
    const d = 8;
    const x = downtown.centre.x + 9;
    const z = downtown.centre.z - 10;

    placed.push({ x, z, r: 5.8 });
    buildingItems.push({
      x,
      z,
      w,
      h,
      d,
      color: new THREE.Color('#141b2d'),
      rot: 0
    });
    addWindows(windowItems, x, z, topY, w, d, h, 0);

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

  function placeFrontage(roadSample) {
    const road = roadSample.road;
    const points = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(
      points,
      Boolean(road.closed),
      'catmullrom',
      0.5
    );

    const length = curve.getLength();
    if (length < 6) return;

    const divisions = Math.max(4, Math.round(length / 1.5));
    const samples = curve.getSpacedPoints(divisions);
    const spacing = length / divisions;

    const closed = Boolean(road.closed);
    const sampleCount = samples.length;
    const usable = closed ? sampleCount - 1 : sampleCount;

    let since = 1e9;
    let gap = 0;

    for (let i = 0; i < usable; i++) {
      since += spacing;
      if (since < gap) continue;

      const p = samples[i];
      const prev = closed
        ? samples[(i - 1 + usable) % usable]
        : samples[Math.max(i - 1, 0)];
      const next = closed
        ? samples[(i + 1) % usable]
        : samples[Math.min(i + 1, sampleCount - 1)];

      let tx = next.x - prev.x;
      let tz = next.z - prev.z;
      const tl = Math.hypot(tx, tz);

      if (tl < 1e-5) continue;

      tx /= tl;
      tz /= tl;

      const nx = -tz;
      const nz = tx;
      const yaw = Math.atan2(-tz, tx);

      const district = districtFor(p.x, p.z, districts);

      if (!district) {
        gap = 3.5;
        since = 0;
        continue;
      }

      let widest = 0;

      const dimsL = dimensionsFor(district, worldData);
      const rL = 0.5 * Math.hypot(dimsL.w, dimsL.d);
      const offL = roadSample.halfWidth + 1.2 + dimsL.d / 2;
      const lx = p.x + nx * offL;
      const lz = p.z + nz * offL;

      if (canPlace(lx, lz, rL, road.id)) {
        addBuilding(lx, lz, dimsL, yaw);
        widest = Math.max(widest, dimsL.w);
      }

      const dimsR = dimensionsFor(district, worldData);
      const rR = 0.5 * Math.hypot(dimsR.w, dimsR.d);
      const offR = roadSample.halfWidth + 1.2 + dimsR.d / 2;
      const rx = p.x - nx * offR;
      const rz = p.z - nz * offR;

      if (canPlace(rx, rz, rR, road.id)) {
        addBuilding(rx, rz, dimsR, yaw);
        widest = Math.max(widest, dimsR.w);
      }

      gap = widest > 0 ? widest + 1.5 : 4;
      since = 0;
    }
  }

  roadSamples.forEach(placeFrontage);

  function fillDistrict(district, count) {
    let placedCount = 0;

    for (let i = 0; i < count * 30 && placedCount < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.sqrt(Math.random()) * district.radius * 0.85;
      const x = district.centre.x + Math.cos(angle) * distance;
      const z = district.centre.z + Math.sin(angle) * distance;

      const dims = dimensionsFor(district, worldData);
      const r = 0.5 * Math.hypot(dims.w, dims.d);

      if (!canPlace(x, z, r, null)) continue;

      addBuilding(x, z, dims, 0);
      placedCount++;
    }
  }

  districts.forEach((district) => {
    const base = Math.round((district.radius * district.radius) / 140);
    const count =
      district.density === 'high'
        ? Math.max(10, base * 2)
        : Math.max(4, base);

    fillDistrict(district, count);
  });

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
    dummy.rotation.set(0, b.rot || 0, 0);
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
    dummy.rotation.set(0, w.rot || 0, 0);
    dummy.updateMatrix();
    windowsMesh.setMatrixAt(i, dummy.matrix);
    windowsMesh.setColorAt(i, w.color);
  });

  windowsMesh.instanceMatrix.needsUpdate = true;
  if (windowsMesh.instanceColor) windowsMesh.instanceColor.needsUpdate = true;
  group.add(windowsMesh);

  return group;
}