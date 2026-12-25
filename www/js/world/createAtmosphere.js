import * as THREE from 'three';

export function createAtmosphere(worldData) {
  const group = new THREE.Group();
  group.name = 'Paradisio_Atmosphere';

  const night = worldData.night;

  const ambient = new THREE.AmbientLight('#334155', 0.55);
  ambient.name = 'Night_Ambient';
  group.add(ambient);

  const moon = new THREE.DirectionalLight('#bfdbfe', 0.75);
  moon.name = 'Moon_Light';
  moon.position.set(-80, 140, 60);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  group.add(moon);

  const harbourGlow = new THREE.PointLight('#38bdf8', 1.4, 120);
  harbourGlow.name = 'Harbour_Glow';
  harbourGlow.position.set(72, 18, 24);
  group.add(harbourGlow);

  const downtownGlow = new THREE.PointLight('#ffd166', 1.8, 150);
  downtownGlow.name = 'Downtown_Glow';
  downtownGlow.position.set(18, 22, -12);
  group.add(downtownGlow);

  const fog = new THREE.Fog(
    night.fogColour,
    night.fogNear,
    night.fogFar
  );

  group.userData.fog = fog;
  return group;
}
