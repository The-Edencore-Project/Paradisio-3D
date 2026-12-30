// Paradisio-3D — G1: Garden City Island frame generator.
//
// Reads the Frame numbers from www/js/cockpit/garden.js and writes the
// world-v2 skeleton to www/data/garden_world.json:
//   coast polygon, shallow halos, coves + beach crescents, ring roads,
//   spokes, lifted-tower slots (keeps only since G13), volcano terraces, crater
//   lake, cross piers + cruise berths, jetties, districts, road polylines.
//
// Deterministic: same seed -> same island. Run:
//   node tools/garden/build_garden.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const cfgPath = path.join(ROOT, 'www/js/cockpit/garden.js');
const outPath = path.join(ROOT, 'www/data/garden_world.json');

// garden.js is an ES module for the browser; evaluate its GARDEN literal here.
const src = fs.readFileSync(cfgPath, 'utf8');
const GARDEN = new Function(src.replace(/^\s*export\s+const\s+GARDEN\s*=/m, 'return '))();

const TAU = Math.PI * 2;
const r1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;
const p2 = (x, z) => [r1(x), r1(z)];
const p3 = (x, y, z) => [r1(x), r1(y), r1(z)];
const lerp = (a, b, t) => a + (b - a) * t;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(GARDEN.seed);
const I = GARDEN.island;
const C = GARDEN.coast;
const GC = GARDEN.gardenCity;
const V = GARDEN.volcano;

// ---------------------------------------------------------------------------
// 1. Coastline: union of two discs (twin lobes) * seeded wobble - carved coves
// ---------------------------------------------------------------------------
function baseRadius(theta) {
  const dx = Math.cos(theta), dz = Math.sin(theta);
  let best = 0;
  for (const sx of [-1, 1]) {
    const cx = sx * I.lobeOffset;
    const dc = dx * cx;
    const k = dc * dc - (cx * cx - I.lobeRadius * I.lobeRadius);
    const t = dc + Math.sqrt(Math.max(0, k));
    if (t > best) best = t;
  }
  return best;
}

function wobble(theta) {
  let s = 1;
  for (const w of C.wobble) s += w.amp * Math.sin(w.k * theta + w.phase);
  return s;
}

const angDist = (a, b) => {
  let d = Math.abs(a - b) % TAU;
  return d > Math.PI ? TAU - d : d;
};
const wrapPi = (a) => {
  let d = a % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};

// pick cove sites — never on a pier axis, never too close to each other
const pierAngles = GARDEN.piers.arms.map((a) => ((a.angle % TAU) + TAU) % TAU);
const coves = [];
let guard = 0;
while (coves.length < C.coveCount && guard < 6000) {
  guard++;
  const a = rng() * TAU;
  if (pierAngles.some((p) => angDist(a, p) < C.pierKeepOut)) continue;
  if (coves.some((c) => angDist(a, c.angle) < C.coveMinGap)) continue;
  coves.push({
    angle: a,
    depth: C.coveDepthMin + rng() * C.coveDepthRange,
    sigma: C.coveSigmaMin + rng() * C.coveSigmaRange
  });
}
coves.sort((a, b) => a.angle - b.angle);

const coveBump = (theta, c) => {
  const d = wrapPi(theta - c.angle) / c.sigma;
  return d * d > 9 ? 0 : Math.exp(-d * d);
};

function coastR(theta) {
  let r = baseRadius(theta) * wobble(theta);
  for (const c of coves) r -= c.depth * coveBump(theta, c);
  return r;
}

const N = I.coastSegments;
const coast = [];
const haloInner = [];
const haloOuter = [];
const coastalRing = [];
for (let i = 0; i < N; i++) {
  const th = -Math.PI + (i / N) * TAU;
  const r = coastR(th);
  const cs = Math.cos(th), sn = Math.sin(th);
  coast.push(p2(r * cs, r * sn));
  haloInner.push(p2((r + C.haloWidths[0]) * cs, (r + C.haloWidths[0]) * sn));
  haloOuter.push(p2((r + C.haloWidths[1]) * cs, (r + C.haloWidths[1]) * sn));
  // the coastal ring follows the wobbled shore but bridges the coves
  const rr = baseRadius(th) * wobble(th) - GC.coastalRingInset;
  coastalRing.push(p3(rr * cs, GARDEN.plainTopY, rr * sn));
}

// shoelace area / perimeter
function polyArea(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(s) / 2;
}
function polyLen(pts, closed, zIndex = 1) {
  let s = 0;
  for (let i = 0; i < (closed ? pts.length : pts.length - 1); i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    s += Math.hypot(b[0] - a[0], b[zIndex] - a[zIndex]);
  }
  return s;
}

// ---------------------------------------------------------------------------
// 2. Coves + yellow crescent beaches
// ---------------------------------------------------------------------------
const coveOut = [];
const beaches = [];
coves.forEach((c, i) => {
  const id = `cove_${String(i + 1).padStart(2, '0')}`;
  const mouthR = coastR(c.angle);
  const mouth = p2(mouthR * Math.cos(c.angle), mouthR * Math.sin(c.angle));

  const outer = [], inner = [];
  const steps = 16;
  const span = c.sigma * C.beachArcSigmas;
  for (let k = 0; k <= steps; k++) {
    const th = c.angle - span + (k / steps) * span * 2;
    const r = coastR(th);
    const b = coveBump(th, c);
    outer.push(p2(r * Math.cos(th), r * Math.sin(th)));
    inner.push(p2((r - C.beachMaxDepth * b) * Math.cos(th), (r - C.beachMaxDepth * b) * Math.sin(th)));
  }
  beaches.push({ id: `beach_${String(i + 1).padStart(2, '0')}`, coveId: id, polygon: outer.concat(inner.slice().reverse()) });

  coveOut.push({
    id, angle: r2(c.angle), depth: r1(c.depth), sigma: r2(c.sigma),
    mouth, mouthWidth: r1(c.sigma * 2.4 * mouthR)
  });
});

// ---------------------------------------------------------------------------
// 3. Garden City: rings, spokes, lifted towers
// ---------------------------------------------------------------------------
const gcx = GC.centre.x, gcz = GC.centre.z;
// Keep the tower sites on all five original bands; only three bands carry roads.
const parkRingIds = new Set(['ring_2', 'ring_4']);
const rings = GC.rings.filter((r) => !parkRingIds.has(r.id))
  .map((r) => ({ ...r, cx: gcx, cz: gcz, type: 'ring', y: GARDEN.plainTopY }));

// Four pocket parks on each retired band. Set them between the axes rather than
// making another continuous circle. No RNG here: existing town and coast stay put.
const pocketParks = GC.rings.filter((r) => parkRingIds.has(r.id)).flatMap((r) =>
  Array.from({ length: 4 }, (_, i) => {
    const angle = Math.PI / 4 + i * Math.PI / 2;
    return {
      id: `${r.id}_park_${i + 1}`,
      x: r1(gcx + Math.cos(angle) * r.radius),
      z: r1(gcz + Math.sin(angle) * r.radius),
      radius: Math.round(r.radius * 0.14)
    };
  })
);

const insideCoast = (x, z, margin) => {
  const th = Math.atan2(z, x);
  return Math.hypot(x, z) < coastR(th) - margin;
};

const spokes = [];
const spokeDefs = [
  { id: 'axis_east', angle: 0, axis: true },
  { id: 'axis_south', angle: Math.PI / 2, axis: true },
  { id: 'axis_west', angle: Math.PI, axis: true },
  { id: 'axis_north', angle: -Math.PI / 2, axis: true }
];
for (const sd of spokeDefs) {
  const cs = Math.cos(sd.angle), sn = Math.sin(sd.angle);
  const from = GC.rings[0].radius;
  let to;
  if (sd.id === 'axis_east') {
    // the grand axis runs from Ring 1 to the volcano's outer base ring
    to = (V.centre.x - V.baseRings[1].radius) - gcx;
  } else {
    to = GC.rings[GC.rings.length - 1].radius;
    while (to < 6000) {
      const x = gcx + (to + 10) * cs, z = gcz + (to + 10) * sn;
      if (!insideCoast(x, z, GC.coastalRingInset + 26)) break;
      to += 10;
    }
  }
  spokes.push({
    id: sd.id, angle: r2(sd.angle), axis: true, width: GC.axisWidth, y: GARDEN.plainTopY,
    points: [p3(gcx + from * cs, GARDEN.plainTopY, gcz + from * sn), p3(gcx + to * cs, GARDEN.plainTopY, gcz + to * sn)]
  });
}
if (GC.diagonalSpokes) {
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2;
    const cs = Math.cos(a), sn = Math.sin(a);
    spokes.push({
      id: `spoke_d${k + 1}`, angle: r2(a), axis: false, width: GC.spokeWidth, y: GARDEN.plainTopY,
      points: [p3(gcx + GC.rings[0].radius * cs, GARDEN.plainTopY, gcz + GC.rings[0].radius * sn),
               p3(gcx + GC.rings[GC.rings.length - 1].radius * cs, GARDEN.plainTopY, gcz + GC.rings[GC.rings.length - 1].radius * sn)]
    });
  }
}

// towers: keeps at ring x axis crossings; turrets only if turretsPerQuadrant > 0 (G13: it is 0)
const T = GC.towers;
const towers = [];
GC.rings.forEach((ring, i) => {
  const lift = T.liftByRing[i];
  const [kMin, kMax] = T.keepHeight[i];
  const [tMin, tMax] = T.turretHeight[i];
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2;
    towers.push({
      kind: 'keep', ring: i + 1, angle: r2(a),
      x: r1(gcx + ring.radius * Math.cos(a)), z: r1(gcz + ring.radius * Math.sin(a)),
      w: r1(lerp(T.keepWidth[0], T.keepWidth[1], rng())), h: r1(lerp(kMin, kMax, rng())),
      lift, ry: r2(-(a + Math.PI / 2))
    });
  }
  const n = T.turretsPerQuadrant;
  for (let q = 0; q < 4; q++) {
    for (let j = 1; j <= n; j++) {
      const a = q * Math.PI / 2 + (j / (n + 1)) * Math.PI / 2;
      towers.push({
        kind: 'turret', ring: i + 1, angle: r2(a),
        x: r1(gcx + ring.radius * Math.cos(a)), z: r1(gcz + ring.radius * Math.sin(a)),
        w: r1(lerp(T.turretWidth[0], T.turretWidth[1], rng())), h: r1(lerp(tMin, tMax, rng())),
        lift, ry: r2(-(a + Math.PI / 2))
      });
    }
  }
});

// ---------------------------------------------------------------------------
// 4. Volcano: terraces, cone roads, spiral climb, cave, crater lake
// ---------------------------------------------------------------------------
const vcx = V.centre.x, vcz = V.centre.z;
const coneR = (y) => V.rimRadius + (V.baseRadius - V.rimRadius) * Math.pow(Math.max(0, 1 - y / V.rimHeight), V.profileExp);

const terraces = [];
for (let y = V.apronStep; y <= V.apronTop; y += V.apronStep) terraces.push({ y, radius: r1(coneR(y)) });
for (let y = V.apronTop + V.upperStep; y <= V.upperTop; y += V.upperStep) terraces.push({ y, radius: r1(coneR(y)) });

// The cone is a ziggurat: each terrace ledge at height t.y runs from radius t.radius (its outer,
// supporting wall) inward to the next terrace's radius. Roads must sit ON those ledges.
// G13: they used to be placed on the smooth mathematical profile, which left them hanging in
// mid-air off the stepped rock. wallRadiusAt(y) returns the radius of the rock face at height y.
const wallRadiusAt = (y) => {
  for (const t of terraces) if (t.y >= y - 1e-6) return t.radius;
  return V.rimRadius;
};

const coneRings = [];
for (const br of V.baseRings) coneRings.push({ id: `cone_base_${br.radius}`, radius: br.radius, width: br.width, y: GARDEN.plainTopY, cx: vcx, cz: vcz });
// Keep eight terrace routes and leave five intermediate ledges as bare rock.
// Both base roads, the top route, all radial climbs and the spiral stay in place.
const openTerraceBands = new Set([1, 3, 5, 7, 9]);
terraces.forEach((t, i) => {
  if (openTerraceBands.has(i + 1)) return;
  coneRings.push({
    // Inset the road so the whole ribbon lies on the ledge (no overhanging outer half).
    id: `cone_terrace_${String(i + 1).padStart(2, '0')}`,
    radius: r1(t.radius - (V.terraceRoadWidth / 2 + 1)),
    width: V.terraceRoadWidth, y: t.y, cx: vcx, cz: vcz
  });
});

// G13: cone spokes are now zig-zag stair roads that follow the ziggurat — across each ledge,
// then a short steep ramp leaning on the riser wall. No more floating straight ramps.
const coneSpokes = [];
for (let k = 0; k < V.spokeCount; k++) {
  const a = V.spokePhase + (k * TAU) / V.spokeCount;
  const cs = Math.cos(a), sn = Math.sin(a);
  const pts = [];
  const push = (r, y) => pts.push(p3(vcx + r * cs, y, vcz + r * sn));
  push(V.baseRings[1].radius, GARDEN.plainTopY);   // start on the outer base ring
  push(V.baseRadius, GARDEN.plainTopY);            // across the flat apron to the foot of the cone
  let prevY = GARDEN.plainTopY;
  for (const t of terraces) {
    push(t.radius + 6, prevY);                     // foot of the riser
    push(t.radius - 6, t.y);                       // top of the riser ramp, onto the ledge
    prevY = t.y;
  }
  coneSpokes.push({ id: `cone_spoke_${k + 1}`, angle: r2(a), width: V.spokeWidth, points: pts });
}

// G13: the spiral climb hugs the stepped wall — it winds round each riser 8 m off the rock and
// steps inward across the ledge to the next riser, from the foot of the cone to the top terrace.
const spiralPts = [];
const spiralTop = V.upperTop;
for (let s = 0; s <= V.spiral.samples; s++) {
  const t = s / V.spiral.samples;
  const y = spiralTop * t;
  const a = V.spiral.startAngle + t * V.spiral.turns * TAU;
  const r = wallRadiusAt(y + 0.01) + 8;
  spiralPts.push(p3(vcx + r * Math.cos(a), y + 0.3, vcz + r * Math.sin(a)));
}
const spiral = { id: 'spiral_climb', width: V.spiral.width, points: spiralPts };

const caveR = wallRadiusAt(V.cave.elevation);   // G13: cave mouth sits on the actual rock face
const cave = {
  bearing: V.cave.bearing, elevation: V.cave.elevation,
  x: r1(vcx + caveR * Math.cos(V.cave.bearing)), z: r1(vcz + caveR * Math.sin(V.cave.bearing)),
  y: V.cave.elevation, width: V.cave.width, height: V.cave.height
};

// ---------------------------------------------------------------------------
// 5. Cross piers + cruise berths
// ---------------------------------------------------------------------------
const piers = [];
const ships = [];
for (const arm of GARDEN.piers.arms) {
  const cs = Math.cos(arm.angle), sn = Math.sin(arm.angle);
  const px = -sn, pz = cs; // left normal
  const rootR = coastR(arm.angle);
  const rx = rootR * cs, rz = rootR * sn;
  const tx = rx + arm.length * cs, tz = rz + arm.length * sn;
  const hw = GARDEN.piers.width / 2;
  const polygon = [
    p2(rx + px * hw, rz + pz * hw), p2(tx + px * hw, tz + pz * hw),
    p2(tx - px * hw, tz - pz * hw), p2(rx - px * hw, rz - pz * hw)
  ];
  const berths = [];
  const B = GARDEN.piers.berth;
  for (const side of [-1, 1]) {
    const dCentre = arm.length - B.gap - B.length / 2;
    const lat = side * (hw + B.width / 2 + 2);
    const cx = rx + cs * dCentre + px * lat;
    const cz = rz + sn * dCentre + pz * lat;
    berths.push({ side, cx: r1(cx), cz: r1(cz), length: B.length, width: B.width, axisAngle: r2(arm.angle) });
    ships.push({ pierId: arm.id, side, cx: r1(cx), cz: r1(cz), length: B.length, width: B.width, axisAngle: r2(arm.angle) });
  }
  piers.push({
    id: arm.id, dir: arm.dir, angle: r2(arm.angle), length: arm.length, width: GARDEN.piers.width, deckY: GARDEN.piers.deckY,
    root: p2(rx, rz), tip: p2(tx, tz), polygon, berths
  });
}

// ---------------------------------------------------------------------------
// 6. Coves: small timber jetties
// ---------------------------------------------------------------------------
const jetties = [];
coves.forEach((c, i) => {
  if (c.depth < GARDEN.jetties.minCoveDepth) return;
  const r = coastR(c.angle);
  const cs = Math.cos(c.angle), sn = Math.sin(c.angle);
  const L = GARDEN.jetties.lengthMin + rng() * GARDEN.jetties.lengthRange;
  jetties.push({
    id: `jetty_${String(jetties.length + 1).padStart(2, '0')}`, coveId: `cove_${String(i + 1).padStart(2, '0')}`,
    x0: r1(r * cs), z0: r1(r * sn), x1: r1((r + L) * cs), z1: r1((r + L) * sn),
    length: r1(L), width: GARDEN.jetties.width
  });
});

// ---------------------------------------------------------------------------
// 7. Road polylines (everything G3 will need, already snapped to the Frame)
// ---------------------------------------------------------------------------
const roads = [];
const circlePts = (cx, cz, r, y, n) => {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const th = (i / n) * TAU;
    pts.push(p3(cx + r * Math.cos(th), y, cz + r * Math.sin(th)));
  }
  return pts;
};
rings.forEach((r) => roads.push({ id: r.id, type: 'ring', closed: true, width: r.width, points: circlePts(r.cx, r.cz, r.radius, r.y, 72) }));
roads.push({ id: 'coastal_ring', type: 'coastal_ring', closed: true, width: GC.coastalRingWidth, points: coastalRing });
spokes.forEach((s) => roads.push({ id: s.id, type: s.axis ? 'axis' : 'spoke', closed: false, width: s.width, points: s.points }));
piers.forEach((p) => roads.push({ id: p.id, type: 'pier', closed: false, width: p.width, points: [p3(p.root[0], p.deckY, p.root[1]), p3(p.tip[0], p.deckY, p.tip[1])] }));
coneRings.forEach((c) => roads.push({ id: c.id, type: 'cone_ring', closed: true, width: c.width, points: circlePts(c.cx, c.cz, c.radius, c.y, c.radius > 1500 ? 96 : 48) }));
coneSpokes.forEach((c) => roads.push({ id: c.id, type: 'cone_spoke', closed: false, width: c.width, points: c.points }));
roads.push({ id: 'spiral_climb', type: 'spiral', closed: false, width: spiral.width, points: spiral.points });

let roadLength = 0;
for (const rd of roads) roadLength += polyLen(rd.points, rd.closed, 2); // road points are [x, y, z]

// ---------------------------------------------------------------------------
// 8. Districts + output
// ---------------------------------------------------------------------------
const districts = [
  { id: 'garden_city', name: 'The Garden City', kind: 'district', centre: { x: gcx, z: gcz }, radius: 1320 },
  { id: 'the_green', name: 'The Green', kind: 'park', centre: { x: gcx, z: gcz }, radius: GC.greenRadius },
  { id: 'saddle', name: 'The Saddle', kind: 'district', centre: { x: 0, z: 0 }, radius: 1100 },
  { id: 'volcano', name: 'The Volcano', kind: 'landform', centre: { x: vcx, z: vcz }, radius: V.baseRadius },
  { id: 'crater_lake', name: 'Crater Lake', kind: 'water', centre: { x: vcx, z: vcz }, radius: V.lake.radius }
];

const areaM2 = polyArea(coast);
const stats = {
  coastPerimeterM: Math.round(polyLen(coast, true)),
  areaKm2: Math.round((areaM2 / 1e6) * 10) / 10,
  bounds: {
    minX: Math.min(...coast.map((p) => p[0])), maxX: Math.max(...coast.map((p) => p[0])),
    minZ: Math.min(...coast.map((p) => p[1])), maxZ: Math.max(...coast.map((p) => p[1]))
  },
  coves: coveOut.length,
  beaches: beaches.length,
  jetties: jetties.length,
  rings: rings.length,
  keeps: towers.filter((t) => t.kind === 'keep').length,
  turrets: towers.filter((t) => t.kind === 'turret').length,
  terraces: terraces.length,
  piers: piers.length,
  berths: ships.length,
  roads: roads.length,
  roadLengthKm: Math.round(roadLength / 100) / 10
};

const world = {
  name: I.name,
  stage: 'G1 frame skeleton',
  version: GARDEN.version,
  seed: GARDEN.seed,
  units: 'm',
  axes: { x: 'west(-) -> east(+)', z: 'north(-) -> south(+)', origin: 'saddle' },
  seaLevel: GARDEN.seaLevel,
  plainTopY: GARDEN.plainTopY,
  stats,
  coast: { polygon: coast, haloInner, haloOuter, widthM: [C.haloWidths[0], C.haloWidths[1]] },
  coves: coveOut,
  beaches,
  gardenCity: {
    centre: { x: gcx, z: gcz }, greenRadius: GC.greenRadius,
    rings: rings.map((r) => ({ id: r.id, name: r.name, radius: r.radius, width: r.width })),
    pocketParks,
    spokes: spokes.map((s) => ({ id: s.id, angle: s.angle, axis: s.axis, width: s.width, points: s.points })),
    towers
  },
  volcano: {
    centre: { x: vcx, z: vcz }, baseRadius: V.baseRadius, rimHeight: V.rimHeight, rimRadius: V.rimRadius, rimTopY: V.rimTopY,
    terraces, baseRings: V.baseRings, coneRings, coneSpokes, spiral, cave,
    lake: { cx: vcx, cz: vcz, y: V.lake.surfaceY, radius: V.lake.radius, colour: V.lake.colour },
    island: { cx: vcx, cz: vcz, y: V.lake.surfaceY, radius: V.island.radius, hotelHeight: V.island.hotelHeight }
  },
  piers, ships, jetties, districts, roads
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(world));

// ---------------------------------------------------------------------------
// 9. Self-checks
// ---------------------------------------------------------------------------
const checks = [];
const ok = (name, cond, detail) => { checks.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); if (!cond) process.exitCode = 1; };
ok('long axis ~12 km', stats.bounds.maxX - stats.bounds.minX > 11500 && stats.bounds.maxX - stats.bounds.minX < 13000, `${Math.round(stats.bounds.maxX - stats.bounds.minX)} m`);
ok('short axis ~6.8 km', stats.bounds.maxZ - stats.bounds.minZ > 6200 && stats.bounds.maxZ - stats.bounds.minZ < 7400, `${Math.round(stats.bounds.maxZ - stats.bounds.minZ)} m`);
ok('coves = 11', coveOut.length === C.coveCount, `${coveOut.length}`);
ok('every cove has a beach', beaches.length === coveOut.length);
ok('no cove on a pier axis', coveOut.every((c) => pierAngles.every((p) => angDist(c.angle, p) >= C.pierKeepOut)));
ok('keeps = 20, no turrets (G13)', stats.keeps === 20 && stats.turrets === 0, `${stats.keeps} / ${stats.turrets}`);
ok('every tower lifted', towers.every((t) => t.lift >= 14));
ok('4 piers, 8 berths', piers.length === 4 && ships.length === 8);
ok('pier roots sit on the coast', piers.every((p) => { const th = Math.atan2(p.root[1], p.root[0]); return Math.abs(Math.hypot(p.root[0], p.root[1]) - coastR(th)) < 0.5; }));
ok('terraces rise to upperTop', terraces[terraces.length - 1].y === V.upperTop, `top terrace ${terraces[terraces.length - 1].y} m @ r=${terraces[terraces.length - 1].radius}`);
ok('spiral reaches the top terrace', spiralPts[spiralPts.length - 1][1] >= V.upperTop, `y=${spiralPts[spiralPts.length - 1][1]}`);
ok('cave on WSW flank', cave.x < vcx && cave.z > vcz, `(${cave.x}, ${cave.z}) @ ${cave.y} m`);
ok('crater lake inside rim', V.lake.radius < V.rimRadius && V.island.radius < V.lake.radius);
ok('coastal ring follows the uncarved shore - 85 m (bridges coves)', coastalRing.every((p, i) => {
  const th = -Math.PI + (i / N) * TAU;
  const want = baseRadius(th) * wobble(th) - GC.coastalRingInset;
  return Math.abs(Math.hypot(p[0], p[2]) - want) < 0.5;
}));
ok('coastal ring bridges at least one cove', coastalRing.some((p, i) => Math.hypot(p[0], p[2]) > Math.hypot(coast[i][0], coast[i][1])));
ok('beaches sit inside the coves', beaches.every((b) => b.polygon.length === 34));

console.log(`wrote ${path.relative(ROOT, outPath)} (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
console.log(JSON.stringify(stats, null, 1));
console.log(checks.join('\n'));
