// Paradisio-3D — touch console (P3 rework).
// Left:  DIRECTION pad — thumb anywhere on the pad = go (automatic throttle: holding the pad
//        accelerates towards top speed; sliding up/down climbs/descends, left/right steers).
//        Releasing the pad brakes back to a hover; pulling it down (descend) brakes too, so you
//        can settle onto a helipad. There is NO manual speed control any more — the old curved
//        SPEED slider ("the speed banana") is gone.
// Right: the three weapon buttons only — MG (big), RKT and BMB (placeholders until combat lands).

const STYLE_ID = 'touch-console-style';

const DEADZONE = 0.18;

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    #tcPad {
      position: fixed;
      left: 16px;
      bottom: 14px;
      width: 184px;
      height: 184px;
      z-index: 45;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    .tc-ring {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
      pointer-events: none;
      filter: drop-shadow(0 0 6px rgba(60, 255, 160, 0.35));
    }
    .tc-ring-outer { fill: rgba(6, 20, 18, 0.35); stroke: #4dffa6; stroke-width: 2.2; }
    .tc-arrow { fill: rgba(77, 255, 166, 0.55); transition: fill 80ms linear; }
    .tc-arrow.on { fill: #f2fff8; }
    .tc-go {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 84px;
      height: 84px;
      margin: -42px 0 0 -42px;
      border-radius: 50%;
      border: 2px solid rgba(77, 255, 166, 0.85);
      background: rgba(8, 26, 22, 0.55);
      color: rgba(190, 255, 226, 0.85);
      font: 700 13px/1 ui-monospace, "SF Mono", Menlo, monospace;
      letter-spacing: 2px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      pointer-events: none;
      transition: background 80ms linear, box-shadow 80ms linear, color 80ms linear;
    }
    .tc-go.on {
      background: rgba(77, 255, 166, 0.30);
      color: #ffffff;
      box-shadow: 0 0 22px rgba(77, 255, 166, 0.55), inset 0 0 14px rgba(77, 255, 166, 0.35);
    }
    .tc-thumb {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 44px;
      height: 44px;
      margin: -22px 0 0 -22px;
      border-radius: 50%;
      border: 1px solid rgba(190, 255, 226, 0.55);
      background: rgba(77, 255, 166, 0.16);
      box-shadow: 0 0 14px rgba(77, 255, 166, 0.35);
      opacity: 0;
      pointer-events: none;
      transition: opacity 90ms linear;
    }

    #tcGuns {
      position: fixed;
      right: 10px;
      bottom: 10px;
      width: 136px;
      height: 136px;
      z-index: 45;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    .tc-weapon {
      position: absolute;
      border-radius: 50%;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      font: 800 11px/1 ui-monospace, Menlo, monospace;
      letter-spacing: 1px;
      color: rgba(236, 255, 214, 0.9);
      background: radial-gradient(circle at 35% 30%, rgba(170, 255, 100, 0.5), rgba(40, 110, 30, 0.55) 70%);
      border: 1.5px solid rgba(200, 255, 150, 0.45);
      box-shadow: 0 0 10px rgba(150, 255, 90, 0.28);
      opacity: 0.66;
      padding: 0;
      touch-action: none;
      -webkit-tap-highlight-color: transparent;
    }
    .tc-mg {
      right: 0;
      bottom: 44px;
      width: 66px;
      height: 66px;
      font-size: 14px;
      letter-spacing: 1.5px;
      color: #0c2204;
      opacity: 1;
      background: radial-gradient(circle at 35% 30%, #dcff96, #a8ff4f 62%, #47b23c 100%);
      border: 1.5px solid rgba(238, 255, 210, 0.9);
      box-shadow: 0 0 16px rgba(160, 255, 80, 0.5), inset 0 -4px 10px rgba(20, 70, 10, 0.45);
    }
    .tc-mg.firing {
      filter: brightness(1.3);
      box-shadow: 0 0 30px rgba(200, 255, 120, 1), inset 0 -4px 10px rgba(20, 70, 10, 0.45);
    }
    .tc-rocket { right: 4px; bottom: 0; width: 46px; height: 46px; font-size: 10px; }
    .tc-bomb { right: 60px; bottom: 2px; width: 40px; height: 40px; font-size: 9px; }
    .tc-weapon.press { animation: tc-pop 260ms ease-out; opacity: 0.95; }
    @keyframes tc-pop { 0% { transform: scale(0.9); } 45% { transform: scale(1.1); } 100% { transform: scale(1); } }
    .tc-msg {
      position: absolute;
      right: 6px;
      top: -14px;
      font: 700 9px ui-monospace, Menlo, monospace;
      letter-spacing: 1.2px;
      color: rgba(215, 255, 170, 0.9);
      text-shadow: 0 0 6px rgba(150, 255, 90, 0.5);
      opacity: 0;
      transition: opacity 200ms linear;
      pointer-events: none;
      white-space: nowrap;
    }
    .tc-msg.on { opacity: 1; }

    @media (max-height: 560px) {
      #tcPad { transform: scale(0.86); transform-origin: left bottom; }
      #tcGuns { transform: scale(0.86); transform-origin: right bottom; }
    }
    @media (max-height: 430px) {
      #tcPad { transform: scale(0.72); }
      #tcGuns { transform: scale(0.72); }
    }
  `;
  document.head.appendChild(style);
}

// dx, dy in -1..1 (y down). Returns steer (+ = right) and climb (+ = up) with a dead zone.
export function padAxes(dx, dy, dz = DEADZONE) {
  const shape = (v) => {
    const a = Math.abs(v);
    return a <= dz ? 0 : Math.sign(v) * Math.min(1, (a - dz) / (1 - dz));
  };
  return { steer: shape(dx), climb: shape(-dy) };
}

export function createTouchConsole({ controls }) {
  ensureStyle();
  const state = controls.state;
  state.steer = 0;
  state.climb = 0;
  state.flyHold = false;
  state.throttle = 0;        // P3: no manual throttle — the pad drives speed automatically
  state.firing = false;
  state.touch = true;

  // the old six-button pad is replaced by this console
  const legacy = document.querySelector('.controls');
  if (legacy) legacy.style.display = 'none';

  // ---------------- direction pad ----------------
  const pad = document.createElement('div');
  pad.id = 'tcPad';
  let arrows = '';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const ux = Math.sin(a), uy = -Math.cos(a);
    const rx = Math.cos(a), ry = Math.sin(a);
    const tip = 72, base = 56, half = 7.5;
    const pt = (r, s) => `${(ux * r + rx * s).toFixed(1)},${(uy * r + ry * s).toFixed(1)}`;
    arrows += `<polygon class="tc-arrow" data-i="${i}" points="${pt(tip, 0)} ${pt(base, half)} ${pt(base, -half)}"/>`;
  }
  pad.innerHTML = `
    <svg class="tc-ring" viewBox="-100 -100 200 200" aria-hidden="true">
      <circle class="tc-ring-outer" cx="0" cy="0" r="92"/>
      ${arrows}
    </svg>
    <div class="tc-go"><span>GO</span></div>
    <div class="tc-thumb"></div>`;
  document.body.appendChild(pad);

  const goEl = pad.querySelector('.tc-go');
  const thumbEl = pad.querySelector('.tc-thumb');
  const arrowEls = Array.from(pad.querySelectorAll('.tc-arrow'));

  let padPointer = null;

  function applyPad(e) {
    const r = pad.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const R = r.width * 0.46;
    let dx = (e.clientX - cx) / R;
    let dy = (e.clientY - cy) / R;
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }

    const axes = padAxes(dx, dy);
    state.steer = axes.steer;
    state.climb = axes.climb;
    state.flyHold = true;

    thumbEl.style.left = (r.width / 2 + dx * R) + 'px';
    thumbEl.style.top = (r.height / 2 + dy * R) + 'px';
    thumbEl.style.opacity = '1';
    goEl.classList.add('on');

    arrowEls.forEach((el) => el.classList.remove('on'));
    if (Math.hypot(dx, dy) > DEADZONE) {
      const angle = Math.atan2(dx, -dy);
      const idx = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
      arrowEls[idx].classList.add('on');
    }
  }

  function releasePad() {
    padPointer = null;
    state.steer = 0;
    state.climb = 0;
    state.flyHold = false;
    thumbEl.style.opacity = '0';
    thumbEl.style.left = '50%';
    thumbEl.style.top = '50%';
    goEl.classList.remove('on');
    arrowEls.forEach((el) => el.classList.remove('on'));
  }

  pad.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    if (padPointer !== null) return;
    padPointer = e.pointerId;
    try { pad.setPointerCapture(e.pointerId); } catch (_) {}
    applyPad(e);
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== padPointer) return;
    e.preventDefault();
    applyPad(e);
  });
  pad.addEventListener('pointerup', (e) => {
    if (e.pointerId !== padPointer) return;
    releasePad();
  });
  pad.addEventListener('pointercancel', (e) => {
    if (e.pointerId !== padPointer) return;
    releasePad();
  });
  pad.addEventListener('lostpointercapture', (e) => {
    if (e.pointerId !== padPointer) return;
    releasePad();
  });

  // ---------------- weapons only (P3: the speed banana is gone) ----------------
  const guns = document.createElement('div');
  guns.id = 'tcGuns';
  guns.innerHTML = `
    <button class="tc-weapon tc-mg" type="button"><span>MG</span></button>
    <button class="tc-weapon tc-rocket" type="button"><span>RKT</span></button>
    <button class="tc-weapon tc-bomb" type="button"><span>BMB</span></button>
    <div class="tc-msg"></div>`;
  document.body.appendChild(guns);

  const msg = guns.querySelector('.tc-msg');

  // --- MG: hold to fire ---
  const mgBtn = guns.querySelector('.tc-mg');
  let mgPointer = null;

  function mgDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    if (mgPointer !== null) return;
    mgPointer = e.pointerId;
    try { mgBtn.setPointerCapture(e.pointerId); } catch (_) {}
    state.firing = true;
    mgBtn.classList.add('firing');
  }

  function mgUp(e) {
    if (e.pointerId !== mgPointer) return;
    mgPointer = null;
    state.firing = false;
    mgBtn.classList.remove('firing');
  }

  mgBtn.addEventListener('pointerdown', mgDown);
  mgBtn.addEventListener('pointerup', mgUp);
  mgBtn.addEventListener('pointercancel', mgUp);
  mgBtn.addEventListener('lostpointercapture', mgUp);
  mgBtn.addEventListener('contextmenu', (e) => e.preventDefault());

  let msgTimer = 0;
  function flashMsg(text) {
    msg.textContent = text;
    msg.classList.add('on');
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => msg.classList.remove('on'), 1400);
  }
  guns.querySelectorAll('.tc-weapon:not(.tc-mg)').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.remove('press');
      void btn.offsetWidth;
      btn.classList.add('press');
      flashMsg(btn.classList.contains('tc-rocket') ? 'ROCKET — NOT FITTED YET' : 'BOMB — NOT FITTED YET');
    });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  return {
    pad,
    guns,
    destroy() {
      state.firing = false;
      clearTimeout(msgTimer);
      pad.remove();
      guns.remove();
    }
  };
}
