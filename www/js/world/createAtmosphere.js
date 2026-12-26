import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

function makeMoonTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;

  const glow = ctx.createRadialGradient(cx, cx, size * 0.14, cx, cx, size * 0.5);
  glow.addColorStop(0, 'rgba(255,190,235,0.5)');
  glow.addColorStop(0.4, 'rgba(255,120,220,0.16)');
  glow.addColorStop(1, 'rgba(255,120,220,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  const r = size * 0.16;
  const disc = ctx.createRadialGradient(cx - r * 0.3, cx - r * 0.3, r * 0.1, cx, cx, r);
  disc.addColorStop(0, '#fff6fd');
  disc.addColorStop(0.7, '#ffd0ef');
  disc.addColorStop(1, '#f0a4de');
  ctx.beginPath();
  ctx.arc(cx, cx, r, 0, Math.PI * 2);
  ctx.fillStyle = disc;
  ctx.fill();

  ctx.fillStyle = 'rgba(210,140,200,0.35)';
  ctx.beginPath(); ctx.arc(cx - r * 0.35, cx + r * 0.2, r * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * 0.3, cx - r * 0.35, r * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * 0.25, cx + r * 0.35, r * 0.18, 0, Math.PI * 2); ctx.fill();

  return new THREE.CanvasTexture(c);
}

function makeHaloTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,160,235,0.55)');
  g.addColorStop(0.5, 'rgba(220,90,220,0.18)');
  g.addColorStop(1, 'rgba(180,60,220,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

function makeHorizonTexture() {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(160,90,255,0)');
  g.addColorStop(0.55, 'rgba(150,90,255,0.12)');
  g.addColorStop(0.85, 'rgba(190,110,255,0.34)');
  g.addColorStop(1, 'rgba(120,200,255,0.16)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 8, 128);
  return new THREE.CanvasTexture(c);
}

function makeMoonStreakTexture() {
  const w = 64;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(1, 4);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 32);
  g.addColorStop(0, 'rgba(255,245,255,0.95)');
  g.addColorStop(0.35, 'rgba(220,190,255,0.45)');
  g.addColorStop(1, 'rgba(180,150,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-32, -32, 64, 64);
  ctx.restore();
  return new THREE.CanvasTexture(canvas);
}

export function createAtmosphere(worldData) {
  const A = COCKPIT.atmosphere;
  const group = new THREE.Group();
  group.name = 'Paradisio_Atmosphere';

  const night = worldData.night;

  const ambient = new THREE.AmbientLight(A.ambientColor, A.ambientIntensity);
  ambient.name = 'Night_Ambient';
  group.add(ambient);

  const moonLight = new THREE.DirectionalLight(A.moonLightColor, A.moonLightIntensity);
  moonLight.name = 'Moon_Light';
  moonLight.position.set(...A.moonLightPosition);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(A.shadowMapSize, A.shadowMapSize);
  group.add(moonLight);

  const harbourGlow = new THREE.PointLight(A.harbourGlowColor, A.harbourGlowIntensity, A.harbourGlowDistance);
  harbourGlow.name = 'Harbour_Glow';
  harbourGlow.position.set(...A.harbourGlowPosition);
  group.add(harbourGlow);

  const downtownGlow = new THREE.PointLight(A.downtownGlowColor, A.downtownGlowIntensity, A.downtownGlowDistance);
  downtownGlow.name = 'Downtown_Glow';
  downtownGlow.position.set(...A.downtownGlowPosition);
  group.add(downtownGlow);

  const moonPosition = new THREE.Vector3(...A.moonPosition);

  const moonSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeMoonTexture(), transparent: true, depthWrite: false, fog: false })
  );
  moonSprite.name = 'Moon_Disc';
  moonSprite.position.copy(moonPosition);
  moonSprite.scale.set(A.moonScale, A.moonScale, 1);
  group.add(moonSprite);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeHaloTexture(),
      transparent: true,
      opacity: A.haloOpacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  moonHalo.name = 'Moon_Halo';
  moonHalo.position.copy(moonPosition);
  moonHalo.scale.set(A.haloScale, A.haloScale, 1);
  group.add(moonHalo);

  const horizonGeo = new THREE.CylinderGeometry(A.horizonRadius, A.horizonRadius, A.horizonHeight, A.horizonSegments, 1, true);
  const horizonMat = new THREE.MeshBasicMaterial({
    map: makeHorizonTexture(),
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false
  });
  const horizon = new THREE.Mesh(horizonGeo, horizonMat);
  horizon.name = 'Horizon_Glow';
  horizon.position.y = A.horizonY;
  group.add(horizon);

  const starPositions = [];
  let seed = 1337;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < A.starCount; i++) {
    const theta = rnd() * Math.PI * 2;
    const phi = Math.acos(0.18 + rnd() * 0.82);
    const r = A.starRadius;
    starPositions.push(
      Math.sin(phi) * Math.cos(theta) * r,
      Math.cos(phi) * r,
      Math.sin(phi) * Math.sin(theta) * r
    );
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    size: A.starSize,
    color: A.starColor,
    transparent: true,
    opacity: A.starOpacity,
    depthWrite: false,
    sizeAttenuation: false,
    fog: false
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.name = 'Night_Stars';
  stars.frustumCulled = false;
  group.add(stars);

  const dirLen = Math.hypot(moonPosition.x, moonPosition.z) || 1;
  const nx = moonPosition.x / dirLen;
  const nz = moonPosition.z / dirLen;
  const perpX = -nz;
  const perpZ = nx;

  const rX = worldData.island.radiusX;
  const startR = rX * A.moonReflectionStartFactor;
  const endR = A.moonReflectionEndRadius;
  const streakCount = A.moonReflectionCount;

  const reflGeo = new THREE.PlaneGeometry(1, 1);
  reflGeo.rotateX(-Math.PI / 2);
  const reflMat = new THREE.MeshBasicMaterial({
    map: makeMoonStreakTexture(),
    color: A.moonReflectionColor,
    transparent: true,
    opacity: A.moonReflectionOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });

  const moonReflection = new THREE.InstancedMesh(reflGeo, reflMat, streakCount);
  moonReflection.name = 'Moon_Water_Reflection';
  moonReflection.frustumCulled = false;

  const dummy = new THREE.Object3D();
  let reflSeed = 424242;
  const rr = () => {
    reflSeed = (reflSeed * 1664525 + 1013904223) >>> 0;
    return reflSeed / 4294967296;
  };

  const streakYaw = Math.atan2(nx, nz);

  for (let i = 0; i < streakCount; i++) {
    const t = rr();
    const dist = startR + Math.pow(t, 0.85) * (endR - startR);
    const spread = 40 + (dist - startR) * 0.12;
    const lat = (rr() - 0.5) * spread;
    const x = nx * dist + perpX * lat;
    const z = nz * dist + perpZ * lat;
    const streakLen = A.moonStreakLenMin + rr() * A.moonStreakLenRange;
    const width = A.moonStreakWidthMin + rr() * A.moonStreakWidthRange;

    dummy.position.set(x, A.moonReflectionY, z);
    dummy.rotation.set(0, streakYaw, 0);
    dummy.scale.set(width, 1, streakLen);
    dummy.updateMatrix();
    moonReflection.setMatrixAt(i, dummy.matrix);
  }

  moonReflection.instanceMatrix.needsUpdate = true;
  group.add(moonReflection);

  const fog = new THREE.Fog(night.fogColour, night.fogNear, night.fogFar);
  group.userData.fog = fog;
  return group;
}