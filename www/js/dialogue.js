import { COCKPIT } from './cockpit.js';

export function createDialogue(heli, targetPosition) {
  const D = COCKPIT.dialogue;
  const noop = { update: () => {}, triggered: () => false };

  if (!D || !D.enabled || !heli || !targetPosition) return noop;

  // Inject minimal HUD styling once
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

  let hasTriggered = false;
  let hideTimer = null;
  let replyTimer = null;
  let clearTimer = null;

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

  function speak(text) {
    if (!D.voice || !D.voice.enabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = D.voice.rate ?? 1;
      u.pitch = D.voice.pitch ?? 1;
      u.lang = D.voice.lang || 'en-GB';
      u.volume = 1;
      window.speechSynthesis.speak(u);
    } catch (_) {
      // fail silent
    }
  }

  function trigger() {
    if (hasTriggered) return;
    hasTriggered = true;

    setLine(D.speaker, D.line);
    speak(D.line);

    if (replyTimer) clearTimeout(replyTimer);
    replyTimer = setTimeout(() => {
      setLine(D.responder, D.reply);
      speak(D.reply);
    }, D.replyDelayMs);
  }

  function update() {
    if (hasTriggered) return;

    const hx = heli.group.position.x;
    const hz = heli.group.position.z;
    const dx = hx - targetPosition.x;
    const dz = hz - targetPosition.z;
    const dist = Math.hypot(dx, dz);

    if (dist <= D.triggerRadius) {
      trigger();
    }
  }

  return {
    update,
    triggered: () => hasTriggered
  };
}