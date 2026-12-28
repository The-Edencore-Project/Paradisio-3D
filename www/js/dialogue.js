import { COCKPIT } from './cockpit.js';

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

export function createDialogue(heli, crowd, traffic, sessionSeed) {
  const D = COCKPIT.dialogue;
  const noop = { update: () => {} };

  if (!D || !D.enabled || !heli) return noop;

  if (!document.getElementById('paradisio-dialogue-style')) {
    const style = document.createElement('style');
    style.id = 'paradisio-dialogue-style';
    style.textContent = `
      #paradisio-dialogue {
        position: fixed;
        left: 50%;
        bottom: 118px;
        transform: translateX(-50%) translateY(8px);
        z-index: 40;
        max-width: 82vw;
        padding: 8px 14px;
        border-radius: 10px;
        background: rgba(8, 12, 26, 0.86);
        border: 1px solid rgba(56, 189, 248, 0.45);
        color: #e6f3ff;
        font-family: system-ui, sans-serif;
        font-size: 0.82rem;
        line-height: 1.35;
        letter-spacing: 0.2px;
        text-align: center;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.35s ease, transform 0.35s ease;
      }
      #paradisio-dialogue.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      #paradisio-dialogue .speaker {
        font-weight: 800;
        font-size: 0.66rem;
        letter-spacing: 1.2px;
        color: #ffd166;
        margin-right: 8px;
      }
      #paradisio-dialogue.copilot .speaker {
        color: #7ce8df;
      }
    `;
    document.head.appendChild(style);
  }

  let box = document.getElementById('paradisio-dialogue');
  if (!box) {
    box = document.createElement('div');
    box.id = 'paradisio-dialogue';
    document.body.appendChild(box);
  }

  const rand = mulberry32((((sessionSeed ?? 0) ^ 0xc2b2ae35) >>> 0));

  const suspicious = crowd?.suspiciousPeople || [];
  const wanted = traffic?.wantedCars || [];

  const triggeredPeople = new Set();
  const triggeredCars = new Set();

  let busyUntil = 0;
  let hideTimer = null;
  let replyTimer = null;
  let voicesReady = false;

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        voicesReady = true;
      });
    } catch (_) {}
  }

  function setLine(who, text) {
    box.classList.toggle('copilot', who !== D.responder);
    box.innerHTML = '';
    const sp = document.createElement('span');
    sp.className = 'speaker';
    sp.textContent = who + ':';
    const tx = document.createElement('span');
    tx.textContent = ' ' + text;
    box.appendChild(sp);
    box.appendChild(tx);
    box.classList.add('show');

    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      box.classList.remove('show');
    }, D.hudDurationMs);
  }

  async function speak(text) {
    if (!D.voice || !D.voice.enabled) return;

    // Native Capacitor TTS (Android WebView often lacks Web Speech)
    try {
      const cap = window.Capacitor;
      const tts = cap && cap.Plugins && cap.Plugins.TextToSpeech;
      if (tts) {
        await tts.stop();
        await tts.speak({
          text,
          lang: D.voice.lang || 'en-GB',
          rate: D.voice.rate ?? 1,
          pitch: D.voice.pitch ?? 1,
          volume: 1.0,
          category: 'ambient',
          queue: false
        });
        return;
      }
    } catch (_) {}

    // Web fallback
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = D.voice.rate ?? 1;
      u.pitch = D.voice.pitch ?? 1;
      u.lang = D.voice.lang || 'en-GB';
      u.volume = 1;
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length) {
        const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith('en')) || voices[0];
        u.voice = v;
      }
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function trigger(pool) {
    if (!pool || pool.length === 0) return;
    const line = pool[(rand() * pool.length) | 0];

    setLine(D.speaker, line.line);
    speak(line.line);

    if (replyTimer) clearTimeout(replyTimer);
    replyTimer = setTimeout(() => {
      setLine(D.responder, line.reply);
      speak(line.reply);
    }, D.replyDelayMs);
  }

  function update(now) {
    if (now < busyUntil) return;

    const alt = heli.group.position.y;
    if (alt > D.triggerMaxAlt) return;

    const hx = heli.group.position.x;
    const hz = heli.group.position.z;

    for (let i = 0; i < suspicious.length; i++) {
      if (triggeredPeople.has(i)) continue;
      const p = suspicious[i];
      const d = Math.hypot(p.x - hx, p.z - hz);
      if (d <= D.triggerRadius) {
        triggeredPeople.add(i);
        trigger(D.personPool);
        busyUntil = now + D.hudDurationMs + D.busyCooldownMs;
        return;
      }
    }

    for (let i = 0; i < wanted.length; i++) {
      if (triggeredCars.has(i)) continue;
      const c = wanted[i];
      const d = Math.hypot(c.x - hx, c.z - hz);
      if (d <= D.triggerRadius) {
        triggeredCars.add(i);
        trigger(D.carPool);
        busyUntil = now + D.hudDurationMs + D.busyCooldownMs;
        return;
      }
    }
  }

  return { update };
}