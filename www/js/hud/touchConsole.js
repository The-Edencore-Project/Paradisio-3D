// Paradisio-3D — Garden City preview touch console.
// Left:  DIRECTION pad — thumb anywhere on the pad = go forwards; slide out from the centre to
//        steer (left/right) and climb/descend (up/down). Releasing the pad lets go.
// Right: curved SPEED slider — sticky (stays where you leave it). The arc is a circle centred on
//        the bottom-right corner, so it follows the natural pivot of the thumb. The knob is only
//        a handle: it never fires. MG / RKT / BMB are three separate buttons in the corner pocket
//        (MG is the big one; RKT and BMB are placeholders until combat lands on the island).

const STYLE_ID = 'touch-console-style';

const BOX = 210;            // slider box, px at scale 1
const DEADZONE = 0.18;

// Slider arc: circle around the bottom-right pivot (thumb base near the corner).
const PIVOT = { x: 210, y: 212 };
const ARC_R = 172;
const ARC_A0 = (9 * Math.PI) / 180;    // slow end — bottom-left
const ARC_A1 = (82 * Math.PI) / 180;   // fast end — top-right
const ARC = 'M 40.1 185.1 A 172 172 0 0 1 186.1 41.7';

function arcPoint(t) {
  const a = ARC_A0 + (ARC_A1 - ARC_A0) * t;
  return { x: PIVOT.x - ARC_R * Math.cos(a), y: PIVOT.y - ARC_R * Math.sin(a) };
}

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

    #tcSlider {
      position: fixed;
      right: 12px;
      bottom: 10px;
      width: 210px;
      height: 210px;
      z-index: 45;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-tap-highlight-color: transparent;
    }
    .tc-track {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
      pointer-events: none;
      filter: drop-shadow(0 0 7px rgba(60, 255, 160, 0.45));
    }
    .tc-arc-glow { fill: none; stroke: rgba(77, 255, 166, 0.22); stroke-width: 20; stroke-linecap: round; }
    .tc-arc { fill: none; stroke: #4dffa6; stroke-width: 8; stroke-linecap: round; }
    .tc-arc-inner { fill: none; stroke: #07130f; stroke-width: 3.5; stroke-linecap: round; }
    .tc-arc-hit { fill: none; stroke: transparent; stroke-width: 58; stroke-linecap: round; pointer-events: stroke; cursor: pointer; }
    .tc-label { font: 700 10px ui-monospace, Menlo, monospace; letter-spacing: 2px; fill: rgba(125, 255, 196, 0.75); }
    .tc-knob {
      position: absolute;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      background: radial-gradient(circle at 35% 30%, #eafff5, #6dffc0 62%, #1fae7a 100%);
      border: 1.5px solid rgba(220, 255, 240, 0.9);
      box-shadow: 0 0 16px rgba(77, 255, 166, 0.55), inset 0 -4px 10px rgba(0, 70, 45, 0.45);
      box-sizing: border-box;
      touch-action: none;
      transition: box-shadow 70ms linear, filter 70ms linear;
    }
    .tc-knob::after {
      content: '';
      position: absolute;
      left: 50%;
      top: 50%;
      width: 14px;
      height: 14px;
      margin: -7px 0 0 -7px;
      border-radius: 50%;
      background: rgba(6, 40, 30, 0.55);
    }
    .tc-knob.grab {
      filter: brightness(1.15);
      box-shadow: 0 0 26px rgba(77, 255, 166, 0.85), inset 0 -4px 10px rgba(0, 70, 45, 0.45);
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
      right: 6px;
      bottom: 58px;
      width: 64px;
      height: 64px;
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
    .tc-rocket { right: 4px; bottom: 6px; width: 46px; height: 46px; font-size: 10px; }
    .tc-bomb { right: 56px; bottom: 4px; width: 38px; height: 38px; font-size: 9px; }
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
      #tcSlider { transform: scale(0.86); transform-origin: right bottom; }
    }
    @media (max-height: 430px) {
      #tcPad { transform: scale(0.72); }
      #tcSlider { transform: scale(0.72); }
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

// Nearest sample on the arc → value 0..1.
export function nearestOnPath(points, x, y) {
  let best = 0, bestD = Infinity;
  for (let i = 0; i < points.length; i++) {
    const d = (points[i].x - x) ** 2 + (points[i].y - y) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  return best / (points.length - 1);
}

export function createTouchConsole({ controls }) {
  ensureStyle();
  const state = controls.state;
  state.steer = 0;
  state.climb = 0;
  state.flyHold = false;
  state.throttle = state.throttle || 0;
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

  // ---------------- speed slider + weapon buttons ----------------
  const slider = document.createElement('div');
  slider.id = 'tcSlider';
  slider.innerHTML = `
    <svg class="tc-track" viewBox="0 0 210 210" aria-hidden="true">
      <path class="tc-arc-glow" d="${ARC}"/>
      <path class="tc-arc" d="${ARC}"/>
      <path class="tc-arc-inner" d="${ARC}"/>
      <path class="tc-arc-hit" d="${ARC}"/>
      <text class="tc-label" x="8" y="22">SPEED</text>
    </svg>
    <div class="tc-knob"></div>
    <button class="tc-weapon tc-mg" type="button"><span>MG</span></button>
    <button class="tc-weapon tc-rocket" type="button"><span>RKT</span></button>
    <button class="tc-weapon tc-bomb" type="button"><span>BMB</span></button>
    <div class="tc-msg"></div>`;
  document.body.appendChild(slider);

  const hitPath = slider.querySelector('.tc-arc-hit');
  const knob = slider.querySelector('.tc-knob');
  const msg = slider.querySelector('.tc-msg');

  // sample the arc so pointer positions map to 0..1
  const N = 48;
  const arcPts = [];
  try {
    const total = hitPath.getTotalLength();
    for (let i = 0; i <= N; i++) {
      const p = hitPath.getPointAtLength((total * i) / N);
      arcPts.push({ x: p.x, y: p.y });
    }
  } catch (_) {
    // fallback: analytic circle (only used in tests without SVG geometry)
    for (let i = 0; i <= N; i++) arcPts.push(arcPoint(i / N));
  }

  let throttle = Math.max(0, Math.min(1, state.throttle || 0));

  function setThrottle(v) {
    throttle = Math.max(0, Math.min(1, v));
    state.throttle = throttle;
    const idx = throttle * N;
    const i0 = Math.floor(idx), i1 = Math.min(N, i0 + 1), f = idx - i0;
    const p0 = arcPts[i0], p1 = arcPts[i1];
    knob.style.left = (p0.x + (p1.x - p0.x) * f).toFixed(1) + 'px';
    knob.style.top = (p0.y + (p1.y - p0.y) * f).toFixed(1) + 'px';
  }
  setThrottle(throttle);

  // --- slider: pure speed control, never fires ---
  let sliderPointer = null, knobDrag = false, moved = false, startX = 0, startY = 0;

  function pointerValue(e) {
    const r = slider.getBoundingClientRect();
    const s = r.width / BOX;          // container may be CSS-scaled on short screens
    return nearestOnPath(arcPts, (e.clientX - r.left) / s, (e.clientY - r.top) / s);
  }

  function onSliderDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest && e.target.closest('.tc-weapon')) return;
    const onKnob = !!(e.target.closest && e.target.closest('.tc-knob'));
    const onTrack = e.target === hitPath;
    if (!onKnob && !onTrack) return;
    e.preventDefault();
    e.stopPropagation();
    if (sliderPointer !== null) return;
    sliderPointer = e.pointerId;
    knobDrag = onKnob;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    try { slider.setPointerCapture(e.pointerId); } catch (_) {}
    knob.classList.add('grab');
    if (!onKnob) setThrottle(pointerValue(e));
  }

  function onSliderMove(e) {
    if (e.pointerId !== sliderPointer) return;
    if (knobDrag && !moved) {
      if (Math.hypot(e.clientX - startX, e.clientY - startY) < 9) return;
      moved = true;
    }
    if (!knobDrag || moved) setThrottle(pointerValue(e));
  }

  function endSlider(e) {
    if (e.pointerId !== sliderPointer) return;
    sliderPointer = null;
    knobDrag = false;
    knob.classList.remove('grab');
  }

  slider.addEventListener('pointerdown', onSliderDown);
  slider.addEventListener('pointermove', onSliderMove);
  slider.addEventListener('pointerup', endSlider);
  slider.addEventListener('pointercancel', endSlider);
  slider.addEventListener('lostpointercapture', endSlider);

  // --- weapons: three separate buttons ---
  const mgBtn = slider.querySelector('.tc-mg');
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
  slider.querySelectorAll('.tc-weapon:not(.tc-mg)').forEach((btn) => {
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
    slider,
    setThrottle,
    destroy() {
      state.firing = false;
      clearTimeout(msgTimer);
      pad.remove();
      slider.remove();
    }
  };
}
