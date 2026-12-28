import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

const _dir = new THREE.Vector3();
const _from = new THREE.Vector3();
const _z = new THREE.Vector3(0, 0, 1);

// Enemy return fire.
// Gun cars work in crews of three: they halt, bunch up, and fire volleys together.
// Narco boats fire on their own.
export function createEnemyFire({ scene, heli, targets }) {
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

  // ---------- crews ----------
  const crews = [];
const carTargets = list.filter((t) => t.kind === 'car' && t.car);

  for (const t of carTargets) {
    t.baseSpeed = t.car.speed;
  }

  const byRoad = new Map();
  for (const t of carTargets) {
    const entry = t.car.roadEntry;
    const key = entry && entry.road ? entry.road.id : 'road';
    if (!byRoad.has(key)) byRoad.set(key, []);
    byRoad.get(key).push(t);
  }

  for (const group of byRoad.values()) {
    group.sort((a, b) => a.car.dist - b.car.dist);
    for (let i = 0; i < group.length; i += E.squadSize) {
      crews.push({
        members: group.slice(i, i + E.squadSize),
        state: 'idle',
        volleyTimer: 0
      });
    }
  }

  function halt(member, on) {
    if (!member.car) return;
    member.car.speed = on ? 0 : member.baseSpeed;
  }

  function bunch(crew, dt) {
    const alive = crew.members.filter((m) => m.active && m.car);
    if (!alive.length) return;
    const lead = alive[0].car;

    for (let i = 1; i < alive.length; i++) {
      const m = alive[i];
const target = lead.dist - i * E.bunchSpacing * lead.dir;
      m.car.dist += (target - m.car.dist) * Math.min(1, dt * 2.2);
    }
  }

  function spreadErr(dist) {
    const s = (E.spreadDeg * Math.PI) / 180;
    return 0.006 * dist + (Math.random() - 0.5) * s;
  }

  function fire(target, count, damage) {
    const p = target.getPosition(_from);
    p.y += target.kind === 'boat' ? 2.6 : 1.4;
    const heliPos = heli.group.position;

    for (let i = 0; i < count; i++) {
      _dir.set(heliPos.x - p.x, heliPos.y - p.y, heliPos.z - p.z);
      const dist = _dir.length() || 1;
      _dir.normalize();

      const err = spreadErr(dist);
      _dir.x += (Math.random() - 0.5) * err;
      _dir.y += (Math.random() - 0.5) * err;
      _dir.z += (Math.random() - 0.5) * err;
      _dir.normalize();

      const mesh = new THREE.Mesh(tracerGeo, tracerMat);
      mesh.position.copy(p);
      mesh.quaternion.setFromUnitVectors(_z, _dir.clone());
      scene.add(mesh);

      const flash = new THREE.Mesh(muzzleGeo, muzzleMat);
flash.position.copy(p);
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

  function updateCrews(dt, heliPos) {
    for (const crew of crews) {
      let alive = 0;
      let nearest = Infinity;

      for (const m of crew.members) {
        if (!m.active) continue;
        alive += 1;
        const p = m.getPosition(_from);
        const d = Math.hypot(p.x - heliPos.x, p.y - heliPos.y, p.z - heliPos.z);
        if (d < nearest) nearest = d;
      }

      if (!alive) {
        crew.state = 'idle';
        continue;
      }

      if (crew.state === 'idle') {
        if (nearest < E.engageRange) {
          crew.state = 'engaging';
          crew.volleyTimer = 0.35;
          for (const m of crew.members) halt(m, true);
        }
        continue;
}

      if (nearest > E.disengageRange) {
        crew.state = 'idle';
        for (const m of crew.members) halt(m, false);
        continue;
      }

      bunch(crew, dt);

      crew.volleyTimer -= dt;
      if (crew.volleyTimer <= 0) {
        crew.volleyTimer = E.squadVolley;
        let stagger = 0;
        for (const m of crew.members) {
          if (!m.active) continue;
          const shooter = m;
          setTimeout(() => {
            if (shooter.active) fire(shooter, E.carBurst, E.carDamage);
          }, Math.round(stagger * 1000));
          stagger += E.carStagger;
        }
      }
    }
  }

  function updateBoats(dt, heliPos) {
    for (const t of list) {
      if (!t.active || t.kind !== 'boat') continue;
      const p = t.getPosition(_from);
      const dist = Math.hypot(p.x - heliPos.x, p.y - heliPos.y, p.z - heliPos.z);
      if (dist > E.boatRange) continue;
      t.fireTimer = (t.fireTimer || 0) + dt;
      if (t.fireTimer >= E.boatCooldown) {
        t.fireTimer = 0;
        fire(t, E.boatBurst, E.boatDamage);
      }
    }
  }

  function update(dt, onHit) {
    const heliPos = heli.group.position;

    updateCrews(dt, heliPos);
    updateBoats(dt, heliPos);

    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.age += dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;

      const dx = heliPos.x - b.mesh.position.x;
      const dy = heliPos.y - b.mesh.position.y;
      const dz = heliPos.z - b.mesh.position.z;

      if (Math.sqrt(dx * dx + dy * dy + dz * dz) < E.bulletHitRadius) {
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

  return { update, bullets, crews };
}