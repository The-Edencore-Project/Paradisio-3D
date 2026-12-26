import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

function sampleRoad(road) {
  const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
  const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'catmullrom', 0.5);
  const segments = road.closed
    ? Math.max(48, pts.length * 10)
    : Math.max(24, pts.length * 12);
  return curve.getPoints(segments).map((v) => ({ x: v.x, z: v.z }));
}

function raySegmentHit(ox, oz, dx, dz, ax, az, bx, bz) {
  const sx = bx - ax;
  const sz = bz - az;
  const denom = dx * sz - dz * sx;
  if (Math.abs(denom) < 1e-6) return null;
  const qx = ax - ox;
  const qz = az - oz;
  const t = (qx * sz - qz * sx) / denom;
  const u = (qx * dz - qz * dx) / denom;
  if (t < 0 || u < 0 || u > 1) return null;
  return t;
}

function pointToSegmentDistSq(px, pz, ax, az, bx, bz) {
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

function isNearOtherRoad(px, pz, samples, ignoreIndex, threshold) {
  const thrSq = threshold * threshold;
  for (let i = 0; i < samples.length; i++) {
    if (i === ignoreIndex) continue;
    const pts = samples[i];
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j];
      const b = pts[j + 1];
      if (pointToSegmentDistSq(px, pz, a.x, a.z, b.x, b.z) < thrSq) return true;
    }
  }
  return false;
}

function findHit(ox, oz, dx, dz, samples, ignoreIndex, minSkip, maxDist) {
  let bestT = Infinity;
  let best = null;
  for (let i = 0; i < samples.length; i++) {
    if (i === ignoreIndex) continue;
    const pts = samples[i];
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j];
      const b = pts[j + 1];
      const t = raySegmentHit(ox, oz, dx, dz, a.x, a.z, b.x, b.z);
      if (t === null) continue;
      if (t < minSkip || t > maxDist) continue;
      if (t < bestT) {
        bestT = t;
        best = { t, x: ox + dx * t, z: oz + dz * t };
      }
    }
  }
  return best;
}

function nearestPointOnSegment(px, pz, ax, az, bx, bz) {
  const ex = bx - ax;
  const ez = bz - az;
  const lenSq = ex * ex + ez * ez;
  let t = lenSq === 0 ? 0 : ((px - ax) * ex + (pz - az) * ez) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return { x: ax + t * ex, z: az + t * ez };
}

function findConeHit(ox, oz, dx, dz, samples, ignoreIndex, maxDist, minDot) {
  let best = null;
  let bestDist = maxDist;
  for (let i = 0; i < samples.length; i++) {
    if (i === ignoreIndex) continue;
    const pts = samples[i];
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j];
      const b = pts[j + 1];
      const c = nearestPointOnSegment(ox, oz, a.x, a.z, b.x, b.z);
      const vx = c.x - ox;
      const vz = c.z - oz;
      const dist = Math.hypot(vx, vz);
      if (dist < 1e-3 || dist > bestDist) continue;
      const dot = (vx / dist) * dx + (vz / dist) * dz;
      if (dot < minDot) continue;
      bestDist = dist;
      best = { x: c.x, z: c.z };
    }
  }
  return best;
}

export function prepareRoadNetwork(roads) {
  const R = COCKPIT.roads;
  const samples = roads.map(sampleRoad);
  const result = roads.map((road) => ({
    ...road,
    points: road.points.map((p) => ({ x: p.x, z: p.z }))
  }));

  const minSkip = R.autoConnectMinSkip;
  const maxDist = R.autoConnectMaxDistance;
  const nearThreshold = R.autoConnectNearThreshold;
  const coneMax = R.autoConnectConeMaxDistance;
  const coneMinDot = R.autoConnectConeMinDot;

  result.forEach((road, idx) => {
    if (road.closed) return;
    if (road.points.length < 2) return;

    {
      const p0 = road.points[0];
      const p1 = road.points[1];
      let dx = p0.x - p1.x;
      let dz = p0.z - p1.z;
      const len = Math.hypot(dx, dz);
      if (len > 1e-6) {
        dx /= len;
        dz /= len;
        if (!isNearOtherRoad(p0.x, p0.z, samples, idx, nearThreshold)) {
          let hit = findHit(p0.x, p0.z, dx, dz, samples, idx, minSkip, maxDist);
          if (!hit) hit = findConeHit(p0.x, p0.z, dx, dz, samples, idx, coneMax, coneMinDot);
          if (hit) road.points.unshift({ x: hit.x, z: hit.z });
        }
      }
    }

    {
      const last = road.points[road.points.length - 1];
      const prev = road.points[road.points.length - 2];
      let dx = last.x - prev.x;
      let dz = last.z - prev.z;
      const len = Math.hypot(dx, dz);
      if (len > 1e-6) {
        dx /= len;
        dz /= len;
        if (!isNearOtherRoad(last.x, last.z, samples, idx, nearThreshold)) {
          let hit = findHit(last.x, last.z, dx, dz, samples, idx, minSkip, maxDist);
          if (!hit) hit = findConeHit(last.x, last.z, dx, dz, samples, idx, coneMax, coneMinDot);
          if (hit) road.points.push({ x: hit.x, z: hit.z });
        }
      }
    }
  });

  return result;
}