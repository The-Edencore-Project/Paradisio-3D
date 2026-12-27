export const AUDIO_CONFIG = {
  masterVolume: 0.42,
  enabledByDefault: true,
  loadTimeoutMs: 3000,

  rotor: {
    baseFreq: 48,
    speedFreqGain: 30,
    altFreqGain: 6,
    chopBaseFreq: 7.2,
    chopSpeedGain: 3.8,
    turbineBaseFreq: 540,
    turbineSpeedGain: 240,
    lowpassFreq: 210,
    turbineQ: 3.6,
    baseGain: 0.24,
    speedGain: 0.12,
    turbineBaseGain: 0.032,
    turbineSpeedGain: 0.045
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