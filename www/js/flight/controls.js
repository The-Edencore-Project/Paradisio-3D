const KEY_MAP = {
  arrowleft: 'left',
  a: 'left',
  arrowright: 'right',
  d: 'right',
  arrowup: 'forward',
  w: 'forward',
  arrowdown: 'backward',
  s: 'backward',
  ' ': 'up',
  shift: 'down'
};

export function createControls() {
  const state = {
    left: false,
    right: false,
    forward: false,
    backward: false,
    up: false,
    down: false
  };

  const buttons = {
    left: document.getElementById('btnLeft'),
    right: document.getElementById('btnRight'),
    forward: document.getElementById('btnForward'),
    backward: document.getElementById('btnBackward'),
    up: document.getElementById('btnUp'),
    down: document.getElementById('btnDown')
  };

  const set = (name, down) => {
    state[name] = down;
    const btn = buttons[name];
    if (btn) btn.classList.toggle('active', down);
  };

  Object.entries(buttons).forEach(([name, btn]) => {
    if (!btn) return;

    let pressed = false;

    const press = (e) => {
      e.preventDefault();
      pressed = true;
      set(name, true);
    };

    const release = (e) => {
      if (e) e.preventDefault();
      if (!pressed && !state[name]) return;
      pressed = false;
      set(name, false);
    };

    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  const onKeyDown = (e) => {
    const name = KEY_MAP[e.key.toLowerCase()];
    if (name) {
      e.preventDefault();
      set(name, true);
    }
  };

  const onKeyUp = (e) => {
    const name = KEY_MAP[e.key.toLowerCase()];
    if (name) set(name, false);
  };

  const clearAll = () => {
    Object.keys(state).forEach((name) => set(name, false));
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearAll);

  return {
    state,
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearAll);
    }
  };
}