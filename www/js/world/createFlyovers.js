import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

function segIntersect(a, b, c, d) {
  const rX = b.x - a.x;
  const rZ = b.z - a.z;
  const sX = d.x - c.x;
  const sZ = d.z - c.z;
  const denom = rX * sZ - rZ * sX;
  if (Math.abs(denom) < 1e-6) return null;
  const t = ((c.x - a.x) * sZ - (c.z - a.z) * sX) / denom;
  const u = ((c.x - a.x) * rZ - (c.z - a.z) * rX) / denom;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return {
    x: a.x + t * rX,
    z: a.z + t * rZ,
    dirA: { x: rX, z: rZ },
    dirB: { x: sX, z: sZ }
  };
}

function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function nearestCurveU(curve, x, z, samples = 80) {
  let bestU = 0;
  let bestDistSq = Infinity;
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const p = curve.getPointAt(u);
    const dx = p.x - x;
    const dz = p.z - z;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestU = u;
    }
  }
  const step = 1 / samples;
  let lo = Math.max(0, bestU - step);
  let hi = Math.min(1, bestU + step);
  for (let k = 0; k < 20; k++) {
    const mid = (lo + hi) * 0.5;
    const pMid = curve.getPointAt(mid);
    const dMid = (pMid.x - x) ** 2 + (pMid.z - z) ** 2;
    const pLo = curve.getPointAt(Math.max(0, mid - step * 0.1));
    const pHi = curve.getPointAt(Math.min(1, mid + step * 0.1));
    if ((pLo.x - x) ** 2 + (pLo.z - z) ** 2 < dMid) {
      hi = mid;
    } else if ((pHi.x - x) ** 2 + (pHi.z - z) ** 2 < dMid) {
      lo = mid;
    } else {
      break;
    }
  }
  return (lo + hi) * 0.5;
}

function pushOutwardTriangle(positions, indices, a, b, c, ex, ey, ez) {
  const ax = positions[a * 3], ay = positions[a * 3 + 1], az = positions[a * 3 + 2];
  const bx = positions[b * 3], by = positions[b * 3 + 1], bz = positions[b * 3 + 2];
  const cx = positions[c * 3], cy = positions[c * 3 + 1], cz = positions[c * 3 + 2];

  const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
  const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;

  const nx = e1y * e2z - e1z * e2y;
  const ny = e1z * e2x - e1x * e2z;
  const nz = e1x * e2y - e1y * e2x;

  const dot = nx * ex + ny * ey + nz * ez;
  if (dot >= 0) {
    indices.push(a, b, c);
  } else {
    indices.push(a, c, b);
  }
}

function buildDeckGeometry(samples, halfWidth, thickness) {
  const n = samples.length;
  if (n < 2) return null;

  const positions = [];
  const indices = [];

  for (let i = 0; i < n; i++) {
    const s = samples[i];
    const yTop = s.yTop;
    const yBot = s.yTop - thickness;
    const ox = s.nx * halfWidth;
    const oz = s.nz * halfWidth;

    const tlx = s.x + ox;
    const tlz = s.z + oz;
    const trx = s.x - ox;
    const trz = s.z - oz;

    // 0: top-left, 1: top-right, 2: bot-left, 3: bot-right
    positions.push(tlx, yTop, tlz);
    positions.push(trx, yTop, trz);
    positions.push(tlx, yBot, tlz);
    positions.push(trx, yBot, trz);
  }

  for (let i = 0; i < n - 1; i++) {
    const a = i * 4;
    const b = (i + 1) * 4;

    const n1x = samples[i].nx;
    const n1z = samples[i].nz;
    const n2x = samples[i + 1].nx;
    const n2z = samples[i + 1].nz;
    let avx = n1x + n2x;
    let avz = n1z + n2z;
    const avLen = Math.hypot(avx, avz) || 1;
    avx /= avLen;
    avz /= avLen;

    // Top surface — face up
    pushOutwardTriangle(positions, indices, a, b, a + 1, 0, 1, 0);
    pushOutwardTriangle(positions, indices, a + 1, b, b + 1, 0, 1, 0);

    // Left skirt — face outward left (+nx)
    pushOutwardTriangle(positions, indices, a, a + 2, b, avx, 0, avz);
    pushOutwardTriangle(positions, indices, a + 2, b + 2, b, avx, 0, avz);

    // Right skirt — face outward right (-nx)
    pushOutwardTriangle(positions, indices, a + 1, b + 1, a + 3, -avx, 0, -avz);
    pushOutwardTriangle(positions, indices, a + 3, b + 1, b + 3, -avx, 0, -avz);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function makeGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,248,228,1)');
  g.addColorStop(0.35, 'rgba(255,225,175,0.65)');
  g.addColorStop(1, 'rgba(255,225,175,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function createFlyovers(worldData, topY) {
  const F = COCKPIT.flyovers;
  const R = COCKPIT.roads;
  const group = new THREE.Group();
  group.name = 'Paradisio_Flyovers';

  const zones = [];
  group.userData.zones = zones;

  if (!F || !F.enabled) return group;

  const roads = worldData.roads || [];
  const elevatedIds = new Set(F.elevatedRoadIds || []);
  const elevatedTypes = new Set(F.elevatedRoadTypes || []);

  const isElevatedCandidate = (road) =>
    elevatedIds.has(road.id) || elevatedTypes.has(road.type);

  const isMajorCrossing = (road) => {
    const w = R.widths[road.type] || road.width;
    return w >= 14 || elevatedIds.has(road.id) || elevatedTypes.has(road.type);
  };

  const curves = roads.map((road) => {
    const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'centripetal');
    return {
      road,
      curve,
      length: curve.getLength(),
      width: R.widths[road.type] || road.width
    };
  });

  const candidates = [];

  for (let i = 0; i < curves.length; i++) {
    for (let j = i + 1; j < curves.length; j++) {
      const A = curves[i];
      const B = curves[j];

      if (!isElevatedCandidate(A.road) && !isElevatedCandidate(B.road)) continue;
      if (!isMajorCrossing(A.road) || !isMajorCrossing(B.road)) continue;

      const samplesA = A.curve.getPoints(Math.max(24, Math.round(A.length / 20)));
      const samplesB = B.curve.getPoints(Math.max(24, Math.round(B.length / 20)));

      for (let a = 0; a < samplesA.length - 1; a++) {
        for (let b = 0; b < samplesB.length - 1; b++) {
          const hit = segIntersect(samplesA[a], samplesA[a + 1], samplesB[b], samplesB[b + 1]);
          if (!hit) continue;

          const la = Math.hypot(hit.dirA.x, hit.dirA.z) || 1;
          const lb = Math.hypot(hit.dirB.x, hit.dirB.z) || 1;
          const cross = Math.abs((hit.dirA.x * hit.dirB.z - hit.dirA.z * hit.dirB.x) / (la * lb));
          if (cross < F.minCrossingAngle) continue;

          let elevated = null;
          const aCand = isElevatedCandidate(A.road);
          const bCand = isElevatedCandidate(B.road);

          if (aCand && !bCand) elevated = A;
          else if (bCand && !aCand) elevated = B;
          else {
            const score = (r) => {
              if (r.type === 'coastal') return 3;
              if (r.type === 'arterial') return 2;
              return 1;
            };
            elevated = score(A.road) >= score(B.road) ? A : B;
          }

          candidates.push({
            x: hit.x,
            z: hit.z,
            elevated,
            distToCentre: Math.hypot(hit.x, hit.z)
          });
        }
      }
    }
  }

  candidates.sort((a, b) => a.distToCentre - b.distToCentre);

  const selected = [];
  for (const c of candidates) {
    if (selected.length >= F.maxFlyovers) break;
    if (selected.some((s) => Math.hypot(s.x - c.x, s.z - c.z) < F.pavementTrimRadius * 1.6)) continue;
    selected.push(c);
  }

  const deckMat = new THREE.MeshStandardMaterial({
    color: F.deckColor,
    emissive: F.deckEmissive,
    emissiveIntensity: F.deckEmissiveIntensity,
    roughness: F.deckRoughness,
    metalness: 0.05,
    side: THREE.DoubleSide
  });

  const barrierMat = new THREE.MeshStandardMaterial({
    color: F.barrierColor,
    roughness: 0.85,
    metalness: 0.08
  });

  const barrierTopMat = new THREE.MeshStandardMaterial({
    color: F.barrierTopColor,
    roughness: 0.8,
    metalness: 0.08
  });

  const pierMat = new THREE.MeshStandardMaterial({
    color: F.pierColor,
    roughness: 0.92,
    metalness: 0.05
  });

  const poleMat = new THREE.MeshStandardMaterial({
    color: '#1c222d',
    roughness: 0.85,
    metalness: 0.2
  });

  const bulbMat = new THREE.MeshBasicMaterial({ color: F.deckLightBulbColor });

  const dashMat = new THREE.MeshBasicMaterial({ color: F.dashColor });

  const shadowMat = new THREE.MeshBasicMaterial({
    color: F.underpassShadowColor,
    transparent: true,
    opacity: F.underpassShadowOpacity,
    depthWrite: false
  });

  const barrierItems = [];
  const barrierTopItems = [];
  const pierItems = [];
  const pierCapItems = [];
  const dashItems = [];
  const deckLightPoleItems = [];
  const deckLightBulbItems = [];
  const deckLightGlowItems = [];
  const underpassShadowItems = [];

  const dummy = new THREE.Object3D();
  const totalElev = F.deckHeight + F.deckThickness;

  selected.forEach((c) => {
    const { elevated, x, z } = c;
    const road = elevated.road;
    const curve = elevated.curve;
    const length = elevated.length;
    const closed = Boolean(road.closed);
    const width = elevated.width;

    const uCenter = nearestCurveU(curve, x, z, 80);
    const dCenter = uCenter * length;

    const halfDeck = Math.max(18, F.intersectionDetectRadius * 0.8);
    const rampLen = Math.min(F.rampLength, length * 0.28);

    let dStart = dCenter - halfDeck - rampLen;
    let dEnd = dCenter + halfDeck + rampLen;

    if (!closed) {
      if (dStart < F.rampStartMargin) {
        const shift = F.rampStartMargin - dStart;
        dStart += shift;
        dCenter += shift;
        dEnd += shift;
      }
      if (dEnd > length - F.rampStartMargin) {
        const shift = dEnd - (length - F.rampStartMargin);
        dStart -= shift;
        dCenter -= shift;
        dEnd -= shift;
      }
    }

    const dDeckStart = dCenter - halfDeck;
    const dDeckEnd = dCenter + halfDeck;
    const deckWidth = Math.max(10, width * F.deckWidthFactor);
    const halfDeckWidth = deckWidth / 2;
    const baseRoadY = topY + R.surfaceYOffset;

    const totalLen = Math.max(1, dEnd - dStart);
    const steps = Math.max(48, Math.min(220, Math.ceil(totalLen / F.barrierStep)));
    const segLenEst = totalLen / steps;

    const samples = [];

    for (let k = 0; k <= steps; k++) {
      const frac = k / steps;
      const dRaw = dStart + frac * totalLen;
      const dSample = closed
        ? ((dRaw % length) + length) % length
        : Math.max(0, Math.min(length, dRaw));

      const u = dSample / length;
      const p = curve.getPointAt(u);
      const tan = curve.getTangentAt(u);
      const tLen = Math.hypot(tan.x, tan.z) || 1;
      const tx = tan.x / tLen;
      const tz = tan.z / tLen;
      const nx = -tz;
      const nz = tx;

      let elev = 0;
      if (dRaw >= dDeckStart && dRaw <= dDeckEnd) {
        elev = totalElev;
      } else if (dRaw > dStart && dRaw < dDeckStart) {
        elev = totalElev * smoothstep((dRaw - dStart) / Math.max(1, dDeckStart - dStart));
      } else if (dRaw > dDeckEnd && dRaw < dEnd) {
        elev = totalElev * smoothstep((dEnd - dRaw) / Math.max(1, dEnd - dDeckEnd));
      }

      const yTop = baseRoadY + elev;

      samples.push({
        x: p.x,
        z: p.z,
        yTop,
        elev,
        nx,
        nz,
        tx,
        tz,
        dRaw,
        segLen: segLenEst
      });
    }

    // Deck mesh
    const deckGeo = buildDeckGeometry(samples, halfDeckWidth, F.deckThickness);
    if (deckGeo) {
      const mesh = new THREE.Mesh(deckGeo, deckMat);
      mesh.name = `Flyover_${road.id}`;
      group.add(mesh);
    }

    // Continuous barriers (segment midpoints, overlapping)
    for (let i = 0; i < samples.length - 1; i++) {
      const s1 = samples[i];
      const s2 = samples[i + 1];
      const mx = (s1.x + s2.x) / 2;
      const mz = (s1.z + s2.z) / 2;
      const myTop = (s1.yTop + s2.yTop) / 2;
      const dx = s2.x - s1.x;
      const dz = s2.z - s1.z;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 0.01) continue;

      const tx = dx / segLen;
      const tz = dz / segLen;
      const nx = -tz;
      const nz = tx;
      const yaw = Math.atan2(tx, tz);
      const bLen = segLen + F.barrierOverlap;

      for (const side of [-1, 1]) {
        const bx = mx + nx * side * (halfDeckWidth - F.barrierWidth * 0.5);
        const bz = mz + nz * side * (halfDeckWidth - F.barrierWidth * 0.5);

        barrierItems.push({
          x: bx,
          y: myTop + F.barrierHeight / 2,
          z: bz,
          ry: yaw,
          sx: F.barrierWidth,
          sy: F.barrierHeight,
          sz: bLen
        });

        barrierTopItems.push({
          x: bx,
          y: myTop + F.barrierHeight + F.barrierTopHeight / 2,
          z: bz,
          ry: yaw,
          sx: F.barrierWidth * 1.05,
          sy: F.barrierTopHeight,
          sz: bLen
        });
      }
    }

    // Deck streetlights
    const deckLen = dDeckEnd - dDeckStart;
    const lightStep = Math.min(F.deckLightSpacing, Math.max(14, deckLen * 0.45));
    let lightAccum = 0;

    for (let i = 0; i < samples.length - 1; i++) {
      const s1 = samples[i];
      const s2 = samples[i + 1];
      const segLen = Math.hypot(s2.x - s1.x, s2.z - s1.z);
      const onDeck = s1.elev > totalElev * 0.92 && s2.elev > totalElev * 0.92;

      if (!onDeck) {
        lightAccum = 0;
        continue;
      }

      lightAccum += segLen;
      if (lightAccum >= lightStep) {
        lightAccum -= lightStep;
        const mx = (s1.x + s2.x) / 2;
        const mz = (s1.z + s2.z) / 2;
        const myTop = (s1.yTop + s2.yTop) / 2;
        const nx = s1.nx;
        const nz = s1.nz;

        for (const side of [-1, 1]) {
          const lx = mx + nx * side * (halfDeckWidth - F.barrierWidth - 0.7);
          const lz = mz + nz * side * (halfDeckWidth - F.barrierWidth - 0.7);
          const poleH = F.deckLightPoleHeight;

          deckLightPoleItems.push({
            x: lx,
            y: myTop + poleH / 2,
            z: lz,
            sx: 0.16,
            sy: poleH,
            sz: 0.16
          });

          deckLightBulbItems.push({
            x: lx,
            y: myTop + poleH,
            z: lz
          });

          deckLightGlowItems.push({
            x: lx,
            y: myTop + poleH,
            z: lz
          });
        }
      }
    }

    // Underpass shadow on the road below
    if (F.underpassShadowEnabled) {
      const shadowY = baseRoadY + Math.min(F.underpassShadowYOffset || 0.02, 0.03);

      for (let i = 0; i < samples.length - 1; i++) {
        const s1 = samples[i];
        const s2 = samples[i + 1];
        const elevMid = (s1.elev + s2.elev) / 2;
        if (elevMid < 4) continue;

        const mx = (s1.x + s2.x) / 2;
        const mz = (s1.z + s2.z) / 2;
        const dx = s2.x - s1.x;
        const dz = s2.z - s1.z;
        const segLen = Math.hypot(dx, dz);
        if (segLen < 0.01) continue;

        const tx = dx / segLen;
        const tz = dz / segLen;
        const yaw = Math.atan2(tx, tz);

        underpassShadowItems.push({
          x: mx,
          y: shadowY,
          z: mz,
          ry: yaw,
          sx: deckWidth * F.underpassShadowWidthFactor,
          sz: segLen + 0.4
        });
      }
    }

    // Centre dashes on ramp and deck
    const dashStart = dStart + 6;
    const dashEnd = dEnd - 6;

    for (let d = dashStart; d < dashEnd; d += F.dashPitch) {
      const dSample = closed
        ? ((d % length) + length) % length
        : Math.max(0, Math.min(length, d));
      const u = dSample / length;
      const p = curve.getPointAt(u);
      const tan = curve.getTangentAt(u);
      const tLen = Math.hypot(tan.x, tan.z) || 1;
      const tx = tan.x / tLen;
      const tz = tan.z / tLen;
      const yaw = Math.atan2(tx, tz);

      let elev = 0;
      if (d >= dDeckStart && d <= dDeckEnd) {
        elev = totalElev;
      } else if (d > dStart && d < dDeckStart) {
        elev = totalElev * smoothstep((d - dStart) / Math.max(1, dDeckStart - dStart));
      } else if (d > dDeckEnd && d < dEnd) {
        elev = totalElev * smoothstep((dEnd - d) / Math.max(1, dEnd - dDeckEnd));
      }

      dashItems.push({
        x: p.x,
        y: baseRoadY + elev + 0.06,
        z: p.z,
        ry: yaw,
        sx: F.dashScaleX,
        sy: F.dashScaleY,
        sz: F.dashScaleZ
      });
    }

    // Support piers under elevated sections
    for (let d = dStart + F.pierSpacing * 0.6; d < dEnd - F.pierSpacing * 0.4; d += F.pierSpacing) {
      const dSample = closed
        ? ((d % length) + length) % length
        : Math.max(0, Math.min(length, d));
      const u = dSample / length;
      const p = curve.getPointAt(u);
      const tan = curve.getTangentAt(u);
      const tLen = Math.hypot(tan.x, tan.z) || 1;
      const tx = tan.x / tLen;
      const tz = tan.z / tLen;
      const yaw = Math.atan2(tx, tz);

      let elev = 0;
      if (d >= dDeckStart && d <= dDeckEnd) {
        elev = totalElev;
      } else if (d > dStart && d < dDeckStart) {
        elev = totalElev * smoothstep((d - dStart) / Math.max(1, dDeckStart - dStart));
      } else if (d > dDeckEnd && d < dEnd) {
        elev = totalElev * smoothstep((dEnd - d) / Math.max(1, dEnd - dDeckEnd));
      }

      const bottomY = baseRoadY + elev - F.deckThickness;
      const pierHeight = bottomY - (topY + F.pierYOffset);
      if (pierHeight < 3) continue;

      pierItems.push({
        x: p.x,
        y: topY + F.pierYOffset + pierHeight / 2,
        z: p.z,
        ry: yaw,
        sx: F.pierWidth,
        sy: pierHeight,
        sz: F.pierWidth
      });

      pierCapItems.push({
        x: p.x,
        y: bottomY - F.pierCapHeight / 2,
        z: p.z,
        ry: yaw,
        sx: deckWidth * 0.72,
        sy: F.pierCapHeight,
        sz: F.pierWidth * 1.25
      });
    }

    zones.push({
      x,
      z,
      radius: F.pavementTrimRadius,
      roadId: road.id,
      deckHeight: F.deckHeight
    });
  });

  const unitBox = new THREE.BoxGeometry(1, 1, 1);

  if (barrierItems.length > 0) {
    const barriers = new THREE.InstancedMesh(unitBox, barrierMat, barrierItems.length);
    barriers.name = 'Flyover_Barriers';
    barrierItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.ry, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      barriers.setMatrixAt(i, dummy.matrix);
    });
    barriers.instanceMatrix.needsUpdate = true;
    group.add(barriers);
  }

  if (barrierTopItems.length > 0) {
    const tops = new THREE.InstancedMesh(unitBox, barrierTopMat, barrierTopItems.length);
    tops.name = 'Flyover_Barrier_Tops';
    barrierTopItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.ry, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      tops.setMatrixAt(i, dummy.matrix);
    });
    tops.instanceMatrix.needsUpdate = true;
    group.add(tops);
  }

  if (pierItems.length > 0) {
    const piers = new THREE.InstancedMesh(unitBox, pierMat, pierItems.length);
    piers.name = 'Flyover_Piers';
    pierItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.ry, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      piers.setMatrixAt(i, dummy.matrix);
    });
    piers.instanceMatrix.needsUpdate = true;
    group.add(piers);
  }

  if (pierCapItems.length > 0) {
    const caps = new THREE.InstancedMesh(unitBox, pierMat, pierCapItems.length);
    caps.name = 'Flyover_Pier_Caps';
    pierCapItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.ry, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
    });
    caps.instanceMatrix.needsUpdate = true;
    group.add(caps);
  }

  if (dashItems.length > 0) {
    const dashes = new THREE.InstancedMesh(unitBox, dashMat, dashItems.length);
    dashes.name = 'Flyover_Dashes';
    dashItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.ry, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      dashes.setMatrixAt(i, dummy.matrix);
    });
    dashes.instanceMatrix.needsUpdate = true;
    group.add(dashes);
  }

  if (deckLightPoleItems.length > 0) {
    const poles = new THREE.InstancedMesh(unitBox, poleMat, deckLightPoleItems.length);
    poles.name = 'Flyover_Light_Poles';
    deckLightPoleItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      poles.setMatrixAt(i, dummy.matrix);
    });
    poles.instanceMatrix.needsUpdate = true;
    group.add(poles);
  }

  if (deckLightBulbItems.length > 0) {
    const bulbGeo = new THREE.SphereGeometry(F.deckLightBulbRadius, 8, 6);
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, deckLightBulbItems.length);
    bulbs.name = 'Flyover_Light_Bulbs';
    deckLightBulbItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bulbs.setMatrixAt(i, dummy.matrix);
    });
    bulbs.instanceMatrix.needsUpdate = true;
    group.add(bulbs);
  }

  if (deckLightGlowItems.length > 0) {
    const positions = new Float32Array(deckLightGlowItems.length * 3);
    deckLightGlowItems.forEach((p, i) => {
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 5,
      map: makeGlowTexture(),
      color: '#ffe2b4',
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: false
    });
    const glow = new THREE.Points(geo, mat);
    glow.name = 'Flyover_Light_Glows';
    glow.frustumCulled = false;
    group.add(glow);
  }

  if (underpassShadowItems.length > 0) {
    const shadows = new THREE.InstancedMesh(unitBox, shadowMat, underpassShadowItems.length);
    shadows.name = 'Flyover_Underpass_Shadows';
    underpassShadowItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.ry, 0);
      dummy.scale.set(it.sx, 0.02, it.sz);
      dummy.updateMatrix();
      shadows.setMatrixAt(i, dummy.matrix);
    });
    shadows.instanceMatrix.needsUpdate = true;
    group.add(shadows);
  }

  return group;
}