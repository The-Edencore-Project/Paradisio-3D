// www/js/flight/helicopter.js
// Thunderoll gunship scale & shape tweak
export const HELI_SCALE = 1.15; // +15% to make it more substantial on screen

export function createHelicopter() {
    const group = new THREE.Group();

    // Fuselage — sharper, less soft/civilian
    const fuselageGeo = new THREE.BoxGeometry(4.8 * HELI_SCALE, 1.35 * HELI_SCALE, 2.1 * HELI_SCALE);
    const fuselageMat = new THREE.MeshLambertMaterial({ color: 0x121822 });
    const fuselage = new THREE.Mesh(fuselageGeo, fuselageMat);
    group.add(fuselage);

    // Rotor — only slightly softened edges
    const rotorGeo = new THREE.CylinderGeometry(0.18 * HELI_SCALE, 0.18 * HELI_SCALE, 7.2 * HELI_SCALE, 6);
    const rotor = new THREE.Mesh(rotorGeo, fuselageMat);
    rotor.position.y = 1.45 * HELI_SCALE;
    group.add(rotor);

    return group;
}
