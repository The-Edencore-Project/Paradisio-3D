// www/js/world/createDiscWorld.js
// Paradisio-3D — G17: Disc World as an island of the archipelago.
// Builds the ORIGINAL night-city island (everything main.js used to build) into one group,
// so the combined preview can set it down beside Garden City. The Disc World modules are
// the originals, unchanged — only the sky, the sea and the HUD come from the host now.
// Local coordinates are the old island's own (origin at its centre); the host moves the group.

import * as THREE from 'three';
import { COCKPIT } from '../cockpit.js';
import { prepareRoadNetwork } from './roadNetwork.js';
import { createIsland } from './createIsland.js';
import { createParks } from './createParks.js';
import { createRoads } from './createRoads.js';
import { createPavements } from './createPavements.js';
import { createSeating } from './createSeating.js';
import { createBuildings } from './createBuildings.js';
import { createNightLife } from './createNightLife.js';
import { createPalms } from './createPalms.js';
import { createHarbour } from './createHarbour.js';
import { createBonfires } from './createBonfires.js';
import { createCruiseShips } from './createCruiseShips.js';
import { createStreetFurniture } from './createStreetFurniture.js';
import { createNeon } from './createNeon.js';
import { createParticles } from './createParticles.js';
import { createTraffic } from './createTraffic.js';
import { createCrowd } from './createCrowd.js';
import { createRaceCircuit } from './createRaceCircuit.js';

// The shallow shelf around Disc World — same two blues as Garden City's halo
// (createGardenLand.js COL.haloInner / COL.haloOuter).
const HALO_INNER = 0x2ec4d6;
const HALO_OUTER = 0x0e4c74;
const HALO_WIDTHS = [90, 170];   // metres beyond the shore, same bands as GARDEN.coast.haloWidths

export function createDiscWorld(worldData, opts = {}) {
  const seed = (opts.seed ?? 1) >>> 0;
  const group = new THREE.Group();
  group.name = 'DiscWorld';
  // P1: the host can switch the per-island strips off when the shared turquoise bank is used.
  const halos = opts.halos !== false;

  // roads get the same network pass main.js ran (junctions, auto-connect) — on a copy so the
  // fetched worldData can be reused for the flight envelope.
  const data = { ...worldData, roads: prepareRoadNetwork(worldData.roads.map((r) => ({ ...r }))) };

  const island = createIsland(data);
  group.add(island);
  const topY = island.userData.topY;
  const R = data.island.radiusX;   // 1750 m

  // ---- shallow turquoise strips (fallback look — the shared bank replaces them in 'bank' mode) ----
  if (halos) {
    // P1: the old rings sat 6 cm above the sea and started at R*1.008 — underneath the beach
    // skirt's flare (the skirt is almost flat there and crosses this height at ~R*1.02), so
    // ring, skirt and sea all z-fought. Now the strips float higher, carry a polygon offset
    // and start outside the skirt.
    const shelfY = (data.waterLevel ?? 0) + 0.24;
    const band = (r0, r1, color) => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(r0, r1, 128),
        new THREE.MeshBasicMaterial({ color, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = shelfY;
      return m;
    };
    const start = R * 1.025;
    const mid = R + HALO_WIDTHS[0] + 20;
    const end = R + HALO_WIDTHS[1] + 20;
    const haloInner = band(start, mid, HALO_INNER);
    haloInner.name = 'Disc_Shallow_Halo_Inner';
    group.add(haloInner);
    const haloOuter = band(mid, end, HALO_OUTER);
    haloOuter.name = 'Disc_Shallow_Halo_Outer';
    group.add(haloOuter);
  }

  // ---- the two city glow pools from the original atmosphere -----------------
  // The garden preview switches the old city's point lights off (they were placed for this
  // island at the origin). Disc World has moved east, so it carries its own copies, at the
  // same local positions the old atmosphere used: cyan over the harbour, amber over downtown.
  const A = COCKPIT.atmosphere;
  const harbourGlow = new THREE.PointLight(A.harbourGlowColor, A.harbourGlowIntensity, A.harbourGlowDistance);
  harbourGlow.name = 'Disc_Harbour_Glow';
  harbourGlow.position.set(...A.harbourGlowPosition);
  group.add(harbourGlow);
  const downtownGlow = new THREE.PointLight(A.downtownGlowColor, A.downtownGlowIntensity, A.downtownGlowDistance);
  downtownGlow.name = 'Disc_Downtown_Glow';
  downtownGlow.position.set(...A.downtownGlowPosition);
  group.add(downtownGlow);

  // ---- the city, exactly as main.js built it ------------------------------
  group.add(createParks(data, topY));
  group.add(createRoads(data, topY));
  group.add(createPavements(data, topY));
  group.add(createSeating(data, topY));

  const buildings = createBuildings(data, topY);
  group.add(buildings);
  const nightLife = createNightLife(buildings, data);

  const palms = createPalms(data, topY);
  group.add(palms.group);

  group.add(createHarbour(data, topY));

  const bonfires = createBonfires(data, topY);
  group.add(bonfires.group);

  group.add(createCruiseShips(data));
  group.add(createStreetFurniture(data, topY));

  const neon = createNeon(data, topY, buildings.userData.buildings);
  group.add(neon.group);

  const particles = createParticles(data, topY);
  group.add(particles.group);

  // G18: opts.extraRoads — roads from outside Disc World in Disc-local coordinates (the
  // Causeway brings its elevated bridge road in this way). Traffic drives on them too.
  const traffic = createTraffic(data, topY, seed, { extraRoads: opts.extraRoads || [] });
  group.add(traffic.group);

  const crowd = createCrowd(data, topY, seed);
  group.add(crowd.group);

  // G18: the Ring Circuit — sports cars lapping the coastal ring + the start/finish gantry.
  const circuit = createRaceCircuit(data, topY, seed);
  group.add(circuit.group);

  // ---- P3: flight-assist data for Disc World (LOCAL coordinates — the host adds DISC_POS) ----
  // Every building item (bodies and their rooftop details) becomes a solid cylinder the gunship
  // is never allowed to enter; the island's parks become ground helipads.
  // G19: each cylinder now carries its `bottom` too. An item that starts above the ground — the
  // spire's transfer slab and the tower above it, which stand on four corner piers with an open
  // undercroft — is solid only from bottom to top, so the gunship can fly underneath it.
  const buildingList = buildings.userData.buildings || [];
  const obstacles = buildingList.map((b) => ({
    x: b.x, z: b.z,
    r: 0.5 * Math.hypot(b.w, b.d),
    bottom: b.baseY ?? topY,
    top: (b.baseY ?? topY) + b.h
  }));
  // G19b: stacked items — a roof cap sitting on the spire's tower, a mast on a keep — share the
  // underside of the solid they rest on (when they sit wholly within its footprint). The flight
  // assist then sees one solid column per building: it aims for the very top of the stack and
  // still lets the gunship fly under the undercroft (the stack's bottom is unchanged).
  const stackOrder = obstacles.map((o, i) => i).sort((a, b) => obstacles[a].bottom - obstacles[b].bottom);
  for (const ui of stackOrder) {
    const u = obstacles[ui];
    for (let li = 0; li < obstacles.length; li++) {
      const l = obstacles[li];
      if (l === u || l.bottom >= u.bottom) continue;
      if (Math.abs(l.top - u.bottom) > 0.5) continue;
      if (Math.hypot(u.x - l.x, u.z - l.z) + u.r <= l.r + 0.5) { u.bottom = l.bottom; break; }
    }
  }
  const padSites = (worldData.parks || []).map((p) => ({
    x: p.centre.x, z: p.centre.z, y: topY, r: 10, kind: 'ground', name: p.id
  }));

  function update(dt, elapsed, heliPos) {
    traffic.update(dt);
    circuit.update(dt, elapsed);
    crowd.update(elapsed);
    neon.update(elapsed);
    particles.update(elapsed);
    nightLife.update(elapsed);
    bonfires.update(elapsed);
    palms.update(heliPos);
  }

  return {
    group,
    update,
    topY,
    radius: R,
    obstacles,
    padSites,
    counts: {
      palms: palms.palmCount || 0,
      cars: traffic.count || 0,
      racers: circuit.count || 0,
      people: crowd.count || 0,
      fires: bonfires.fireCount || 0
    }
  };
}
