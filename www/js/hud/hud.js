import { COCKPIT } from '../cockpit.js';

// Pilot HUD: airspeed tape, altitude tape, heading ribbon, centre reticle.
// Pure DOM and CSS — thin glowing hairlines drawn over the canopy, no shaders.

const STYLE_ID = 'phud-style';

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .phud {
      position: fixed;
      z-index: 42;
      pointer-events: none;
      font-family: ui-monospace, "SF Mono", Menlo, monospace;
      color: rgba(125, 255, 196, 0.80);
      text-shadow: 0 0 6px rgba(60, 230, 160, 0.42);
      user-select: none;
    }

    /* ---------- tapes ---------- */
    .phud-tape {
      top: 50%;
      height: 300px;
      width: 74px;
      transform: translateY(-50%);
      overflow: hidden;
      -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%);
      mask-image: linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%);
}
    .phud-tape.speed { left: 6px; }
    .phud-tape.alt { right: 6px; text-align: right; }

    .phud-tick {
      position: absolute;
      left: 0;
      right: 0;
      height: 12px;
      line-height: 12px;
      font-size: 10px;
      letter-spacing: 0.5px;
      opacity: 0.55;
    }
    .phud-tape.alt .phud-tick { text-align: right; }

    .phud-tick::after {
      content: '';
      position: absolute;
      top: 6px;
      width: 5px;
      border-top: 1px solid currentColor;
      opacity: 0.5;
    }
    .phud-tape.speed .phud-tick::after { right: 0; }
    .phud-tape.alt .phud-tick::after { left: 0; }

    .phud-readout {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 1px;
      padding: 0 3px;
      border: 1px solid rgba(125, 255, 196, 0.42);
      background: rgba(4, 20, 16, 0.5);
    }
    .phud-tape.speed .phud-readout { left: 2px; }
    .phud-tape.alt .phud-readout { right: 2px; }
    .phud-unit {
      position: absolute;
      top: 50%;
      margin-top: 12px;
      font-size: 9px;
      letter-spacing: 1.4px;
      opacity: 0.8;
    }
    .phud-tape.speed .phud-unit { left: 6px; }
    .phud-tape.alt .phud-unit { right: 6px; }

    /* ---------- heading ribbon ---------- */
    .phud-head {
      top: 92px;
      left: 50%;
      transform: translateX(-50%);
      width: 250px;
      height: 30px;
      overflow: hidden;
      -webkit-mask-image: linear-gradient(to right, transparent 0%, black 16%, black 84%, transparent 100%);
      mask-image: linear-gradient(to right, transparent 0%, black 16%, black 84%, transparent 100%);
    }
    .phud-htick {
      position: absolute;
      top: 0;
      width: 40px;
      margin-left: -20px;
      text-align: center;
      font-size: 10px;
      letter-spacing: 0.5px;
      opacity: 0.6;
    }
    .phud-htick b { display: block; font-weight: 700; }
    .phud-htick i {
      display: block;
      width: 1px;
      height: 4px;
      margin: 2px auto 0;
background: currentColor;
      opacity: 0.55;
    }
    .phud-head-caret {
      position: absolute;
      left: 50%;
      bottom: 0;
      width: 1px;
      height: 7px;
      background: #c6ff4d;
      box-shadow: 0 0 6px rgba(170, 255, 70, 0.75);
    }
    .phud-head-readout {
      position: absolute;
      left: 50%;
      top: 14px;
      transform: translateX(-50%);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 1.5px;
      color: #c6ff4d;
      text-shadow: 0 0 6px rgba(160, 255, 60, 0.45);
    }

    /* ---------- reticle ---------- */
    .phud-reticle {
      left: 50%;
      top: 50%;
      width: 130px;
      height: 130px;
      transform: translate(-50%, -50%);
      opacity: 0.5;
    }
    .phud-reticle .dot {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 2px;
      height: 2px;
      margin: -1px 0 0 -1px;
      background: currentColor;
      border-radius: 50%;
    }
    .phud-reticle .bar {
      position: absolute;
background: currentColor;
      opacity: 0.65;
    }
    .phud-reticle .b-l, .phud-reticle .b-r { top: 50%; height: 1px; width: 26px; }
    .phud-reticle .b-l { left: 0; }
    .phud-reticle .b-r { right: 0; }
    .phud-reticle .b-t, .phud-reticle .b-b { left: 50%; width: 1px; height: 16px; }
    .phud-reticle .b-t { top: 0; }
    .phud-reticle .b-b { bottom: 0; }
    .phud-reticle .ring {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 22px;
      height: 22px;
      margin: -11px 0 0 -11px;
      border: 1px solid currentColor;
      border-radius: 50%;
      opacity: 0.45;
    }
  `;
  document.head.appendChild(style);
}

function makeTicks(count, className) {
  const nodes = [];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = className;
    document.body.appendChild(el);
    nodes.push(el);
  }
  return nodes;
}

export function createHud({ heli }) {
  const H = (COCKPIT.hud) || {};
  if (H.enabled === false) return { update: () => {} };
ensureStyle();

  // the old numeric flight readout is replaced by the tapes
  const legacy = document.getElementById('flightHud');
  if (legacy) legacy.style.display = 'none';

  // ---------- tapes ----------
  function buildTape(side, unit, cls) {
    const box = document.createElement('div');
    box.className = 'phud phud-tape ' + cls;
    document.body.appendChild(box);

    const ticks = [];
    for (let i = 0; i < 11; i++) {
      const el = document.createElement('div');
      el.className = 'phud-tick';
      box.appendChild(el);
      ticks.push(el);
    }

    const readout = document.createElement('div');
    readout.className = 'phud-readout';
    box.appendChild(readout);

    const unitEl = document.createElement('div');
    unitEl.className = 'phud-unit';
    unitEl.textContent = unit;
    box.appendChild(unitEl);

    return { box, ticks, readout, last: null };
  }

  const speedTape = buildTape('left', 'MPH', 'speed');
  const altTape = buildTape('right', 'M', 'alt');
// ---------- heading ----------
  const head = document.createElement('div');
  head.className = 'phud phud-head';
  document.body.appendChild(head);

  const hTicks = [];
  for (let i = 0; i < 9; i++) {
    const el = document.createElement('div');
    el.className = 'phud-htick';
    el.innerHTML = '<b></b><i></i>';
    head.appendChild(el);
    hTicks.push(el);
  }

  const hCaret = document.createElement('div');
  hCaret.className = 'phud-head-caret';
  head.appendChild(hCaret);

  const hReadout = document.createElement('div');
  hReadout.className = 'phud-head-readout';
  head.appendChild(hReadout);

  // ---------- reticle ----------
  const reticle = document.createElement('div');
  reticle.className = 'phud phud-reticle';
  reticle.innerHTML =
    '<div class="bar b-l"></div><div class="bar b-r"></div>' +
    '<div class="bar b-t"></div><div class="bar b-b"></div>' +
    '<div class="ring"></div><div class="dot"></div>';
  document.body.appendChild(reticle);

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function updateTape(tape, value, opts) {
    const span = opts.span;         // units visible across the tape
    const step = opts.step;         // units between ticks
    const pxPerUnit = tape.box.clientHeight / span;

    const centre = value;
    const first = Math.floor((centre - span / 2) / step) * step;

    for (let i = 0; i < tape.ticks.length; i++) {
      const unitValue = first + i * step;
      const y = tape.box.clientHeight / 2 + (centre - unitValue) * pxPerUnit;
      const el = tape.ticks[i];
      if (opts.floor !== undefined && unitValue < opts.floor) {
        el.style.display = 'none';
        continue;
      }
      if (y < -14 || y > tape.box.clientHeight + 14) {
        el.style.display = 'none';
        continue;
      }
      el.style.display = 'block';
      el.style.top = (y - 6) + 'px';
      el.textContent = String(Math.round(unitValue));
    }

    const shown = Math.round(value);
    if (tape.last !== shown) {
      tape.last = shown;
      tape.readout.textContent = String(shown);
}
  }

  function updateHeading(deg) {
    const d = ((deg % 360) + 360) % 360;
    const pxPerDeg = head.clientWidth / 90;   // 90 degrees visible
    const half = head.clientWidth / 2;

    for (let i = 0; i < hTicks.length; i++) {
      const offset = (i - (hTicks.length - 1) / 2) * 30;
      const rel = (((offset - d) % 360) + 540) % 360 - 180;
      const x = half + rel * pxPerDeg;
      const el = hTicks[i];
      el.style.left = x + 'px';
      el.style.display = (x < -30 || x > head.clientWidth + 30) ? 'none' : 'block';
      const label = (((offset % 360) + 360) % 360);
      el.firstChild.textContent = label === 0 ? 'N' : (label === 90 ? 'E' : (label === 180 ? 'S' : (label === 270 ? 'W' : String(label))));
    }

    const shown = String(Math.round(d)).padStart(3, '0');
    if (hReadout.textContent !== shown) hReadout.textContent = shown;
  }

  function update() {
    const t = heli.getTelemetry ? heli.getTelemetry() : null;
    if (!t) return;

    const mph = t.speed * 2.23694;
    updateTape(speedTape, mph, { span: 400, step: 50, floor: 0 });   // G19b: 1000 mph tape
    updateTape(altTape, t.altitude, { span: 400, step: 50 });

    const yaw = heli.group.rotation.y;
    updateHeading(-yaw * 180 / Math.PI);
  }

  update();

  return { update };
}
