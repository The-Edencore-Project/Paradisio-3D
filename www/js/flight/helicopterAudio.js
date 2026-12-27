import { AUDIO_CONFIG } from '../audioConfig.js';
import { COCKPIT } from '../cockpit.js';

export function createHelicopterAudio() {
  const A = AUDIO_CONFIG;
  const R = A.rotor;
  const E = A.engine;
  const AMB = A.ambience;
  const F = COCKPIT.flight;

  let ctx = null;
  let master = null;
  let enabled = A.enabledByDefault;
  let synthReady = false;

  let noiseBuffer = null;

  // Rotor thrum
  let rotorLow = null;
  let rotorChop = null;
  let rotorChopDepth = null;
  let rotorGain = null;

  // Blade slap (noise-based air whup)
  let bladeSlapSrc = null;
  let bladeSlapLfo = null;
  let bladeSlapDepth = null;
  let bladeSlapGain = null;

  // Engine rumble
  let rumbleOsc = null;
  let rumbleGain = null;

  // Dual detuned turbine
  let turbine1 = null;
  let turbine2 = null;
  let turbineFilter = null;
  let turbineGain = null;

  // Jet exhaust hiss
  let hissSrc = null;
  let hissGain = null;

  // Ambience
  let waveGain = null;
  let windGain = null;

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

    // ── Layer 1: Rotor thrum (low sawtooth + LFO chop)
    rotorLow = ctx.createOscillator();
    rotorLow.type = 'sawtooth';
    rotorLow.frequency.value = R.baseFreq;

    const rotorLP = ctx.createBiquadFilter();
    rotorLP.type = 'lowpass';
    rotorLP.frequency.value = R.lowpassFreq;
    rotorLP.Q.value = 1.2;

    rotorChop = ctx.createOscillator();
    rotorChop.type = 'sine';
    rotorChop.frequency.value = R.chopBaseFreq;

    rotorChopDepth = ctx.createGain();
    rotorChopDepth.gain.value = R.baseGain * 0.4;

    rotorGain = ctx.createGain();
    rotorGain.gain.value = R.baseGain * 0.6;

    rotorChop.connect(rotorChopDepth);
    rotorChopDepth.connect(rotorGain.gain);
    rotorLow.connect(rotorLP);
    rotorLP.connect(rotorGain);
    rotorGain.connect(master);

    // ── Layer 2: Blade slap (noise bandpass + LFO)
    bladeSlapSrc = ctx.createBufferSource();
    bladeSlapSrc.buffer = noiseBuffer;
    bladeSlapSrc.loop = true;

    const slapBP = ctx.createBiquadFilter();
    slapBP.type = 'bandpass';
    slapBP.frequency.value = E.bladeSlapNoiseFreq;
    slapBP.Q.value = E.bladeSlapNoiseQ;

    bladeSlapLfo = ctx.createOscillator();
    bladeSlapLfo.type = 'sine';
    bladeSlapLfo.frequency.value = E.bladeSlapBaseRate;

    bladeSlapDepth = ctx.createGain();
    bladeSlapDepth.gain.value = E.bladeSlapBaseGain * 0.4;

    bladeSlapGain = ctx.createGain();
    bladeSlapGain.gain.value = E.bladeSlapBaseGain * 0.6;

    bladeSlapLfo.connect(bladeSlapDepth);
    bladeSlapDepth.connect(bladeSlapGain.gain);
    bladeSlapSrc.connect(slapBP);
    slapBP.connect(bladeSlapGain);
    bladeSlapGain.connect(master);

    // ── Layer 3: Engine rumble
    rumbleOsc = ctx.createOscillator();
    rumbleOsc.type = 'sawtooth';
    rumbleOsc.frequency.value = E.rumbleBaseFreq;

    const rumbleLP = ctx.createBiquadFilter();
    rumbleLP.type = 'lowpass';
    rumbleLP.frequency.value = E.rumbleLowpassFreq;
    rumbleLP.Q.value = 1.0;

    rumbleGain = ctx.createGain();
    rumbleGain.gain.value = E.rumbleBaseGain;

    rumbleOsc.connect(rumbleLP);
    rumbleLP.connect(rumbleGain);
    rumbleGain.connect(master);

    // ── Layer 4: Dual detuned turbine whine
    turbine1 = ctx.createOscillator();
    turbine1.type = 'triangle';
    turbine1.frequency.value = E.turbine1BaseFreq;

    turbine2 = ctx.createOscillator();
    turbine2.type = 'triangle';
    turbine2.frequency.value = E.turbine2BaseFreq;

    turbineFilter = ctx.createBiquadFilter();
    turbineFilter.type = 'bandpass';
    turbineFilter.frequency.value = (E.turbine1BaseFreq + E.turbine2BaseFreq) * 0.5;
    turbineFilter.Q.value = E.turbineQ;

    turbineGain = ctx.createGain();
    turbineGain.gain.value = E.turbineBaseGain;

    turbine1.connect(turbineFilter);
    turbine2.connect(turbineFilter);
    turbineFilter.connect(turbineGain);
    turbineGain.connect(master);

    // ── Layer 5: Jet exhaust hiss
    hissSrc = ctx.createBufferSource();
    hissSrc.buffer = noiseBuffer;
    hissSrc.loop = true;

    const hissBP = ctx.createBiquadFilter();
    hissBP.type = 'bandpass';
    hissBP.frequency.value = E.hissBandpassFreq;
    hissBP.Q.value = E.hissQ;

    hissGain = ctx.createGain();
    hissGain.gain.value = E.hissBaseGain;

    hissSrc.connect(hissBP);
    hissBP.connect(hissGain);
    hissGain.connect(master);

    // ── Layer 6: Harbour waves (slow swell)
    const waveSrc = ctx.createBufferSource();
    waveSrc.buffer = noiseBuffer;
    waveSrc.loop = true;

    const waveLP = ctx.createBiquadFilter();
    waveLP.type = 'lowpass';
    waveLP.frequency.value = AMB.waveLowpassFreq;

    const swellLfo = ctx.createOscillator();
    swellLfo.type = 'sine';
    swellLfo.frequency.value = AMB.waveSwellFreq;

    const swellDepth = ctx.createGain();
    swellDepth.gain.value = AMB.waveSwellDepth;

    waveGain = ctx.createGain();
    waveGain.gain.value = AMB.waveBaseGain;

    swellLfo.connect(swellDepth);
    swellDepth.connect(waveGain.gain);
    waveSrc.connect(waveLP);
    waveLP.connect(waveGain);
    waveGain.connect(master);

    // ── Layer 7: High-altitude wind
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;

    const windBP = ctx.createBiquadFilter();
    windBP.type = 'bandpass';
    windBP.frequency.value = AMB.windBandpassFreq;
    windBP.Q.value = AMB.windQ;

    windGain = ctx.createGain();
    windGain.gain.value = 0.0;

    windSrc.connect(windBP);
    windBP.connect(windGain);
    windGain.connect(master);

    // Start everything
    rotorLow.start();
    rotorChop.start();
    bladeSlapSrc.start();
    bladeSlapLfo.start();
    rumbleOsc.start();
    turbine1.start();
    turbine2.start();
    hissSrc.start();
    waveSrc.start();
    swellLfo.start();
    windSrc.start();

    synthReady = true;
    return true;
  }

  function unlock() {
    if (!initSynth()) return;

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

    // Rotor thrum
    const rotorTarget = R.baseGain + speedNorm * R.speedGain;
    rotorLow.frequency.setTargetAtTime(
      R.baseFreq + speedNorm * R.speedFreqGain + altNorm * (R.altFreqGain || 0),
      now, 0.12
    );
    rotorChop.frequency.setTargetAtTime(R.chopBaseFreq + speedNorm * R.chopSpeedGain, now, 0.12);
    rotorGain.gain.setTargetAtTime(rotorTarget * 0.6, now, 0.15);
    rotorChopDepth.gain.setTargetAtTime(rotorTarget * 0.4, now, 0.15);

    // Blade slap
    const slapTarget = E.bladeSlapBaseGain + speedNorm * E.bladeSlapSpeedGain;
    bladeSlapLfo.frequency.setTargetAtTime(E.bladeSlapBaseRate + speedNorm * E.bladeSlapSpeedRate, now, 0.12);
    bladeSlapGain.gain.setTargetAtTime(slapTarget * 0.6, now, 0.15);
    bladeSlapDepth.gain.setTargetAtTime(slapTarget * 0.4, now, 0.15);

    // Engine rumble
    rumbleOsc.frequency.setTargetAtTime(E.rumbleBaseFreq + speedNorm * E.rumbleSpeedGain, now, 0.12);
    rumbleGain.gain.setTargetAtTime(E.rumbleBaseGain + speedNorm * E.rumbleSpeedGain, now, 0.15);

    // Dual turbine whine
    const t1 = E.turbine1BaseFreq + speedNorm * E.turbineSpeedGain;
    const t2 = E.turbine2BaseFreq + speedNorm * E.turbineSpeedGain;
    turbine1.frequency.setTargetAtTime(t1, now, 0.15);
    turbine2.frequency.setTargetAtTime(t2, now, 0.15);
    turbineFilter.frequency.setTargetAtTime((t1 + t2) * 0.5, now, 0.15);
    turbineGain.gain.setTargetAtTime(E.turbineBaseGain + speedNorm * E.turbineSpeedGain, now, 0.15);

    // Jet exhaust hiss
    hissGain.gain.setTargetAtTime(E.hissBaseGain + speedNorm * E.hissSpeedGain, now, 0.15);

    // Ambience
    windGain.gain.setTargetAtTime(altNorm * AMB.windMaxGain, now, 0.3);
    waveGain.gain.setTargetAtTime(overWater ? AMB.waveWaterGain : AMB.waveLandGain, now, 0.4);
  }

  return { unlock, setEnabled, update, isEnabled: () => enabled };
}
