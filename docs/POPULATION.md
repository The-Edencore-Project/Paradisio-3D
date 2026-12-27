# Paradisio — Population

Project: Paradisio
Status: Approved

## Purpose

Define how Paradisio fills its island with people and cars — seeded,
instanced, deterministic, and tiny.

From one coded car and one coded silhouette person to a living island of
~200 cars and ~1,000 people.

---

## 1. The Principle — Two Kinds of Seed

"Seed" means two things in Paradisio, and both are true here:

1. **The template seed** — the first car and the first person are the
   prototype geometry. Every other car is that same coded shape; every
   other person is one of a few coded silhouette shapes. Scaling up is
   *instancing the template + seeded variation*, not authoring 1,200 new
   assets.
2. **The numeric seed** — a seed picks colour, variant, posture, position,
   role. Same seed → same output, every launch, every device. No
   `Math.random()` roulette.

The single `createCar.js` and `createSilhouette.js` are the **proof**.
The scaled modules — `createTraffic.js` and `createCrowd.js` — are their
successors and keep the same coded templates.

---

## 2. The Layered Seed Model

**Fixed vs fresh — the whole question.** The answer is layered:

### Root seed — fixed forever (in `cockpit.js`)

Defines the island itself:
- Island shape, volcano, roads, flyovers, buildings, palms, districts
- Named cast: Pilot, Co-pilot, Chief, Mayor, the wives
- Story structure, three radio stations, interlude locations
- Same every launch, every device — **Paradisio is a real place**

### Session seed — fresh each launch

Defines tonight's population:
- Which people are out tonight and where
- Their colours, postures, groupings
- Which 1-in-100 are suspicious
- Which 1-in-100 cars are wanted
- Rolled once per patrol → **each night is new**

### Why layered

- The island feels like somewhere you have been before — you learn the
  streets, the harbour, the circuit.
- Each night's patrol is different — the criminals you look for are new
  people, not the same 10 looping.
- No "I shot that guy yesterday, why is he back?"
- Exactly how a real city works: the place is the same, the night is new.

**Named cast never changes.** Pilot, Co-pilot, Chief, Mayor, the wives, the
stations — root seed, always the same people, always the same voices.
Only the anonymous crowd re-rolls.

---

## 3. The Numbers

| Item | Count | Draw calls | Triangles |
|---|---|---|---|
| Cars (body + cabin + wheels) | 200 | ~4–6 | ~40k |
| People (silhouettes) | 1,000 | ~6–8 bodies + ~6–8 shadows | ~140k |
| **Combined** | **1,200** | **~20** | **~180k** |

Total scene: ~480–520k tris — at the 500k budget target, under the 650k
soft ceiling. The budget guard remains the safety net.

### Density sanity

- 200 cars over the pruned ~25-mile road network = **~1 car per 200 m** —
  calm resort-night traffic.
- 1,000 people over the pavement network = **~1 person per 40 m** — sparse
  and natural for night.
- Weighted by seed to concentrate on the **harbour promenade, downtown,
  and parks** — the places life actually happens.
- Optional: chunk crowd instancing by district so only nearby districts
  render at low altitude.

---

## 4. What Varies, Per Seed

**Cars (200):**
- Body colour — curated muted palette (earth, navy, sand, muted red)
- Variant — car / van / small lorry / bike (3–4 coded templates)
- Lane, route, direction, speed
- Headlight / taillight glow presence

**People (1,000):**
- Template — 6–8 coded silhouettes (hat + long coat, bare head + short
  coat, tall thin, dress/skirt, worker, couple, child, someone with a dog)
- Height / build scale
- Rim-light tint — amber lamp, cyan harbour, magenta neon
- Posture — standing, leaning, walking pose
- Position along pavement, facing direction
- Grouping — singles vs couples vs small clusters

All of it seeded. Same session seed → same crowd.

---

## 5. The 1-in-100 Rule

- **1 in 100 people** is flagged **suspicious**.
- **1 in 100 cars** is flagged **wanted**.
- With 1,000 people and 200 cars: **10 suspicious people and 2 wanted cars
  per night**.
- **A flag, not a different asset.** Same silhouette, same walk, same rim
  light. You cannot tell by looking — you have to be flying low and
  listening.
- Rare enough to feel like an event. Exactly the "world notices you"
  mechanic at its simplest, local and code-first — no LLM, no seed engine
  needed yet.

### Triggering dialogue

- **~50 m horizontal, below ~80 m altitude.**
- At 400 m the diagonal is too far — so the dialogue only fires when you
  are down low over the pavement.
- Rewards flying low.
- Text first (HUD), then `speechSynthesis`, then optional clip, then
  silent — the standard cascade (`docs/FALLBACK.md`).

### Why 1-in-100 works

- It is not a mission marker. No icon, no arrow, no minimap dot.
- The player finds them by **watching and listening**, not by following UI.
- Same rule applies to wanted cars: a car that sounds wrong on the radio,
  a silhouette that reads wrong in the rim light.

---

## 6. What Is Built vs Planned

**Built (proof):**
- `www/js/world/createCar.js` — one car on `downtown_loop`
- `www/js/world/createSilhouette.js` — one silhouette on `res_south_ns_b`
- `www/js/dialogue.js` — one proximity dialogue exchange
- `www/js/cockpit.js` — `car`, `silhouette`, `dialogue` config blocks

**Planned (this doc's target):**
- `createTraffic.js` — 200 instanced cars, seeded variation
- `createCrowd.js` — 1,000 instanced silhouettes, seeded variation
- Session seed in `cockpit.js` — rolled once per launch
- 1-in-100 flag + 50 m dialogue trigger for suspicious people and wanted
  cars
- District-weighted crowd distribution

---

## 7. The Honest Note

The current single-instance modules are a **visibility proof, not the
scale-up**. Scaling up is a proper pass of its own:

- Instancing changes the draw order (static `InstancedMesh` replaces
  per-frame `group.position` updates).
- Seeded randomisation properly belongs with the seed-engine pass
  (`Seeds.for(...)`, `docs/SEEDS.md`) — until then it is deterministic
  per launch only if we seed the PRNG locally.
- No assets are added — same templates, more instances, seeded variation.

---

## 8. Tensions

> **Tension:** The island should be a place you learn and remember.
> **Counter-tension:** Each night's patrol should feel new.
> **Resolution:** Root seed = fixed island and named cast; session seed =
> fresh population each launch. Do not flatten to one.**

> **Tension:** 1-in-100 flagged people are rare and findable.
> **Counter-tension:** The player should not feel cheated by a hidden
> flag — they must find them by watching and listening.
> **Resolution:** 50 m trigger, low-altitude only, text-first dialogue
> — no UI markers, no cheats.**

> **Tension:** 1,000 people and 200 cars sound like a lot.
> **Counter-tension:** The budget is 500k tris and the APK must stay
> tiny.
> **Resolution:** Instanced silhouettes + instanced cars from the first
> template of each — same coded shapes, seeded variation, ~20 draw calls.**

---

## 9. Related

- `docs/SEEDS.md` — the cascading mechanistic seed engine
- `docs/DIALOGUE_CODED.md` — how dialogue pools work
- `docs/PHILOSOPHY.md` — "It's all code anyway"
- `docs/ZAPOW.md` — the thesis
- `docs/ART_DIRECTION.md` — silhouettes, rim light, distance fade
- `docs/FALLBACK.md` — text → TTS → clip → silent
- `ROADMAP_2.md` — Pass D (traffic), Pass E (crime), Pass G (silhouettes)