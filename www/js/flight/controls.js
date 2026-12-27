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

  const activePointers = new Map();

  const set = (name, down) => {
    state[name] = down;
    const btn = buttons[name];
    if (btn) btn.classList.toggle('active', down);
  };

  const cleanups = [];

  Object.entries(buttons).forEach(([name, btn]) => {
    if (!btn) return;

    const onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      activePointers.set(e.pointerId, name);

      try {
        btn.setPointerCapture(e.pointerId);
      } catch (_) {}

      set(name, true);
    };

    const onPointerUp = (e) => {
      e.preventDefault();
      activePointers.delete(e.pointerId);
      set(name, false);
    };

    const onLostCapture = (e) => {
      activePointers.delete(e.pointerId);
      set(name, false);
    };

    const onContextMenu = (e) => e.preventDefault();

    btn.addEventListener('pointerdown', onPointerDown, { passive: false });
    btn.addEventListener('pointerup', onPointerUp, { passive: false });
    btn.addEventListener('pointercancel', onPointerUp, { passive: false });
    btn.addEventListener('lostpointercapture', onLostCapture);
    btn.addEventListener('contextmenu', onContextMenu);

    cleanups.push(() => {
      btn.removeEventListener('pointerdown', onPointerDown);
      btn.removeEventListener('pointerup', onPointerUp);
      btn.removeEventListener('pointercancel', onPointerUp);
      btn.removeEventListener('lostpointercapture', onLostCapture);
      btn.removeEventListener('contextmenu', onContextMenu);
    });
  });

  const onWindowPointerUp = (e) => {
    const name = activePointers.get(e.pointerId);
    if (!name) return;
    activePointers.delete(e.pointerId);
    set(name, false);
  };

  const onWindowPointerCancel = (e) => {
    const name = activePointers.get(e.pointerId);
    if (!name) return;
    activePointers.delete(e.pointerId);
    set(name, false);
  };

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
    activePointers.clear();
    Object.keys(state).forEach((name) => set(name, false));
  };

  window.addEventListener('pointerup', onWindowPointerUp);
  window.addEventListener('pointercancel', onWindowPointerCancel);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearAll);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearAll();
  });

  return {
    state,
    clearAll,
    destroy() {
      cleanups.forEach((fn) => fn());
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerCancel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearAll);
    }
  };
}