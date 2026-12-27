import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

export function createCar(worldData, topY) {
  const C = COCKPIT.car;
  const R = COCKPIT.roads;
  const group = new THREE.Group();
  group.name = 'Paradisio_Car';

  const noop = { group, update: () => {} };

  if (!C || !C.enabled) return noop;

  const road = (worldData.roads || []).find((r) => r.id === C.roadId);
  if (!road) return noop;

  const points = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
  const curve = new THREE.CatmullRomCurve3(points, Boolean(road.closed), 'centripetal');
  const length = curve.getLength();
  if (length < 10) return noop;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: C.color,
    roughness: 0.55,
    metalness: 0.35
  });
  const cabinMat = new THREE.MeshStandardMaterial({
    color: C.cabinColor,
    roughness: 0.35,
    metalness: 0.4
  });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: C.wheelColor,
    roughness: 0.9,
    metalness: 0.1
  });
  const headMat = new THREE.MeshBasicMaterial({ color: C.headlightColor });
  const tailMat = new THREE.MeshBasicMaterial({ color: C.taillightColor });

  const shadowMat = new THREE.MeshBasicMaterial({
    color: '#000000',
    transparent: true,
    opacity: 0.45,
    depthWrite: false
  });

  const car = new THREE.Group();

  const bodyY = C.wheelRadius + C.bodyHeight / 2;
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(C.bodyWidth, C.bodyHeight, C.bodyLength),
    bodyMat
  );
  body.position.y = bodyY;
  car.add(body);

  const cabinY = C.wheelRadius + C.bodyHeight + C.cabinHeight / 2;
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(C.cabinWidth, C.cabinHeight, C.cabinLength),
    cabinMat
  );
  cabin.position.set(0, cabinY, 0.2);
  car.add(cabin);

  const wheelGeo = new THREE.CylinderGeometry(
    C.wheelRadius,
    C.wheelRadius,
    C.wheelWidth,
    8
  );
  const wheels = [];
  const wheelX = C.bodyWidth / 2 + 0.05;
  const wheelZ = C.bodyLength / 2 - 0.7;
  const wheelPositions = [
    [-wheelX, C.wheelRadius, wheelZ],
    [wheelX, C.wheelRadius, wheelZ],
    [-wheelX, C.wheelRadius, -wheelZ],
    [wheelX, C.wheelRadius, -wheelZ]
  ];
  for (const [wx, wy, wz] of wheelPositions) {
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.position.set(wx, wy, wz);
    wheel.rotation.z = Math.PI / 2;
    car.add(wheel);
    wheels.push(wheel);
  }

  const lightGeo = new THREE.BoxGeometry(0.42, 0.16, 0.08);
  const lightY = C.wheelRadius + 0.18;
  const lightX = Math.min(0.62, C.bodyWidth * 0.32);
  for (const hx of [-lightX, lightX]) {
    const hl = new THREE.Mesh(lightGeo, headMat);
    hl.position.set(hx, lightY, C.bodyLength / 2 + 0.02);
    car.add(hl);
  }
  for (const hx of [-lightX, lightX]) {
    const tl = new THREE.Mesh(lightGeo, tailMat);
    tl.position.set(hx, lightY, -C.bodyLength / 2 - 0.02);
    car.add(tl);
  }

  const shadowGeo = new THREE.PlaneGeometry(
    C.bodyWidth * 1.15,
    C.bodyLength * 1.15
  );
  shadowGeo.rotateX(-Math.PI / 2);
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.y = 0.03;
  car.add(shadow);

  group.add(car);

  const ySurface = topY + R.surfaceYOffset;
  const roadWidth = R.widths[road.type] || road.width;
  const laneOffset = roadWidth * 0.2;

  let distance = C.startOffset * length;

  function update(dt) {
    distance = ((distance + C.speed * dt) % length + length) % length;
    const t = distance / length;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const tLen = Math.hypot(tan.x, tan.z) || 1;
    const tx = tan.x / tLen;
    const tz = tan.z / tLen;

    const nx = -tz;
    const nz = tx;

    group.position.set(p.x - nx * laneOffset, ySurface, p.z - nz * laneOffset);
    group.rotation.y = Math.atan2(tx, tz);

    const spin = (C.speed * dt) / C.wheelRadius;
    for (let i = 0; i < wheels.length; i++) {
      wheels[i].rotation.x -= spin;
    }
  }

  update(0);

  return { group, update };
}