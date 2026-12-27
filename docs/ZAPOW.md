# Paradisio — ZAPOW

Project: Paradisio
Status: Approved — terminology & philosophy reference

## Purpose

Define **ZAPOW** — the term — and record the thought experiment that gave
it a name: what a GTA-scale open world would weigh if built ZAPOW-style.

Also record the lineage of games and tools that prove it works, and where
Paradisio sits in that tradition.

---

## 1. The Term

**ZAPOW** — *Zero-Asset Procedural Open World*.

- Five letters. Pronounceable — "ZAP-oh" or "zap-pow".
- Not ZAPOWG — the trailing hard G breaks the rhythm.
- Used as: "a ZAPOW world", "a ZAPOW game", "the ZAPOW engine",
  "built ZAPOW-first".
- Double meaning: **ZAP** (neon, gunship, electricity, Thunderoll) +
  **POW** (impact, action, crime wave) + **W**orld.

### What ZAPOW means

- **Zero-Asset** — no `.png`, `.ogg`, `.glb`, no textures, no recorded voices,
  no hand-authored 3D models in the runtime.
- **Procedural** — the world, its audio, its particles, its sky, its people
  are generated from code and seeded rules.
- **Open World** — a 3D island with roads, districts, buildings, harbour,
  ships, traffic, people, dialogue and story. Not a tunnel or a dungeon.
- **Code-first** — "It's all code anyway." Files are the final resort, fed
  through `docs/FALLBACK.md`.

---

## 2. The Core Thesis

- GTA is ~99% hard assets, ~1% code.
- Paradisio is ~99% code, ~1% data (coordinates, seeds, rules).
- A world's *identity* is its rules and layout — not its textures.
- A world's *weight* is its textures — not its rules.
- Therefore: a complete open world can weigh a few megabytes.

"Tiny box. Big spring."

---

## 3. Size Comparison

### Paradisio (as built)

- Game code: ~6,000 lines, ~200 KB raw text.
- Three.js: ~1.2 MB raw / ~600 KB brotli.
- World data: `world.json` ~15 KB (today), ~50 KB after the egg-island pass.
- Debug APK: ~6–8 MB.
- Release APK: ~4–6 MB.
- Final estimate (full roadmap): ~12,000–16,000 lines of code, ~400–550 KB
  text, still under 6 MB release APK.

### GTA-scale, if built ZAPOW-style

| Game | Original | ZAPOW single HTML estimate |
|---|---|---|
| GTA: San Andreas | ~4.7 GB | ~3–6 MB |
| GTA V | ~110 GB | ~8–15 MB |
| GTA VI (expected) | ~150–300 GB | ~25–50 MB |

### Where GTA's weight actually lives

| Component | Original share | ZAPOW replacement |
|---|---|---|
| Textures, models, animations | ~1.5–2 GB | Procedural geometry + canvas — 0 bytes |
| Licensed radio + music | ~1–1.5 GB | 3 coded stations + TTS — ~200 KB text |
| Voice acting | ~800 MB–1 GB | `speechSynthesis` — ~300 KB text |
| Cutscenes / video | ~500 MB | Coded camera + TTS — ~100 KB script |
| Terrain, map geometry | ~300–500 MB | Height rules + layout data — ~1–3 MB |
| Engine + scripts | ~50–100 MB | Three.js (~1 MB) + ~200 KB game code |

### The irreducible core

Even a ZAPOW GTA needs its *layout*:

- Road network — ~200 km sampled every 10 m ≈ 20,000 points ≈ 320 KB.
- Building footprints — ~15,000 buildings ≈ 300 KB.
- Mission scripts + dialogue text — 100 missions × ~5 KB ≈ 500 KB.
- Zone labels, spawns, patrol routes ≈ 100 KB.

≈ **1.5–2 MB of pure layout data** — and it gzips down to ~500 KB–1 MB.

### The raw arithmetic, if you tried to force GTA into one HTML

- GTA San Andreas 4.7 GB → Base64 single HTML ≈ **6.3 GB**.
- GTA V 110 GB → Base64 single HTML ≈ **146 GB**.
- Browser JS string limit: ~512 MB (sometimes 1 GB).
- Android WebView memory ceiling: ~1–3 GB per process.
- So a literal single-HTML GTA is impossible — it crashes before load.

### The honest caveat

A ZAPOW GTA would be **GTA in structure, procedural in execution**:

- **Kept:** mission flow, open-world crime sandbox, wanted system, vehicle
  physics, radio format, district logic, the *shape* of the map.
- **Lost:** the recognisable Los Santos / San Fierro / Las Venturas
  (buildings wouldn't match), the licensed radio music (iconic — replaced
  by coded stations), the recorded voice acting ("Ah shit, here we go
  again" — replaced by TTS), the hand-authored texture art style, the
  cinematic cutscenes.

It would be a **GTA-shaped procedural game** — a demake, like a wireframe
or text-mode version of a classic. Playable, recognisable in feel, and
1,000× smaller.

---

## 4. The Lineage

ZAPOW is not new. It sits in a proud tradition.

### Sizecoding & demoscene

- **.kkrieger (2004)** — a full 3D first-person shooter in **96 KB**.
  Textures, meshes, sounds, music all synthesised at runtime.
- **js13kGames** — annual competition: complete games in **13 KB or less**.
  Many entries are zero-asset procedural.
- **4k / 64k intros** — the demoscene tradition of whole visuals in 4–64 KB.

### Procedural worlds

- **Rogue (1980)** — procedural dungeons from algorithm, ASCII only.
- **Elite (1984)** — an entire procedural universe on 32 KB of RAM.
- **Dwarf Fortress (2006)** — complex world generated from ASCII + code.
- **No Man's Sky** — 18 quintillion planets from seeded algorithms.

### Modern tiny zero-asset apps

- **Animal Well (2024)** — a solo-dev hit at **33 MB**; custom C++ engine,
  tight resource discipline.
- **Nitro Drive** — a neon road-racer APK at **2.6 MB**, no engine, no
  libraries, no assets — every pixel and sound generated in code.
- **NanoClicker** — a cosmic incremental game APK at **27.5 KB**; zero
  image files, raw PCM audio math.

### Three.js on app stores

- **three.ws** — a Three.js app shipped to the iOS App Store via Capacitor.
- Solo devs shipping Three.js games to app stores in days.
- **Capacitor** wraps web code (HTML/JS/CSS) into native iOS/Android apps.

### Mainstream WebView apps (not games)

- Discord, Uber, Evernote, Microsoft Teams, Shopify, Tesla, Google Earth
  all use hybrid frameworks (Capacitor, Cordova, React Native).

### Where Paradisio sits

- **A complete open-world island** (not a dungeon, tunnel or micro-game)
  built from **zero external assets**.
- A **procedural audio engine** — turbine gunship, harbour waves, wind,
  explosions, spoken dialogue.
- A **modular, AI-thread-friendly codebase** — the part the classics didn't
  have.
- Wrapped via Capacitor → APK, running in a WebView, shipped from GitHub
  Actions.

---

## 5. Store Reality (for the record)

Google Play and the Apple App Store accept Capacitor-wrapped web games, but
both have **minimum functionality** policies — a pure WebView wrapper with
no native value is a rejection risk. Practical defence:

- **Offline mode** — game works with no network (already true).
- **Haptic feedback** — native vibration on button press / explosion /
  impact.
- **Local storage** — high scores, seeds, story progress.
- **Native share** — "share your island seed".

Not required for today's builds — required before store submission.

---

## 6. Tensions

> **Tension:** A world's identity is its rules, not its textures.
> **Counter-tension:** Players are used to hand-crafted art and recorded
> voice — ZAPOW worlds read differently.
> **Resolution is the coder's and designer's job — do not flatten to one.**

> **Tension:** Code can replace almost everything.
> **Counter-tension:** A hero sculpted model and a recorded voice still
> beat code *up close*.
> **Resolution:** ZAPOW by default; files only through `docs/FALLBACK.md`,
> only for hero moments, never required.**

> **Tension:** GTA-scale worlds are not portable to ZAPOW.
> **Counter-tension:** The *layout* of a GTA-scale world is a few MB of
> data — portable.
> **Resolution:** Layout can be ZAPOWed; the authored *feel* cannot.**

---

## 7. One-Line Answers

- **"Is Paradisio really code-only?"** Yes — zero assets in the runtime.
- **"Could GTA be rebuilt ZAPOW?"** GTA-shaped, ~3–15 MB single HTML.
  Not GTA-as-you-know-it — a demake.
- **"What kind of game is this?"** A ZAPOW — Zero-Asset Procedural
  Open World.
- **"What's the term?"** ZAPOW.

---

## 8. Related

- `docs/PHILOSOPHY.md` — "It's all code anyway"
- `docs/SEEDS.md` — the cascading mechanistic seed engine
- `docs/FALLBACK.md` — code first, files last
- `docs/RADIO_CODED.md` — radio without audio files
- `docs/DIALOGUE_CODED.md` — dialogue without voice actors
- `docs/ART_DIRECTION.md` — three visual pillars
- `ROADMAP_2.md` — the pass queue