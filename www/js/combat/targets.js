// targets.js — ONLY flagged suspects are valid targets
export function initTargets() {
    window.validTargets = [];
}

export function addSuspect(entity) {
    entity.isSuspect = true;
    window.validTargets.push(entity);
}

export function clearTargets() {
    window.validTargets = [];
}

export function findNearestTarget(heliPos, maxRange, lockCone) {
    let nearest = null;
    let nearestDist = Infinity;

    for(const t of window.validTargets) {
        const dx = t.position.x - heliPos.x;
        const dy = t.position.y - heliPos.y;
        const dz = t.position.z - heliPos.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        if(dist < maxRange && dist < nearestDist) {
            nearest = t;
            nearestDist = dist;
        }
    }
    return nearest;
}
export function createTargets() {
    initTargets();
}

