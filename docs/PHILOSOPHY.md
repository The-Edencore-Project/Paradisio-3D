# Paradisio — Philosophy

Project: Paradisio
Status: Approved

> **"It's all code anyway."**
> — Director@paradisio

## Purpose

This document records the design philosophy behind Paradisio's technical
choices. It is the reason the APK is small, the world never fails to load,
and the whole island can be inspected, tuned and extended from source.

Read this before choosing between "code it" and "import an asset".

---

## 1. The Director's Motto

**"It's all code anyway."**

### The deeper meaning

This is not merely "we don't need asset files". It is an observation about
everything digital.

- **Everything digital is code at the bottom.** A `.png` is bytes and a
  decompression routine. An `.ogg` is samples and a codec. A `.glb` is a
  JSON header and binary buffers. A photograph, a film, a game world, a
  recorded voice, a neural network — underneath, all of it is numbers,
  instructions, and mathematical operations executed on silicon.
- **An asset is just frozen code with a wrapper around it.** Somewhere,
  someone computed those pixels or samples once and saved the result.
  Procedural generation skips the pre-baking and computes the same kind
  of reality directly from rules.
- **Paradisio isn't "making do without assets".** It is choosing to stay
  at the raw layer where everything already exists. The world was never
  made of megabytes of paint; it was always made of instructions.
- **The jack-in-the-box follows.** If it's all code anyway, then a small
  box *is* enough to hold a world.

### The practical meaning

- Paradisio does not depend on an artist's asset pack, a licensed content
  library, or an external CDN. Everything the player sees and hears is
  generated or driven by code inside the APK.
- That is not a limitation. It is the identity.
  - Small APK
  - Instant startup
  - Never fails to load
  - Fully inspectable
  - Fully tunable from `cockpit.js`
  - Every element can be seeded, scaled and verified

---

## 2. Code First, Files Last

Default order of preference for any new element:

1. **Procedural geometry** — Three.js primitives, merged vertex-coloured
   meshes, instanced meshes. Example: buildings, roads, pavements, palms,
   harbour, cruise ships, fountain, monuments.
2. **Procedural audio** — Web Audio synthesis. Example: rotor thrum, blade
   chop, engine rumble, turbine whine, jet hiss, harbour waves, altitude
   wind, explosions.
3. **Procedural textures** — Canvas 2D generated at runtime. Example: window
   glow, sparkle, moon disc, horizon gradient, sign boards, dust particles.
4. **Procedural text / voice** — JS strings in `cockpit.js` or a dedicated
   lines module. Optional `speechSynthesis` for spoken radio, optional
   per-line `.ogg` clips later.
5. **Seeded generation** — deterministic PRNG (`mulberry32`, `sfc32`,
   `xorshift`) so the same seed always produces the same world. See
   `docs/SEEDS.md`.
6. **Files** — `.ogg`, `.mp3`, `.png`, `.jpg`, `.webp`, `.glb` — only when a
   human-supplied asset genuinely adds something code cannot. Example:
   a recorded voice line, a photograph on a billboard, a sculpted hero model.

**Files are the final resort, not the first choice.**

---

## 3. What Code Can and Cannot Do

Honest boundary — not dogma:

| Element | Code Can | Files Better |
|---|---|---|
| City, roads, pavements | ✅ Procedural geometry | — |
| Palms, flora, hedges | ✅ Trunk + frond geometry | — |
| Harbour, boats, cranes | ✅ Instanced boxes/cylinders | — |
| Cruise ships | ✅ Instanced hull + strips | — |
| Rotor, waves, wind, explosions | ✅ Web Audio synthesis | — |
| Radio dialogue | ✅ Text + speechSynthesis | Recorded voice (optional) |
| Window glow, neon edges | ✅ Additive geometry + canvas | — |
| Billboards | ✅ Canvas procedural posters | Photos (optional) |
| Hero gunship | ✅ Coded box-cylinder mesh | Low-poly `.glb` (nicer) |
| Hero vehicles | ✅ Coded box mesh | Low-poly `.glb` (nicer) |
| Playable characters / NPCs | ✅ Seeded silhouettes + voices | Low-poly `.glb` (nicer) |
| Sky, stars, moon, horizon | ✅ Sprite + Points + gradient | — |

**Rule of thumb:** if the player sees it up close, for a long time, and it
carries emotional weight — a hero `.glb` can be worth it. Everything else
is code.

---

## 4. Why Files Are the Last Resort

- **Bundle size** — every file adds to the APK. Code is essentially free.
- **Failure surface** — every file is something that can be missing, corrupt,
  wrong format, or unsupported on a device. Code cannot be missing.
- **Determinism** — code is reproducible. A missing file is not.
- **Tunability** — a number in `cockpit.js` can be tweaked in seconds. A
  re-recorded `.ogg` needs a new asset pipeline.
- **The freezes** — the original Thunderoll freeze was a CDN `document.write`
  blocking on a missing file. Every file is a memory of that lesson.
- **No external CDN** — the only acceptable source for a file is `www/`
  bundled inside the APK. See `docs/q_and_a/FILE_SIZE.md`.

Files are not banned — they are **guarded**. When they arrive, they come
through the cascading fallback in `docs/FALLBACK.md` and can never break
the game.

---

## 5. The Cascading Fallback

Code-first does not mean code-only. Every asset request is a **candidate
list**, resolved top to bottom:

1. Primary file (if any)
2. Alternate format (`.ogg` → `.mp3`)
3. Substitute file
4. Procedural fallback (`synth:*`, `proc:*`, `text:fallback`)
5. Silent / invisible fallback

The final fallback is always safe — `silent`, `proc:*`, `text:fallback`.
The game never stops. See `docs/FALLBACK.md` for the full spec.

---

## 6. The World Is Worth Protecting

There is a tension the philosophy holds on purpose:

> **Tension:** Everything is code.
> **Counter-tension:** The world must feel hand-crafted and visitable.
> **Resolution is the coder's and designer's job — do not flatten to one.**

Because everything is procedural, it is tempting to treat it as
disposable. But Paradisio's whole design brief is *"would I want to visit
this in real life?"*

So code has to *earn* its place. A coded palm is not just a cylinder and
some planes — it is a palm that reads as tropical, sits on a planter, has
visible fronds against the sky, and makes the promenade feel like somewhere
you would walk at sunset.

**Code first. Beauty always.**

---

## 7. How This Applies to Work

- **Prefer procedural** unless there is a real reason to import a file.
- **Config in `cockpit.js`** — every tunable number lives in one place.
- **Seed everything** — deterministic randomness, not `Math.random()` in
  the world modules. See `docs/SEEDS.md`.
- **Fail safe** — every new system ends with a safe fallback.
- **No external URLs** — no CDN, no fonts, no runtime fetches.
- **Prove it on device** — code is only real once the APK runs it.

---

## 8. Related

- `docs/ZAPOW.md` — the term and the GTA thought experiment
- `docs/FALLBACK.md` — the cascading fallback mechanism
- `docs/SEEDS.md` — the cascading mechanistic seed engine
- `docs/RADIO_CODED.md` — three radio stations without audio files
- `docs/DIALOGUE_CODED.md` — dialogue without voice actors
- `docs/STORY.md` — narrative frame and tensions
- `docs/CIRCUIT.md` — the road network as circuit
- `docs/q_and_a/FILE_SIZE.md` — local assets rule
- `www/assets/FORMAT.md` — file formats when files are needed

---

## 9. The Mottoes, Recorded

> **"It's all code anyway."**
> — Director@paradisio

> **"One island. Many lives."**
> — Paradisio world motto

> **"There is never 2 or more options — only the best option."**
> — Team working motto

Three mottoes. One project. One identity.