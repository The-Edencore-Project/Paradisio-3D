// PARADISIO - CONTROL PANEL
// Live dials only: counts, speeds, ranges, densities, probabilities.
// Set-once catalogues live beside this file, same shape as before:
//   cockpit/buildings.js -> COCKPIT.buildings
//   cockpit/flyovers.js  -> COCKPIT.flyovers
//   cockpit/worldLook.js -> COCKPIT.parks / roads / pavement / furniture / neon / atmosphere

import { BUILDINGS } from './cockpit/buildings.js';
import { FLYOVERS } from './cockpit/flyovers.js';
import { PARKS, ROADS, PAVEMENT, FURNITURE, NEON, ATMOSPHERE } from './cockpit/worldlook.js';

export const COCKPIT = {
  budgets: {
    targetTriangles: 500000,
    softTriangles: 650000,
    hardTriangles: 1000000
  },

  sessionSeed: null,

  renderer: {
    maxPixelRatio: 1.5,
    useEnvironmentMap: false,
    cameraNear: 6.0,
    cameraFar: 16000,
    contextLossReloadMs: 1500,
    statsIntervalMs: 500,
    flightHudIntervalMs: 200,
    statsLogDelayMs: 1200
  },

  camera: {
    followBack: 38,
    followUp: 12,
    lerp: 3.5,
    lookForward: 15,
lookUp: 2.0,
    lookGroundBlendStartAlt: 2000,   // P4 (Director, 30 Dec): the chase view holds all the way up to 2000 m
    lookGroundBlendEndAlt: 4200,
    lookGroundDropFactor: 1.6,
    // G19b: 1000 mph — the chase camera stiffens, eases back and widens slightly with speed
    // (all three reach these values at top speed; at a hover the dials above apply unchanged).
    chaseBackAtSpeed: 26,            // m behind the gunship at top speed (19 at a hover)
    chaseLerpAtSpeed: 26,            // follow stiffness at top speed (3.5 at a hover)
    chaseUpAtSpeed: 8.5,             // camera height at top speed (6.2 at a hover)
    fovSpeedBoost: 4,                // degrees of FOV added at top speed
  },

  flight: {
    startAlt: 60,
    startZ: 1095,
    maxAlt: 8000,                    // P4: ceiling raised 6000 → 8000 m
    maxClimb: 180,                   // G19b: 1000 mph — climb / descend / accel / brake scaled to match
    maxDescend: 220,
    climbResponse: 12,
    descentResponse: 14,
    ceilingSoftZone: 600,
    maxSpeed: 447,                   // G19b: 1000 mph (447 m/s)
    maxReverse: 40,
    accel: 105,
    brake: 130,
    drag: 0.38,
    yawRate: 1.0,
    yawResponse: 6,
    waterMinAlt: 4.0,
    landClearance: 1.7,
    boundRadiusMargin: 1300,
    rollFactor: 0.36,
    pitchFactor: 0.17,
attitudeLerp: 6,
    mainRotorSpeed: 26,
    tailRotorSpeed: 38,
    strobePeriod: 1.4,
    strobeVisibleTime: 0.09
  },

  island: {
    landSegments: 48,
    landColor: '#252d24',
    skirtTopFactor: 1.003,
    skirtBottomFactor: 1.022,
    skirtExtraHeight: 0.4,
    skirtSegments: 64,
    sandColor: '#6f6858',
    rimInnerFactor: 0.9995,
    rimOuterFactor: 1.004,
    rimSegments: 64,
    rimYOffset: 0.10
  },

  parks: PARKS,

  roads: ROADS,

  flyovers: FLYOVERS,
pavement: PAVEMENT,

  furniture: FURNITURE,

  neon: NEON,

  atmosphere: ATMOSPHERE,

  water: {
    size: 14000,
    color: '#10384f',
    roughness: 0.35,
    metalness: 0.25,
    edgeColor: '#38bdf8',
    edgeInnerFactor: 1.02,
    edgeOuterFactor: 1.04,
    edgeSegments: 64,
    edgeYOffset: 0.25
  },

  buildings: BUILDINGS,

  palms: {
    // PHASE 1: thinned out from 731 to ~300, and five experimental low-poly
    // designs replace the old far/near pair. No LOD swap any more.
    maxCount: 400,
    parkMaxCount: 160,
    trunkHeight: 10,
    spacing: { coastal: 132, arterial: 142, main: 168, street: 200, local: 220 },
    bothSidesTypes: ['coastal', 'arterial'],
    palmRoadTypes: ['coastal', 'arterial', 'main', 'street'],
    minRoadLength: 90,
    roadOffsetExtra: 2.2,
    parkRings: [0.28, 0.58, 0.82],
    parkSpacing: 58,
    islandMargin: 12,
    scaleMin: 0.85,
    scaleRange: 0.4,
    planterRadius: 1.3,
    planterColor: '#3b3730',
    planterOpacity: 1.0
  },

  harbour: {
    baseRadiusOffset: 15,
deckTopYOffset: 0.06,
    buoyExtraRadius: 230
  },

  ships: {
    count: 10,
    minRadius: 2150,
maxRadius: 2850,
    streaksPerShip: 11,
    lengthMin: 200,
    lengthRange: 90,
    widthMin: 32,
    widthRange: 12,
    tones: ['#ffe3a8', '#ffd27a', '#fff0cc'],
    deckPointCount: 14,
    deckPointSize: 5,
    reflectionY: 0.30,
    reflectionOpacity: 0.55,
    reflectionColor: '#ffd9a0',
    streakLengthMin: 55,
    streakLengthRange: 55,
    streakWidthMin: 3.5,
    streakWidthRange: 3.5
  },

  traffic: {
    enabled: true,
    count: 100,
    wantedEvery: 12,
    speed: 20,
    roadTypes: ['coastal', 'arterial', 'main'],
    laneOffsetFraction: 0.2,
    cabinColor: '#1a1d24',
    wheelColor: '#0f1116',
    headlightColor: '#fff2cc',
    taillightColor: '#ff3344',
    glowSize: 4.5,
palette: ['#3b3f4a', '#4a4238', '#3d3f52', '#5c4a3a', '#2e2e3a', '#4e3a34', '#555a62'],
    variants: [
      { name: 'car',   weight: 55, length: 4.2, width: 1.9, height: 0.65, wheelRadius: 0.38 },
{ name: 'van',   weight: 24, length: 5.0, width: 2.0, height: 1.40, wheelRadius: 0.42 },
      { name: 'lorry', weight: 21, length: 6.5, width: 2.2, height: 1.80, wheelRadius: 0.50 }
]
  },

  crowd: {
    enabled: true,
    count: 350,
    suspiciousEvery: 25,
    templates: ['hat_coat', 'bare_head', 'tall_thin', 'dress', 'worker', 'child'],
    templateWeights: [20, 30, 10, 20, 15, 5],
    color: '#06080c',
    rimColors: ['#ffd9a0', '#38bdf8', '#ff4fa8'],
    rimColorWeights: [50, 30, 20],
    rimPointSize: 6,
    rimOpacity: 0.85,
    shadowLength: 5.0,
    shadowWidth: 1.6,
    shadowColor: '#050608',
    shadowOpacity: 0.65,
    heightScaleRange: [0.92, 1.08],
    placementOffsetFraction: 0.35,
    faceRoadChance: 0.7
  },

  bonfires: {
    count: 12,                  // hard cap on how many fires may be placed
    spacingMin: 70,             // metres between fires, lower bound
    spacingMax: 120,            // metres between fires, upper bound
    skipAngleStart: -0.1,
    skipAngleEnd: 1.1,
radiusFactor: 1.0,

    peoplePerFire: 6,
    peopleEvery: 4,             // only every Nth fire has a crowd
    peopleRadiusMin: 3.5,
    peopleRadiusMax: 5.5,

    fireHeight: 4.0,
    flameRadius: 1.3,
    flameOpacity: 0.85,
    glowSize: 11,
    glowColor: '#ffb347',
    logColor: '#3a2a1c',
    personColor: '#080a0e',
    rimColor: '#ffb347',
    rimPointSize: 4,
    rimOpacity: 0.8,

    smokePerFire: 16,
    smokeColor: '#2b303c',
    smokeRiseMin: 7,            // m/s upward
    smokeRiseMax: 14,
    smokeLifeMin: 12,           // seconds of life
    smokeLifeMax: 20,
    smokeDriftX: 1.6,           // m/s sideways, the night breeze
    smokeDriftZ: -0.6,

    emberPerFire: 10,
    emberRiseMin: 9,
    emberRiseMax: 16,
    emberLifeMin: 4,
    emberLifeMax: 8,
    emberSize: 2.2
  },

  nightLife: {
    enabled: true,
startMinutes: 30,
    durationSeconds: 480,
    toggleEverySeconds: 0.5,
    toggleChance: 0.015,
    offDim: 0.06,
    tvSleepBase: 0.75,
    tvSleepRange: 0.35,
normalSleepBase: 0.05,
    normalSleepRange: 0.85
  },

  dialogue: {
    enabled: true,
    triggerRadius: 50,
    triggerMaxAlt: 80,
    hudDurationMs: 6000,
    replyDelayMs: 2400,
    busyCooldownMs: 1500,
    speaker: 'COPILOT',
    responder: 'PILOT',
    voice: {
      enabled: true,
      rate: 1.05,
      pitch: 1.05,
      lang: 'en-GB'
    },
    personPool: [
      { line: "Someone on the pavement. Not moving.", reply: "Note it. Keep your eyes on the road." },
{ line: "That one's been watching us.", reply: "Copy. Mark the position." },
      { line: "Another loiterer. Chief will want to know.", reply: "Log it. Move on." },
      { line: "See that one? Not a tourist.", reply: "Stay sharp. Note the face." },
      { line: "Someone's out late. Too late.", reply: "Maybe nothing. Maybe not." },
      { line: "That figure by the lamp. Odd.", reply: "Noted. Keep moving." },
{ line: "That one didn't move when we passed.", reply: "Could be waiting for someone." },
      { line: "Look at the pavement. Someone's waiting.", reply: "Or watching. Keep low." },
{ line: "Another watcher. Fifth tonight.", reply: "Chief's gonna want the numbers." },
      { line: "Two iffy ones back there. Noted.", reply: "Radio it in when we land." }
    ],
    carPool: [
      { line: "That car's running silent.", reply: "No lights on. Suspicious." },
      { line: "See that vehicle? Following us.", reply: "Yeah. Eyes on it." },
      { line: "Someone left the light off. On purpose.", reply: "Note the plate if you can." },
      { line: "That vehicle's idling. Wait and see.", reply: "Or don't. We're on patrol." },
      { line: "Dark car, dark windows. Noted.", reply: "We'll circle back." }
    ]
  },

  combat: {
    enabled: true,

    lockRange: 520,
    lockConeDeg: 26,

    rocketSpeed: 260,
    rocketDrag: 1.7,          // per-second velocity decay; 260 m/s with 1.7 lands ~150 m
    rocketLife: 2.6,
    rocketRangeMax: 165,      // hard stop; drag already lands it near 150
    rocketCooldown: 0.7,
    rocketDamage: 70,

    bombCooldown: 0.95,
    bombGravity: 46,
    bombGroundY: 1.9,
    bombBlast: 24,
    bombDamage: 140,

    carHp: 90,
    carPoints: 450,
    carRadius: 3.4,
    carRespawn: 22,

    boatCount: 3,
    boatHp: 140,
    boatPoints: 700,
    boatRadius: 5.0,
    boatSpeed: 9,
    boatOrbitFactor: 1.16,
    boatWaterY: 0.35,
    boatRespawn: 16,

    hullMax: 100,
    hullRegenPerSec: 2.5,
    hullRegenDelay: 6,
    downSeconds: 3,

    enemyFire: {
      // gun cars fight in crews: they halt, bunch, and volley together
      squadSize: 3,
      engageRange: 420,
      disengageRange: 580,
      squadVolley: 2.6,
      bunchSpacing: 11,
      carBurst: 2,
      carDamage: 5,
      carStagger: 0.14,

      // boats fire alone
      boatRange: 320,
      boatCooldown: 3.6,
      boatBurst: 2,
      boatDamage: 9,

      bulletSpeed: 150,
      bulletLife: 3.0,
      bulletHitRadius: 4.5,
      spreadDeg: 2.5
    },

    personRadius: 1.3,
    suspectPoints: 250,
    civilianPenalty: 400
  }
};
