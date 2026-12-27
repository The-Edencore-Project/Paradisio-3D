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
    dirB: { x: sX, z: sZ },
    tA: t,
    tB: u
  };
}

function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function nearestCurveU(curve, x, z, samples = 60) {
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
  // Refine locally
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

function buildDeckGeometry(samples, halfWidth, thickness) {
  const n = samples.length;
  if (n < 2) return null;

  const positions = [];
  const indices = [];

  for (let i = 0; i < n; i++) {
    const s = samples[i];
    const yTop = s.y;
    const yBot = s.y - thickness;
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

    // Top surface
    indices.push(a, b, a + 1);
    indices.push(a + 1, b, b + 1);

    // Left side skirt
    indices.push(a, a + 2, b);
    indices.push(a + 2, b + 2, b);

    // Right side skirt
    indices.push(a + 1, b + 1, a + 3);
    indices.push(a + 3, b + 1, b + 3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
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

          // Decide which road is elevated
          let elevated = null;
          let ground = null;

          const aCand = isElevatedCandidate(A.road);
          const bCand = isElevatedCandidate(B.road);

          if (aCand && !bCand) {
            elevated = A;
            ground = B;
          } else if (bCand && !aCand) {
            elevated = B;
            ground = A;
          } else {
            // Both candidates: prioritize coastal > arterial > main
            const score = (r) => {
              if (r.type === 'coastal') return 3;
              if (r.type === 'arterial') return 2;
              return 1;
            };
            if (score(A.road) >= score(B.road)) {
              elevated = A;
              ground = B;
            } else {
              elevated = B;
              ground = A;
            }
          }

          candidates.push({
            x: hit.x,
            z: hit.z,
            elevated,
            ground,
            distToCentre: Math.hypot(hit.x, hit.z)
          });
        }
      }
    }
  }

  // Sort by proximity to downtown centre for deterministic placement
  candidates.sort((a, b) => a.distToCentre - b.distToCentre);

  const selected = [];
  for (const c of candidates) {
    if (selected.length >= F.maxFlyovers) break;

    if (selected.some((s) => Math.hypot(s.x - c.x, s.z - c.z) < F.pavementTrimRadius * 1.6)) {
      continue;
    }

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
    roughness: 0.9,
    metalness: 0.1
  });

  const pierMat = new THREE.MeshStandardMaterial({
    color: F.pierColor,
    roughness: 0.92,
    metalness: 0.05
  });

  const dashMat = new THREE.MeshBasicMaterial({ color: F.dashColor });

  const barrierItems = [];
  const pierItems = [];
  const pierCapItems = [];
  const dashItems = [];

  const dummy = new THREE.Object3D();

  selected.forEach((c) => {
    const { elevated, ground, x, z } = c;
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

    const totalSteps = F.rampSegments * 2 + 12;
    const samples = [];

    for (let k = 0; k <= totalSteps; k++) {
      const frac = k / totalSteps;
      const dRaw = dStart + frac * (dEnd - dStart);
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
        elev = F.deckHeight;
      } else if (dRaw > dStart && dRaw < dDeckStart) {
        elev = F.deckHeight * smoothstep((dRaw - dStart) / Math.max(1, dDeckStart - dStart));
      } else if (dRaw > dDeckEnd && dRaw < dEnd) {
        elev = F.deckHeight * smoothstep((dEnd - dRaw) / Math.max(1, dEnd - dDeckEnd));
      }

      const yTop = baseRoadY + elev + F.deckThickness;

      samples.push({
        x: p.x,
        z: p.z,
        y: yTop,
        elev,
        nx,
        nz,
        tx,
        tz,
        dRaw
      });
    }

    const deckGeo = buildDeckGeometry(samples, halfDeckWidth, F.deckThickness);
    if (deckGeo) {
      const mesh = new THREE.Mesh(deckGeo, deckMat);
      mesh.name = `Flyover_${road.id}`;
      group.add(mesh);
    }

    // Barriers along both sides
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const yBarrier = s.y + F.barrierHeight / 2;
      const yaw = Math.atan2(s.tx, s.tz);

      for (const side of [-1, 1]) {
        const bx = s.x + s.nx * side * (halfDeckWidth - F.barrierWidth * 0.5);
        const bz = s.z + s.nz * side * (halfDeckWidth - F.barrierWidth * 0.5);
        barrierItems.push({
          x: bx,
          y: yBarrier,
          z: bz,
          ry: yaw,
          sx: F.barrierWidth,
          sy: F.barrierHeight,
          sz: 6.5
        });
      }
    }

    // Centre dashes on deck and ramps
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
        elev = F.deckHeight;
      } else if (d > dStart && d < dDeckStart) {
        elev = F.deckHeight * smoothstep((d - dStart) / Math.max(1, dDeckStart - dStart));
      } else if (d > dDeckEnd && d < dEnd) {
        elev = F.deckHeight * smoothstep((dEnd - d) / Math.max(1, dEnd - dDeckEnd));
      }

      const yTop = baseRoadY + elev + F.deckThickness + 0.06;
      dashItems.push({
        x: p.x,
        y: yTop,
        z: p.z,
        ry: yaw,
        sx: F.dashScaleX,
        sy: F.dashScaleY,
        sz: F.dashScaleZ
      });
    }

    // Support piers under elevated section
    const pierStep = F.pierSpacing;
    for (let d = dStart + pierStep * 0.6; d < dEnd - pierStep * 0.4; d += pierStep) {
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
        elev = F.deckHeight;
      } else if (d > dStart && d < dDeckStart) {
        elev = F.deckHeight * smoothstep((d - dStart) / Math.max(1, dDeckStart - dStart));
      } else if (d > dDeckEnd && d < dEnd) {
        elev = F.deckHeight * smoothstep((dEnd - d) / Math.max(1, dEnd - dDeckEnd));
      }

      const bottomY = baseRoadY + elev;
      const pierHeight = bottomY - (topY + F.pierYOffset);
      if (pierHeight < 2.5) continue;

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

  return group;
}