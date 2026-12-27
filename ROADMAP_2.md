# Paradisio — Roadmap 2 (Future Threads)

Project: Paradisio
Status: Approved — forward plan

## Purpose

Consolidate every planned pass, system, doc and idea discussed after Pass A.3,
so future threads can pick up cleanly.

This does not replace `ROADMAP.md` (vision, Thunderoll, media, specialist AI).
It is the **build queue** — what gets coded next and in what order.

---

## 1. Where We Are (end of this thread)

**Shipped and working:**
- Pass A.1 — wide roads, pavements, kerbs, seating, palm planters, tower
  spacing, window lit scale, faster gunship, mph HUD
- Pass A.2 — louder audio, `maxAlt: 1000`, flyovers (decks, ramps, piers,
  barriers, deck dashes), pavement trim under flyovers
- Pass A.3 — full gas-turbine synth audio (rotor thrum, blade slap, engine
  rumble, dual turbine whine, jet hiss, waves, wind), flyover visual
  separation (lighter deck, continuous barriers, deck streetlights, underpass
  shadow, flush ramps), `maxAlt: 6000` with altitude look-down camera and
  dynamic fog expansion, park palm rings shrunk to clear roads

**Docs in repo:**
- `GROUNDRULES.md`, `docs/PHILOSOPHY.md`, `docs/SEEDS.md`, `docs/RADIO_CODED.md`
- `docs/ISLAND_GEOGRAPHY.md`, `docs/MAYOR_ESTATE.md`, `docs/ART_DIRECTION.md`
- `docs/STORY.md`, `docs/CIRCUIT.md`, `docs/FALLBACK.md`, `docs/AMBIENCE.md`
- `docs/CITY_SCALE.md`, `docs/MAP_DESIGN.md`, `docs/NEON_AND_FLIGHT.md`
- `docs/moodboards/CHARACTERS.md`, `docs/q_and_a/FILE_SIZE.md`
- `docs/HANDOFF.md`, `ROADMAP.md`, `COLLAB.md`, `OPTIMISATIONS.md`
- `LICENSE.md`, `NOTICE.md`, `www/assets/FORMAT.md` + folder READMEs

**Reference code in `docs/code_store/`:**
- Edencell v2 (five small neural nets, live learning, voices)
- Ember (persistent flame companion, device-coupled)
- Thunderoll single-file reference (original game)

---

## 2. The Three Visual Pillars (locked)

Every future pass checks against `docs/ART_DIRECTION.md`:

1. **Architectural Truth** — believable, dimensionally real world
2. **Stylised Life** — distorted/cartoonish humans & animals, silhouettes,
   shadows, voices — no uncanny valley
3. **Artistic Atmospherics** — Monet haze, parallax depth fade, dynamic tint
   grades (browns/blacks/whites core + spectrum splashes; purple → burnt
   orange → coffee → vanilla → storm grey)

---

## 3. Pass Queue — Coding

### Pass A.4 — Egg Island, Volcano, Summit Estate, Road Diet (next)
**5 files max:**
1. `www/data/world.json` — UPDATE — egg-shaped island (~5 km × 3.4 km), coves,
   pruned road network (~15–18 miles), districts arranged by flank, Old Circuit
   Climb, reserved airport flat
2. `www/js/cockpit.js` — UPDATE — `mountain`, `estate`, `airport` (reserved),
   adjusted atmosphere/ships/harbour radii for larger island
3. `www/js/world/createMountain.js` — NEW — Arenal-style stratovolcano cone,
   crater rim, crater lake, cascade terraces, river to Harbour Bay
4. `www/js/world/createMayorEstate.js` — NEW — Summit Estate on the crater rim:
   pavilion, eternity pool, sunbathing deck helipad, whisky terrace, garden,
   exterior lights
5. `www/js/main.js` — UPDATE — wire mountain + estate (mountain before roads)

### Pass A.5 — Airport (5 files)
- `createAirport.js` — NEW — 1,200 m runway, markings, edge lights, taxiway,
  apron, terminal, hangar, tower, parked jets
- `cockpit.js` — `airport` config block
- `world.json` — exact runway coordinates + access road
- `main.js` — wire in
- UI/CSS — optional HUD marker

### Pass A.6 — Road Winding Fix + Car Mode (5 files)
- Fix black triangular wedges on road/pavement edges (winding/normal bug in
  `createPavements` / `createFlyovers` deck skirts)
- `createCar.js` — NEW — coded low-poly inspection car
- `cockpit.js` — `car` config block
- `main.js` — Car Mode + heli ↔ car toggle, HUD indicator
- `index.html`/`style.css` — mode toggle button

### Pass B — Flora, Parks, Lakes, Fountains, Monuments (5 files per sub-pass)
- Tropical flora: banyan/fig, banana/broadleaf, frangipani, bamboo, hibiscus,
  bougainvillea, heliconia (all coded, instanced)
- Garden squares, grand parks, greenways, waterfront gardens
- Lakes with shorelines, small boats
- Fountains (fake-bloom water)
- Monuments: obelisk, statue on plinth, arch, compass rose
- Geothermal hot springs at volcano foot
- Waterfalls: additive scrolling ribbons + plunge pools

### Pass C — Signage, Billboards, Heritage (5 files)
- Neon blade signs on towers (tasteful, density budgeted)
- Side-of-tower billboard panels + repo image system + procedural neon fallback
- Harbour nightlife concentration
- Old circuit heritage: grandstands, turn markers, paddock building, plaques
- Billboards as future monetization hook (native ad overlay) — separate discussion

### Pass D — Traffic (5 files)
- Road traffic: cars 180–250, vans 25–40, lorries 10–18, bikes 30–50 = 4 draw
  calls via instancing, instance colours
- Sea traffic: tenders from cruise ships, pier boats, narco boats, sailboats
  (2–3 instanced meshes)
- Air traffic: 20–40 birds (1 instanced mesh)
- Flow rules: closed loops wrap seamlessly; open roads bounce or despawn/respawn
- Lane model: ±(width/2 − inset), right-hand drive

### Pass E — Crime Ecosystem / Thunderoll Gameplay (5 files)
- Gun cars (weaves, turrets, fire, stun)
- Narco boats (routes, disable)
- Bank crews (escape vehicles, heist timers)
- Bombs, rockets, explosions, hull/score HUD
- Crime wave pacing and escalation
- Ported from the Thunderoll single-file reference into the modular paradigm

### Pass F — Audio Expansion (5 files per sub-pass)
- `audioEngine.js` — NEW — shared Web Audio context, unlock, helper builders
- Refactor `helicopterAudio.js` to ask engine for context
- `cityAudio.js` — NEW — distant sirens, gulls, far gunfire, church bell
- `radioAudio.js` — NEW — three stations, speechSynthesis + bandpass + AM
  static, walkie-talkie, optional clips via fallback
- `combatAudio.js` — NEW — explosions, rockets, bombs, hits
- `radioLines.js` — NEW — Harbour / Breeze / Crossroads dialogue text
- `radio` config block in `cockpit.js`
- Radio ticker HUD + station switching

### Pass G — Silhouettes, People, Street Life (5 files)
- `createSilhouettes.js` — NEW — seeded silhouette templates (standing, walking,
  seated, leaning, biker, tourist, worker, cop, crime boss, dogs)
- Long side-lit cast shadows (distorted planes)
- Rim light from lamp amber / harbour cyan / neon magenta
- Distance tint ladder (near black → mid coffee → far fog grey)
- Coded voices (speechSynthesis + crowd murmur + footsteps)
- Parallax depth composition (foreground framing silhouettes)

### Pass H — Dynamic Tint Grades & Weather/Time (5 files)
- `grades` config block in `cockpit.js` (coffee, vanilla, glow, midnight,
  storm, dusk)
- CSS overlay + scene fog/background/ambient tint driven together
- Sweeping grades: purple high → burnt orange low; district grades
- Day/night cycle + storm events
- Mood/station-driven tint shift (Breeze = vanilla, Crossroads = cold grey)

### Pass I — Racing Modes (5 files per mode)
- Car racing: circuit checkpoints, laps, times, ghost cars (recorded path)
- Boat racing: harbour + cruise ring, water physics
- Underwater racing: reef concept (long-term)

### Pass J — Seed Engine + NPC Templates (5 files)
- `www/js/seeds.js` — NEW — root seed, FNV-1a system seed derivation,
  device tier cascade (low/mid/high), fallback chain
- Refactor world modules to use `Seeds.for(system)` instead of `Math.random()`
- `createNPCs.js` — seeded silhouette templates (clothes, hair, height, build,
  accessory, role)
- Determinism test
- Root seed in `cockpit.js`, logged on boot

### Pass K — Radio / "World Notices You" (5 files)
- Rule-based noticing (default, offline)
- Line selection from player behaviour (district, speed, civilian hits, repeat
  visits)
- Optional LLM layer (opt-in, remote, fails safe)
- Edencell integration as local noticing layer (from code_store) — future

### Pass L — Story Interludes (5 files per episode)
- Cutscene camera, crew walking, boarding, dialogue UI
- **Summit Estate interlude** — land on deck, Mayor whisky scene, orders
- Helipad, Precinct, Drive Home, Balcony scenes

---

## 4. Docs Still To Write

**Tier 1 — needed for A.4/A.5/A.6:**
- `docs/ROAD_REDESIGN.md` — exact pruning plan for A.4; which roads stay/go,
  target counts, Old Circuit Climb, named corners
- `docs/DISTRICTS.md` — district identities, signatures, grades, building mix
- `docs/AIRPORT.md` — the small private airstrip plan

**Tier 2 — systems:**
- `docs/TRAFFIC.md` — road/sea/air traffic counts, flow, lane model
- `docs/CRIME_ECOSYSTEM.md` — Thunderoll enemies, operations, escalation
- `docs/CAR_MODE.md` — inspection vehicle design & toggle

**Tier 3 — supporting:**
- `docs/AUDIO_SYSTEM.md` — one engine, per-voice modules, audioConfig,
  speechSynthesis profiles
- `docs/HISTORICAL_CIRCUIT.md` — grandstands, markers, heritage layer
- `docs/WEATHER_AND_TIME.md` — day/night, storms, tint timing
- `docs/ECONCORE_UMBRELLA.md` — Paradisio + Ember + Edencell as code-first
  family (the "jack-in-the-box" thesis)
- `docs/RACING_MODES.md` — car / boat / underwater racing design

---

## 5. Open Threads (unresolved ideas from this thread)

- **Black triangular wedges** on road/pavement edges — winding/normal fix
  needed (Pass A.6)
- **Civic count 9 vs 10** — `reserveSpot` race in `createBuildings`; minor fix
- **`audioConfig.js` duplicated keys** (`rumbleSpeedGain`, `turbineSpeedGain`) —
  JS keeps last value so gains work; frequency scaling intent lost (low priority)
- **Car mode toggle** — heli ↔ car button; needs UI addition
- **Airport flat reservation** — rule to enforce in A.4 `world.json`
- **Egg island scale** — 5 km × 3.4 km; `createIsland` currently uses `radiusX`
  for both axes — needs elliptical support + ellipse distance checks in
  buildings/palms/ships
- **Crater lake position** — inside crater rim; estate on rim looking down long axis
- **Waterfall visuals** — additive scrolling ribbons + plunge pool discs (Pass B)
- **Edencell** — reference in code_store; future local noticing layer for radio
- **Ember** — reference in code_store; own app in Edencore or story object in
  interlude (not a Paradisio mechanic)
- **User-uploaded billboard photos** — local-only, opt-in, later Pass C+
- **Billboards as ad placeholders** — native ad overlay triggered by billboard
  interaction; separate discussion
- **Ghost cars** — recorded path replay for racing modes (Pass I)
- **Multimodal play** — chopper, car, boat, avatar, NPC roles — sequenced,
  one mode per pass; car racing natural next after traffic
- **Mottoes** — "It's all code anyway" (Director), "One island. Many lives."
  (world), "There is never 2 or more options" (team)

---

## 6. Ground Rules Reminder

See `GROUNDRULES.md`. Critical for every future thread:

1. Wait for 🚦 before generating files
2. Max 5 files per phase, then playtest
3. File block format: **File:** X/Y · **Title:** path · **Status:** NEW/UPDATE ·
   **Description:** 1-2 lines · **Code:** full file in one block
4. Full files only — no snippets
5. `cockpit.js` controls everything — no magic numbers in modules
6. Local assets only — no CDN
7. Wait for all requested screenshots before replying
8. Only the best option
9. The Director uses GitHub mobile app — copy-paste must work cleanly

---

## 7. How to Use This Doc in a New Thread

1. Read `GROUNDRULES.md` first
2. Read `docs/HANDOFF.md` for current state
3. Read this `ROADMAP_2.md` for the forward queue
4. Read `docs/ART_DIRECTION.md` for the three pillars
5. Read `cockpit.js` — source of truth for all tunables
6. Check the Director's last message / screenshots for latest playtest
7. Wait for 🚦 before any file generation

---

## 8. The Promise

A small APK that opens like a flying demo — but holds a whole deterministic
volcanic resort island, seeds, three radio stations, a media war, an observant
world, coded audio, stylised silhouettes, dynamic tint grades and a story
about a guardian gunship crew carrying the cost of keeping paradise from
falling to organised crime, terrorism and espionage.

**Tiny box. Big spring.**

**"It's all code anyway."**
