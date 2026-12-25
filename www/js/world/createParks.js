import * as THREE from 'three';

export function createParks(worldData, topY) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Parks';

  const grassMaterial = new THREE.MeshStandardMaterial({
    color: '#1f6f4a',
    roughness: 1
  });

  const pathMaterial = new THREE.MeshStandardMaterial({
    color: '#d8c7a1',
    roughness: 1
  });

  worldData.parks.forEach((park) => {
    const grass = new THREE.Mesh(
      new THREE.CircleGeometry(park.radius, 32),
      grassMaterial
    );

    grass.name = park.id;
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(
      park.centre.x,
      topY + 0.05,
      park.centre.z
    );
    grass.receiveShadow = true;
    group.add(grass);

    const path = new THREE.Mesh(
      new THREE.RingGeometry(
        park.radius * 0.45,
        park.radius * 0.55,
        32
      ),
      pathMaterial
    );

    path.rotation.x = -Math.PI / 2;
    path.position.set(
      park.centre.x,
      topY + 0.07,
      park.centre.z
    );
    group.add(path);
  });

  return group;
}
