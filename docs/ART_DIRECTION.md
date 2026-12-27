# Paradisio — Art Direction

Project: Paradisio
Status: Approved

## Purpose

Define the visual identity of Paradisio so every future pass — mountain,
estate, flora, traffic, silhouettes, tint grades — checks against the same
three pillars.

---

## 1. The Three Pillars

### Pillar 1 — Architectural Truth
A believable, dimensionally real world:
- Wide boulevards (44/36/28/18.6 m), pavements, kerbs, flyovers.
- Realistic tower setbacks/gaps (26 m setback, 75 m gap).
- Egg-shaped volcanic island (~5 km × 3.4 km), crater rim & lake, cascades,
  river, coves, Summit Estate, reserved airport flat.
- The *world* is true to scale.

### Pillar 2 — Stylised Life
Humans and animals are not realistic — deliberately stylised, slightly
cartoonish, exaggerated:
- Tall, long-limbed, narrow-waisted silhouette templates (theatrical, not
  uncanny valley).
- Bold shapes: long coats, hats, scarves, dogs with stretched legs.
- **No full 3D human rigs / realistic faces** unless explicitly approved.
- People exist as **seeded silhouettes + long/distorted cast shadows + coded
  voices** (`speechSynthesis`, crowd murmur, footsteps, walkie-talkie).
- The same exaggeration applies to vehicles, palms, furniture — bold graphic
  outlines.

### Pillar 3 — Artistic Atmospherics
Monet over Giacometti — painterly air around graphic shapes:
- Painted sky/horizon gradients (canvas): lilac → dusty rose → burnt orange →
  deep violet; never flat colour.
- Soft dappled light & haze near lamps/windows/water.
- Canvas texture grain on roads, walls, pavements, water (painterly patina).
- **Parallax depth fade** — distance planes desaturate and tint into fog.
- **Dynamic global tint grades** (see Section 3).

---

## 2. Silhouettes, Shadows, Voices

- **Seed templates** (from `docs/SEEDS.md`): height, build, coat/hat/hair,
  posture, dog/accessory. Same seed = same silhouette.
- **Rim light / side light** — near-black figure with thin bright edge
  (amber lamp, cyan harbour, magenta neon).
- **Long side-lit cast shadows** — stretched dark planes on walls/pavement;
  shadow may be more distorted than the figure.
- **Distance tint ladder**:
  - Near: near-black + rim light
  - Mid: coffee/sepia brown-grey
  - Far: tinted fog colour (pure atmospheric grey/purple)
- **Parallax feel** — foreground framing silhouettes (lamppost, palm,
  railing), midground crowd, background haze — 2D-style depth in 3D.
- **Voices** — `speechSynthesis` with role pitch/rate + bandpass filter;
  non-verbal crowd murmur, footsteps, distant laugh, squelch.

---

## 3. Colour & Tint Grades (Global Stylisation)

Core palette:
- **Browns** (coffee, ochre, tobacco, sepia)
- **Blacks** (near-black silhouettes)
- **Bone whites** (highlights)
- **Spectrum / rainbow accents** — neon, harbour cyan, magenta, amber rim.
  Used sparingly — like ink splashes.

**Dynamic sweeping grades** — the whole game can shift across a spectrum
over altitude, district, story mood, or station:
- High altitude / rim: **deep purple** fog & sky, black silhouettes, ember lights.
- Descending toward downtown/harbour: purple → **burnt orange / amber / sepia**.
- Harbour nightlife: **cyan-magenta spectrum** over coffee shadow.
- Storm / Crossroads FM mood: cold **black-grey-white** lithograph.
- Breeze Radio / Mayor's estate: warm **vanilla-gold** wash + purple water.

Named grades in config: `coffee`, `vanilla`, `glow`, `midnight`, `storm`,
`dusk` (purple → burnt orange).

**Code-first implementation (no heavy post-processing):**
- Full-screen CSS gradient/vignette overlay with blend modes (`soft-light`,
  `overlay`, `multiply`, `color`) + opacity transitions.
- Scene `fog.color`, `scene.background`, and ambient/hemisphere lights tinted
  from the same gradient stops so 3D world and overlay move together.
- Distance tinting applied to silhouettes/objects (explicit grey/tint by distance).
- Driven by a `grades` config block in `cockpit.js`.

---

## 4. Surface Treatments

- **Roads:** light-grey asphalt, subtle painterly noise canvas texture.
- **Pavements/kerbs:** warm stone, slight grain.
- **Walls:** muted earth/stone with faint wash/stain texture (Monet patina).
- **Water:** deep navy/turquoise with soft dappled highlights; distance fade to
  grade colour.
- **Flyovers:** lighter concrete deck, pale continuous barriers, deck lights,
  underpass shadow.
- **Windows:** crossword occupancy — dark floors, dim curtains, cool TV glow,
  warm lamps.

---

## 5. What Not to Do

- No full photorealistic humans or uncanny faces.
- No flat digital gradients — paint the sky.
- No external CDN assets / no post-processing passes that cost full-screen GPU.
- No generic 3D open-world look — always the three pillars.

---

## 6. Tensions

> **Tension:** Everything is code.
> **Counter-tension:** The world must feel hand-crafted and visitable.
> **Resolution is the coder's job — do not flatten to one.**

> **Tension:** Architecturally true world.
> **Counter-tension:** Distorted, cartoonish humans and animals.
> **Resolution is the coder's job — truthful world, stylised inhabitants.**

> **Tension:** Silhouettes keep budget small and mood cinematic.
> **Counter-tension:** The player must still feel civilians as real people
> (hitting them is the story's cost).
> **Resolution:** Silhouettes + voices + story/radio fallout make each shadow
> feel like a life.**

---

## 7. Related

- `docs/ISLAND_GEOGRAPHY.md`
- `docs/MAYOR_ESTATE.md`
- `docs/SEEDS.md`
- `docs/RADIO_CODED.md`
- `docs/AMBIENCE.md`
- `docs/PHILOSOPHY.md`
- `www/js/cockpit.js`