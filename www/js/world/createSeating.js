import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';

export function createSeating(worldData, topY) {
  const S = COCKPIT.pavement.seating;
  const P = COCKPIT.pavement;
  const R = COCKPIT.roads;
  const group = new THREE.Group();
  group.name = 'Paradisio_Seating';

  const allowedTypes = new Set(S.roadTypes);
  const benchItems = [];
  const backItems = [];

  (worldData.roads || []).forEach((road) => {
    if (!allowedTypes.has(road.type)) return;

    const roadWidth = R.widths[road.type] || road.width;
    const basePaveWidth = P.widths[road.type];
    if (!basePaveWidth) return;

    const points = road.points.map((p) => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(points, Boolean(road.closed), 'centripetal');
    const len = curve.getLength();
    if (len < S.spacing * 1.5) return;

    const seawardWidth = (road.type === 'coastal' && P.widths.coastalSeaward)
      ? P.widths.coastalSeaward
      : basePaveWidth;

    for (let d = S.spacing * 0.5; d < len - S.spacing * 0.5; d += S.spacing) {
      const t = d / len;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const nx = -tan.z;
      const nz = tan.x;
      const baseYaw = Math.atan2(tan.x, tan.z);

      for (const side of [-1, 1]) {
        const pw = side > 0 ? seawardWidth : basePaveWidth;
        const centerOff = roadWidth / 2 + P.kerbWidth + pw * 0.58;
        const cx = p.x + nx * side * centerOff;
        const cz = p.z + nz * side * centerOff;

        // A bench faces the road — or, on the seaward side of a coastal road,
        // faces the water. The backrest sits behind the sitter.
        const faceSea = road.type === 'coastal' && side > 0;
        const yaw = faceSea ? baseYaw - side * Math.PI / 2 : baseYaw + side * Math.PI / 2;

        for (let k = 0; k < S.clusterCount; k++) {
          const spread = (k - (S.clusterCount - 1) / 2) * S.clusterSpread;
          const alongX = Math.sin(baseYaw) * spread;
          const alongZ = Math.cos(baseYaw) * spread;

          const baseY = topY + P.pavementHeight;

          benchItems.push({
            x: cx + alongX,
            y: baseY + S.benchHeight / 2,
            z: cz + alongZ,
            sx: S.benchLength,
            sy: S.benchHeight,
            sz: S.benchDepth,
            ry: yaw
          });

          backItems.push({
            x: cx + alongX - Math.sin(yaw) * (S.benchDepth / 2),
            y: baseY + S.benchHeight + S.backrestHeight / 2,
            z: cz + alongZ - Math.cos(yaw) * (S.benchDepth / 2),
            sx: S.benchLength,
            sy: S.backrestHeight,
            sz: 0.12,
            ry: yaw
          });
        }
      }
    }
  });

  const dummy = new THREE.Object3D();
  const mat = new THREE.MeshStandardMaterial({ color: S.colour, roughness: 0.88, metalness: 0.05 });
  const geo = new THREE.BoxGeometry(1, 1, 1);

  if (benchItems.length > 0) {
    const benches = new THREE.InstancedMesh(geo, mat, benchItems.length);
    benches.name = 'Seating_Benches';
    benchItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.ry, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      benches.setMatrixAt(i, dummy.matrix);
    });
    benches.instanceMatrix.needsUpdate = true;
    group.add(benches);
  }

  if (backItems.length > 0) {
    const backs = new THREE.InstancedMesh(geo, mat, backItems.length);
    backs.name = 'Seating_Backrests';
    backItems.forEach((it, i) => {
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.ry, 0);
      dummy.scale.set(it.sx, it.sy, it.sz);
      dummy.updateMatrix();
      backs.setMatrixAt(i, dummy.matrix);
    });
    backs.instanceMatrix.needsUpdate = true;
    group.add(backs);
  }

  return group;
}
