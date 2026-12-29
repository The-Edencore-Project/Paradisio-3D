import * as THREE from 'three';

// Machine-gun tracers for the Garden City preview.
// Pooled additive streaks + a bright glow head per round + muzzle flash.
// No targets yet — rounds simply burn out at range.

const POOL = 28;
const FIRE_INTERVAL = 0.075;   // ~13 rounds per second
const TRACER_SPEED = 820;      // m/s
const TRACER_LIFE = 1.15;      // s  → about 940 m
const TRACER_LEN = 26;         // m

function makeGlowTexture() {
  const S = 32;
  const data = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = ((x + 0.5) / S) * 2 - 1;
      const dy = ((y + 0.5) / S) * 2 - 1;
      const r = Math.min(1, Math.hypot(dx, dy));
      const a = Math.pow(1 - r, 2.2);
      const i = (y * S + x) * 4;
      data[i] = 255;
      data[i + 1] = 235;
      data[i + 2] = 190;
      data[i + 3] = Math.round(a * 255);
    }
  }
  const tex = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createTracers() {
  const group = new THREE.Group();
  group.name = 'Garden_Tracers';

  const geo = new THREE.BoxGeometry(1.3, 1.3, TRACER_LEN);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffd88a,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });

  const pool = [];
  for (let i = 0; i < POOL; i++) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    group.add(mesh);
    pool.push({
      mesh,
      active: false,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      life: 0
    });
  }

  // one glow point per round — keeps the stream readable when flying straight at the camera
  const headPos = new Float32Array(POOL * 3);
  for (let i = 0; i < POOL; i++) headPos[i * 3 + 1] = -99999;
  const headGeo = new THREE.BufferGeometry();
  headGeo.setAttribute('position', new THREE.BufferAttribute(headPos, 3));
  const headMat = new THREE.PointsMaterial({
    map: makeGlowTexture(),
    color: 0xffd88a,
    size: 11,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const heads = new THREE.Points(headGeo, headMat);
  heads.frustumCulled = false;
  heads.visible = false;
  group.add(heads);

  const flashMat = new THREE.MeshBasicMaterial({
    color: 0xffe6a8,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const flash = new THREE.Mesh(new THREE.SphereGeometry(2.0, 6, 4), flashMat);
  flash.visible = false;
  group.add(flash);

  let cursor = 0;
  let cooldown = 0;
  let side = 1;
  let flashTime = 0;

  const muzzle = new THREE.Vector3();
  const fwd = new THREE.Vector3();
  const right = new THREE.Vector3();
  const look = new THREE.Vector3();

  function fire(heli) {
    const yaw = heli.rotation.y;
    fwd.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    right.set(Math.cos(yaw), 0, -Math.sin(yaw));

    const item = pool[cursor];
    cursor = (cursor + 1) % POOL;

    // under-nose gun, alternating left/right barrel (wide enough to clear the fuselage on screen)
    const barrelSide = side;
    side = -side;
    muzzle.set(
      heli.position.x + fwd.x * 9 + right.x * barrelSide * 2.4,
      heli.position.y - 1.5,
      heli.position.z + fwd.z * 9 + right.z * barrelSide * 2.4
    );

    // Barrels toe outward and the gun is depressed ~2.5° below the flight path, so the
    // stream fans out visibly either side of the nose instead of vanishing into the crosshair.
    const spreadX = 0.028 * barrelSide + (Math.random() - 0.5) * 0.03;
    const spreadY = -0.045 + (Math.random() - 0.5) * 0.02;
    item.vel.set(fwd.x + right.x * spreadX, spreadY, fwd.z + right.z * spreadX)
      .normalize()
      .multiplyScalar(TRACER_SPEED);

    item.pos.copy(muzzle);
    item.life = TRACER_LIFE;
    item.active = true;
    item.mesh.visible = true;
    item.mesh.position.copy(muzzle);
    item.mesh.scale.set(1, 1, 1);
    look.copy(muzzle).add(item.vel);
    item.mesh.lookAt(look);

    flash.position.copy(muzzle);
    flash.visible = true;
    flashTime = 0.045;
  }

  function update(dt, heli, firing, camera) {
    if (firing) {
      cooldown -= dt;
      let guard = 0;
      while (cooldown <= 0 && guard++ < 3) {
        fire(heli);
        cooldown += FIRE_INTERVAL;
      }
      if (cooldown < 0) cooldown = 0;
    } else {
      cooldown = 0;
    }

    let activeCount = 0;
    for (let i = 0; i < POOL; i++) {
      const t = pool[i];
      if (!t.active) {
        headPos[i * 3 + 1] = -99999;
        continue;
      }
      t.life -= dt;
      if (t.life <= 0) {
        t.active = false;
        t.mesh.visible = false;
        headPos[i * 3 + 1] = -99999;
        continue;
      }
      t.pos.addScaledVector(t.vel, dt);
      t.mesh.position.copy(t.pos);
      if (camera) {
        // roughly constant on-screen width so tracers stay visible at range
        const s = Math.max(1, Math.min(8, camera.position.distanceTo(t.pos) * 0.01));
        t.mesh.scale.set(s, s, 1);
      }
      headPos[i * 3] = t.pos.x;
      headPos[i * 3 + 1] = t.pos.y;
      headPos[i * 3 + 2] = t.pos.z;
      activeCount++;
    }
    headGeo.attributes.position.needsUpdate = true;
    heads.visible = activeCount > 0;

    if (flashTime > 0) {
      flashTime -= dt;
      flash.visible = flashTime > 0;
    } else {
      flash.visible = false;
    }
  }

  return { group, update };
}
