import * as THREE from 'three';

export function createRoads(worldData, topY) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Roads';

  const roadMaterial = new THREE.MeshStandardMaterial({
    color: '#111827',
    roughness: 0.9
  });

  const lineMaterial = new THREE.MeshBasicMaterial({
    color: '#f6c945'
  });

  worldData.roads.forEach((road) => {
    const points = road.points.map(
      (p) => new THREE.Vector3(p.x, topY + 0.08, p.z)
    );

    if (road.closed) {
      points.push(points[0].clone());
    }

    const curve = new THREE.CatmullRomCurve3(points);
    const geometry = new THREE.TubeGeometry(
      curve,
      120,
      road.width / 2,
      4,
      false
    );

    const mesh = new THREE.Mesh(geometry, roadMaterial);
    mesh.name = road.id;
    mesh.receiveShadow = true;
    group.add(mesh);

    const centrePoints = curve.getPoints(100);
    const centreGeometry = new THREE.BufferGeometry().setFromPoints(
      centrePoints
    );

    const centreLine = new THREE.Line(
      centreGeometry,
      new THREE.LineBasicMaterial({ color: '#f6c945' })
    );

    centreLine.name = `${road.id}_centre`;
    centreLine.position.y = 0.04;
    group.add(centreLine);
  });

  return group;
}
