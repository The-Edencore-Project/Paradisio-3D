import * as THREE from 'three';

export function createEnvironment(renderer) {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#020611');
  sky.addColorStop(0.55, '#0a1230');
  sky.addColorStop(0.82, '#1b2a55');
  sky.addColorStop(1, '#2a3f66');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const mx = w * 0.72;
  const my = h * 0.28;
  const mg = ctx.createRadialGradient(mx, my, 0, mx, my, 60);
  mg.addColorStop(0, 'rgba(255,250,240,1)');
  mg.addColorStop(0.25, 'rgba(220,235,255,0.8)');
  mg.addColorStop(1, 'rgba(180,200,255,0)');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, 60, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = `rgba(220,235,255,${0.2 + Math.random() * 0.6})`;
    ctx.fillRect(Math.random() * w, Math.random() * h * 0.6, 1, 1);
  }

  const cg = ctx.createLinearGradient(0, h * 0.78, 0, h);
  cg.addColorStop(0, 'rgba(255,170,90,0)');
  cg.addColorStop(0.5, 'rgba(255,170,90,0.25)');
  cg.addColorStop(1, 'rgba(255,200,120,0.45)');
  ctx.fillStyle = cg;
  ctx.fillRect(0, h * 0.78, w, h * 0.22);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(tex);
  pmrem.dispose();
  tex.dispose();

  return envRT.texture;
}