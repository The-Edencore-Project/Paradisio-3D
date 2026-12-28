import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

const _dir = new THREE.Vector3();

// Enemy return fire: gun cars and narco boats shoot at the helicopter.
// Bullets are simple tracers travelling in a straight line; no gravity.
export function createEnemyFire({ scene, heli, targets }) {
  const C = COCKPIT.combat;
  const E = COCKPIT.combat.enemyFire;
  const list = targets.list;

  const bullets = [];

  const tracerGeo = new THREE.BoxGeometry(0.22, 0.22, 3.2);
  const tracerMat = new THREE.MeshBasicMaterial({
    color: '#ffb347',
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const muzzleGeo = new THREE.SphereGeometry(1.1, 6, 5);
  const muzzleMat = new THREE.MeshBasicMaterial({
    color: '#ffe0a0',
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  function aimPoint(target, out) {
    const p = target.getPosition(out);
    p.y += target.kind === 'boat' ? 2.6 : 1.4;
return p;
  }

  function spread() {
    const s = (E.spreadDeg * Math.PI) / 180;
    return (Math.random() - 0.5) * s;
  }

  function fire(target, count, damage) {
    const from = aimPoint(target, new THREE.Vector3());
    const heliPos = heli.group.position;

    for (let i = 0; i < count; i++) {
      _dir.set(heliPos.x - from.x, heliPos.y - from.y, heliPos.z - from.z);
      const dist = _dir.length() || 1;
      _dir.normalize();

      // aim error grows with distance: close shots are dangerous, long shots are a warning
      const error = 0.006 * dist + spread();
      _dir.x += (Math.random() - 0.5) * error;
      _dir.y += (Math.random() - 0.5) * error;
      _dir.z += (Math.random() - 0.5) * error;
      _dir.normalize();

      const mesh = new THREE.Mesh(tracerGeo, tracerMat);
      mesh.position.copy(from);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _dir.clone());
      scene.add(mesh);

      const flash = new THREE.Mesh(muzzleGeo, muzzleMat);
flash.position.copy(from);
      scene.add(flash);
      setTimeout(() => {
        scene.remove(flash);
      }, 90);

      bullets.push({
        mesh,
        damage,
        vx: _dir.x * E.bulletSpeed,
        vy: _dir.y * E.bulletSpeed,
        vz: _dir.z * E.bulletSpeed,
        age: 0
      });
    }
  }

  function update(dt, onHit) {
    const heliPos = heli.group.position;

    // ---------- firing ----------
    for (const t of list) {
      if (!t.active) continue;
      if (t.kind !== 'car' && t.kind !== 'boat') continue;

      const cfg = t.kind === 'car'
        ? { range: E.carRange, cooldown: E.carCooldown, burst: E.carBurst, damage: E.carDamage }
        : { range: E.boatRange, cooldown: E.boatCooldown, burst: E.boatBurst, damage: E.boatDamage };

      const p = t.getPosition(new THREE.Vector3());
      const dist = Math.hypot(p.x - heliPos.x, p.y - heliPos.y, p.z - heliPos.z);
      if (dist > cfg.range) {
        if (t.fireTimer) t.fireTimer = Math.min(t.fireTimer, cfg.cooldown * 0.5);
        continue;
      }

      t.fireTimer = (t.fireTimer || 0) + dt;
      if (t.fireTimer >= cfg.cooldown) {
        t.fireTimer = 0;
        fire(t, cfg.burst, cfg.damage);
      }
    }

    // ---------- bullets ----------
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.age += dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;

      const dx = heliPos.x - b.mesh.position.x;
      const dy = heliPos.y - b.mesh.position.y;
      const dz = heliPos.z - b.mesh.position.z;
      const hit = Math.sqrt(dx * dx + dy * dy + dz * dz) < E.bulletHitRadius;

      if (hit) {
        onHit(b.damage);
        scene.remove(b.mesh);
        bullets.splice(i, 1);
        continue;
      }

      if (b.age > E.bulletLife || b.mesh.position.y < 0.5) {
        scene.remove(b.mesh);
        bullets.splice(i, 1);
      }
    }
  }

  return { update, bullets };
}