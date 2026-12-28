import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';
import { createEnemyFire } from './enemyFire.js';

const _p = new THREE.Vector3();
const _q = new THREE.Vector3();

function forwardOf(heli, out) {
  const yaw = heli.group.rotation.y;
  return out.set(-Math.sin(yaw), 0, -Math.cos(yaw));
}

export function createCombat({ scene, heli, targets }) {
  const C = COCKPIT.combat;
  const list = targets.list;

  const state = {
    score: 0,
    civilians: 0,
    suspects: 0,
    boats: 0,
    cars: 0,
    rocketCooldown: 0,
    bombCooldown: 0,
    radio: '',
    radioWho: '',
    radioUntil: 0,
    locked: null,
    lockDistance: 0,
    hull: C.hullMax,
    hullMax: C.hullMax,
    hitFlashUntil: 0,
    lastHitAt: -99999,
    downUntil: 0
  };

  const enemyFire = createEnemyFire({ scene, heli, targets });

  const rockets = [];
  const bombs = [];
  const explosions = [];

  // ---------- shared geometry ----------
  const rocketBodyGeo = new THREE.CylinderGeometry(0.16, 0.16, 1.7, 6);
const rocketNoseGeo = new THREE.ConeGeometry(0.2, 0.7, 6);
  const rocketFlameGeo = new THREE.ConeGeometry(0.26, 1.5, 6);
  const rocketBodyMat = new THREE.MeshLambertMaterial({ color: '#c8ccd8' });
  const rocketNoseMat = new THREE.MeshBasicMaterial({ color: '#ff5533' });
const rocketFlameMat = new THREE.MeshBasicMaterial({
    color: '#ffcc55', transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false
  });

  const bombBodyGeo = new THREE.CylinderGeometry(0.3, 0.3, 1.6, 8);
  const bombNoseGeo = new THREE.SphereGeometry(0.3, 8, 6);
  const bombBodyMat = new THREE.MeshLambertMaterial({ color: '#22242e' });
  const bombNoseMat = new THREE.MeshBasicMaterial({ color: '#ff4433' });

  const flashGeoBig = new THREE.SphereGeometry(6.5, 10, 8);
  const flashGeoSmall = new THREE.SphereGeometry(3.4, 8, 6);
  const ringGeo = new THREE.RingGeometry(3.0, 6.2, 20);
  const flashBaseMat = new THREE.MeshBasicMaterial({
    color: '#ffd27a', transparent: true, opacity: 0.95,
blending: THREE.AdditiveBlending, depthWrite: false
  });
  const ringBaseMat = new THREE.MeshBasicMaterial({
    color: '#ff8c42', transparent: true, opacity: 0.9, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false
  });

  let clock = 0;
function say(who, text, seconds) {
    state.radioWho = who;
    state.radio = text;
    state.radioUntil = performance.now() + (seconds || 5) * 1000;
  }

  function spawnExplosion(x, y, z, big) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    const flashMat = flashBaseMat.clone();
    const flash = new THREE.Mesh(big ? flashGeoBig : flashGeoSmall, flashMat);
    group.add(flash);
    const ringMat = ringBaseMat.clone();
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -y + 0.12;
    group.add(ring);
    scene.add(group);
    explosions.push({ group, flash, ring, flashMat, ringMat, age: 0, life: big ? 0.7 : 0.5 });
  }

  function removeTarget(t) {
t.active = false;
    if (t.kind === 'boat') {
      t.setActive(false);
      t.respawnAt = C.boatRespawn;
      state.boats += 1;
      state.score += t.points;
      say('CO-PILOT', 'Narco boat dead in the water. +' + t.points);
    } else if (t.kind === 'car') {
      if (t.car && t.baseSpeed) t.car.speed = t.baseSpeed;
      t.respawnAt = C.carRespawn;
      state.cars += 1;
      state.score += t.points;
      say('PILOT', 'Gun car stopped. +' + t.points);
    } else if (t.kind === 'person') {
      if (t.suspect) {
        state.suspects += 1;
        state.score += t.points;
        say('CO-PILOT', 'Suspect down. +' + t.points, 4);
      } else {
        state.civilians += 1;
        state.score -= C.civilianPenalty;
        say('CHIEF', 'That was a civilian. Log it and keep flying.', 7);
      }
    }
  }

  function damageInRadius(x, y, z, radius, damage) {
    let hits = 0;
    for (const t of list) {
      if (!t.active) continue;
      const p = t.getPosition(_p);
      const d = Math.hypot(p.x - x, p.z - z);
const dy = Math.abs(p.y - y);
      if (d > radius + t.radius) continue;
      if (dy > radius + 6) continue;
      hits += 1;
      t.hp -= damage;
      spawnExplosion(p.x, Math.max(p.y, 1.2), p.z, t.kind === 'boat');
      if (t.hp <= 0) removeTarget(t);
    }
    return hits;
  }
function fireRocket() {
    if (state.rocketCooldown > 0) return false;
    state.rocketCooldown = C.rocketCooldown;
    const yaw = heli.group.rotation.y;
    const dir = forwardOf(heli, _q);
    const group = new THREE.Group();
    group.rotation.order = 'YXZ';
    group.rotation.y = yaw;

    const body = new THREE.Mesh(rocketBodyGeo, rocketBodyMat);
    body.rotation.x = Math.PI / 2;
    group.add(body);
    const nose = new THREE.Mesh(rocketNoseGeo, rocketNoseMat);
    nose.rotation.x = -Math.PI / 2;
    nose.position.z = -1.15;
    group.add(nose);
    const flame = new THREE.Mesh(rocketFlameGeo, rocketFlameMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.z = 1.5;
    group.add(flame);
group.position.set(
      heli.group.position.x + dir.x * 3.2,
      heli.group.position.y - 0.5,
      heli.group.position.z + dir.z * 3.2
    );
    scene.add(group);

    rockets.push({
      mesh: group,
      flame,
      vx: dir.x * C.rocketSpeed,
      vz: dir.z * C.rocketSpeed,
      startX: group.position.x,
      startZ: group.position.z,
      age: 0
    });
    return true;
}

  function fireBomb() {
    if (state.bombCooldown > 0) return false;
    state.bombCooldown = C.bombCooldown;
    const yaw = heli.group.rotation.y;
    const dir = forwardOf(heli, _q);
    const group = new THREE.Group();
    group.rotation.order = 'YXZ';

    const body = new THREE.Mesh(bombBodyGeo, bombBodyMat);
    group.add(body);
    const nose = new THREE.Mesh(bombNoseGeo, bombNoseMat);
    nose.position.y = -0.85;
    group.add(nose);

    group.position.set(
      heli.group.position.x + dir.x * 1.6,
      Math.max(heli.group.position.y - 1.2, 2.2),
      heli.group.position.z + dir.z * 1.6
);
    scene.add(group);

    const speed = heli.getTelemetry ? heli.getTelemetry().speed : 0;
    bombs.push({
      mesh: group,
      vx: dir.x * (speed * 0.85),
      vz: dir.z * (speed * 0.85),
      vy: -4,
      age: 0
    });
    return true;
  }

  function takeDamage(amount) {
    const now = performance.now();
    if (now < state.downUntil) return;
    if (now - state.lastHitAt < 250) return; // one hit per quarter second

    state.lastHitAt = now;
    state.hull = Math.max(0, state.hull - amount);
    state.hitFlashUntil = now + 260;

    if (state.hull <= 0) {
      state.downUntil = now + C.downSeconds * 1000;
      say('CHIEF', 'You are hit. Get out of there. We are logging this.', 6);
    }
  }

  function updateHull(dt) {
    const now = performance.now();

    if (state.downUntil > 0 && now >= state.downUntil) {
      state.downUntil = 0;
      state.hull = Math.round(C.hullMax * 0.6);
      state.lastHitAt = now;
      say('CO-PILOT', 'Hull patched. Stay off their guns.', 5);
return;
    }

    if (now < state.downUntil) return;

    if (now - state.lastHitAt > C.hullRegenDelay * 1000 && state.hull < C.hullMax) {
      state.hull = Math.min(C.hullMax, state.hull + C.hullRegenPerSec * dt);
    }
  }

  function updateLock() {
    const pos = heli.group.position;
    const dir = forwardOf(heli, _q);
    let best = null;
    let bestScore = Infinity;
let bestDist = 0;
    for (const t of list) {
      if (!t.active) continue;
      if (t.lockable === false) continue;
      const p = t.getPosition(_p);
      const dx = p.x - pos.x;
      const dy = p.y - pos.y;
      const dz = p.z - pos.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > C.lockRange) continue;
      const horiz = Math.hypot(dx, dz) || 1;
      const dot = (dx / horiz) * dir.x + (dz / horiz) * dir.z;
      const angle = Math.acos(Math.max(-1, Math.min(1, dot))) * 180 / Math.PI;
      if (angle > C.lockConeDeg) continue;
      const bonus = t.kind === 'boat' ? 260 : (t.kind === 'car' ? 120 : 0);
const score = dist - bonus;
      if (score < bestScore) {
        bestScore = score;
        bestDist = dist;
        best = t;
      }
    }
    state.locked = best;
    state.lockDistance = best ? bestDist : 0;
  }

  function update(dt) {
    clock += dt;
    if (state.rocketCooldown > 0) state.rocketCooldown -= dt;
    if (state.bombCooldown > 0) state.bombCooldown -= dt;

    // rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.age += dt;

      const decay = Math.exp(-C.rocketDrag * dt);
      r.vx *= decay;
      r.vz *= decay;

      r.mesh.position.x += r.vx * dt;
      r.mesh.position.z += r.vz * dt;
      r.flame.scale.setScalar(0.85 + Math.random() * 0.4);

      let hit = null;
      for (const t of list) {
        if (!t.active) continue;
        const p = t.getPosition(_p);
        if (Math.hypot(p.x - r.mesh.position.x, p.z - r.mesh.position.z) < t.radius + 2.0) {
          hit = t;
          break;
        }
      }
if (hit) {
        const p = hit.getPosition(_p);
        spawnExplosion(p.x, Math.max(p.y, 1.4), p.z, hit.kind === 'boat');
        hit.hp -= C.rocketDamage;
        if (hit.hp <= 0) removeTarget(hit);
        else spawnExplosion(p.x, p.y, p.z, false);
        scene.remove(r.mesh);
        rockets.splice(i, 1);
        continue;
      }

      const travelled = Math.hypot(r.mesh.position.x - r.startX, r.mesh.position.z - r.startZ);
      if (r.age > C.rocketLife || travelled > C.rocketRangeMax || r.mesh.position.y < 0.8) {
        spawnExplosion(r.mesh.position.x, Math.max(r.mesh.position.y, 1.2), r.mesh.position.z, false);
        scene.remove(r.mesh);
        rockets.splice(i, 1);
      }
    }

    // bombs
    for (let i = bombs.length - 1; i >= 0; i--) {
      const b = bombs[i];
      b.age += dt;
      b.vy -= C.bombGravity * dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;
      b.mesh.rotation.x += dt * 2.2;
if (b.mesh.position.y <= C.bombGroundY) {
        const pos = b.mesh.position;
        spawnExplosion(pos.x, 1.4, pos.z, true);
        damageInRadius(pos.x, 1.4, pos.z, C.bombBlast, C.bombDamage);
        scene.remove(b.mesh);
        bombs.splice(i, 1);
        continue;
      }
      if (b.age > 12) {
        scene.remove(b.mesh);
        bombs.splice(i, 1);
      }
    }

    // explosions
    for (let i = explosions.length - 1; i >= 0; i--) {
      const e = explosions[i];
      e.age += dt;
      const t = e.age / e.life;
      if (t >= 1) {
        scene.remove(e.group);
        e.flashMat.dispose();
        e.ringMat.dispose();
        explosions.splice(i, 1);
        continue;
      }
      const s = e.flash ? 0.6 + t * 1.8 : 1;
      e.flash.scale.setScalar(s);
      e.flashMat.opacity = 0.95 * (1 - t);
      e.ring.scale.setScalar(0.7 + t * 2.4);
      e.ringMat.opacity = 0.9 * (1 - t) * (1 - t);
    }

    enemyFire.update(dt, takeDamage);
    updateHull(dt);
    updateLock();
  }

  update(0);

  return {
    update,
    fireRocket,
    fireBomb,
    state,
    getState: () => state
  };
}