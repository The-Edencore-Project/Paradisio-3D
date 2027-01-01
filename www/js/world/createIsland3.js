// www/js/world/createIsland3.js
// Paradisio-3D — Island 3: a flyable layout preview.

import * as THREE from 'three';

const I = {
  x: 8780,
  z: 4580,
  radius: 2060,
  eastWest: 1900,
  northSouth: 1470,
  angle: 0.22,
  segments: 96,
  seabed: -4,
  bands: [
    { scale: 0.0, colour: 0x313b34 },
    { scale: 0.91, colour: 0x3c4941 },
    { scale: 0.975, colour: 0x526259 },
    { scale: 1.0, colour: 0x69857d }
  ],
  sideColour: 0x343f40,
  marker: {
    width: 108,
    depth: 34,
    spacing: 60,
    first: 38,
    lift: 0.45,
    count: 3
  }
};

const cross = (a, b) => a.x * b.z - a.z * b.x;
const mix = (a, b) => ({ x: a.x + b.x, z: a.z + b.z });
const times = (p, s) => ({ x: p.x * s, z: p.z * s });

function direction(from, to) {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const length = Math.hypot(dx, dz);

  if (length < 1e-8) return { x: 0, z: -1 };

  return {
    x: dx / length,
    z: dz / length
  };
}

function shore(origin, dir, coast) {
  let distance = Infinity;

  for (let i = 0; i < coast.length; i++) {
    const a = coast[i];
    const b = coast[(i + 1) % coast.length];

    const edge = {
      x: b.x - a.x,
      z: b.z - a.z
    };

    const offset = {
      x: a.x - origin.x,
      z: a.z - origin.z
    };

    const determinant = cross(dir, edge);
    if (Math.abs(determinant) < 1e-8) continue;

    const t = cross(offset, edge) / determinant;
    const u = cross(offset, dir) / determinant;

    if (t > 0 && u >= 0 && u <= 1) {
      distance = Math.min(distance, t);
    }
  }

  if (!Number.isFinite(distance)) {
    throw new Error('Island 3: no coastline intersection');
  }

  return mix(origin, times(dir, distance));
}

function mesh(name, positions, colours, indices, material) {
  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(colours, 3)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  const result = new THREE.Mesh(geometry, material);
  result.name = name;
  return result;
}

export function createIsland3({
  topY,
  gardenCoast,
  gardenAnchor,
  disc
}) {
  if (!Number.isFinite(topY)) {
    throw new Error('Island 3: topY is required');
  }

  if (!Array.isArray(gardenCoast) || gardenCoast.length < 3) {
    throw new Error('Island 3: gardenCoast is required');
  }

  if (!gardenAnchor || !disc) {
    throw new Error('Island 3: gardenAnchor and disc are required');
  }

  const centre = {
    x: I.x,
    z: I.z
  };

  const coast = [];

  const cosAngle = Math.cos(I.angle);
  const sinAngle = Math.sin(I.angle);

  for (let i = 0; i < I.segments; i++) {
    const angle = (Math.PI * 2 * i) / I.segments;

    const radius =
      1 +
      0.08 * Math.cos(3 * angle + 0.65) +
      0.05 * Math.sin(5 * angle - 0.4) +
      0.026 * Math.cos(7 * angle + 0.8);

    const localX = I.eastWest * radius * Math.cos(angle);
    const localZ = I.northSouth * radius * Math.sin(angle);

    coast.push({
      x: I.x + localX * cosAngle - localZ * sinAngle,
      z: I.z + localX * sinAngle + localZ * cosAngle
    });
  }

  const group = new THREE.Group();
  group.name = 'Island_3_Placeholder';

  const landPositions = [];
  const landColours = [];
  const landIndices = [];

  function addLand(point, y, colour) {
    landPositions.push(point.x, y, point.z);
    landColours.push(colour.r, colour.g, colour.b);
  }

  addLand(
    centre,
    topY,
    new THREE.Color(I.bands[0].colour)
  );

  for (const band of I.bands.slice(1)) {
    const colour = new THREE.Color(band.colour);

    for (const point of coast) {
      addLand(
        {
          x: I.x + (point.x - I.x) * band.scale,
          z: I.z + (point.z - I.z) * band.scale
        },
        topY,
        colour
      );
    }
  }

  const sideStart =
    1 + (I.bands.length - 1) * coast.length;

  const sideColour = new THREE.Color(I.sideColour);

  for (const y of [topY, I.seabed]) {
    for (const point of coast) {
      addLand(point, y, sideColour);
    }
  }

  const count = coast.length;

  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;

    landIndices.push(0, 1 + j, 1 + i);

    for (
      let bandIndex = 0;
      bandIndex < I.bands.length - 2;
      bandIndex++
    ) {
      const inner = 1 + bandIndex * count;
      const outer = inner + count;

      landIndices.push(
        inner + i,
        outer + j,
        outer + i,
        inner + i,
        inner + j,
        outer + j
      );
    }

    landIndices.push(
      sideStart + i,
      sideStart + j,
      sideStart + count + i,
      sideStart + j,
      sideStart + count + j,
      sideStart + count + i
    );
  }

  group.add(
    mesh(
      'Island_3_Land',
      landPositions,
      landColours,
      landIndices,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 1,
        emissive: 0x192823,
        emissiveIntensity: 0.45
      })
    )
  );

  const towardsGarden = direction(centre, gardenAnchor);
  const towardsDisc = direction(centre, disc);

  const landings = [
    {
      to: 'Garden City',
      colour: 0xffbe5c,
      here: shore(centre, towardsGarden, coast),
      there: shore(
        gardenAnchor,
        times(towardsGarden, -1),
        gardenCoast.map(([x, z]) => ({ x, z }))
      ),
      inland: times(towardsGarden, -1)
    },
    {
      to: 'Disc World',
      colour: 0x91e4ff,
      here: shore(centre, towardsDisc, coast),
      there: mix(
        disc,
        times(towardsDisc, -disc.radius)
      ),
      inland: times(towardsDisc, -1)
    }
  ];

  const markerPositions = [];
  const markerColours = [];
  const markerIndices = [];

  const marker = I.marker;

  for (const landing of landings) {
    const directionOut = landing.inland;
    const across = {
      x: -directionOut.z,
      z: directionOut.x
    };

    const colour = new THREE.Color(landing.colour);

    for (let i = 0; i < marker.count; i++) {
      const point = mix(
        landing.here,
        times(
          directionOut,
          marker.first + i * marker.spacing
        )
      );

      const start = markerPositions.length / 3;

      const outline = [
        [0, 0],
        [-0.5, 1],
        [-0.32, 1],
        [0, 0.36],
        [0.32, 1],
        [0.5, 1]
      ];

      for (const [u, v] of outline) {
        const markerPoint = mix(
          mix(
            point,
            times(across, u * marker.width)
          ),
          times(directionOut, v * marker.depth)
        );

        markerPositions.push(
          markerPoint.x,
          topY + marker.lift,
          markerPoint.z
        );

        markerColours.push(
          colour.r,
          colour.g,
          colour.b
        );
      }

      markerIndices.push(
        start, start + 1, start + 2,
        start, start + 2, start + 3,
        start, start + 3, start + 4,
        start, start + 4, start + 5
      );
    }
  }

  group.add(
    mesh(
      'Island_3_Bridge_Landings',
      markerPositions,
      markerColours,
      markerIndices,
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetUnits: -2
      })
    )
  );

  return {
    group,
    zone: {
      x: centre.x,
      z: centre.z,
      radius: I.radius
    },
    coast,
    landings,
    shallowBank: {
      centre,
      coast,
      radius: I.radius
    }
  };
}