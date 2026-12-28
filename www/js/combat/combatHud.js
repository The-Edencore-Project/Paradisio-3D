import * as THREE from 'three';

const _v = new THREE.Vector3();

function ensureStyle() {
  if (document.getElementById('paradisio-combat-style')) return;
  const style = document.createElement('style');
  style.id = 'paradisio-combat-style';
  style.textContent = `
    #combatHud {
      position: fixed;
      top: 44px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 45;
      display: flex;
      gap: 10px;
      align-items: center;
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(8, 12, 26, 0.82);
      border: 1px solid rgba(78, 205, 196, 0.40);
      color: #dffcf8;
      font-family: system-ui, sans-serif;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.5px;
      white-space: nowrap;
      pointer-events: none;
    }
    #combatHud .sep { opacity: 0.35; }
    #combatHud .lock { color: #ffd166; }
    #combatHud .civ { color: #ff8f7a; }
    #combatRing {
      position: fixed;
      z-index: 44;
      width: 54px;
height: 54px;
      margin: -27px 0 0 -27px;
      border: 2px solid #ffd166;
      border-radius: 50%;
      box-shadow: 0 0 14px rgba(255, 209, 102, 0.55);
      pointer-events: none;
      display: none;
    }
    #combatRing::before, #combatRing::after {
      content: '';
      position: absolute;
      background: #ffd166;
    }
    #combatRing::before { left: 50%; top: -8px; width: 2px; height: 10px; margin-left: -1px; }
    #combatRing::after { left: 50%; bottom: -8px; width: 2px; height: 10px; margin-left: -1px; }
    #combatRadio {
      position: fixed;
      left: 50%;
      bottom: 176px;
      transform: translateX(-50%) translateY(6px);
      z-index: 44;
      max-width: 84vw;
      padding: 7px 13px;
      border-radius: 10px;
      background: rgba(8, 12, 26, 0.86);
      border: 1px solid rgba(255, 209, 102, 0.4);
      color: #ffe9b0;
      font-family: system-ui, sans-serif;
      font-size: 0.78rem;
      line-height: 1.3;
      text-align: center;
      opacity: 0;
pointer-events: none;
      transition: opacity 0.3s ease, transform 0.3s ease;
    }
    #combatRadio.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    #combatRadio b { color: #7ce8df; font-weight: 800; letter-spacing: 0.6px; margin-right: 6px; }
    .combat-btn {
      position: fixed;
      right: 16px;
      z-index: 46;
      width: 74px;
      height: 74px;
      border-radius: 50%;
      border: 2px solid rgba(78, 205, 196, 0.55);
      background: rgba(10, 14, 30, 0.82);
      color: #dffcf8;
      font-family: system-ui, sans-serif;
      font-size: 0.62rem;
      font-weight: 800;
      letter-spacing: 0.6px;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: auto;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }
    .combat-btn:active { background: rgba(78, 205, 196, 0.28); }
    .combat-btn.rocket { bottom: 300px; border-color: rgba(255, 120, 80, 0.7); color: #ffd0b8; }
    .combat-btn.bomb { bottom: 218px; border-color: rgba(255, 190, 80, 0.7); color: #ffe6b0; }
.combat-btn.cooling { opacity: 0.42; }
  `;
  document.head.appendChild(style);
}

function makeButton(label, cls, onPress) {
  const btn = document.createElement('div');
  btn.className = 'combat-btn ' + cls;
  btn.textContent = label;
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    onPress();
  });
  document.body.appendChild(btn);
  return btn;
}

export function createCombatHud({ combat, camera }) {
  ensureStyle();

  const hud = document.createElement('div');
  hud.id = 'combatHud';
  document.body.appendChild(hud);

  const ring = document.createElement('div');
  ring.id = 'combatRing';
  document.body.appendChild(ring);

  const radio = document.createElement('div');
  radio.id = 'combatRadio';
  document.body.appendChild(radio);

  const rocketBtn = makeButton('ROCKET', 'rocket', () => combat.fireRocket());
  const bombBtn = makeButton('BOMB', 'bomb', () => combat.fireBomb());

  window.addEventListener('keydown', (e) => {
const k = e.key.toLowerCase();
    if (k === 'r') combat.fireRocket();
    if (k === 'b') combat.fireBomb();
  });

  let lastRadio = '';

  function update() {
    const s = combat.getState();

    const targetText = s.locked
      ? 'TARGET ' + Math.round(s.lockDistance) + ' m'
      : 'NO LOCK';
    hud.innerHTML =
      '<span class="' + (s.locked ? 'lock' : '') + '">' + targetText + '</span>' +
      '<span class="sep">·</span>' +
      '<span>SCORE ' + s.score + '</span>' +
      '<span class="sep">·</span>' +
      '<span class="civ">CIV ' + s.civilians + '</span>';

    if (s.locked) {
      const p = s.locked.getPosition(_v);
      const proj = p.clone().project(camera);
      if (proj.z < 1 && proj.z > -1) {
        ring.style.display = 'block';
        ring.style.left = ((proj.x * 0.5 + 0.5) * window.innerWidth) + 'px';
        ring.style.top = ((-proj.y * 0.5 + 0.5) * window.innerHeight) + 'px';
      } else {
        ring.style.display = 'none';
      }
    } else {
      ring.style.display = 'none';
    }

    if (s.radio && performance.now() < s.radioUntil) {
      if (s.radio !== lastRadio) {
        lastRadio = s.radio;
        radio.innerHTML = '<b>' + s.radioWho + '</b>' + s.radio;
      }
      radio.classList.add('show');
    } else {
      radio.classList.remove('show');
    }

    rocketBtn.classList.toggle('cooling', s.rocketCooldown > 0);
    bombBtn.classList.toggle('cooling', s.bombCooldown > 0);
  }

  update();

  return { update };
}
