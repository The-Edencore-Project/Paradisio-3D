www/js/flight/helicopterAudio.js
import { COCKPIT } from '../cockpit.js';

export function createHelicopterAudio() {
  const A = COCKPIT.audio;
  let ctx = null;
  let master = null;
  let enabled = false;
  let started = false;

  let rotorGain = null;
  let rotorLow = null;
  let rotorChop = null;
  let turbineOsc = null;
  let turbineGain = null;
  let waveGain = null;
  let windGain = null;
  let noiseBuffer = null;

  function makeNoiseBuffer(seconds = 2) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      // slightly pink-ish noise for natural ambience
      data[i] = (last + 0.02 * white) / 1.02;
      last = data[i];
      data[i] *= 3.2;
    }
    return buf;
  }

  function initSynth() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;

    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = A.masterVolume;
    master.connect(ctx.destination);

    noiseBuffer = makeNoiseBuffer(2.5);

    // --- 1. Rotor low thrum + blade chop ---
    rotorLow = ctx.createOscillator();
    rotorLow.type = 'sawtooth';
    rotorLow.frequency.value = 46;

    const rotorLP = ctx.createBiquadFilter();
    rotorLP.type = 'lowpass';
    rotorLP.frequency.value = 180;
    rotorLP.Q.value = 1.2;

    // Blade chop LFO (amplitude modulation ~ 7.5 Hz = 4-blade at 112 rpm feel)
    rotorChop = ctx.createOscillator();
    rotorChop.type = 'sine';
    rotorChop.frequency.value = 7.2;

    const chopDepth = ctx.createGain();
    chopDepth.gain.value = 0.35;

    rotorGain = ctx.createGain();
    rotorGain.gain.value = 0.22;

    rotorChop.connect(chopDepth);
    chopDepth.connect(rotorGain.gain);
    rotorLow.connect(rotorLP);
    rotorLP.connect(rotorGain);
    rotorGain.connect(master);

    // --- 2. Turbine whine (high, thin) ---
    turbineOsc = ctx.createOscillator();
    turbineOsc.type = 'triangle';
    turbineOsc.frequency.value = 620;

    const turbineBP = ctx.createBiquadFilter();
    turbineBP.type = 'bandpass';
    turbineBP.frequency.value = 720;
    turbineBP.Q.value = 4.0;

    turbineGain = ctx.createGain();
    turbineGain.gain.value = 0.035;

    turbineOsc.connect(turbineBP);
    turbineBP.connect(turbineGain);
    turbineGain.connect(master);

    // --- 3. Harbour waves (filtered noise, slow swell) ---
    const waveSrc = ctx.createBufferSource();
    waveSrc.buffer = noiseBuffer;
    waveSrc.loop = true;

    const waveLP = ctx.createBiquadFilter();
    waveLP.type = 'lowpass';
    waveLP.frequency.value = 420;

    const swellLfo = ctx.createOscillator();
    swellLfo.type = 'sine';
    swellLfo.frequency.value = 0.14;

    const swellDepth = ctx.createGain();
    swellDepth.gain.value = 0.14;

    waveGain = ctx.createGain();
    waveGain.gain.value = 0.09;

    swellLfo.connect(swellDepth);
    swellDepth.connect(waveGain.gain);
    waveSrc.connect(waveLP);
    waveLP.connect(waveGain);
    waveGain.connect(master);

    // --- 4. High-altitude wind ---
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;

    const windBP = ctx.createBiquadFilter();
    windBP.type = 'bandpass';
    windBP.frequency.value = 380;
    windBP.Q.value = 0.8;

    windGain = ctx.createGain();
    windGain.gain.value = 0.0;

    windSrc.connect(windBP);
    windBP.connect(windGain);
    windGain.connect(master);

    // start all
    rotorLow.start();
    rotorChop.start();
    turbineOsc.start();
    waveSrc.start();
    swellLfo.start();
    windSrc.start();

    return true;
  }

  function unlock() {
    if (started) return;
    if (!ctx && !initSynth()) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        started = true;
        enabled = true;
      }).catch(() => {});
    } else {
      started = true;
      enabled = true;
    }
  }

  function setEnabled(on) {
    enabled = on;
    if (!ctx || !master) return;
    master.gain.setTargetAtTime(on ? A.masterVolume : 0, ctx.currentTime, 0.08);
    if (on && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function update(telemetry, altitude, overWater) {
    if (!ctx || !enabled || !started) return;

    const speedNorm = Math.min(Math.abs(telemetry.speed) / COCKPIT.flight.maxSpeed, 1);
    const altNorm = Math.min(Math.max((altitude - 4) / (COCKPIT.flight.maxAlt - 4), 0), 1);

    const now = ctx.currentTime;
    // Rotor pitch & chop rate increase with throttle
    const rotorFreq = 42 + speedNorm * 26 + altNorm * 6;
    const chopFreq = 6.4 + speedNorm * 3.4;

    rotorLow.frequency.setTargetAtTime(rotorFreq, now, 0.12);
    rotorChop.frequency.setTargetAtTime(chopFreq, now, 0.12);
    turbineOsc.frequency.setTargetAtTime(580 + speedNorm * 260, now, 0.15);
    turbineGain.gain.setTargetAtTime(0.025 + speedNorm * 0.04, now, 0.15);
    rotorGain.gain.setTargetAtTime(0.18 + speedNorm * 0.1, now, 0.15);

    // Wind grows with altitude
    windGain.gain.setTargetAtTime(altNorm * 0.12, now, 0.3);

    // Waves stronger over water, fade over land
    const targetWave = overWater ? 0.11 : 0.025;
    waveGain.gain.setTargetAtTime(targetWave, now, 0.4);
  }

  function playOneShot(kind) {
    if (!ctx || !enabled || !started) return;
    const now = ctx.currentTime;

    if (kind === 'bomb' || kind === 'rocket') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(kind === 'rocket' ? 420 : 180, now);
      o.frequency.exponentialRampToValueAtTime(kind === 'rocket' ? 140 : 55, now + 0.22);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      o.connect(g);
      g.connect(master);
      o.start(now);
      o.stop(now + 0.26);
    } else if (kind === 'explosion') {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(900, now);
      lp.frequency.exponentialRampToValueAtTime(120, now + 0.55);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      src.connect(lp);
      lp.connect(g);
      g.connect(master);
      src.start(now);
      src.stop(now + 0.62);
    } else if (kind === 'hit') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(160, now);
      o.frequency.exponentialRampToValueAtTime(60, now + 0.12);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      o.connect(g);
      g.connect(master);
      o.start(now);
      o.stop(now + 0.15);
    }
  }

  return { unlock, setEnabled, update, playOneShot, isEnabled: () => enabled };
}