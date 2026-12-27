import { AUDIO_CONFIG } from '../audioConfig.js';
import { COCKPIT } from '../cockpit.js';

export function createHelicopterAudio() {
  const A = AUDIO_CONFIG;
  const F = COCKPIT.flight;

  let ctx = null;
  let master = null;
  let enabled = A.enabledByDefault;
  let started = false;
  let synthReady = false;

  let rotorLow = null;
  let rotorChop = null;
  let rotorGain = null;
  let turbineOsc = null;
  let turbineGain = null;
  let waveGain = null;
  let windGain = null;
  let noiseBuffer = null;

  function makeNoiseBuffer(seconds = 2.5) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.02 * white) / 1.02;
      last = data[i];
      data[i] *= 3.2;
    }
    return buf;
  }

  function initSynth() {
    if (synthReady) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;

    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    noiseBuffer = makeNoiseBuffer(2.5);

    // 1. Rotor thrum + blade chop
    rotorLow = ctx.createOscillator();
    rotorLow.type = 'sawtooth';
    rotorLow.frequency.value = A.rotor.baseFreq;

    const rotorLP = ctx.createBiquadFilter();
    rotorLP.type = 'lowpass';
    rotorLP.frequency.value = A.rotor.lowpassFreq;
    rotorLP.Q.value = 1.2;

    rotorChop = ctx.createOscillator();
    rotorChop.type = 'sine';
    rotorChop.frequency.value = A.rotor.chopBaseFreq;

    const chopDepth = ctx.createGain();
    chopDepth.gain.value = 0.35;

    rotorGain = ctx.createGain();
    rotorGain.gain.value = A.rotor.baseGain;

    rotorChop.connect(chopDepth);
    chopDepth.connect(rotorGain.gain);
    rotorLow.connect(rotorLP);
    rotorLP.connect(rotorGain);
    rotorGain.connect(master);

    // 2. Turbine whine
    turbineOsc = ctx.createOscillator();
    turbineOsc.type = 'triangle';
    turbineOsc.frequency.value = A.rotor.turbineBaseFreq;

    const turbineBP = ctx.createBiquadFilter();
    turbineBP.type = 'bandpass';
    turbineBP.frequency.value = 720;
    turbineBP.Q.value = A.rotor.turbineQ;

    turbineGain = ctx.createGain();
    turbineGain.gain.value = A.rotor.turbineBaseGain;

    turbineOsc.connect(turbineBP);
    turbineBP.connect(turbineGain);
    turbineGain.connect(master);

    // 3. Harbour waves
    const waveSrc = ctx.createBufferSource();
    waveSrc.buffer = noiseBuffer;
    waveSrc.loop = true;

    const waveLP = ctx.createBiquadFilter();
    waveLP.type = 'lowpass';
    waveLP.frequency.value = A.ambience.waveLowpassFreq;

    const swellLfo = ctx.createOscillator();
    swellLfo.type = 'sine';
    swellLfo.frequency.value = A.ambience.waveSwellFreq;

    const swellDepth = ctx.createGain();
    swellDepth.gain.value = A.ambience.waveSwellDepth;

    waveGain = ctx.createGain();
    waveGain.gain.value = A.ambience.waveBaseGain;

    swellLfo.connect(swellDepth);
    swellDepth.connect(waveGain.gain);
    waveSrc.connect(waveLP);
    waveLP.connect(waveGain);
    waveGain.connect(master);

    // 4. High-altitude wind
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;

    const windBP = ctx.createBiquadFilter();
    windBP.type = 'bandpass';
    windBP.frequency.value = A.ambience.windBandpassFreq;
    windBP.Q.value = A.ambience.windQ;

    windGain = ctx.createGain();
    windGain.gain.value = 0.0;

    windSrc.connect(windBP);
    windBP.connect(windGain);
    windGain.connect(master);

    rotorLow.start();
    rotorChop.start();
    turbineOsc.start();
    waveSrc.start();
    swellLfo.start();
    windSrc.start();

    synthReady = true;
    return true;
  }

  function unlock() {
    if (!initSynth()) return;
    started = true;

    const startGain = () => {
      if (!master || !ctx) return;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(enabled ? A.masterVolume : 0, ctx.currentTime, 0.08);
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(startGain).catch(() => {});
    } else {
      startGain();
    }
  }

  function setEnabled(on) {
    enabled = on;
    if (!ctx || !master) return;
    if (on && ctx.state === 'suspended') ctx.resume().catch(() => {});
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(enabled ? A.masterVolume : 0, ctx.currentTime, 0.08);
  }

  function update(telemetry, altitude, overWater) {
    if (!ctx || !synthReady || !enabled) return;

    const speedNorm = Math.min(Math.abs(telemetry.speed) / F.maxSpeed, 1);
    const altNorm = Math.min(Math.max((altitude - 4) / (F.maxAlt - 4), 0), 1);
    const now = ctx.currentTime;

    const rotorFreq = A.rotor.baseFreq + speedNorm * A.rotor.speedFreqGain + altNorm * A.rotor.altFreqGain;
    const chopFreq = A.rotor.chopBaseFreq + speedNorm * A.rotor.chopSpeedGain;

    rotorLow.frequency.setTargetAtTime(rotorFreq, now, 0.12);
    rotorChop.frequency.setTargetAtTime(chopFreq, now, 0.12);
    turbineOsc.frequency.setTargetAtTime(A.rotor.turbineBaseFreq + speedNorm * A.rotor.turbineSpeedGain, now, 0.15);
    turbineGain.gain.setTargetAtTime(A.rotor.turbineBaseGain + speedNorm * A.rotor.turbineSpeedGain, now, 0.15);
    rotorGain.gain.setTargetAtTime(A.rotor.baseGain + speedNorm * A.rotor.speedGain, now, 0.15);

    windGain.gain.setTargetAtTime(altNorm * A.ambience.windMaxGain, now, 0.3);
    waveGain.gain.setTargetAtTime(overWater ? A.ambience.waveWaterGain : A.ambience.waveLandGain, now, 0.4);
  }

  return { unlock, setEnabled, update, isEnabled: () => enabled };
}