// www/js/world/createGardenAmbience.js   <-- NEW FILE
// Paradisio-3D — Garden City Island ambience layer (G11).
// The "watch it out of the corner of your eye" layer — nothing here affects flying:
//   - four searchlights sweeping the sky from the outer-ring keeps
//   - pulsing red aviation halos on the 20 keep masts
//   - sky lanterns drifting up over the Garden City and the volcano
//   - patrol boats circling the island, and two little boats on the crater lake
// Everything is procedural and cheap: 9 draw calls, ~1k triangles.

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

// Open cone that starts at the lamp (origin) and fades to black at its far end.
// Vertex colours do the fade, so no texture and no alpha sorting surprises.
function makeBeamGeometry(length, rBase, rFar, radial, heightSeg) {
  const geo = new THREE.CylinderGeometry(rFar, rBase, length, radial, heightSeg, true);
  geo.translate(0, length / 2, 0);
  const pos = geo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const f = Math.max(0, Math.min(1, pos.getY(i) / length));
    const b = Math.pow(1 - f, 1.6);
    col[i * 3] = b * 0.62;
    col[i * 3 + 1] = b * 0.86;
    col[i * 3 + 2] = b * 1.0;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

export function createGardenAmbience(gardenWorld) {
  const group = new THREE.Group();
  group.name = 'Paradisio_GardenAmbience';
  const topY = GARDEN.plainTopY;
  const T = GARDEN.gardenCity.towers;
  const rng = mulberry32((gardenWorld.seed ^ 0x2f9a41c7) >>> 0);
  const dummy = new THREE.Object3D();
  const glowTex = makeGlowTexture();

  const towers = gardenWorld.gardenCity.towers;
  const keeps = towers.filter((t) => t.kind === 'keep');
  const keepTop = (t) => topY + t.lift + T.slabHeight + t.h;

  // ======================================================================
  // 1. Searchlights — the four outer-ring keeps sweep the sky
  // ======================================================================
  const BEAM_LEN = 1150;
  const beamGeo = makeBeamGeometry(BEAM_LEN, 3, 88, 14, 8);
  const beamMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const beams = [];
  const outerKeeps = keeps.filter((t) => t.ring === 5);
  const beamSeeds = outerKeeps.length ? outerKeeps : keeps.slice(0, 4);
  beamSeeds.forEach((t, i) => {
    const pivot = new THREE.Object3D();
    pivot.position.set(t.x, keepTop(t) + 30, t.z);
    const mesh = new THREE.Mesh(beamGeo, beamMat);
    mesh.rotation.x = 0.62 + (i % 2) * 0.10;      // lean ~36-41 deg from vertical
    mesh.frustumCulled = false;
    pivot.add(mesh);
    group.add(pivot);
    beams.push({
      pivot,
      phase: i * 1.7 + rng() * 0.6,
      dir: i % 2 === 0 ? 1 : -1,
      speed: 0.16 + rng() * 0.07
    });
  });

  // ======================================================================
  // 2. Pulsing red halos on the keep masts (the red cubes are already there)
  // ======================================================================
  const beaconPos = new Float32Array(Math.max(1, keeps.length) * 3);
  const beaconCol = new Float32Array(Math.max(1, keeps.length) * 3);
  keeps.forEach((t, i) => {
    beaconPos[i * 3] = t.x;
    beaconPos[i * 3 + 1] = keepTop(t) + 28.2;
    beaconPos[i * 3 + 2] = t.z;
    beaconCol[i * 3] = 1.0; beaconCol[i * 3 + 1] = 0.22; beaconCol[i * 3 + 2] = 0.16;
  });
  const beaconGeo = new THREE.BufferGeometry();
  beaconGeo.setAttribute('position', new THREE.BufferAttribute(beaconPos, 3));
  beaconGeo.setAttribute('color', new THREE.BufferAttribute(beaconCol, 3));
  const beaconMat = new THREE.PointsMaterial({
    size: 7.5,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: false
  });
  const beacons = new THREE.Points(beaconGeo, beaconMat);
  beacons.name = 'Garden_Keep_Beacon_Halos';
  beacons.frustumCulled = false;
  group.add(beacons);

  // ======================================================================
  // 3. Sky lanterns drifting up over the city and the volcano
  // ======================================================================
  const N_LANTERNS = 84;
  const lanterns = [];
  const cityC = GARDEN.gardenCity.centre;
  const volcC = GARDEN.volcano.centre;

  function lanternSpawn(l, initial) {
    // 60% around Garden City, 40% around the volcano
    const city = rng() < 0.6;
    const cx = city ? cityC.x : volcC.x;
    const cz = city ? cityC.z : volcC.z;
    const rad = city ? 120 + rng() * 2300 : 520 + rng() * 1500;
    const ang = rng() * Math.PI * 2;
    l.x = cx + Math.cos(ang) * rad;
    l.z = cz + Math.sin(ang) * rad;
    l.y = initial ? 30 + rng() * 520 : 26 + rng() * 55;
    l.vy = 1.3 + rng() * 2.0;
    l.wind = 0.35 + rng() * 0.9;
    l.ph = rng() * Math.PI * 2;
    l.sway = 0.35 + rng() * 0.55;
  }

  const lanternPos = new Float32Array(N_LANTERNS * 3);
  const lanternCol = new Float32Array(N_LANTERNS * 3);
  for (let i = 0; i < N_LANTERNS; i++) {
    const l = {};
    lanternSpawn(l, true);
    lanterns.push(l);
    const b = 0.62 + rng() * 0.38;
    lanternCol[i * 3] = b;
    lanternCol[i * 3 + 1] = b * (0.62 + rng() * 0.14);
    lanternCol[i * 3 + 2] = b * (0.24 + rng() * 0.14);
  }
  const lanternGeo = new THREE.BufferGeometry();
  lanternGeo.setAttribute('position', new THREE.BufferAttribute(lanternPos, 3));
  lanternGeo.setAttribute('color', new THREE.BufferAttribute(lanternCol, 3));
  const lanternMat = new THREE.PointsMaterial({
    size: 6.5,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: false
  });
  const lanternPts = new THREE.Points(lanternGeo, lanternMat);
  lanternPts.name = 'Garden_Sky_Lanterns';
  lanternPts.frustumCulled = false;
  group.add(lanternPts);

  // ======================================================================
  // 4. Boats — patrol ring around the island + two on the crater lake
  // ======================================================================
  const lake = gardenWorld.volcano.lake;
  const boats = [];
  // outer patrol ring: well clear of the coast, the piers and the moored ships
  for (let i = 0; i < 10; i++) {
    boats.push({
      cx: 0, cz: 0, rx: 7000, rz: 4700,
      y: 0,
      rad: 0.97 + rng() * 0.08,
      theta0: (i / 10) * Math.PI * 2 + rng() * 0.4,
      dir: i % 2 === 0 ? 1 : -1,
      w: (12 + rng() * 8) / 5600,          // 12-20 m/s along the ellipse
      scale: 1
    });
  }
  // crater lake: two little launches circling the hotel island
  for (let i = 0; i < 2; i++) {
    boats.push({
      cx: lake.cx, cz: lake.cz, rx: 178, rz: 178,
      y: lake.y,
      rad: 0.94 + rng() * 0.1,
      theta0: i * Math.PI + rng(),
      dir: i === 0 ? 1 : -1,
      w: 0.026 + rng() * 0.008,
      scale: 0.42
    });
  }
  const nBoats = boats.length;
  const WAKE_N = 8;
  const WAKE_DT = 0.55;

  const hullGeo = new THREE.BoxGeometry(1, 1, 1);
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0.15 });
  const hulls = new THREE.InstancedMesh(hullGeo, hullMat, nBoats);
  hulls.name = 'Garden_Boat_Hulls';
  hulls.frustumCulled = false;
  const cabinMat = new THREE.MeshStandardMaterial({ color: 0xffe2b4, emissive: 0xffd9a0, emissiveIntensity: 1.0, roughness: 1 });
  const cabins = new THREE.InstancedMesh(hullGeo, cabinMat, nBoats);
  cabins.name = 'Garden_Boat_Cabins';
  cabins.frustumCulled = false;
  const HULL_COLS = [0xe8edf5, 0x3f628c, 0xc23c34, 0x3a8a84, 0xe6c46a, 0xa9b3c2];
  const boatCol = new THREE.Color();
  for (let i = 0; i < nBoats; i++) hulls.setColorAt(i, boatCol.setHex(HULL_COLS[Math.floor(rng() * HULL_COLS.length)]));
  if (hulls.instanceColor) hulls.instanceColor.needsUpdate = true;
  group.add(hulls, cabins);

  // one glow cloud: boat mast light + wake dots trailing behind each boat
  const PTS_PER_BOAT = 1 + WAKE_N;
  const boatPtsPos = new Float32Array(nBoats * PTS_PER_BOAT * 3);
  const boatPtsCol = new Float32Array(nBoats * PTS_PER_BOAT * 3);
  for (let i = 0; i < nBoats; i++) {
    const base = i * PTS_PER_BOAT;
    boatPtsCol[base * 3] = 1.0; boatPtsCol[base * 3 + 1] = 0.94; boatPtsCol[base * 3 + 2] = 0.8;
    for (let k = 1; k <= WAKE_N; k++) {
      const f = Math.pow(1 - k / (WAKE_N + 1), 1.25) * 1.0;
      const j = (base + k) * 3;
      boatPtsCol[j] = 0.55 * f; boatPtsCol[j + 1] = 0.82 * f; boatPtsCol[j + 2] = 1.0 * f;
    }
  }
  const boatPtsGeo = new THREE.BufferGeometry();
  boatPtsGeo.setAttribute('position', new THREE.BufferAttribute(boatPtsPos, 3));
  boatPtsGeo.setAttribute('color', new THREE.BufferAttribute(boatPtsCol, 3));
  const boatPtsMat = new THREE.PointsMaterial({
    size: 5.4,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: false
  });
  const boatPts = new THREE.Points(boatPtsGeo, boatPtsMat);
  boatPts.name = 'Garden_Boat_Lights_Wakes';
  boatPts.frustumCulled = false;
  group.add(boatPts);

  // ======================================================================
  // update
  // ======================================================================
  function update(dt, t) {
    // searchlights
    for (const b of beams) b.pivot.rotation.y = b.phase + b.dir * t * b.speed;

    // aviation beacons: sharp pulse every 1.6 s
    const pulse = Math.pow(Math.max(0, Math.sin((t * Math.PI * 2) / 1.6)), 6);
    beaconMat.opacity = 0.08 + 0.92 * pulse;

    // sky lanterns
    const d = Math.min(dt, 0.1);
    for (let i = 0; i < N_LANTERNS; i++) {
      const l = lanterns[i];
      l.y += l.vy * d;
      l.x += (l.wind + Math.sin(t * 0.35 + l.ph) * l.sway) * d;
      l.z += Math.cos(t * 0.27 + l.ph * 1.3) * l.sway * 0.6 * d;
      if (l.y > 760 || l.x > 6400) lanternSpawn(l, false);
      lanternPos[i * 3] = l.x;
      lanternPos[i * 3 + 1] = l.y;
      lanternPos[i * 3 + 2] = l.z;
    }
    lanternGeo.attributes.position.needsUpdate = true;

    // boats, cabins and wakes
    for (let i = 0; i < nBoats; i++) {
      const b = boats[i];
      const rx = b.rx * b.rad, rz = b.rz * b.rad;
      const ang = b.theta0 + b.dir * b.w * t;
      const x = b.cx + rx * Math.cos(ang);
      const z = b.cz + rz * Math.sin(ang);
      const tx = -rx * Math.sin(ang) * b.dir;
      const tz = rz * Math.cos(ang) * b.dir;
      const yaw = Math.atan2(tx, tz);
      const s = b.scale;

      dummy.rotation.set(0, yaw, 0);
      dummy.position.set(x, b.y + 0.9 * s, z);
      dummy.scale.set(5.2 * s, 2.0 * s, 13.0 * s);
      dummy.updateMatrix();
      hulls.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, b.y + 2.5 * s, z);
      dummy.scale.set(3.2 * s, 1.5 * s, 5.6 * s);
      dummy.updateMatrix();
      cabins.setMatrixAt(i, dummy.matrix);

      const base = i * PTS_PER_BOAT;
      let j = base * 3;
      boatPtsPos[j] = x; boatPtsPos[j + 1] = b.y + 4.0 * s; boatPtsPos[j + 2] = z;
      for (let k = 1; k <= WAKE_N; k++) {
        const a = ang - b.dir * b.w * WAKE_DT * k;
        j = (base + k) * 3;
        boatPtsPos[j] = b.cx + rx * Math.cos(a);
        boatPtsPos[j + 1] = b.y + 0.35;
        boatPtsPos[j + 2] = b.cz + rz * Math.sin(a);
      }
    }
    hulls.instanceMatrix.needsUpdate = true;
    cabins.instanceMatrix.needsUpdate = true;
    boatPtsGeo.attributes.position.needsUpdate = true;
  }

  update(0, 0);

  group.userData.beams = beams.length;
  group.userData.lanterns = N_LANTERNS;
  group.userData.boats = nBoats;
  return { group, update };
}
