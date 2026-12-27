export const AUDIO_CONFIG = {
  masterVolume: 0.82,
  enabledByDefault: true,
  loadTimeoutMs: 3000,

  rotor: {
    baseFreq: 46,
    speedFreqGain: 28,
    altFreqGain: 5,
    chopBaseFreq: 7.0,
    chopSpeedGain: 3.6,
    lowpassFreq: 190,
    baseGain: 0.26,
    speedGain: 0.12
  },

  engine: {
    rumbleBaseFreq: 62,
    rumbleSpeedGain: 22,
    rumbleLowpassFreq: 140,
    rumbleBaseGain: 0.16,
    rumbleSpeedGain: 0.08,

    turbine1BaseFreq: 680,
    turbine2BaseFreq: 710,
    turbineSpeedGain: 260,
    turbineQ: 4.2,
    turbineBaseGain: 0.045,
    turbineSpeedGain: 0.035,

    hissBandpassFreq: 1450,
    hissQ: 0.7,
    hissBaseGain: 0.03,
    hissSpeedGain: 0.07,

    bladeSlapNoiseFreq: 520,
    bladeSlapNoiseQ: 1.1,
    bladeSlapBaseRate: 6.6,
    bladeSlapSpeedRate: 3.4,
    bladeSlapBaseGain: 0.14,
    bladeSlapSpeedGain: 0.08
  },

  ambience: {
    waveLowpassFreq: 420,
    waveSwellFreq: 0.14,
    waveSwellDepth: 0.14,
    waveBaseGain: 0.085,
    waveWaterGain: 0.105,
    waveLandGain: 0.02,
    windBandpassFreq: 380,
    windQ: 0.8,
    windMaxGain: 0.11
  },

  particles: {
    count: 180,
    size: 2.4,
    opacity: 0.16,
    color: '#b8cce0',
    radius: 220,
    heightMin: 1.5,
    heightMax: 40,
    drift: 0.45,
    pulseFreq: 0.65
  }
};
