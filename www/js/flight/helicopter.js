import * as THREE from 'three';

const START_ALT = 30;
const MAX_ALT = 160;
const MAX_CLIMB = 20;
const MAX_SPEED = 55;
const MAX_REVERSE = 16;
const ACCEL = 24;
const BRAKE = 36;
const DRAG = 0.5;
const YAW_RATE = 1.05;
const WATER_MIN_ALT = 2.6;
const LAND_CLEARANCE = 0.9;
const BOUND_RADIUS_MARGIN = 465;

export function createHelicopter(worldData) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Helicopter';
  group.rotation.order = 'YXZ';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#33486b',
    roughness: 0.6,
    metalness: 0.2
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: '#0f141d',
    roughness: 0.7
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#0c131e',
    roughness: 0.25,
    metalness: 0.5
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.0, 4.2), bodyMat);
  group.add(body);

  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 1.7), glassMat);
  cockpit.position.set(0, 0.2, -1.9);
  group.add(cockpit);

  const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 3.4), bodyMat);
  tailBoom.position.set(0, 0.22, 3.4);
  group.add(tailBoom);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.75), bodyMat);
  tailFin.position.set(0, 0.75, 5.1);
  group.add(tailFin);

  const rotorMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.4, 8), darkMat);
  rotorMast.position.set(0, 0.72, 0);
  group.add(rotorMast);

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 0.98, 0);
  for (let i = 0; i < 2; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(9, 0.07, 0.45), darkMat);
    blade.rotation.y = (i * Math.PI) / 2;
    mainRotor.add(blade);
  }
  group.add(mainRotor);

  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.42, 0.78, 5.42);
  for (let i = 0; i < 2; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, 0.24), darkMat);
    blade.rotation.x = (i * Math.PI) / 2;
    tailRotor.add(blade);
  }
  group.add(tailRotor);

  for (const sx of [-0.95, 0.95]) {
    const skid = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 3.4), darkMat);
    skid.position.set(sx, -0.82, 0.2);
    group.add(skid);

    for (const sz of [-1.0, 1.2]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.1), darkMat);
      strut.position.set(sx * 0.82, -0.55, sz);
      group.add(strut);
    }
  }

  const navRed = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 6, 6),
    new THREE.MeshBasicMaterial({ color: '#ff3344' })
  );
  navRed.position.set(-1.05, 0.15, -0.6);
  group.add(navRed);

  const navGreen = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 6, 6),
    new THREE.MeshBasicMaterial({ color: '#33ff88' })
  );
  navGreen.position.set(1.05, 0.15, -0.6);
  group.add(navGreen);

  const strobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 6, 6),
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
  );
  strobe.position.set(0, 1.35, 5.3);
  group.add(strobe);

  const searchBeamMat = new THREE.MeshBasicMaterial({
    color: '#9eeeff',
    transparent: true,
    opacity: 0.05,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const searchBeam = new THREE.Mesh(
    new THREE.ConeGeometry(2.6, 9, 14, 1, true),
    searchBeamMat
  );
  searchBeam.position.set(0, -4.8, -1.6);
  group.add(searchBeam);

  let speed = 0;
  let yaw = 0;
  let climbSpeed = 0;

  group.position.set(0, START_ALT, 234);
  group.rotation.y = 0;

  const islandRadius = worldData.island.radiusX;
  const topY = worldData.island.topY ?? 2.4;
  const landMinAlt = topY + LAND_CLEARANCE;
  const maxRadius = islandRadius + BOUND_RADIUS_MARGIN;

  function update(dt, controls, time) {
    const turnInput = (controls.left ? 1 : 0) - (controls.right ? 1 : 0);
    yaw += turnInput * YAW_RATE * dt;

    if (controls.forward) {
      speed = Math.min(speed + ACCEL * dt, MAX_SPEED);
    } else if (controls.backward) {
      if (speed > 0) {
        speed = Math.max(0, speed - BRAKE * dt);
      } else {
        speed = Math.max(speed - ACCEL * 0.6 * dt, -MAX_REVERSE);
      }
    } else {
      speed *= Math.exp(-DRAG * dt);
      if (Math.abs(speed) < 0.05) speed = 0;
    }

    const climbInput = (controls.up ? 1 : 0) - (controls.down ? 1 : 0);
    climbSpeed += (climbInput * MAX_CLIMB - climbSpeed) * Math.min(5 * dt, 1);

    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);

    group.position.x += fwdX * speed * dt;
    group.position.z += fwdZ * speed * dt;
    group.position.y += climbSpeed * dt;

    const distFromCentre = Math.hypot(group.position.x, group.position.z);
    const overLand = distFromCentre < islandRadius * 0.985;
    const floorAlt = overLand ? landMinAlt : WATER_MIN_ALT;

    if (group.position.y <= floorAlt) {
      group.position.y = floorAlt;
      if (climbSpeed < 0) climbSpeed = 0;
    }
    if (group.position.y >= MAX_ALT) {
      group.position.y = MAX_ALT;
      if (climbSpeed > 0) climbSpeed = 0;
    }

    if (distFromCentre > maxRadius) {
      const scale = maxRadius / distFromCentre;
      group.position.x *= scale;
      group.position.z *= scale;
      speed *= 0.9;
    }

    group.rotation.y = yaw;

    const targetRoll = turnInput * 0.36;
    const targetPitch = -(speed / MAX_SPEED) * 0.14;

    group.rotation.z += (targetRoll - group.rotation.z) * Math.min(6 * dt, 1);
    group.rotation.x += (targetPitch - group.rotation.x) * Math.min(6 * dt, 1);

    mainRotor.rotation.y += 26 * dt;
    tailRotor.rotation.x += 38 * dt;

    strobe.visible = (time % 1.4) < 0.09;
  }

  return { group, update };
}