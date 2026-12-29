# Paradisio-3D — Open World, Seeds & Story

Project: Paradisio-3D (app ID `com.edencore.paradisio`)
Status: Design notes — agreed with the Director, 29 Dec 2026
Source: A conversation between the Director and Dola after the G10 console and G11 ambience builds
Related: `docs/SEEDS.md`, `docs/STORY.md`, `docs/AMBIENCE.md`, `docs/GARDEN_CITY_ISLAND.md`

---

## 0. Why this document exists

The Director asked a set of plain-language questions:

- What are we building — an open world or a closed world?
- Can we really do all this in an app without servers?
- How many sandboxes or stages can we add? Is there a limit?
- Can we do animations? Seeds?
- Can a seed generate millions of animation combinations?
- Could the pilots go home, climb out of the chopper, talk to their wives — seen through their eyes, by moving the camera?

This is the written answer to all of them. It is written in plain language on purpose — it doubles as a glossary.

---

## 1. Where we are today (29 Dec 2026)

| Area | State |
|---|---|
| Active world | **Garden City Island** preview (old night city still untouched in `main.js`) |
| Flight | 300 mph top speed, climb 120 m/s, descend 150 m/s — **Garden preview only** |
| HUD | Speed in **MPH**, altitude in **metres**, area in **sqm** (`66,900,000 sqm`) |
| Touch console (G10) | DIRECTION pad (GO + slide to steer/climb); convex sticky SPEED slider with a plain handle; **three separate weapon buttons** — MG (biggest, fires while held), RKT, BMB (placeholders) |
| Weapons | Live MG tracers (`createTracers.js`); no targets, no gun sound yet |
| World life (G7) | 2,287 lamps, keep corner lights, ~2,368 glow points, 294 cars on the rings |
| Ambience (G11) | 4 sweeping searchlights, 20 pulsing red keep beacons, 84 sky lanterns, 10 patrol boats + 2 crater-lake boats |
| Cost | ~60–77 draw calls, ~120–127k triangles, 52–60 FPS on the Director's tablet |
| Build | GitHub Actions builds the APK; Dan pastes full files in GitHub's web editor |

---

## 2. Open world or closed world?

**Paradisio-3D is an open world — bounded by the sea — and today it is a sandbox.**

| Term | Plain meaning |
|---|---|
| **Open world** | One big continuous map you roam freely. No levels, no loading screens, no fixed order. Usually finite — an island, a city. "Open" means free to roam inside it, not infinite. |
| **Closed world / linear / level-based** | The game is a sequence of separate stages or corridors. Beat stage 1, load stage 2. Classic arcade helicopter games (Thunder Blade and its 1987 cousins) worked like this. |
| **Sandbox** | An open world with no goals yet — the world is the toy. |
| **Bounded** | There is an edge you cannot pass. Ours is a soft invisible boundary just beyond the coast (`boundRadiusMargin: 1300`). GTA's world is an island too. |

**Where it can go:** open world **plus** activities — patrol routes, drones to shoot, a boat to escort — dropped into the same island, never forced, never locking you out of anywhere. The GTA model: open world first, activities layered on top.

**Why not closed stages?** They would throw away the free roam the Director is practising, and the island is too good to gate.

---

## 3. No servers needed

Once the APK is installed, the game is **completely self-contained and works offline**.

- The whole game is HTML, JavaScript and Three.js packed inside the app by Capacitor. Android opens the files locally — no internet, no login, no downloads.
- The island is **not a giant map file**. It is generated from a few numbers by code that runs at startup. That is how 66.9 km², 20 keeps, 60 turrets, 2,287 lamps, 294 cars and 84 lanterns fit in a couple of megabytes.
- The only "cloud" anywhere is the **build step**: GitHub's servers compile pasted files into an APK. After installation GitHub is never touched again.

**What would need a server later:** online leaderboards, cloud saves across devices, multiplayer. Everything single-player — missions, targets, sounds, story scenes, the growing world — runs on the tablet.

---

## 4. Stages and sandboxes — is there a limit?

**Practically no limit.**

- A **stage** is one world module plus a switch that says which one to load. That is exactly how the old night city (`main.js`) and Garden City (`gardenPreview.js`) already sit side by side. A third island, a harbour stage or a volcano-interior stage is one more file and one line in the switch.
- **Only one world lives in memory at a time.** Moving to the next stage disposes the old one and builds the new one — that is how it stays at 60 FPS.
- Worlds are generated from code, so each one is tiny (kilobytes of numbers, not a big map file). Fifty stages would still be a small download; they load on demand.
- The real ceiling is the **tablet's memory and GPU**, and how much can be built well — not a count of stages.

---

## 5. Seeds

A **seed** is a single number that makes a generator produce the same result every time. Change the number and you get a variation — same rules, new outcome.

### Two kinds of seed

| Kind | What it changes | When it takes effect |
|---|---|---|
| **Design seed** | The island's shape: coast wobble, coves, beaches. Lives in `cockpit/garden.js` (`GARDEN.seed = 20261229`) and is baked by the generator in CI into `garden_world.json` | Needs a rebuild |
| **Runtime seed** | Lamps, cars, colours, lantern drift, boat phases, searchlight timing, any live motion | Changes instantly on the tablet |

### Already in the code

- `GARDEN.seed` → coast, coves, beaches.
- `createGardenLife`: `mulberry32(seed ^ 0x51ed270b)` → lamp spacing, car colours, traffic phases.
- `createGardenAmbience`: `mulberry32(seed ^ 0x2f9a41c7)` → lantern spawns, boat routes and speeds, searchlight phases.
- `docs/SEEDS.md` already plans the formal version: **one root seed in `cockpit.js`**, with every system deriving its own sub-seed (`deriveSeed(root, 'terrain')`, `deriveSeed(root, 'traffic')` …) and device tier affecting density only, never layout.

### Proposed next step — the master seed

Add one number to `cockpit.js`:

```js
seeds: { root: 20261229 }
