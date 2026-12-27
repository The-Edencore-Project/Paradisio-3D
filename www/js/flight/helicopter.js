import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';
import { transformGeo, paintGeo, mergeGeos } from '../world/mergeGeometry.js';

const HS = 4 / 3;

function scaledMerge(parts) {
  return transformGeo(mergeGeos(parts), { sx: HS, sy: HS, sz: HS });
}

export function createHelicopter(worldData) {
  const F = COCKPIT.flight;

  const group = new THREE.Group();
  group.name = 'Paradisio_Helicopter';
  group.rotation.order = 'YXZ';

  const bodyMat = new THREE.MeshStandardMaterial({ color: '#33486b', roughness: 0.6, metalness: 0.2 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#0f141d', roughness: 0.7 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#0c131e', roughness: 0.25, metalness: 0.5 });

  const bodyMesh = new THREE.Mesh(
    scaledMerge([
      new THREE.BoxGeometry(2.0, 1.0, 4.2),
      transformGeo(new THREE.BoxGeometry(0.5, 0.5, 3.4), { y: 0.22, z: 3.4 }),
      transformGeo(new THREE.BoxGeometry(0.14, 1.1, 0.75), { y: 0.75, z: 5.1 })
    ]),
    bodyMat
  );
  group.add(bodyMesh);

  const cockpit = new THREE.Mesh(
    scaledMerge([transformGeo(new THREE.BoxGeometry(1.5, 0.72, 1.7), { y: 0.2, z: -1.9 })]),
    glassMat
  );
  group.add(cockpit);

  const darkMesh = new THREE.Mesh(
    scaledMerge([
      transformGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.4, 8), { y: 0.72 }),
      transformGeo(new THREE.BoxGeometry(0.12, 0.12, 3.4), { x: -0.95, y: -0.82, z: 0.2 }),
      transformGeo(new THREE.BoxGeometry(0.12, 0.12, 3.4), { x: 0.95, y: -0.82, z: 0.2 }),
      transformGeo(new THREE.BoxGeometry(0.1, 0.5, 0.1), { x: -0.779, y: -0.55, z: -1.0 }),
      transformGeo(new THREE.BoxGeometry(0.1, 0.5, 0.1), { x: -0.779, y: -0.55, z: 1.2 }),
      transformGeo(new THREE.BoxGeometry(0.1, 0.5, 0.1), { x: 0.779, y: -0.55, z: -1.0 }),
      transformGeo(new THREE.BoxGeometry(0.1, 0.5, 0.1), { x: 0.779, y: -0.55, z: 1.2 })
    ]),
    darkMat
  );
  group.add(darkMesh);

  const bladeGeo = new THREE.BoxGeometry(9, 0.07, 0.45);
  const mainRotor = new THREE.Mesh(
    scaledMerge([
      transformGeo(bladeGeo),
      transformGeo(bladeGeo, { ry: Math.PI / 2 })
    ]),
    darkMat
  );
  mainRotor.position.set(0, 0.98 * HS, 0);
  group.add(mainRotor);

  const tailBladeGeo = new THREE.BoxGeometry(0.06, 1.5, 0.24);
  const tailRotor = new THREE.Mesh(
    scaledMerge([
      transformGeo(tailBladeGeo),
      transformGeo(tailBladeGeo, { rx: Math.PI / 2 })
    ]),
    darkMat
  );
  tailRotor.position.set(0.42 * HS, 0.78 * HS, 5.42 * HS);
  group.add(tailRotor);

  const navMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const navMesh = new THREE.Mesh(
    scaledMerge([
      paintGeo(transformGeo(new THREE.SphereGeometry(0.12, 6, 6), { x: -1.05, y: 0.15, z: -0.6 }), '#ff3344'),
      paintGeo(transformGeo(new THREE.SphereGeometry(0.12, 6, 6), { x: 1.05, y: 0.15, z: -0.6 }), '#33ff88')
    ]),
    navMat
  );
  group.add(navMesh);

  const strobe = new THREE.Mesh(
    transformGeo(new THREE.SphereGeometry(0.11, 6, 6), { sx: HS, sy: HS, sz: HS }),
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
  );
  strobe.position.set(0, 1.35 * HS, 5.3 * HS);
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
    transformGeo(new THREE.ConeGeometry(2.6, 9, 14, 1, true), { sx: HS, sy: HS, sz: HS }),
    searchBeamMat
  );
  searchBeam.position.set(0, -4.8 * HS, -1.6 * HS);
  group.add(searchBeam);

  let speed = 0;
  let yaw = 0;
  let climbSpeed = 0;

  group.position.set(0, F.startAlt, F.startZ);
  group.rotation.y = 0;

  const islandRadius = worldData.island.radiusX;
  const topY = worldData.island.topY ?? 2.4;
  const landMinAlt = topY + F.landClearance;
  const maxRadius = islandRadius + F.boundRadiusMargin;

  function update(dt, controls, time) {
    const turnInput = (controls.left ? 1 : 0) - (controls.right ? 1 : 0);
    yaw += turnInput * F.yawRate * dt;

    if (controls.forward) {
      speed = Math.min(speed + F.accel * dt, F.maxSpeed);
    } else if (controls.backward) {
      if (speed > 0) {
        speed = Math.max(0, speed - F.brake * dt);
      } else {
        speed = Math.max(speed - F.accel * 0.6 * dt, -F.maxReverse);
      }
    } else {
      speed *= Math.exp(-F.drag * dt);
      if (Math.abs(speed) < 0.05) speed = 0;
    }

    const climbInput = (controls.up ? 1 : 0) - (controls.down ? 1 : 0);
    const maxDescend = F.maxDescend ?? F.maxClimb;
    const climbResp = F.climbResponse ?? 11;
    const descentResp = F.descentResponse ?? 13;
    const softZone = F.ceilingSoftZone ?? 55;

    let targetClimb = 0;
    if (climbInput > 0) {
      const distToCeil = F.maxAlt - group.position.y;
      const ceilFactor = distToCeil < softZone ? Math.max(0, distToCeil / softZone) : 1;
      targetClimb = F.maxClimb * ceilFactor;
    } else if (climbInput < 0) {
      const distToFloor = group.position.y - F.waterMinAlt;
      const floorFactor = distToFloor < softZone * 0.5 ? Math.max(0, distToFloor / (softZone * 0.5)) : 1;
      targetClimb = -maxDescend * floorFactor;
    }

    const response = climbInput >= 0 ? climbResp : descentResp;
    climbSpeed += (targetClimb - climbSpeed) * Math.min(response * dt, 1);

    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);

    group.position.x += fwdX * speed * dt;
    group.position.z += fwdZ * speed * dt;
    group.position.y += climbSpeed * dt;

    const distFromCentre = Math.hypot(group.position.x, group.position.z);
    const overLand = distFromCentre < islandRadius * 0.985;
    const floorAlt = overLand ? landMinAlt : F.waterMinAlt;

    if (group.position.y <= floorAlt) {
      group.position.y = floorAlt;
      if (climbSpeed < 0) climbSpeed = 0;
    }
    if (group.position.y >= F.maxAlt) {
      group.position.y = F.maxAlt;
      if (climbSpeed > 0) climbSpeed = 0;
    }

    if (distFromCentre > maxRadius) {
      const scale = maxRadius / distFromCentre;
      group.position.x *= scale;
      group.position.z *= scale;
      speed *= 0.9;
    }

    group.rotation.y = yaw;

    const targetRoll = turnInput * F.rollFactor;
    const targetPitch = -(speed / F.maxSpeed) * F.pitchFactor - (climbSpeed / F.maxClimb) * 0.06;

    group.rotation.z += (targetRoll - group.rotation.z) * Math.min(F.attitudeLerp * dt, 1);
    group.rotation.x += (targetPitch - group.rotation.x) * Math.min(F.attitudeLerp * dt, 1);

    mainRotor.rotation.y += F.mainRotorSpeed * dt;
    tailRotor.rotation.x += F.tailRotorSpeed * dt;

    strobe.visible = (time % F.strobePeriod) < F.strobeVisibleTime;
  }

  function getTelemetry() {
    return { altitude: group.position.y, speed };
  }

  return { group, update, getTelemetry };
}