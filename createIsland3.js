// Paradisio-3D — Island 3: a flyable layout preview, not a finished district.
import * as THREE from 'three';

const I = {
  x: 8780, z: 4580, radius: 2060,       // centre and flight zone, in world metres
  eastWest: 1900, northSouth: 1470,   // nominal half-widths before shaping
  angle: 0.22, segments: 96, seabed: -4,
  bands: [
    { scale: 0.0, colour: 0x313b34 },
    { scale: 0.91, colour: 0x3c4941 },
    { scale: 0.975, colour: 0x526259 },
    { scale: 1.0, colour: 0x69857d }
  ],
  sideColour: 0x343f40,
  marker: { width: 108, depth: 34, spacing: 60, first: 38, lift: 0.45, count: 3 }
};

const cross = (a, b) => a.x * b.z - a.z * b.x;
const mix = (a, b) => ({ x: a.x + b.x, z: a.z + b.z });
const times = (p, s) => ({ x: p.x * s, z: p.z * s });

function direction(from, to) {
  const v = { x: to.x - from.x, z: to.z - from.z };
  return times(v, 1 / Math.hypot(v.x, v.z));
}

function shore(origin, dir, coast) {
  let dist = Infinity;
  for (let i = 0; i < coast.length; i++) {
    const a = coast[i], b = coast[(i + 1) % coast.length];
const edge = { x: b.x - a.x, z: b.z - a.z };
    const offset = { x: a.x - origin.x, z: a.z - origin.z };
    const det = cross(dir, edge);
    if (Math.abs(det) < 1e-8) continue;
    const t = cross(offset, edge) / det;
    const u = cross(offset, dir) / det;
    if (t > 0 && u >= 0 && u <= 1) dist = Math.min(dist, t);
  }
  if (!Number.isFinite(dist)) throw new Error('Island 3: no coastline intersection');
  return mix(origin, times(dir, dist));
}

function mesh(name, positions, colours, indices, material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const result = new THREE.Mesh(geo, material);
  result.name = name;
  return result;
}

export function createIsland3({ topY, gardenCoast, gardenAnchor, disc }) {
  const centre = { x: I.x, z: I.z };
const coast = [];
  const cs = Math.cos(I.angle), sn = Math.sin(I.angle);
  for (let i = 0; i < I.segments; i++) {
    const a = Math.PI * 2 * i / I.segments;
    const r = 1 + 0.08 * Math.cos(3 * a + 0.65) + 0.05 * Math.sin(5 * a - 0.4) + 0.026 * Math.cos(7 * a + 0.8);
    const x = I.eastWest * r * Math.cos(a), z = I.northSouth * r * Math.sin(a);
    coast.push({ x: I.x + x * cs - z * sn, z: I.z + x * sn + z * cs });
  }

  const group = new THREE.Group();
  group.name = 'Island_3_Placeholder';
  const landP = [], landC = [], landI = [];
  function addLand(p, y, col) {
    landP.push(p.x, y, p.z);
    landC.push(col.r, col.g, col.b);
  }
  addLand(centre, topY, new THREE.Color(I.bands[0].colour));
  for (const band of I.bands.slice(1)) {
    const colour = new THREE.Color(band.colour);
    for (const p of coast) {
      addLand({ x: I.x + (p.x - I.x) * band.scale, z: I.z + (p.z - I.z) * band.scale }, topY, colour);
    }
  }
  // Duplicate the edge for the side wall so it doesn't darken the flat surface normals.
const side = 1 + (I.bands.length - 1) * coast.length;
  const sideColour = new THREE.Color(I.sideColour);
  for (const y of [topY, I.seabed]) for (const p of coast) addLand(p, y, sideColour);
  const n = coast.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    landI.push(0, 1 + j, 1 + i);
    for (let k = 0; k < I.bands.length - 2; k++) {
      const inner = 1 + k * n, outer = inner + n;
      landI.push(inner + i, outer + j, outer + i, inner + i, inner + j, outer + j);
    }
    landI.push(side + i, side + j, side + n + i, side + j, side + n + j, side + n + i);
  }
  group.add(mesh('Island_3_Land', landP, landC, landI, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 1, emissive: 0x192823, emissiveIntensity: 0.45
  })));

  const towardsGarden = direction(centre, gardenAnchor);
  const towardsDisc = direction(centre, disc);
  const landings = [
    {
      to: 'Garden City', colour: 0xffbe5c,
      here: shore(centre, towardsGarden, coast),
      there: shore(gardenAnchor, times(towardsGarden, -1), gardenCoast.map(([x, z]) => ({ x, z }))),
inland: times(towardsGarden, -1)
    },
    {
      to: 'Disc World', colour: 0x91e4ff,
      here: shore(centre, towardsDisc, coast),
      there: mix(disc, times(towardsDisc, -disc.radius)),
      inland: times(towardsDisc, -1)
    }
  ];

  // Three chevrons per landing, pointing out towards the other island. No geometry in the water.
  const markP = [], markC = [], markI = [];
  const M = I.marker;
  for (const landing of landings) {
    const d = landing.inland;
    const across = { x: -d.z, z: d.x };
    const colour = new THREE.Color(landing.colour);
    for (let i = 0; i < M.count; i++) {
      const p = mix(landing.here, times(d, M.first + i * M.spacing));
      const start = markP.length / 3;
      for (const [u, v] of [[0, 0], [-0.5, 1], [-0.32, 1], [0, 0.36], [0.32, 1], [0.5, 1]]) {
        const point = mix(mix(p, times(across, u * M.width)), times(d, v * M.depth));
        markP.push(point.x, topY + M.lift, point.z);
        markC.push(colour.r, colour.g, colour.b);
      }
      markI.push(start, start + 1, start + 2, start, start + 2, start + 3,
        start, start + 3, start + 4, start, start + 4, start + 5);
    }
  }
  group.add(mesh('Island_3_Bridge_Landings', markP, markC, markI, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetUnits: -2
  })));

  return { group, zone: { ...centre, radius: I.radius }, coast, landings };
}