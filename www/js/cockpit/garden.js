// www/js/cockpit/garden.js
// Paradisio-3D — Garden City Island: the Frame (set-once design numbers).
// Everything man-made is generated from these values: rings, axes, spokes,
// the volcano, the cross piers, the lifted-tower rules.
// See docs/GARDEN_CITY_ISLAND.md. Live dials stay in cockpit.js.

export const GARDEN = {
  version: '2.0-g1',
  seed: 20261229,
  units: 'm',
  seaLevel: 0,
  plainTopY: 2.4,

  // ---- island footprint -------------------------------------------------
  // Origin (0,0) is the saddle. +X = east (volcano), -X = west (Garden City),
  // +Z = south, -Z = north. Two overlapping discs make the twin-lobe shape.
  island: {
    name: 'Paradisio — Garden City Island',
    longAxis: 12000,
    shortAxis: 6800,
    lobeOffset: 2600,       // lobe centres at (+-2600, 0)
    lobeRadius: 3400,       // 2600 + 3400 = 6000 half-length; saddle half-width 2191
    coastSegments: 1440
  },

  // ---- organic coast: seeded wobble + carved coves ----------------------
  coast: {
    wobble: [
      { k: 5,  amp: 0.030, phase: 1.3 },
      { k: 9,  amp: 0.022, phase: 4.1 },
      { k: 14, amp: 0.016, phase: 2.2 },
      { k: 23, amp: 0.010, phase: 5.0 },
      { k: 37, amp: 0.006, phase: 0.7 }
    ],
    coveCount: 11,
    coveDepthMin: 180,
    coveDepthRange: 220,
    coveSigmaMin: 0.022,
    coveSigmaRange: 0.026,
    coveMinGap: 0.17,       // radians between cove centres
    pierKeepOut: 0.17,      // radians kept clear around each pier axis
    beachMaxDepth: 85,
    beachArcSigmas: 1.7,    // beach spans +- this many sigma around the cove centre
    haloWidths: [90, 170]   // shallow-water bands beyond the shore
  },

  // ---- the Garden City (west lobe) --------------------------------------
  gardenCity: {
    centre: { x: -2600, z: 0 },
    greenRadius: 170,
    rings: [
      { id: 'ring_1', radius: 200,  width: 32, name: 'Inner Boulevard' },
      { id: 'ring_2', radius: 420,  width: 30, name: 'Civic Ring' },
      { id: 'ring_3', radius: 680,  width: 28, name: 'Commercial Ring' },
      { id: 'ring_4', radius: 980,  width: 26, name: 'Residential Ring' },
      { id: 'ring_5', radius: 1320, width: 34, name: 'Outer Boulevard' }
    ],
    diagonalSpokes: false,
    spokeWidth: 28,
    axisWidth: 34,
    coastalRingInset: 85,
    coastalRingWidth: 32,
    towers: {
      liftByRing: [30, 26, 22, 18, 14],
      keepHeight:   [[190, 230], [160, 200], [140, 180], [120, 160], [100, 140]],
      turretHeight: [[90, 120],  [80, 110],  [70, 100],  [60, 90],   [55, 80]],
      keepWidth: [46, 56],
      turretWidth: [22, 28],
      // G13: the small turrets are gone — their piers landed in the roads. 0 = no turrets built.
      turretsPerQuadrant: 0,
      pierSize: 7, pierEdgeInset: 1.5, slabPad: 8, slabHeight: 4, bandHeight: 1.5
    }
  },

  // ---- the volcano (east lobe) ------------------------------------------
  volcano: {
    centre: { x: 2600, z: 0 },
    baseRadius: 1900,
    rimHeight: 780,         // G13: volcano doubled in height (was 390) — where the cone reaches rimRadius
    rimRadius: 340,
    rimTopY: 800,           // was 400
    profileExp: 1.35,       // r(y) = rimR + (baseR - rimR) * (1 - y/rimH)^exp
    apronStep: 50, apronTop: 500,     // was 25 / 250
    upperStep: 80, upperTop: 740,     // was 40 / 370
    baseRings: [
      { radius: 1985, width: 22 },
      { radius: 2280, width: 20 }
    ],
    spokeCount: 8,
    spokePhase: 0.392699,   // pi/8: spokes fall between the cardinal axes
    spokeWidth: 12,
    terraceRoadWidth: 12,
    spiral: { turns: 3.25, width: 8, startAngle: 2.576, samples: 160, baseR: 1985 },
    // bearing: direction (cos b, sin b) in (x, z) from the volcano centre.
    // 2.749 rad = 157.5 deg -> west-south-west, facing the Garden City.
    cave: { bearing: 2.749, elevation: 460, width: 22, height: 30 },   // was 230
    lake: { surfaceY: 736, radius: 270, colour: '#22e0ea' },            // was 368
    island: { radius: 65, hotelHeight: 58 }
  },

  // ---- the cross piers ---------------------------------------------------
  piers: {
    deckY: 3,
    width: 26,
    arms: [
      { id: 'pier_west',  dir: 'W', angle: Math.PI,        length: 380 },
      { id: 'pier_east',  dir: 'E', angle: 0,              length: 380 },
      { id: 'pier_north', dir: 'N', angle: -Math.PI / 2,   length: 420 },
      { id: 'pier_south', dir: 'S', angle: Math.PI / 2,    length: 420 }
    ],
    berth: { length: 280, gap: 20, width: 34 }   // cruise-ship slots alongside the tip
  },

  // ---- small jetties in the coves ---------------------------------------
  jetties: {
    minCoveDepth: 260,
    lengthMin: 40,
    lengthRange: 50,
    width: 4
  }
};
