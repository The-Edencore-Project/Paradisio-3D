# Paradisio — Asset Formats & Fallback Rules

Project: Paradisio
Status: Approved

## Purpose

Define the file formats, naming conventions, and **cascading fallback mechanism**
for all assets (audio, images, models).

Every asset loader must fail safe. A missing, corrupt, or silent asset must
never crash the game or stop the loop.

---

## 1. Supported Formats

| Asset Type | Preferred | Allowed | Avoid | Notes |
|---|---|---|---|---|
| **Audio — Loops & SFX** | `.ogg` (Vorbis) | `.ogg` | `.wav`, `.m4a`, `.aac` | `.ogg` is required for seamless loops (no encoder padding). |
| **Audio — Music & Radio** | `.ogg` or `.mp3` | `.mp3` | `.wav` | `.mp3` has slight start/end padding — fine for one-shots, not seamless loops. |
| **Images — Billboards & UI** | `.png` | `.png`, `.jpg`, `.webp` | `.bmp`, `.gif` | `.png` for alpha/text, `.jpg`/`.webp` for photos/backgrounds. |
| **Models** | `.glb` | `.glb` only | `.gltf` (multi-file), `.fbx`, `.obj` | `.glb` is self-contained binary glTF. Source files can be anything; runtime must be `.glb`. |

**Rule:** All assets are local and bundled in the APK. No external CDN URLs.

---

## 2. The Cascading Mechanism

Every asset request is a **candidate list**, resolved top to bottom. The first
candidate that loads and validates wins. If a candidate fails, the loader
silently tries the next. The final fallback is always safe (procedural or
silent) — the game never stops.

### Resolution order

1. **Primary file** — the exact asset named in the manifest / config.
2. **Alternate format** — e.g. if `rotor-loop.ogg` is missing or fails to
   decode, try `rotor-loop.mp3`.
3. **Variant / substitute** — e.g. a shorter or simpler version listed in the
   manifest as a fallback (e.g. `rotor-idle.ogg` if `rotor-loop.ogg` fails).
4. **Procedural fallback** — code-generated substitute (synth tone for audio,
   canvas poster for billboards, coded box-mesh for a missing model).
5. **Silent / invisible fallback** — last resort: no audio, no billboard, no
   model. The game continues normally.

### What counts as a failure

- **HTTP / file error** — file not found, 404, read error.
- **Decode error** — corrupt file, unsupported codec, zero-length file.
- **Validation failure** — e.g. audio duration 0, image dimensions 0, model
  triangle count 0.
- **Timeout** — load takes longer than the configured limit (e.g. 3 s).
- **Loop failure** — for looping audio, if the loop does not sustain (ended
  early, zero duration), drop to the next candidate.

### What does NOT count as a failure

- A file that loads correctly but is quiet or brief — it played, it works.
- A procedural fallback that looks simpler than a real asset — it is the
  intended fallback.

---

## 3. Per-Type Cascade Rules

### Audio (`COCKPIT.audio`)

```js
audio: {
  loadTimeoutMs: 3000,
  loops: {
    rotor:        ['rotor-loop.ogg', 'rotor-loop.mp3', 'rotor-idle.ogg', 'synth:rotor'],
    harbourWaves: ['harbour-waves.ogg', 'harbour-waves.mp3', 'silent'],
    windHigh:     ['wind-high.ogg', 'wind-high.mp3', 'silent'],
    cityNight:    ['city-night.ogg', 'city-night.mp3', 'silent']
  },
  sfx: {
    bombDrop:     ['bomb-drop.ogg', 'synth:click'],
    explosionBig: ['explosion-big.ogg', 'explosion-small.ogg', 'synth:boom'],
    rocketFire:   ['rocket-fire.ogg', 'synth:whoosh'],
    // ...
  },
  radio: {
    harbour:    ['harbour-radio/opening-01.ogg', 'harbour-radio/opening-01.mp3', 'text:fallback'],
    breeze:     ['breeze-radio/opening-01.ogg', 'breeze-radio/opening-01.mp3', 'text:fallback'],
    crossroads: ['crossroads-fm/opening-01.ogg', 'crossroads-fm/opening-01.mp3', 'text:fallback']
  }
}

· synth:* = procedural Web Audio tone/noise (always works, no file needed).
· silent = explicitly no sound.
· text:fallback = show the radio line as HUD text instead of audio.