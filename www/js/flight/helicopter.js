import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';
import { transformGeo, paintGeo, mergeGeos } from '../world/mergeGeometry.js';

const HS = 4 / 3;
const HELI_SCALE = 1.15;

function scaledMerge(parts) {
  return transformGeo(mergeGeos(parts), { sx: HS, sy: HS, sz: HS });
}

function makeBeamGradient() {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 128);
  return new THREE.CanvasTexture(c);
}

export function createHelicopter(worldData) {
  // COCKPIT.flight is the base envelope; a world can override it (Garden City preview does).
  const F = { ...COCKPIT.flight, ...(worldData.flight || {}) };

  const group = new THREE.Group();
  group.name = 'Paradisio_Helicopter';
  group.rotation.order = 'YXZ';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#33486b',
    roughness: 0.22,
metalness: 0.85,
    envMapIntensity: 1.6
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: '#0f141d',
    roughness: 0.5,
    metalness: 0.6,
    envMapIntensity: 1.2
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#0c131e',
    roughness: 0.08,
    metalness: 0.9,
    envMapIntensity: 1.8
  });

  const fuselage = new THREE.CapsuleGeometry(0.74, 2.6, 4, 8);
  fuselage.rotateX(Math.PI / 2);
  fuselage.scale(1.0, 0.9, 1.0);
  fuselage.translate(0, 0.5, 0);

  const bodyMesh = new THREE.Mesh(
    scaledMerge([
      fuselage,
      transformGeo(new THREE.CylinderGeometry(0.22, 0.3, 3.2, 12), {
        x: 0, y: 0.55, z: 3.2, rx: Math.PI / 2
      }),
      transformGeo(new THREE.BoxGeometry(0.12, 1.0, 0.6), {
        y: 0.95, z: 4.8
      })
    ]),
    bodyMat
  );
  group.add(bodyMesh);

  const cockpit = new THREE.Mesh(
    scaledMerge([
      transformGeo(new THREE.SphereGeometry(0.9, 16, 12), {
        x: 0, y: 0.55, z: -1.25, sx: 0.95, sy: 0.72, sz: 1.15
})
    ]),
    glassMat
  );
  group.add(cockpit);

  const darkMesh = new THREE.Mesh(
    scaledMerge([
      transformGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.4, 10), { y: 0.95 }),
      transformGeo(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), {
        x: -0.95, y: -0.82, z: 0.2, rx: Math.PI / 2
      }),
      transformGeo(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), {
        x: 0.95, y: -0.82, z: 0.2, rx: Math.PI / 2
      }),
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
  mainRotor.position.set(0, 1.05 * HS, 0);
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
      paintGeo(transformGeo(new THREE.SphereGeometry(0.12, 8, 8), { x: -1.05, y: 0.15, z: -0.6 }), '#ff3344'),
      paintGeo(transformGeo(new THREE.SphereGeometry(0.12, 8, 8), { x: 1.05, y: 0.15, z: -0.6 }), '#33ff88')
    ]),
    navMat
  );
  group.add(navMesh);

  const strobe = new THREE.Mesh(
    transformGeo(new THREE.SphereGeometry(0.11, 8, 8), { sx: HS, sy: HS, sz: HS }),
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
);
  strobe.position.set(0, 1.45 * HS, 5.3 * HS);
  group.add(strobe);

  const beamTex = makeBeamGradient();
  const searchBeamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    color: '#9eeeff',
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const beamGeo = new THREE.ConeGeometry(3.4, 15, 18, 1, true);
  beamGeo.translate(0, -7.5, 0);
  beamGeo.rotateX(Math.PI / 2);
  const searchBeam = new THREE.Mesh(beamGeo, searchBeamMat);
  searchBeam.position.set(0, -0.5, -2.4);
  searchBeam.rotation.x = -0.10;
  group.add(searchBeam);

  let speed = 0;
  let yaw = 0;
  let yawInput = 0;
  let climbSpeed = 0;

  group.position.set(0, F.startAlt, F.startZ);
  group.rotation.y = 0;

  const islandRadius = worldData.island.radiusX;
  const topY = worldData.island.topY ?? 2.4;
  const landMinAlt = topY + F.landClearance;
  const maxRadius = islandRadius + F.boundRadiusMargin;
  // G17: optional archipelago envelope. worldData.island.zones = [{ x, z, radius }] in world
  // metres. When present the floor follows whichever island is under the gunship and the
  // boundary is the union of the zones instead of one circle round the origin.
  // Worlds without zones (the original city, the garden preview) behave exactly as before.
  const zones = Array.isArray(worldData.island.zones) && worldData.island.zones.length ? worldData.island.zones : null;

  // ---- P3: flight assists ----
  // obstacles: solid cylinders [{ x, z, r, top }] — buildings, keeps, volcano terraces. The gunship
  //            is never allowed inside one: a hard floor under the footprint, plus a soft floor
  //            that looks ahead along the flight path and auto-pulls up before the gunship gets there.
  // pads:      helipads [{ x, z, y, r }] — a ~6 inch hover cushion above the H, then a magnetic
  //            snap down onto it once the gunship is hovering inside the ring.
  const obstacles = Array.isArray(F.obstacles) ? F.obstacles : [];
  const pads = Array.isArray(F.pads) ? F.pads : [];
  const HELI_RADIUS = 5;                          // m — clearance disc round the gunship
  const SNAP_GAP = F.padSnapGap ?? 0.15;          // m — hover cushion above a pad (≈ 6 inches)
  const ASSIST_LOOK = F.assistLookAhead ?? 2.5;   // s of flight the soft floor looks ahead
  const ASSIST_CLIMB = F.assistClimbMax ?? 180;   // m/s the auto pull-up may use
  // G19: the auto pull-up is a smooth command, not a jump. It winds up at ASSIST_ACCEL (m/s²),
  // eases off at ASSIST_RELEASE (m/s²) when the obstacle is behind, and at speed the look-ahead
  // is never shorter than ASSIST_MIN_DIST metres (more thinking time before a tall tower).
  const ASSIST_ACCEL = F.assistAccel ?? 120;
  const ASSIST_RELEASE = F.assistRelease ?? 80;
  const ASSIST_MIN_DIST = F.assistLookMinDist ?? 480;
  let landedPad = null;
  let assistClimb = 0;      // G19: m/s of automatic pull-up currently commanded
  let climbNowOut = 0;      // G19: the climb actually applied this frame (for telemetry/camera)

  function update(dt, controls, time) {
    // Keyboard booleans + analog touch stick (steer/climb are -1..1).
    const keyTurn = (controls.left ? 1 : 0) - (controls.right ? 1 : 0);
    const touchTurn = typeof controls.steer === 'number' ? controls.steer : 0;
    const turnRaw = Math.max(-1, Math.min(1, keyTurn - touchTurn));
    const yawResp = F.yawResponse ?? 6;
    yawInput += (turnRaw - yawInput) * Math.min(yawResp * dt, 1);
    yaw += yawInput * F.yawRate * dt;

    // Throttle: keyboard hold-to-fly, or the sticky touch slider / pad hold.
    const cruise = typeof controls.throttle === 'number' ? controls.throttle : 0;
    if (controls.forward) {
      speed = Math.min(speed + F.accel * dt, F.maxSpeed);
    } else if (controls.backward) {
      if (speed > 0) {
        speed = Math.max(0, speed - F.brake * dt);
      } else {
        speed = Math.max(speed - F.accel * 0.6 * dt, -F.maxReverse);
      }
    } else if (controls.touch) {
      // P3: automatic throttle — there is no manual speed control any more.
      // Holding the pad (anywhere except pulled down) accelerates towards top speed; releasing
      // it, or pulling it down to descend, brakes back to a hover. (throttle > 0 is kept only as
      // a legacy override for anything that still sets it.)
      const pullingDown = typeof controls.climb === 'number' && controls.climb < -0.05;
      const frac = cruise > 0 ? cruise : (controls.flyHold && !pullingDown ? (F.padThrottle ?? 1) : 0);
      const target = frac * F.maxSpeed;
      if (speed < target) speed = Math.min(speed + F.accel * dt, target);
      else speed = Math.max(speed - F.brake * dt, target);
    } else {
      speed *= Math.exp(-F.drag * dt);
      if (Math.abs(speed) < 0.05) speed = 0;
    }

    const keyClimb = (controls.up ? 1 : 0) - (controls.down ? 1 : 0);
    const touchClimb = typeof controls.climb === 'number' ? controls.climb : 0;
    const climbInput = Math.max(-1, Math.min(1, keyClimb + touchClimb));
    const maxDescend = F.maxDescend ?? F.maxClimb;
    const climbResp = F.climbResponse ?? 11;
    const descentResp = F.descentResponse ?? 13;
    const softZone = F.ceilingSoftZone ?? 55;

    let targetClimb = 0;
    if (climbInput > 0) {
      const distToCeil = F.maxAlt - group.position.y;
      const ceilFactor = distToCeil < softZone ? Math.max(0, distToCeil / softZone) : 1;
      targetClimb = F.maxClimb * ceilFactor * climbInput;
    } else if (climbInput < 0) {
      const distToFloor = group.position.y - F.waterMinAlt;
      const floorFactor = distToFloor < softZone * 0.5 ? Math.max(0, distToFloor / (softZone * 0.5)) : 1;
      targetClimb = -maxDescend * floorFactor * (-climbInput);
    }

    const response = climbInput >= 0 ? climbResp : descentResp;
    climbSpeed += (targetClimb - climbSpeed) * Math.min(response * dt, 1);

    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);

    group.position.x += fwdX * speed * dt;
    group.position.z += fwdZ * speed * dt;
    // (G19: the vertical move happens below, after the flight assist has had its say)

    const distFromCentre = Math.hypot(group.position.x, group.position.z);
    let overLand;
    if (zones) {
      overLand = zones.some((z) => Math.hypot(group.position.x - z.x, group.position.z - z.z) < z.radius * 0.985);
    } else {
      overLand = distFromCentre < islandRadius * 0.985;
    }
    let floorAlt = overLand ? landMinAlt : F.waterMinAlt;

    // ---- P3: automatic avoidance — buildings, keeps and the volcano raise the floor ----
    // hardFloor: anything the gunship is already over (never enter it).
    // softFloor: anything the predicted position (speed x ASSIST_LOOK ahead) is about to reach —
    //            the auto pull-up climbs for it in advance so the gunship sails over, not into it.
    // G19: an obstacle may also carry `bottom` (a raised structure: the spire's transfer slab and
    // tower, the garden keeps, the Causeway deck). It then exists only between bottom and top —
    // the gunship may fly underneath it, and its underside acts as a ceiling, not a floor.
    let hardFloor = 0, softNeed = 0, ceiling = Infinity;
    if (obstacles.length) {
      // The soft check is the distance from each obstacle's centre to the flight segment
      // "here -> here + heading x look-ahead distance", so an obstacle stays seen for the whole
      // approach. At speed the look-ahead distance is at least ASSIST_MIN_DIST metres.
      const absSpeed = Math.abs(speed);
      const lookLen = absSpeed > 2 ? Math.max(absSpeed * ASSIST_LOOK, ASSIST_MIN_DIST) : 0;
      const lookDir = speed >= 0 ? 1 : -1;
      const vx = fwdX * lookLen * lookDir, vz = fwdZ * lookLen * lookDir;
      const vv = lookLen * lookLen;
      for (let i = 0; i < obstacles.length; i++) {
        const o = obstacles[i];
        const top = o.top + F.landClearance;
        const bottom = o.bottom ?? -Infinity;
        const dx = group.position.x - o.x, dz = group.position.z - o.z;
        const rNow = o.r + HELI_RADIUS;
        const inside = dx * dx + dz * dz < rNow * rNow;
        // underside of a raised obstacle: a ceiling for as long as the gunship is in its footprint
        // below it (no matter how fast it is rising — it can never jump through the underside)
        if (bottom > -1e9 && inside && group.position.y <= bottom) {
          const c = bottom - F.landClearance;
          if (c < ceiling) ceiling = c;
        }
        // Keep the roof as a floor even when we're above it, so a descent cannot step through it.
        // Beneath a raised structure, only the underside ceiling applies (handled above).
        if (inside) { if (group.position.y >= bottom && top > hardFloor) hardFloor = top; continue; }
        if (top <= group.position.y) continue;           // already flying above an obstacle ahead
        if (bottom - group.position.y > F.landClearance) continue;   // comfortably underneath it
        if (lookLen === 0) continue;                      // hovering: nothing to look ahead at
        const rawU = (-dx * vx - dz * vz) / vv;
        if (rawU <= 0) continue;                          // behind us / moving away
        const u = Math.min(1, rawU);
        const ex = dx + vx * u, ez = dz + vz * u, rAhead = rNow + 6;
        if (ex * ex + ez * ez < rAhead * rAhead) {
          const tt = Math.max(0.18, (u * lookLen) / absSpeed);   // seconds until closest approach
          const need = (top - group.position.y) / tt;            // m/s of climb that would clear it in time
          if (need > softNeed) softNeed = need;
        }
      }
    }

    // ---- P3: helipads — hover cushion above the H, then a magnetic snap down onto it ----
    let padUnder = null;
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      const dx = group.position.x - p.x, dz = group.position.z - p.z;
      if (dx * dx + dz * dz <= p.r * p.r) { padUnder = p; break; }
    }
    if (!padUnder) landedPad = null;
    if (padUnder) {
      const rest = padUnder.y + F.landClearance;
      floorAlt = Math.max(floorAlt, landedPad === padUnder ? rest : rest + SNAP_GAP);
    }
    if (hardFloor > floorAlt) floorAlt = hardFloor;

    // ---- G19: smoother auto-dodge ----
    // What climb rate would clear the threat in the time available? Then approach that rate
    // through ASSIST_ACCEL / ASSIST_RELEASE instead of jumping straight to it.
    let assistWant = 0;
    if (softNeed > 0) assistWant = Math.min(ASSIST_CLIMB, softNeed * 1.05 + 4);
    if (hardFloor > group.position.y) {
      assistWant = Math.max(assistWant, Math.min(ASSIST_CLIMB, (hardFloor - group.position.y) * 4 + 12));
    }
    if (assistWant > assistClimb) assistClimb = Math.min(assistWant, assistClimb + ASSIST_ACCEL * dt);
    else assistClimb = Math.max(assistWant, assistClimb - ASSIST_RELEASE * dt);
    if (assistClimb < 0.01) assistClimb = 0;

    // An idle assist must not override the pilot's negative (downward) rate.
    const climbNow = assistClimb > 0 ? Math.max(climbSpeed, assistClimb) : climbSpeed;
    climbNowOut = climbNow;
    group.position.y += climbNow * dt;

    if (group.position.y > ceiling) {
      // rose into the underside of a raised structure: stop at its ceiling
      group.position.y = ceiling;
      if (climbSpeed > 0) climbSpeed = 0;
      assistClimb = 0;
      climbNowOut = 0;
    }
    if (group.position.y <= floorAlt) {
      group.position.y = floorAlt;
      if (climbNow < 0) {
        climbSpeed = 0;
        climbNowOut = 0;
      }
    }
    if (group.position.y >= F.maxAlt) {
      group.position.y = F.maxAlt;
      if (climbSpeed > 0) climbSpeed = 0;
      if (assistClimb > 0) assistClimb = 0;
      if (climbNow > 0) climbNowOut = 0;
    }

    // Snap: hovering inside a pad ring, within ~6 inches of its cushion, at a standstill → land.
    if (padUnder && landedPad !== padUnder) {
      const rest = padUnder.y + F.landClearance;
      if (Math.abs(speed) < 1.5 && Math.abs(group.position.y - (rest + SNAP_GAP)) < 0.05 && climbInput <= 0) {
        landedPad = padUnder;
        speed = 0;
      }
    }
    if (landedPad) {
      const rest = landedPad.y + F.landClearance;
      group.position.y += (rest - group.position.y) * Math.min(12 * dt, 1);
      if (climbSpeed < 0) climbSpeed = 0;
      // lift off: pull up, hold forward, or hold the pad without pulling it down
      if (climbInput > 0 || controls.forward || controls.up || (controls.flyHold && climbInput >= -0.05)) landedPad = null;
    }

    if (zones) {
      // inside the margin of ANY zone is fine; otherwise ease back to the nearest zone's edge
      let nearest = null, nearestOver = Infinity;
      for (const z of zones) {
        const d = Math.hypot(group.position.x - z.x, group.position.z - z.z);
        const over = d - (z.radius + F.boundRadiusMargin);
        if (over < nearestOver) { nearestOver = over; nearest = z; }
      }
      if (nearestOver > 0 && nearest) {
        const dx = group.position.x - nearest.x, dz = group.position.z - nearest.z;
        const d = Math.hypot(dx, dz) || 1;
        const lim = nearest.radius + F.boundRadiusMargin;
        group.position.x = nearest.x + (dx / d) * lim;
        group.position.z = nearest.z + (dz / d) * lim;
        speed *= 0.9;
      }
    } else if (distFromCentre > maxRadius) {
      const scale = maxRadius / distFromCentre;
      group.position.x *= scale;
      group.position.z *= scale;
      speed *= 0.9;
    }

    group.rotation.y = yaw;

    const targetRoll = yawInput * F.rollFactor;
    const targetPitch = -(speed / F.maxSpeed) * F.pitchFactor - (climbNow / F.maxClimb) * 0.06;

    group.rotation.z += (targetRoll - group.rotation.z) * Math.min(F.attitudeLerp * dt, 1);
    group.rotation.x += (targetPitch - group.rotation.x) * Math.min(F.attitudeLerp * dt, 1);

    mainRotor.rotation.y += F.mainRotorSpeed * dt;
    tailRotor.rotation.x += F.tailRotorSpeed * dt;

    strobe.visible = (time % F.strobePeriod) < F.strobeVisibleTime;
  }

  function getTelemetry() {
    // P2: climb is reported too, so the chase camera can lead a steady climb / descent the same
    // way it leads forward speed (see placeChaseCamera in archipelagoPreview.js / gardenPreview.js).
    return { altitude: group.position.y, speed, climb: climbNowOut, landed: !!landedPad };
  }

  group.scale.setScalar(HELI_SCALE);

  return { group, update, getTelemetry };
}
