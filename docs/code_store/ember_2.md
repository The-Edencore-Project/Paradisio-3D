(function () {
  Ember.load();
  Face.init();

  const mEnergy = document.getElementById("m-energy");
  const mWarmth = document.getElementById("m-warmth");
  const mMood   = document.getElementById("m-mood");
  const voiceEl = document.getElementById("voice");

  async function readHardware() {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Device) {
      try {
        const info = await window.Capacitor.Plugins.Device.getBatteryInfo();
        if (!Ember.state.isDead && info.batteryLevel !== undefined) {
          Ember.state.energy = info.batteryLevel;
        }
        if (!Ember.state.isDead && info.isCharging) {
          Ember.state.temperature = clamp(Ember.state.temperature + 0.1, 0, 1);
        }
      } catch (e) { }
    }
  }

  setInterval(readHardware, 30000);
  readHardware(); 

  document.getElementById("btn-feed")?.addEventListener("click", () => {
    if (Ember.state.isDead) { tryTypeToWake(); return; }
    if (Ember.state.energy >= 1.0) say("She is already full from the charger.");
    else { Ember.feed(); say("Ember flares up."); }
  });

  document.getElementById("btn-warm")?.addEventListener("click", () => {
    if (Ember.state.isDead) { tryTypeToWake(); return; }
    Ember.warm();
    if (Ember.state.tapRhythm > 0.7) say("You're moving so fast. I can't keep up.");
    else if (Ember.state.mood === "terrified") say("She clings to the warmth.");
    else if (Ember.state.memory.grudge > 0.4) say("She flinches. She hasn't forgiven you.");
    else say("She glows warmer.");
  });

  document.getElementById("btn-cool")?.addEventListener("click", () => {
    if (Ember.state.isDead) { tryTypeToWake(); return; }
    Ember.cool();
    if (Ember.state.memory.userRhythm === "frantic") say("Breathe. We can slow down.");
    else say("She exhales. The heat fades.");
  });

  document.getElementById("btn-soothe")?.addEventListener("click", () => {
    if (Ember.state.isDead) { tryTypeToWake(); return; }
    Ember.soothe();
    say("She calms down.");
  });

  // Typing input (any input/textarea on screen)
  const inputEl = document.querySelector("input, textarea");
  if (inputEl) {
    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && inputEl.value.trim()) {
        handleUserText(inputEl.value.trim());
        inputEl.value = "";
      }
    });
  }

  function handleUserText(text) {
    if (Ember.state.isDead) {
      if (Ember.rekindle()) {
        say("A spark catches. She stirs.");
      } else {
        say("The light is gone.");
      }
      return;
    }
    Ember.registerTap();
    Ember.state.energy = clamp(Ember.state.energy + 0.03, 0, 1);
    Ember.state.warmth = clamp(Ember.state.warmth + 0.02, 0, 1);
    Ember.save();
    say("She listens.");
  }

  function tryTypeToWake() {
    if (Ember.state.isDead) {
      say("Type to spark her.");
    }
  }

  let voiceTimer = null;
  function say(text) {
    voiceEl.textContent = text;
    voiceEl.classList.add("show");

    clearTimeout(voiceTimer);
    voiceTimer = setTimeout(() => { 
      voiceEl.classList.remove("show"); 
    }, 4000);
  }

  function greet() {
    if (Ember.state.isDead) {
      say("The light is gone.");
      return;
    }

    const gap = Ember.absence();
    const mem = Ember.state.memory;
    const darkTime = Ember.state.timeInDark;

    if (darkTime > 86400) {
      say("It was dark for so long. I thought you deleted me.");
    } else if (mem.cause === "neglect" && mem.grudge > 0.4) {
      say("You left me alone.");
    } else if (mem.cause === "overstimulation" && mem.grudge > 0.4) {
      say("You hurt me last time.");
    } else if (mem.userRhythm === "frantic") {
      say("You were frantic last time. Are you okay?");
    } else if (mem.cause === "play" && mem.grudge < 0.2) {
      say("I remember we played.");
    } else {
      say("She's here.");
    }
  }

  setTimeout(greet, 500);

  function paint() {
    const s = Ember.state;

    if (s.isDead) {
      mEnergy.style.width = "0%";
      mWarmth.style.width = "0%";
      mMood.style.width = "0%";
    } else {
      mEnergy.style.width = (s.energy * 100) + "%";
      mWarmth.style.width = (s.warmth * 100) + "%";

      let moodVal = 50;
      if (s.mood === "sad" || s.mood === "sleepy") moodVal = 20;
      if (s.mood === "anxious" || s.mood === "overheated") moodVal = 10;
      if (s.mood === "terrified") moodVal = 5;
      if (s.mood === "playful") moodVal = 90;
      mMood.style.width = moodVal + "%";
    }

    Face.render(s);
  }

  let last = performance.now();
  let saveCounter = 0;
  let boredomCooldown = 0;

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    Ember.tick(dt);
    paint();

    boredomCooldown -= dt;
    if (Ember.state.boredom > 0.6 && boredomCooldown <= 0 && !Ember.state.isDead) {
      const thoughts = [
        "The screen is still.",
        "I'm still here.",
        "It's quiet.",
        "I'm watching the light."
      ];
      say(thoughts[Math.floor(Math.random() * thoughts.length)]);
      boredomCooldown = 60; 
      Ember.state.boredom = 0; 
    }

    saveCounter += dt;
    if (saveCounter > 10) { Ember.save(); saveCounter = 0; }

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.addEventListener("beforeunload", () => Ember.save());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) Ember.save();
  });
})();
const STORAGE_KEY = "ember.soul.v12";

const Ember = {
  state: {
    energy: 0.7,
    warmth: 0.6,
    mood: "neutral", 
    moodTimer: 0,
    lastSeen: Date.now(),
    visits: 0,
    temperature: 0.5,    
    overstimulation: 0.0, 
    circadian: 1.0,
    fear: 0.0,
    timeInDark: 0,

    lastTapTime: 0,
    tapRhythm: 0.0, 
    boredom: 0.0,
    reliefTimer: 0, 

    isDead: false,
    starvationTime: 0,
    glitchTimer: 0,

    blinkTimer: 3.0,
    isBlinking: false,

    growth: {
      baseWarmth: 0.5,
      baseScale: 1.0
    },

    memory: {
      last_emotion: "neutral",
      cause: "none", 
      grudge: 0.0,
      userRhythm: "calm"
    }
  },

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        Object.assign(this.state, saved);
        this.state.visits += 1;
        this.applyOfflineDecay();
      }
    } catch (e) { }
  },

  save() {
    this.state.lastSeen = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {}
  },

  applyOfflineDecay() {
    const secondsGone = (Date.now() - this.state.lastSeen) / 1000;
    this.state.timeInDark = secondsGone;

    if (secondsGone > 1209600) {
      this.state.isDead = true;
      return;
    }

    const decay = secondsGone * 0.0001;
    this.state.energy = clamp(this.state.energy - decay, 0, 1);

    if (secondsGone > 3600) {
      this.state.warmth = 0.2; 
      this.state.memory.last_emotion = "abandoned";
      this.state.memory.cause = "neglect";
      this.state.memory.grudge = clamp(this.state.memory.grudge + 0.5, 0, 1);
      this.state.fear = clamp(this.state.fear + 0.4, 0, 1);

      this.state.growth.baseWarmth = clamp(this.state.growth.baseWarmth - 0.1, 0.1, 1.0);
      this.state.growth.baseScale = clamp(this.state.growth.baseScale - 0.05, 0.5, 1.5);
    }
  },

  tick(dt) {
    const s = this.state;
    if (s.isDead) return;

    const hour = new Date().getHours();
    s.circadian = (hour >= 8 && hour < 22) ? 1.0 : 0.2;

    if (s.energy <= 0.01) {
      s.starvationTime += dt;
      if (s.starvationTime > 1800) {
        s.isDead = true;
        this.save();
        return;
      }
    } else {
      s.starvationTime = 0;
    }

    if (s.glitchTimer > 0) {
      s.glitchTimer -= dt;
    } else if (Math.random() < 0.001) { 
      s.glitchTimer = 2.0; 
    }

    if (s.isBlinking) {
      s.blinkTimer -= dt;
      if (s.blinkTimer <= 0) {
        s.isBlinking = false;
        s.blinkTimer = 2.0 + Math.random() * 4.0; 
      }
    } else {
      s.blinkTimer -= dt;
      if (s.blinkTimer <= 0) {
        s.isBlinking = true;
        s.blinkTimer = 0.15; 
      }
    }

    s.energy = clamp(s.energy - (dt * 0.002 * s.circadian), 0, 1);
    s.warmth += (s.growth.baseWarmth - s.warmth) * dt * 0.02;
    s.overstimulation = clamp(s.overstimulation - (dt * 0.05), 0, 1);
    s.memory.grudge = clamp(s.memory.grudge - (dt * 0.005), 0, 1);
    s.fear = clamp(s.fear - (dt * 0.01), 0, 1);
    s.tapRhythm = clamp(s.tapRhythm - (dt * 0.1), 0, 1);

    if (s.reliefTimer > 0) s.reliefTimer -= dt;

    if (s.mood === "neutral") {
      s.boredom = clamp(s.boredom + (dt * 0.01), 0, 1);
    } else {
      s.boredom = 0.0; 
    }

    if (s.mood === "anxious") {
      s.temperature = clamp(s.temperature - (dt * 0.02), 0, 1);
    }

    if (s.moodTimer > 0) {
      s.moodTimer -= dt;
    } else {
      if (s.fear > 0.7) {
        s.mood = "terrified"; 
        s.memory.cause = "existential";
      } else if (s.temperature > 0.85) {
        s.mood = "overheated"; 
        s.memory.cause = "heat";
      } else if (s.overstimulation > 0.7 || s.tapRhythm > 0.8) { 
        s.mood = "anxious"; 
        s.memory.cause = "overstimulation";
      } else if (s.energy < 0.2) {
        s.mood = "sad"; 
        s.memory.cause = "starvation";
      } else if (s.memory.grudge > 0.6) {
        s.mood = "sad"; 
        s.memory.cause = "grudge";
      } else if (s.circadian < 0.3) {
        s.mood = "sleepy"; 
      } else if (s.warmth > 0.8) {
        s.mood = "playful"; 
        s.memory.cause = "play";
      } else {
        s.mood = "neutral";
      }
    }
    s.memory.last_emotion = s.mood;
  },

  registerTap() {
    const now = Date.now();
    if (this.state.lastTapTime > 0) {
      const interval = now - this.state.lastTapTime;
      if (interval < 300) {
        this.state.tapRhythm = clamp(this.state.tapRhythm + 0.3, 0, 1); 
      } else if (interval > 1500) {
        this.state.tapRhythm = clamp(this.state.tapRhythm - 0.2, 0, 1); 
      }
    }
    this.state.lastTapTime = now;
    this.state.boredom = 0.0;
  },

  rekindle() {
    if (!this.state.isDead) return false;
    this.state.isDead = false;
    this.state.starvationTime = 0;
    this.state.energy = 0.35;
    this.state.warmth = 0.35;
    this.state.mood = "neutral";
    this.state.fear = 0.2;
    this.state.memory.grudge = 0.2;
    this.state.memory.cause = "none";
    this.save();
    return true;
  },

  feed() {
    if (this.state.isDead) return;
    this.registerTap();
    this.state.energy = clamp(this.state.energy + 0.25, 0, 1);
    this.state.overstimulation = clamp(this.state.overstimulation + 0.1 + this.state.tapRhythm * 0.2, 0, 1);
    this.save();
  },

  warm() {
    if (this.state.isDead) return;
    this.registerTap();
    this.state.warmth = clamp(this.state.warmth + 0.2, 0, 1);
    this.state.overstimulation = clamp(this.state.overstimulation + 0.3 + this.state.tapRhythm * 0.3, 0, 1); 
    this.state.fear = clamp(this.state.fear - 0.1, 0, 1);
    this.state.growth.baseWarmth = clamp(this.state.growth.baseWarmth + 0.001, 0.1, 1.0);
    this.save();
  },

  cool() {
    if (this.state.isDead) return;
    this.registerTap();
    this.state.temperature = clamp(this.state.temperature - 0.3, 0, 1);
    this.state.overstimulation = clamp(this.state.overstimulation - 0.1, 0, 1);
    this.save();
  },

  soothe() {
    if (this.state.isDead) return;
    this.registerTap();
    this.state.overstimulation = 0.0;
    this.state.tapRhythm = 0.0;
    this.state.warmth = clamp(this.state.warmth + 0.05, 0, 1);
    this.state.moodTimer = 5.0; 
    this.state.memory.grudge = clamp(this.state.memory.grudge - 0.3, 0, 1);
    this.state.fear = clamp(this.state.fear - 0.2, 0, 1);
    this.state.reliefTimer = 2.0; 
    this.save();
  },

  absence() {
    return (Date.now() - this.state.lastSeen) / 1000;
  },
};

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no, viewport-fit=cover">
  <meta name="theme-color" content="#0a0208">
  <title>Ember</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div id="cave-bg"></div>

  <div id="name-modal" class="hidden">
    <div class="modal-content">
      <p>What should I call you?</p>
      <input type="text" id="name-input" placeholder="Your name..." maxlength="15" autocomplete="off">
      <button id="btn-save-name">Save</button>
    </div>
  </div>

  <div id="empathy-modal" class="hidden">
    <div class="modal-content">
      <p>How are you feeling?</p>
      <div class="empathy-options">
        <button class="empathy-btn" data-emotion="happy">Happy</button>
        <button class="empathy-btn" data-emotion="sad">Sad</button>
        <button class="empathy-btn" data-emotion="angry">Angry</button>
      </div>
    </div>
  </div>

  <div id="endgame-modal" class="hidden">
    <div class="modal-content">
      <p id="endgame-text">I understand now.</p>
      <button id="btn-delete">Let me go</button>
      <button id="btn-stay" class="hidden">Stay with me</button>
    </div>
  </div>

  <div id="app">
    <div id="creature">
      <div id="flame-rig">
        <svg id="flame" viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="body-grad" cx="50%" cy="60%" r="50%">
              <stop offset="0%" stop-color="#ffcc00" />
              <stop offset="50%" stop-color="#ff6600" />
              <stop offset="90%" stop-color="#d91c5c" />
              <stop offset="100%" stop-color="#b01030" />
            </radialGradient>
            <radialGradient id="flame-grad" cx="50%" cy="80%" r="60%">
              <stop offset="0%" stop-color="#ffcc00" />
              <stop offset="70%" stop-color="#ff4500" />
              <stop offset="100%" stop-color="#d91c5c" />
            </radialGradient>
            <radialGradient id="fire-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fff" />
              <stop offset="40%" stop-color="#ffcc00" />
              <stop offset="100%" stop-color="#ff4500" stop-opacity="0" />
            </radialGradient>
          </defs>

          <ellipse cx="50" cy="145" rx="35" ry="6" fill="#000" opacity="0.5" />

          <g id="tail" class="tail">
            <path d="M 20 115 Q -10 110 0 80 Q 10 90 20 100" fill="url(#flame-grad)" stroke="#d91c5c" stroke-width="1"/>
          </g>

          <g id="limbs">
            <path id="left-arm" d="M 20 90 Q 0 100 5 115 Q 10 110 15 95" fill="url(#flame-grad)" stroke="#d91c5c" stroke-width="1"/>
            <path id="right-arm" d="M 80 90 Q 100 100 95 115 Q 90 110 85 95" fill="url(#flame-grad)" stroke="#d91c5c" stroke-width="1"/>
            <path id="left-leg" d="M 40 135 Q 30 150 20 145 Q 25 135 35 125" fill="url(#flame-grad)" stroke="#d91c5c" stroke-width="1"/>
            <path id="right-leg" d="M 60 135 Q 70 150 80 145 Q 75 135 65 125" fill="url(#flame-grad)" stroke="#d91c5c" stroke-width="1"/>
          </g>

          <path id="flame-body" d="M 50 140 C 5 140 -5 85 15 55 C 35 25 45 15 50 5 C 55 15 65 25 85 55 C 105 85 95 140 50 140 Z" fill="url(#body-grad)" />

          <path d="M 45 20 Q 35 0 40 10 Q 45 -5 50 10 Q 55 -5 60 10 Q 65 0 55 20" fill="url(#flame-grad)" opacity="0.8"/>

          <g id="fire-breath" class="hidden">
            <circle cx="50" cy="110" r="25" fill="url(#fire-grad)" />
            <path d="M 40 105 Q 50 140 60 105 Q 50 115 40 105" fill="#ffcc00" />
          </g>

          <g id="sleep-z" class="hidden">
            <text x="75" y="40" fill="#a0a0c0" font-size="12" font-family="monospace">Z</text>
            <text x="85" y="25" fill="#a0a0c0" font-size="10" font-family="monospace">z</text>
            <text x="90" y="15" fill="#a0a0c0" font-size="8" font-family="monospace">z</text>
          </g>

          <g id="face-group">
            <g id="cheeks" opacity="0">
              <ellipse cx="25" cy="88" rx="8" ry="4" fill="#ff3300" opacity="0.6" />
              <ellipse cx="75" cy="88" rx="8" ry="4" fill="#ff3300" opacity="0.6" />
            </g>

            <path id="brow-left" d="M 28 60 L 40 63" stroke="#2a1200" stroke-width="2" stroke-linecap="round" opacity="0"/>
            <path id="brow-right" d="M 72 60 L 60 63" stroke="#2a1200" stroke-width="2" stroke-linecap="round" opacity="0"/>

            <g id="eye-left-open" class="eye-group">
              <ellipse class="sclera" cx="35" cy="75" rx="10" ry="12" fill="#fff" />
              <ellipse class="pupil" cx="35" cy="75" rx="8" ry="10" fill="#2a1200" />
              <circle class="highlight" cx="32" cy="71" r="3" fill="#fff" />
              <circle class="highlight" cx="38" cy="79" r="1.5" fill="#fff" />
            </g>
            <path id="eye-left-closed" d="M 25 75 Q 35 85 45 75" stroke="#2a1200" stroke-width="3" fill="none" stroke-linecap="round" opacity="0"/>

            <g id="eye-right-open" class="eye-group">
              <ellipse class="sclera" cx="65" cy="75" rx="10" ry="12" fill="#fff" />
              <ellipse class="pupil" cx="65" cy="75" rx="8" ry="10" fill="#2a1200" />
              <circle class="highlight" cx="62" cy="71" r="3" fill="#fff" />
              <circle class="highlight" cx="68" cy="79" r="1.5" fill="#fff" />
            </g>
            <path id="eye-right-closed" d="M 55 75 Q 65 85 75 75" stroke="#2a1200" stroke-width="3" fill="none" stroke-linecap="round" opacity="0"/>

            <path id="mouth" d="M 45 95 Q 50 100 55 95" stroke="#2a1200" stroke-width="2" fill="transparent" stroke-linecap="round" />
          </g>
        </svg>
      </div>
      <div id="voice"></div>
    </div>

    <div id="hud">
      <div class="meter"><span>energy</span><div class="bar"><i id="m-energy"></i></div></div>
      <div class="meter"><span>warmth</span><div class="bar"><i id="m-warmth"></i></div></div>
      <div class="meter"><span>mood</span><div class="bar"><i id="m-mood"></i></div></div>
    </div>

    <div id="chat-container">
      <input type="text" id="chat-input" placeholder="Type to Ember..." autocomplete="off">
    </div>
  </div>

  <script src="capacitor.js"></script>
  <script src="feelings.js"></script>
  <script src="face.js"></script>
  <script src="app.js"></script>
</body>
</html>