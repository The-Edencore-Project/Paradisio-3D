🙏 Understood — save the work before the thread closes. My recommendation:

· Edencell + Ember → docs/code_store/ — they're complete works already. No changes needed. Just paste them as-is.
· Audio → captured in one handoff doc (not coded now — the full engine is 6–7 files, over the 5-file limit, and the next thread can pick it up cleanly in one pass).
· One docs/HANDOFF.md — carries everything a new AI thread needs: state, audio plan, Edencell/Ember roles, ground rules, mottoes, tensions.

Treating your "urgent, get them in now" as the 🚦.

---

File: 1/1
Title: docs/HANDOFF.md
Status: NEW
Description: Master handoff document for the next AI thread — current state, audio architecture plan (not yet coded), Edencell/Ember integration plan, ground rules, mottoes, design threads, and file locations.

Code:

```markdown
# Paradisio — Handoff

For the next AI thread. Read this first, before any code.

---

## 1. Where We Are

**Pass A.2 just delivered** — 5 files, waiting on the Director's playtest:
1. `www/js/audioConfig.js` — louder master (0.78) and rotor gains
2. `www/js/cockpit.js` — `maxAlt: 1000`, `flyovers` config block added
3. `www/js/world/createFlyovers.js` — NEW — elevated overpass decks + ramps + piers + barriers + deck dashes at major junctions
4. `www/js/world/createPavements.js` — trims pavements under flyover zones
5. `www/js/main.js` — imports flyovers before pavements, stats shows `Flyovers N`

Earlier passes already in repo: wide roads (44/36/28/18.6 m), pavements, kerbs, seating clusters, palm planters, forecourt plazas, tower/apartment/hotel spacing (architectural realism), window lit scale 0.35 (crossword puzzle occupancy), natural earth palette (grey asphalt), faster flagship gunship (maxSpeed 125, climb 46, descend 65), splash screen, procedural audio + particles.

**Pending:** Director playtest of Pass A.2 — waiting on screenshots + feedback.

---

## 2. What's Next (queued)

1. **Playtest Pass A.2** → feedback + screenshots → fix anything (Pass A.3)
2. **Audio pass** — see Section 3 (this is the immediate next big pass)
3. **Radio and noticing** — see Section 4
4. **Traffic** — cars, boats, harbour activity
5. **Racing modes** — car, boat, underwater
6. **Pass B** — flora, parks, lakes, fountains, monuments
7. **Pass C** — billboards, neon refinement
8. **NPC seed templates**

Order will be decided by the Director.

---

## 3. Audio Architecture — Planned, Not Coded

This is the design that was agreed but not yet written. Do NOT lose it.

### Files to create

- **`www/js/audioEngine.js`** (NEW) — **shared Web Audio context** for the whole app. One AudioContext (mobile WebView has a ~1-2 context limit). Exposes: `unlock()`, `setEnabled()`, `getContext()`, `makeNoise()`, `makeOsc()`, `makeFilter()`, `makeLFO()`. Everything else asks the engine.

- **`www/js/flight/helicopterAudio.js`** (EXISTS) — continuous: rotor thrum, blade chop, turbine whine, harbour waves, altitude wind. Refactor later to ask `audioEngine` for the context instead of creating its own.

- **`www/js/world/cityAudio.js`** (NEW, future) — ambient city/event sounds: distant police sirens, occasional gulls, far-off gunfire, church bell, fireworks. Not attached to a specific object — triggered by game events.

- **`www/js/audio/radioAudio.js`** (NEW, future) — three stations (Harbour/Breeze/Crossroads) via text → speechSynthesis → optional clip. Includes walkie-talkie cop voice + squelch. Includes AM static bed.

- **`www/js/audio/combatAudio.js`** (NEW, future) — explosion, rocket launch, bomb drop, bullet hit, near-miss. Kept separate because combat will grow.

- **`www/js/radioLines.js`** (NEW, future) — dialogue text for the three stations in JS. Short lines, tone matching each station's bias. No real countries, no real orgs, no real people.

### The rule

**One file per voice/system, NOT one file per sound.**
- Sirens → `cityAudio.js`
- Radio stations → `radioAudio.js`
- Walkie-talkie → `radioAudio.js`
- Explosions → `combatAudio.js`
- Rotor → `helicopterAudio.js`

Never create one file per sound. That blows the AudioContext budget.

### Control

- **`www/js/cockpit.js`** — game-level switches and behaviour (`radio.defaultStation`, `audioEnabledByDefault`, `radio.tickerDurationMs`, event triggers)
- **`www/js/audioConfig.js`** — sound engineering numbers (volumes, gains, frequencies, pitch, rates) AND cascading fallback candidate lists
- **`www/js/radioLines.js`** — text/dialogue data
- **Never touch the audio modules** for tuning

### Cascading fallback (every sound)

Each sound has a candidate list in `audioConfig.js`. Resolved top-to-bottom:

```js
sfx: {
  sirenFar: ['synth:siren', 'sfx/siren-far.ogg', 'silent'],
  walkie:   ['synth:walkie', 'radio/walkie-01.ogg', 'text:fallback']
}
```

Order: synth → alternate format → file → silent. See docs/FALLBACK.md.

Radio stations — voice profiles

· Harbour Radio (talk, defends Chief): rate 1.05, pitch 1.0, slightly clipped
· Breeze Radio (music, defends Mayor): rate 0.92, pitch 1.02, smooth
· Crossroads FM (news, criminal interests): rate 0.90, pitch 0.88, low and sceptical

Speech synthesis routed through a bandpass filter + AM static bed so TTS sits inside the same radio ambience, not dry.

See docs/RADIO_CODED.md for full spec.

Decibels reference

Web Audio GainNode.gain is linear amplitude (0..1). Formula: dBFS = 20 * log10(linear).

· Current master 0.78 ≈ −2.2 dBFS
· Rotor base 0.30 × 0.78 ≈ 0.234 linear ≈ −12.6 dBFS
· Turbine 0.04 × 0.78 ≈ 0.031 linear ≈ −30 dBFS
· Waves 0.085 × 0.78 ≈ 0.066 linear ≈ −23.6 dBFS

Raising gains beyond ~1.0 summed across layers will clip. Keep summed linear under ~0.95.

---

4. Edencell — Reference Code in Code Store

What it is: Five tiny neural networks (2→2→1 sigmoid, backprop) learning a 2-input boolean rule each, live, in front of the viewer. Creatures with rim lights. Live loss chart. Each seat speaks based on loss trend (rising → doubt, falling → relief, flat → watching).

Files (Director to paste into code_store as-is):

· docs/code_store/edencell_v2.py — Tkinter desktop app, ~450 lines
· docs/code_store/ember_app.js — Ember app entry
· docs/code_store/ember_soul.js — Ember state machine (persistent localStorage, grudge memory, circadian, tap rhythm)
· docs/code_store/ember_index.html — Ember UI shell

Plus capacitor.js, face.js, feelings.js reference files (not yet pasted — optional).

Possible Paradisio role (future)

Edencell as the local noticing layer. Instead of calling a cloud LLM (needs network, cost, moderation), a council of small nets (Edencell shape) is trained live on player behaviour:

· How cautious or reckless the player is
· Whether they fly at night or dawn
· Whether they favour harbour or downtown
· Whether they return to the same places
· Whether they've hit civilians

Those learned preferences feed Harbour Radio / Breeze Radio / Crossroads FM line selection — "We're hearing reports of a particularly quiet pilot tonight" vs "Thunderoll has been busy over the harbour again."

It is local, tiny, deterministic-ish, never needs the network. It fits docs/SEEDS.md — the council is the learning layer, the device cascade is the runtime layer.

Also matches README_2.md: "Edencells learn gently and locally — no data leaves your device."

NOT for the current pass. Future pass — one of the "specialist AI" research items from ROADMAP.md.

Ember — reference only

What it is: A flame creature with persistent state in localStorage, device-coupled via Capacitor (battery, charging), tap rhythm detection, grudge memory, circadian rhythm. Reads absence time. Dies after two weeks of neglect. Greets based on last interaction: "You were frantic last time. Are you okay?" "You hurt me last time."

Possible roles:

· Its own app in Edencore. Complete, Capacitor-ready, code-first, emotionally coherent. Doesn't need Paradisio.
· A story object, not a mechanic. In an interlude, the pilot's kid has an Ember on a tablet. The player sees it for two seconds. The crew's home life is fragile — even the flame notices.

NOT a Paradisio mechanic. It would clash with the guardian gunship tone.

---

5. Ground Rules (from GROUNDRULES.md)

1. 🚦 gate — wait for 🚦 before generating any file
2. Max 5 files per phase before a playtest — split if more needed
3. Every file format:
   · File: X/Y
   · Title: exact path
   · Status: NEW or UPDATE
   · Description: 1-2 lines
   · Code: one complete block (full file)
4. Full files only — never snippets unless the Director asks
5. Cockpit controls everything — all tunables in cockpit.js (or dedicated config file). No magic numbers in modules.
6. Local assets only — no CDN, no fonts, no runtime fetches. Everything in www/, bundled in APK.
7. Wait for all requested screenshots before replying (e.g. "wait for 6 screenshots")
8. Only the best option — no menus of alternatives; make the call and justify briefly
9. The Director uses GitHub mobile app — copy-paste must work cleanly

---

6. Mottoes

· "It's all code anyway." — Director's motto
· "One island. Many lives." — world motto
· "There is never 2 or more options — only the best option." — working motto

---

7. Key Design Threads — Do Not Lose

Roads and city

· Wide roads: coastal 44 m (24 carriageway + 10 pavement × 2), arterial 36 m, main 28 m, industrial 18.6 m
· Pavilion heights: pavementHeight: 0.42, kerbHeight: 0.48, road surface 0.35
· Seating clusters on coastal/arterial pavements (seaward on coastal, roadward on arterial)
· Palm planters (planter radius 1.3, colour #3b3730)
· Flyovers at major junctions (deck height 15 m, ramp length 150 m, deck width ~0.74 of road)
· Tower setbacks/gaps tuned: towerSetback: 26, towerGap: 75, towerCornerClearance: 14, towerFallbackStep: 120
· Apartment/hotel spacing similarly tuned

Windows — crossword puzzle

· windowLitScale: 0.35 (global multiplier, was 0.5)
· Whole floors dark, some stretches active, dim curtains, cool TV glow (#8ec8f2), bright lamp (#fff2d0)
· Building-level occupancy variance 0.35 + Math.random() * 0.45
· Horizontal clustering: some stretches of rooms dark, some bright

Natural palette

· Road surface: #484d54, dashes: #e8dcc0
· Pavement: #5c5952, kerb: #848076
· Ground: #252d24, park grass: #2a3b28, park path: #8c8270
· Sand: #6f6858
· Building towers: hues 0.06–0.10 (warm earth) or 0.58–0.62 (cool stone), low saturation 0.10–0.20
· Palm fronds: hue 0.28–0.31, sat 0.30–0.40, light 0.16–0.20 (muted tropical)
· Tower caps: #1f2229, #2a2d35

Flagship gunship

· maxSpeed: 125, accel: 52, brake: 64, yawRate: 1.35, drag: 0.38
· maxClimb: 46, maxDescend: 65, climbResponse: 11, descentResponse: 13, ceilingSoftZone: 80
· maxAlt: 1000
· Camera: followBack: 38, followUp: 12, lerp: 3.5, lookForward: 15

Radio / media war

· Three stations: Harbour Radio (Chief), Breeze Radio (Mayor), Crossroads FM (criminal interests)
· Harbour Radio defends the Chief. Breeze makes Paradisio sound like paradise. Crossroads sows doubt.
· Player hears which version is winning. Player figures it out.

Narrative frame

· Paradisio was a luxury resort; now organised crime, terrorism, rogue-state proxies, espionage use it as a crossroads.
· The city bought a flagship gunship (Thunderoll) to hold the line.
· The player is the good guys — not a criminal fantasy.
· Crew has psychological cost: drink, gamble, hit civilians.
· Chief defends team to hostile media; also accountable to public.
· Mayor publicly the saviour, privately enjoys the chaos, overlooks casualties.

See docs/STORY.md, docs/CIRCUIT.md, docs/moodboards/CHARACTERS.md, ROADMAP.md.

Tensions (intentional, do not flatten)

· It's all code anyway / The world must feel hand-crafted and visitable
· One island, many lives / Thunderoll is the focus
· The player is noticed by the world / The world is a machine that does not know you
· Public saviour / Private chaos
· Protective of his people / Accountable to the public
· Best gunship crew / They drink because of what they've done

See docs/STORY.md for the full tension list.

---

8. Docs Already in the Repo

· docs/PHILOSOPHY.md — "It's all code anyway", code-first hierarchy, files as last resort
· docs/SEEDS.md — Cascading Mechanistic Seed Engine: root seed → system seeds → device tier → fallback
· docs/RADIO_CODED.md — three radio stations, text → TTS → optional clip → silent
· docs/STORY.md — narrative frame, three stations, tensions
· docs/CIRCUIT.md — road network as circuit, road taxonomy
· docs/FALLBACK.md — cascading fallback mechanism
· docs/AMBIENCE.md — ambience philosophy, colour discipline, pacing
· docs/CITY_SCALE.md — island scale, population, asset ceilings
· docs/MAP_DESIGN.md — districts and features
· docs/NEON_AND_FLIGHT.md — neon + flight plan
· docs/moodboards/CHARACTERS.md — core cast including Mayor
· docs/moodboards/README.md
· docs/q_and_a/FILE_SIZE.md — local assets rule
· docs/code_store/CODE_STORE_README.md — code store purpose
· ROADMAP.md — phases, media, specialist AI, decisions
· COLLAB.md — team, workflow, rules
· OPTIMISATIONS.md
· GROUNDRULES.md — process
· README.md, README_2.md
· LICENSE.md (MIT), NOTICE.md
· www/assets/README.md, www/assets/FORMAT.md, folder READMEs
· www/assets/images/billboards/manifest.json
· www/data/world.json (version 0.6.0)
· www/js/cockpit.js — master config

---

9. How to Work With the Director

· The Director hops between apps on his phone. Copy-paste must work cleanly.
· Give the file path on top of every code block. Never mix explanation inside code.
· He has a landscaped gardening business — thinks about Paradisio in the background.
· He values creative leaps and contradictions in docs (they force good coding).
· He is on a steep learning curve for coding — explain why, briefly.
· He can push back hard ("stop stop stop") — respect it immediately.

---

10. In Case of a New Thread

If you're the next AI:

1. Read this file first.
2. Read docs/PHILOSOPHY.md, docs/STORY.md, docs/SEEDS.md, GROUNDRULES.md.
3. Read www/js/cockpit.js — it's the single source of truth for every tunable number.
4. Check the Director's last message / screenshots for the latest playtest results.
5. Wait for 🚦 before generating any file.
6. If the Director is mid-playtest, wait for all requested screenshots first.
7. If unsure where we left off, ask — don't guess.

---

11. Unresolved / Open Items

· Audio engine — designed, not coded. 6-7 files. Pass pending.
· Edencell — reference in code_store. Integration as local noticing layer is a future pass.
· Ember — reference in code_store. Not a Paradisio mechanic.
· Flyover placement — Pass A.2 delivers; Director playtest pending.
· Civic landmark placement — sometimes drops to 9 instead of 10 (reserveSpot race). Minor.
· NPC seed templates — designed in docs/SEEDS.md, not coded.
· Traffic — not started.
· Racing modes — future.
· Voice acting for radio — optional recorded clips, not planned yet.

---

12. Three Mottoes. One Project. One Identity.

"It's all code anyway." — Director@paradisio

"One island. Many lives." — Paradisio

"There is never 2 or more options — only the best option." — Team

---

End of handoff. The rest of the work is on the next thread.

```

---

**After you paste this + the 4 raw files into `docs/code_store/`, you're safe to close the thread:**

To copy as-is (raw, no reformatting):
- `docs/code_store/edencell_v2.py` ← the Tkinter Python file
- `docs/code_store/ember_app.js` ← the `(function () { Ember.load(); ...` block
- `docs/code_store/ember_soul.js` ← the `const STORAGE_KEY = "ember.soul.v12"; ...` block
- `docs/code_store/ember_index.html` ← the `<!DOCTYPE html>...` block

That's the whole safety net. A new thread reads `docs/HANDOFF.md` and picks up in one turn. 🙏