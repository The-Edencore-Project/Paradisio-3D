import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

export function createSilhouette(worldData, topY) {
  const S = COCKPIT.silhouette;
  const R = COCKPIT.roads;
  const PV = COCKPIT.pavement;
  const group = new THREE.Group();
  group.name = 'Paradisio_Silhouette';

  const noop = { group, update: () => {} };

  if (!S || !S.enabled) return noop;

  const road = (worldData.roads || []).find((r) => r.id === S.roadId);
  if (!road) return noop;

  const points = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
  const curve = new THREE.CatmullRomCurve3(points, Boolean(road.closed), 'centripetal');
  const length = curve.getLength();
  if (length < 10) return noop;

  const t = ((S.roadOffsetFraction % 1) + 1) % 1;
  const p = curve.getPointAt(t);
  const tan = curve.getTangentAt(t);
  const tLen = Math.hypot(tan.x, tan.z) || 1;
  const tx = tan.x / tLen;
  const tz = tan.z / tLen;
  const nx = -tz;
  const nz = tx;

  const roadWidth = R.widths[road.type] || road.width;
  const paveWidth = PV.widths[road.type] || 0;
  const kerbW = PV.kerbWidth || 0;
  const side = S.side || 1;

  const off = roadWidth / 2 + kerbW + (paveWidth > 0 ? paveWidth * 0.5 : 0);
  const x = p.x + nx * off * side;
  const z = p.z + nz * off * side;
  const baseY = topY + PV.pavementHeight;

  const darkMat = new THREE.MeshStandardMaterial({
    color: S.color,
    roughness: 0.95,
    metalness: 0.0
  });

  const rimMat = new THREE.MeshBasicMaterial({
    color: S.rimColor,
    transparent: true,
    opacity: S.rimOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const person = new THREE.Group();
  person.position.set(x, baseY, z);
  person.rotation.y = Math.atan2(tx, tz);

  const H = S.height * 0.92;
  const W = S.width;
  const legH = H * 0.44;
  const torsoH = H * 0.34;
  const neckH = H * 0.03;
  const headR = H * 0.095;
  const legW = W * 0.22;
  const legD = W * 0.26;
  const torsoTopR = W * 0.26;
  const torsoBottomR = W * 0.40;
  const armW = W * 0.14;
  const armH = torsoH * 1.02;

  // Legs — long and narrow
  const legGeo = new THREE.BoxGeometry(legW, legH, legD);
  for (const sx of [-legW * 0.62, legW * 0.62]) {
    const leg = new THREE.Mesh(legGeo, darkMat);
    leg.position.set(sx, legH / 2, 0);
    person.add(leg);
  }

  // Coat / torso — tapered
  const torsoGeo = new THREE.CylinderGeometry(torsoTopR, torsoBottomR, torsoH, 8);
  const torso = new THREE.Mesh(torsoGeo, darkMat);
  torso.position.y = legH + torsoH / 2;
  torso.scale.z = 0.68;
  person.add(torso);

  // Coat skirt flare
  const coatGeo = new THREE.CylinderGeometry(
    torsoBottomR * 1.02,
    torsoBottomR * 1.35,
    torsoH * 0.42,
    8
  );
  const coat = new THREE.Mesh(coatGeo, darkMat);
  coat.position.y = legH + torsoH * 0.21;
  coat.scale.z = 0.72;
  person.add(coat);

  // Arms — thin, hanging slightly out
  const armGeo = new THREE.BoxGeometry(armW, armH, armW);
  const armLeft = new THREE.Mesh(armGeo, darkMat);
  armLeft.position.set(-(torsoTopR + armW * 0.5), legH + torsoH * 0.55, 0);
  armLeft.rotation.z = 0.14;
  person.add(armLeft);

  const armRight = new THREE.Mesh(armGeo, darkMat);
  armRight.position.set(torsoTopR + armW * 0.5, legH + torsoH * 0.55, 0);
  armRight.rotation.z = -0.14;
  person.add(armRight);

  // Neck
  const neckGeo = new THREE.CylinderGeometry(W * 0.085, W * 0.1, neckH, 6);
  const neck = new THREE.Mesh(neckGeo, darkMat);
  neck.position.y = legH + torsoH + neckH / 2;
  person.add(neck);

  // Head
  const headY = legH + torsoH + neckH + headR;
  const headGeo = new THREE.SphereGeometry(headR, 12, 10);
  const head = new THREE.Mesh(headGeo, darkMat);
  head.position.y = headY;
  person.add(head);

  // Hat — brim + crown for a bold silhouette
  const brimGeo = new THREE.CylinderGeometry(headR * 1.55, headR * 1.55, 0.035, 12);
  const brim = new THREE.Mesh(brimGeo, darkMat);
  brim.position.y = headY + headR * 0.68;
  person.add(brim);

  const crownGeo = new THREE.CylinderGeometry(headR * 0.72, headR * 0.86, headR * 0.9, 10);
  const crown = new THREE.Mesh(crownGeo, darkMat);
  crown.position.y = headY + headR * 1.15;
  person.add(crown);

  // Rim light strips — one side edge only
  const rimW = S.rimWidth;
  const rimX = -(torsoBottomR + rimW * 0.5);

  const rimTorsoGeo = new THREE.BoxGeometry(rimW, torsoH * 1.1, 0.04);
  const rimTorso = new THREE.Mesh(rimTorsoGeo, rimMat);
  rimTorso.position.set(rimX, legH + torsoH * 0.55, 0);
  person.add(rimTorso);

  const rimLegGeo = new THREE.BoxGeometry(rimW, legH * 0.9, 0.04);
  const rimLeg = new THREE.Mesh(rimLegGeo, rimMat);
  rimLeg.position.set(-(legW * 1.25), legH * 0.5, 0);
  person.add(rimLeg);

  const rimHeadGeo = new THREE.SphereGeometry(rimW * 0.9, 6, 6);
  const rimHead = new THREE.Mesh(rimHeadGeo, rimMat);
  rimHead.position.set(-(headR + rimW * 0.35), headY, 0);
  person.add(rimHead);

  const rimHatGeo = new THREE.BoxGeometry(headR * 1.1, rimW, 0.03);
  const rimHat = new THREE.Mesh(rimHatGeo, rimMat);
  rimHat.position.set(-(headR * 0.55), headY + headR * 1.55, 0);
  person.add(rimHat);

  group.add(person);

  // Long cast shadow stretching away from the road
  const shadowDirX = nx * side;
  const shadowDirZ = nz * side;
  const shadowLen = S.shadowLength;
  const shadowGeo = new THREE.PlaneGeometry(S.shadowWidth, shadowLen);
  shadowGeo.rotateX(-Math.PI / 2);

  const shadowMat = new THREE.MeshBasicMaterial({
    color: S.shadowColor,
    transparent: true,
    opacity: S.shadowOpacity,
    depthWrite: false
  });

  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.position.set(
    x + shadowDirX * (shadowLen * 0.5),
    baseY + 0.015,
    z + shadowDirZ * (shadowLen * 0.5)
  );
  shadow.rotation.y = Math.atan2(shadowDirX, shadowDirZ);
  shadow.renderOrder = 1;
  group.add(shadow);

  const rimBaseOpacity = S.rimOpacity;

  function update(time = 0) {
    rimMat.opacity = rimBaseOpacity * (0.82 + 0.18 * Math.sin(time * 1.4));
    person.rotation.z = Math.sin(time * 0.7) * 0.006;
  }

  return { group, update };
}