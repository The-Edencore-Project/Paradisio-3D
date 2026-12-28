// combat.js — Rockets now have natural drag, effective range ~150m
export function createRocket(startPos, yaw) {
    const rocket = {
        position: { x: startPos.x, y: startPos.y, z: startPos.z },
        velocity: {
            x: Math.sin(yaw) * 260,
            y: 0,
            z: Math.cos(yaw) * 260
        },
        drag: 0.982,
        gravity: -9.81
    };
    return rocket;
}

export function updateRocket(rocket, dt) {
    rocket.velocity.x *= rocket.drag;
    rocket.velocity.z *= rocket.drag;
    rocket.velocity.y += rocket.gravity * dt;

    rocket.position.x += rocket.velocity.x * dt;
    rocket.position.y += rocket.velocity.y * dt;
    rocket.position.z += rocket.velocity.z * dt;
}
