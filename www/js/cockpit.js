export const COCKPIT = {
  budgets: {
    targetTriangles: 500000,
    softTriangles: 650000,
    hardTriangles: 1000000
  },

  renderer: {
    maxPixelRatio: 1.5,
    cameraNear: 6.0,
    cameraFar: 16000,
    contextLossReloadMs: 1500,
    statsIntervalMs: 500,
    flightHudIntervalMs: 200,
    statsLogDelayMs: 1200
  },

  camera: {
    followBack: 30,
    followUp: 10,
    lerp: 3.5,
    lookForward: 14,
    lookUp: 2.0
  },

  flight: {
    startAlt: 60,
    startZ: 1095,
    maxAlt: 320,
    maxClimb: 24,
    maxSpeed: 75,
    maxReverse: 22,
    accel: 32,
    brake: 48,
    drag: 0.5,
    yawRate: 1.05,
    waterMinAlt: 4.0,
    landClearance: 1.7,
    boundRadiusMargin: 1300,
    rollFactor: 0.36,
    pitchFactor: 0.14,
    attitudeLerp: 6,
    mainRotorSpeed: 26,
    tailRotorSpeed: 38,
    strobePeriod: 1.4,
    strobeVisibleTime: 0.09
  },

  island: {
    landSegments: 48,
    landColor: '#173f35',
    skirtTopFactor: 1.003,
    skirtBottomFactor: 1.022,
    skirtExtraHeight: 0.4,
    skirtSegments: 64,
    sandColor: '#6a6047',
    rimInnerFactor: 0.9995,
    rimOuterFactor: 1.004,
    rimSegments: 64,
    rimYOffset: 0.10
  },

  parks: {
    grassYOffset: 0.25,
    pathY