import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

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

function makeSignTexture() {
  const w = 256;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#144235';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#d9f7e8';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.fillStyle = '#eafff5';
  ctx.fillRect(22, 20, 130, 22);
  ctx.fillRect(166, 26, 62, 10);
  return new THREE.CanvasTexture(canvas);
}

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

export function createStreetFurniture(worldData, topY) {
  const F = COCKPIT.furniture;
  const R = COCKPIT.roads;
  const PV = COCKPIT.pavement;
  const group = new THREE.Group();
  group.name = 'Paradisio_StreetFurniture';

  const islandRadius = worldData.island.radiusX;
  const roads = worldData.roads || [];
  const dummy = new THREE.Object3D();
  const radialTex = makeGlowTexture();
  const bothSidesTypes = new Set(F.bothSidesTypes);

  const curves = roads.map((road) => {
    const pts = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(pts, Boolean(road.closed), 'centripetal');
    const width = R.widths[road.type] || road.width;
    return { road, curve, length: curve.getLength(), width };
  });

  const lampPositions = [];

  curves.forEach(({ road, curve, length, width }) => {
    if (length < F.minRoadLength) return;

    const spacing = F.lampSpacing[road.type] || 105;
    const bothSides = bothSidesTypes.has(road.type);
    const paveWidth = PV.widths[road.type] || 0;
    const offset = width / 2 + PV.kerbWidth + (paveWidth > 0 ? paveWidth * 0.22 : F.lampOffsetExtra);

    let dist = Math.min(F.lampStart, length * 0.25);
    let idx = 0;

    while (dist < length - F.lampEndMargin) {
      const t = dist / length;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const nx = -tan.z;
      const nz = tan.x;
      const sides = bothSides ? [1, -1] : [idx % 2 === 0 ? 1 : -1];

      for (const side of sides) {
        const x = p.x + nx * offset * side;
        const z = p.z + nz * offset * side;
        if (Math.hypot(x, z) < islandRadius - 6) {
          lampPositions.push({ x, z });
        }
      }

      idx++;
      dist += spacing;
    }
  });

  if (lampPositions.length > 0) {
    // Open-ended: the foot is in the pavement and the top sits inside the bulb.
    // 12 tris per pole instead of 24.
    const poleGeo = new THREE.CylinderGeometry(F.poleRadiusTop, F.poleRadiusBottom, F.poleHeight, 6, 1, true);
    const poleMat = new THREE.MeshStandardMaterial({ color: '#1c222d', roughness: 0.8, metalness: 0.2 });

    const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampPositions.length);
    poles.name = 'Street_Lamp_Poles';
    poles.frustumCulled = false;

    // The halo sprite does the visual work at night, so the bulb mesh can be
    // coarse: 36 tris instead of 80, saving ~19k tris across 436 lamps.
    const bulbGeo = new THREE.SphereGeometry(F.bulbRadius, 6, 4);
    const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffe2b4' });
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampPositions.length);
    bulbs.name = 'Street_Lamp_Bulbs';
    bulbs.frustumCulled = false;

    lampPositions.forEach((p, i) => {
      const baseY = topY + PV.pavementHeight;
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);

      dummy.position.set(p.x, baseY + F.poleY, p.z);
      dummy.updateMatrix();
      poles.setMatrixAt(i, dummy.matrix);

      dummy.position.set(p.x, baseY + F.bulbY, p.z);
      dummy.updateMatrix();
      bulbs.setMatrixAt(i, dummy.matrix);
    });

    poles.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    group.add(poles);
    group.add(bulbs);
  }

  const downtown = worldData.districts.find((d) => d.id === 'downtown');
  const dcx = downtown ? downtown.centre.x : 0;
  const dcz = downtown ? downtown.centre.z : 0;
  const FOCUS_RADIUS = F.focusRadius;

  const focusCurves = curves.filter(({ curve, length }) => {
    const pts = curve.getPoints(Math.max(12, Math.round(length / 8)));
    return pts.some((p) => Math.hypot(p.x - dcx, p.z - dcz) < FOCUS_RADIUS);
  });

  const candidates = [];

  for (let i = 0; i < focusCurves.length; i++) {
    for (let j = i + 1; j < focusCurves.length; j++) {
      const A = focusCurves[i];
      const B = focusCurves[j];

      const ptsA = A.curve.getPoints(Math.max(16, Math.round(A.length / 5)));
      const ptsB = B.curve.getPoints(Math.max(16, Math.round(B.length / 5)));

      for (let a = 0; a < ptsA.length - 1; a++) {
        for (let b = 0; b < ptsB.length - 1; b++) {
          const hit = segIntersect(ptsA[a], ptsA[a + 1], ptsB[b], ptsB[b + 1]);
          if (!hit) continue;
          if (Math.hypot(hit.x - dcx, hit.z - dcz) > FOCUS_RADIUS) continue;
          if (Math.hypot(hit.x, hit.z) > islandRadius - 10) continue;

          const la = Math.hypot(hit.dirA.x, hit.dirA.z) || 1;
          const lb = Math.hypot(hit.dirB.x, hit.dirB.z) || 1;

          const cross = Math.abs(
            (hit.dirA.x * hit.dirB.z - hit.dirA.z * hit.dirB.x) / (la * lb)
          );
          if (cross < F.crossingMin) continue;

          candidates.push({
            x: hit.x,
            z: hit.z,
            dirA: { x: hit.dirA.x / la, z: hit.dirA.z / la },
            dirB: { x: hit.dirB.x / lb, z: hit.dirB.z / lb },
            widthA: A.width,
            widthB: B.width,
            roadTypeA: A.road.type,
            roadTypeB: B.road.type,
            dist: Math.hypot(hit.x - dcx, hit.z - dcz)
          });
        }
      }
    }
  }

  candidates.sort((a, b) => a.dist - b.dist);

  const intersections = [];
  for (const candidate of candidates) {
    if (intersections.some((q) => Math.hypot(q.x - candidate.x, q.z - candidate.z) < F.intersectionGap)) {
      continue;
    }
    intersections.push(candidate);
    if (intersections.length >= F.maxIntersections) break;
  }

  const posts = [];

  intersections.forEach((inter, ii) => {
    const paveA = PV.widths[inter.roadTypeA] || 0;
    const paveB = PV.widths[inter.roadTypeB] || 0;
    const offA = inter.widthA / 2 + PV.kerbWidth + (paveA > 0 ? paveA * 0.3 : 2.0);
    const offB = inter.widthB / 2 + PV.kerbWidth + (paveB > 0 ? paveB * 0.3 : 2.0);
    let corner = 0;

    for (const s1 of [-1, 1]) {
      for (const s2 of [-1, 1]) {
        const cx = inter.x + inter.dirB.x * offA * s1 + inter.dirA.x * offB * s2;
        const cz = inter.z + inter.dirB.z * offA * s1 + inter.dirA.z * offB * s2;

        const dx = inter.x - cx;
        const dz = inter.z - cz;
        const yaw = Math.atan2(dx, dz);

        posts.push({
          x: cx, z: cz, yaw,
          green: (ii + corner) % 2 === 0,
          dirA: inter.dirA,
          dirB: inter.dirB
        });
        corner++;
      }
    }
  });

  const signalGlowItems = [];

  if (posts.length > 0) {
    const sigPoleGeo = new THREE.CylinderGeometry(0.18, 0.24, 8.8, 6);
    const sigPoleMat = new THREE.MeshStandardMaterial({ color: '#1c222d', roughness: 0.8, metalness: 0.2 });
    const sigPoles = new THREE.InstancedMesh(sigPoleGeo, sigPoleMat, posts.length);
    sigPoles.name = 'Signal_Poles';
    sigPoles.frustumCulled = false;

    const housingGeo = new THREE.BoxGeometry(0.84, 2.04, 0.68);
    const housingMat = new THREE.MeshStandardMaterial({ color: '#10141b', roughness: 0.8 });
    const housings = new THREE.InstancedMesh(housingGeo, housingMat, posts.length);
    housings.name = 'Signal_Housings';
    housings.frustumCulled = false;

    const lampGeo = new THREE.SphereGeometry(0.2, 8, 6);
    const lampMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const signalLamps = new THREE.InstancedMesh(lampGeo, lampMat, posts.length * 3);
    signalLamps.name = 'Signal_Lamps';
    signalLamps.frustumCulled = false;

    const signTex = makeSignTexture();
    const signGeo = new THREE.PlaneGeometry(3.6, 0.88);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
    const signs = new THREE.InstancedMesh(signGeo, signMat, posts.length * 2);
    signs.name = 'Street_Signs';
    signs.frustumCulled = false;

    const brightRed = new THREE.Color('#ff4455');
    const brightGreen = new THREE.Color('#3dff9a');
    const dimRed = new THREE.Color('#3a1216');
    const dimAmber = new THREE.Color('#4a3512');
    const dimGreen = new THREE.Color('#103a26');

    posts.forEach((p, i) => {
      const baseY = topY + PV.pavementHeight;
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);

      dummy.position.set(p.x, baseY + 4.4, p.z);
      dummy.updateMatrix();
      sigPoles.setMatrixAt(i, dummy.matrix);

      dummy.position.set(p.x, baseY + 6.9, p.z);
      dummy.rotation.set(0, p.yaw, 0);
      dummy.updateMatrix();
      housings.setMatrixAt(i, dummy.matrix);

      const frontX = Math.sin(p.yaw) * 0.4;
      const frontZ = Math.cos(p.yaw) * 0.4;
      const lx = p.x + frontX;
      const lz = p.z + frontZ;

      const yRed = baseY + 6.9 + 0.6;
      const yAmber = baseY + 6.9;
      const yGreen = baseY + 6.9 - 0.6;

      dummy.rotation.set(0, 0, 0);

      dummy.position.set(lx, yRed, lz);
      dummy.updateMatrix();
      signalLamps.setMatrixAt(i * 3, dummy.matrix);
      signalLamps.setColorAt(i * 3, p.green ? dimRed : brightRed);

      dummy.position.set(lx, yAmber, lz);
      dummy.updateMatrix();
      signalLamps.setMatrixAt(i * 3 + 1, dummy.matrix);
      signalLamps.setColorAt(i * 3 + 1, dimAmber);

      dummy.position.set(lx, yGreen, lz);
      dummy.updateMatrix();
      signalLamps.setMatrixAt(i * 3 + 2, dummy.matrix);
      signalLamps.setColorAt(i * 3 + 2, p.green ? brightGreen : dimGreen);

      signalGlowItems.push({
        x: lx,
        y: p.green ? yGreen : yRed,
        z: lz,
        color: p.green ? brightGreen : brightRed
      });

      const signY = baseY + 8.44;

      dummy.position.set(p.x, signY, p.z);
      dummy.rotation.set(0, Math.atan2(-p.dirA.z, p.dirA.x), 0);
      dummy.updateMatrix();
      signs.setMatrixAt(i * 2, dummy.matrix);

      dummy.rotation.set(0, Math.atan2(-p.dirB.z, p.dirB.x), 0);
      dummy.updateMatrix();
      signs.setMatrixAt(i * 2 + 1, dummy.matrix);
    });

    sigPoles.instanceMatrix.needsUpdate = true;
    housings.instanceMatrix.needsUpdate = true;
    signalLamps.instanceMatrix.needsUpdate = true;
    if (signalLamps.instanceColor) signalLamps.instanceColor.needsUpdate = true;
    signs.instanceMatrix.needsUpdate = true;

    group.add(sigPoles);
    group.add(housings);
    group.add(signalLamps);
    group.add(signs);
  }

  function addGlowPoints(items, size) {
    if (items.length === 0) return;

    const positions = new Float32Array(items.length * 3);
    const colors = new Float32Array(items.length * 3);

    items.forEach((p, i) => {
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
      colors[i * 3] = p.color.r;
      colors[i * 3 + 1] = p.color.g;
      colors[i * 3 + 2] = p.color.b;
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size,
      map: radialTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: false
    });

    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    group.add(points);
  }

  const warmGlow = new THREE.Color('#ffe2b4');

  addGlowPoints(
    lampPositions.map((p) => ({ x: p.x, y: topY + PV.pavementHeight + F.bulbY, z: p.z, color: warmGlow })),
    F.glowSizeLamp
  );
  addGlowPoints(signalGlowItems, F.glowSizeSignal);

  return group;
}
