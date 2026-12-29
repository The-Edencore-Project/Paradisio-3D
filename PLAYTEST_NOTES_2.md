# PARADISIO — PLAYTEST NOTES 2 / BUILD TODO

**Captured:** 29 December 2026
**Status:** Decisions locked from playtest review. Nothing in this list is built yet — this is the brief for the next build.
**Companion docs:** `ATMOSPHERICS.md` (photographic direction, already in repo)

---

## 0. BASELINE — WHERE THE CURRENT BUILD STANDS

From the last playtest stats overlay:

| Metric | Current |
|---|---|
| Triangles | ~351k |
| Palms | 786 |
| Street lamps | 436 |
| Beach fires | uncapped |

Known weak spots: too many palms, too many beach fires, tangled road network,
no true shadows, flat silent city, six-button directional pad eating the screen.

---

## 1. WORLD SIMPLIFICATION

- [ ] **Remove flyovers** — marked done in the last pass, but `main.js` in this
      snapshot still imports `createFlyovers` — confirm it is gone in the next build
- [ ] **Cap beach fires at ~12** (currently uncapped)
- [ ] **Thin out palm trees** — 786 is too many; reduce count, scatter and vary size
- [ ] **Simplify the road network** — remove the spaghetti tangles, keep main avenues
- [ ] **Static baked moon shadows** — decals generated once at world build
- [ ] **Small inland lakes** — 2–3 low-poly water surfaces in green zones
- [ ] **Fountains** — one simple jet per lake / plaza

### Moon shadows — the rule
The moon never moves, so shadows are baked once at generation and cost nothing at runtime.

- Buildings taller than a player get a shadow decal; small props, lamps and rocks do not
- Shadow length and opacity scale with building height:

| Object | Shadow length | Opacity |
|---|---|---|
| Tall skyscraper | Long | Medium–high |
| Medium building | Medium | Medium |
| Low building | Short | Low / skip |
| Wall / fence | Short thin | Low |

- Soft, faint, not deep black; direction identical for every object
- Sits under lamp light pools so it looks natural
- **No dynamic real-time shadows** — moving cars, chopper, criminals never cast

### Palms — 5 experimental low-poly variants
Each palm randomly picks one of five designs in the next build so they can be
screenshotted in-game. Winner stays, other four are deleted.

| Variant | Style | Tris |
|---|---|---|
| #1 | Readable standard low-poly | ~20 |
| #2 | Natural layered | ~24 |
| #3 | Cheapest cube leaves | ~16 |
| #4 | Strong tropical silhouette | ~22 |
| #5 | Unique spiky stylised | ~26 |

Old palms estimated ~70 tris each → 786 × 70 ≈ **55k tris**. Switching to #3 saves ~42k.

---

## 2. GREEN CITY — NEW PLANTING

Target: island garden city feel, every asset under ~40 tris, batched by type.

| Plant | Tris | Where |
|---|---|---|
| Grass tuft | 16–24 | verges, parks, harbour grass |
| Box ball topiary | 16–24 | medians, park borders, entrances |
| Standard / pleached tree | 16–20 | avenues, promenades |
| Reeds / tall grass | 20–32 | shoreline, lake edges |
| Flower cluster | 20–36 | gardens, roundabouts |
| Yucca / cordyline | 24–36 | coastal edges, modern plazas |
| Bamboo | 24–28 | screens, garden edges |
| Agave | 20–30 | sculptural focal points |
| Bush | 24–40 | garden borders |
| Azalea / rhododendron | 26–36 | drifts of 3–5, park and lake edges |

### Azalea colour variants
1. Pink — soft blush → deep rose
2. Purple — lavender → violet
3. White — pure white, cream centre
4. Red — bright crimson
5. Golden rainbow — yellow → peach → apricot

Rule: no alpha billboard foliage (overdraw kills budget GPUs); solid low-poly mesh only.

---

## 3. HARDSCAPE

| Element | Unit | Tris / unit |
|---|---|---|
| Paved path | 10 m segment | 40–64 |
| Stone wall | 2 m section | ~10 |
| Arch / gateway | each | 12–16 |

- **Paths:** main boulevard 4–6 m light grey slabs; garden path 1.5–2 m beige flagstones; gravel walk 1–1.5 m; plaza surfaces large square slabs. Pattern baked into texture, not geometry.
- **Walls:** garden boundary ~1 m, retaining 1.5–2 m, formal ashlar 1.2 m, low kerb 0.15 m.
- **Arches:** garden arch 2.5–3 m, plaza gateway 5–6 m, harbour arch 4 m, trellis arch 2.5 m.
- All batched by material.

---

## 4. TOPOGRAPHY (reference for world build)

- Rounded, irregular island; highest ground north/west, sloping to harbour on south/east
- Gentle throughout — no cliffs; 5 m contour interval; roads follow contours
- Zones: shoreline 0–2 m · terraces 2–8 m · mid slopes 8–20 m · high ground 20–35 m · summit 35–45 m
- Harbour in a sheltered cove on the leeward side
- Heightfield grid 32×32 or 64×64 → **≤ 8,000 tris** for the whole island

---

## 5. SOUND & ATMOSPHERICS

Layered, spatialised, fades with altitude. Nothing loud or constant.

- [ ] **Base ambience** — low city hum (altitude‑dependent) + faint ocean near coastline
- [ ] **Sparse city layer** — distant sirens, rare quiet car honks, light traffic rustle (only low over built-up areas)
- [ ] **Weapon one-shots** — bomb detonation thud, rocket launch whoosh, rocket impact, enemy launch, enemy impact
- [ ] **Criminal hit sounds** — short guttural grunt / groan only

### Rules
- Max two ambient clips playing at once
- Ambience fades to nothing at high altitude
- Short compressed clips, no long loops
- **No screams, no graphic pain sounds**

---

## 6. CONTROLS

- [ ] **Replace all six directional buttons with one circular thumb disc**
  - Centre = neutral
  - Push up = climb · down = descend · left/right = bank
  - Diagonal = combined climb + bank
  - Semi-transparent, highlights only while touched
- [ ] Keep **ROCKET** and **BOMB** buttons only, on the opposite side of the screen

---

## 7. WEAPONS — MACHINE GUN TURRETS

- [ ] **One turret each side** of the helicopter
- [ ] **Tracers** — bright orange-yellow streaks, one every few rounds, slight motion blur, short fade
- [ ] **Muzzle flash** at each turret
- [ ] **Overheat system** — prevents endless spraying, adds tactical layer
- [ ] Small screen shake on full auto

| Weapon | Role |
|---|---|
| Rockets | Heavy damage, slower rate of fire |
| Bombs | Area damage, dropped downward |
| Machine guns | Continuous fire, low damage per round |

### Rocket range rule
- [ ] **Rocket maximum effective distance = 150 m.** Beyond that: lose lock / miss / no full damage. Forces the player down close to the city and the danger.

---

## 8. HAPTICS

- [ ] Machine gun — rapid short pulses while firing
- [ ] Rocket launch — one strong sharp pulse
- [ ] Bomb detonation — deep heavy rumble
- [ ] Climb / descend — very faint slow pulse
- [ ] Bank / turn — gentle faint buzz
- [ ] Turbulence / near buildings — slightly stronger short buzz
- [ ] Hard impact / near miss — short sharp jolt
- [ ] **On / off toggle in settings**

Rules: movement haptics far weaker than weapon haptics; never continuous strong vibration; test on budget phones.

---

## 9. PERFORMANCE ITEMS

- [ ] **Batch all 436 street lights into one merged mesh** — 436 draw calls → 1
- [ ] Street lights stay as they are otherwise: 3D pole + 3D lamp head + 2D billboard halo (confirmed correct, do not change)

---

## 10. ALREADY DONE (previous passes)

- [x] New pilot HUD — speed tapes, heading, reticle, hull bar
- [x] City night lighting — neon tower edges, interior window glows
- [x] Helicopter flight physics
- [x] Rocket and bomb weapon systems
- [x] Civ / criminal scoring system
- [x] City dialogue / pilot / chief text pop-ups

---

## BUILD ORDER (suggested)

1. Street light batching + palm variant experiment (biggest perf win, easiest to verify)
2. Road simplification, beach fire cap, lakes, fountains
3. Moon shadow decals
4. Thumb disc controls
5. Machine gun turrets + tracers + overheat + rocket 150 m cap
6. Sound layers
7. Haptics + toggle
8. New planting and hardscape assets

---

## OPEN QUESTIONS

- Which of the 5 palm variants wins (decide from in-game screenshots)
- Confirm flyovers truly removed in the current build
