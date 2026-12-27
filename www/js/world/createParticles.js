import * as THREE from 'three';
import { AUDIO_CONFIG } from '../audioConfig.js';

function makeDustTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.4, 'rgba(200,220,240,0.35)');
  g.addColorStop(1, 'rgba(200,220,240,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

export function createParticles(worldData, topY) {
  const P = AUDIO_CONFIG.particles;
  const group = new THREE.Group();
  group.name = 'Paradisio_AtmosphereParticles';

  const rX = worldData.island.radiusX;
  const count = P.count;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random()) * Math.min(P.radius, rX * 0.9);
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = topY + P.heightMin + Math.random() * (P.heightMax - P.heightMin);
    positions[i * 3 + 2] = Math.sin(angle) * radius;
    seeds[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    size: P.size,
    map: makeDustTexture(),
    color: P.color,
    transparent: true,
    opacity: P.opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
    fog: false
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  group.add(points);

  const basePositions = positions.slice();

  function update(time) {
    const pos = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const i3 = i * 3;
      pos[i3] = basePositions[i3] + Math.sin(time * P.drift + s) * 2.5;
      pos[i3 + 1] = basePositions[i3 + 1] + Math.cos(time * P.drift * 0.7 + s) * 1.8;
      pos[i3 + 2] = basePositions[i3 + 2] + Math.sin(time * P.drift * 0.85 + s * 1.3) * 2.5;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = P.opacity * (0.75 + 0.25 * Math.sin(time * P.pulseFreq));
  }

  return { group, update };
}