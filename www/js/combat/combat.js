// combat.js — Enemy return fire
export let enemyBullets = [];

export function updateEnemyFire(suspect, heliPos, dt) {
    const dx = heliPos.x - suspect.position.x;
    const dy = heliPos.y - suspect.position.y;
    const dz = heliPos.z - suspect.position.z;
    const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

    // Only fire if within 220 m range
    if(dist > 220) return;

    suspect.fireTimer = (suspect.fireTimer || 0) + dt;
    const fireCooldown = 2.2;

    if(suspect.fireTimer >= fireCooldown) {
        suspect.fireTimer = 0;

        // Lead the target slightly
        const dir = {
            x: dx / dist,
            y: dy / dist,
            z: dz / dist
        };

        enemyBullets.push({
            position: {
                x: suspect.position.x,
                y: suspect.position.y + 1.6,
                z: suspect.position.z
            },
            velocity: {
                x: dir.x * 85,
                y: dir.y * 85,
                z: dir.z * 85
            },
            life: 3.2
        });
    }
}

export function updateEnemyBullets(dt, heli, takeHullDamage) {
    for(let i = enemyBullets.length - 1; i >= 0; i--) {
        const b = enemyBullets[i];

        b.position.x += b.velocity.x * dt;
        b.position.y += b.velocity.y * dt;
        b.position.z += b.velocity.z * dt;
        b.life -= dt;

        // Check for hit on Thunderoll
        const dx = heli.position.x - b.position.x;
        const dy = heli.position.y - b.position.y;
        const dz = heli.position.z - b.position.z;
        const hitDist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        if(hitDist < 7.2) {
            takeHullDamage(12);
            enemyBullets.splice(i, 1);
            continue;
        }

        if(b.life <= 0) {
            enemyBullets.splice(i, 1);
        }
    }
}

export function createCombat() {
    enemyBullets = [];
}
