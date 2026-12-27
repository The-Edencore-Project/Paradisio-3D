File: 2/3
Title: docs/SEEDS.md
Status: NEW
Description: Defines the Cascading Mechanistic Seed Engine: a root seed driving per-system seeds, a device profile cascade for density and detail only, and a fallback chain, plus deterministic NPC templates and sharing rules.

Code:

```markdown
# Paradisio — The Cascading Mechanistic Seed Engine

Project: Paradisio
Status: Approved

## Purpose

Define how Paradisio generates its world, its people and its ambience
deterministically — and how it adapts that generation to any device without
changing the layout.

Every module should read seeds from here rather than calling
`Math.random()` directly.

---

## 1. Why Seeds

A seeded world has three properties that matter:

1. **Reproducible** — the same seed produces the same Paradisio, every time,
   on every device.
2. **Shareable** — a root seed is a tiny code that lets another player visit
   "your island".
3. **Debuggable** — a bug report can include the seed, and the exact world
   can be rebuilt.

This is already used in smaller ways: `mulberry32(20261226)` in `createNeon`
and `createCruiseShips`, and the deterministic shuffle in `createBuildings`.

The Seed Engine formalises it.

---

## 2. The Four Layers

### Layer 1 — Root Seed

One number in `cockpit.js`:

```js
seeds: {
  root: 20261226,
  ...
}
```

The root seed defines which Paradisio is being generated.
Change the root → a different island with the same rules.

Layer 2 — System Seeds

Each system gets its own derived seed, never sharing a PRNG stream with
another system:

```js
seeds: {
  root: 20261226,
  systems: {
    terrain:   'auto',   // derived from root
    roads:     'auto',
    buildings: 'auto',
    palms:     'auto',
    neon:      'auto',
    ships:     'auto',
    traffic:   'auto',
    npcs:      'auto',
    radio:     'auto',
    atmosphere:'auto'
  }
}
```

Derived deterministically:

```js
function deriveSeed(root, label) {
  // FNV-1a 32-bit hash of label, mixed with root
  let h = 2166136261 ^ (root >>> 0);
  for (let i = 0; i < label.length; i++) {
    h ^= label.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
```

Each module calls:

```js
const rand = mulberry32(Seeds.for('buildings'));
```

Never share one rand across systems. Changing one module must not
change the output of the next.

Layer 3 — Device Cascade (density and detail only)

The same seed on a low-end phone and a high-end phone produces the same
island, but at a different detail level. Layout is seed-only.
Density and detail adapt.

Device profile inputs (read once at boot):

· devicePixelRatio
· navigator.hardwareConcurrency
· navigator.deviceMemory (if available)
· screen.width * screen.height
· GPU tier (renderer string heuristic, or a first-frame timing probe)
· navigator.connection.effectiveType (optional)

From those, derive one of three tiers:

Tier Typical device Triangles target Particle density NPC density Shadow map
low mid-range Android, 2–4 GB RAM 250k 40% 40% off
mid modern Android, 4–8 GB 400k 70% 70% 512
high flagship / tablet 500k 100% 100% 1024

The tier multiplies counts, sizes and draw distances, not coordinates.

Never move a building because of the device. Never hide a road.
Only scale how much detail of the same world is rendered.

Tension: Same world on every device.
Counter-tension: Every device deserves to run smoothly.
Resolution: Layout is seed-only. Density/detail cascades by tier.

Layer 4 — Fallback Chain

If even the lowest tier cannot run (no WebGL2, no AudioContext, tiny
memory, context loss), cascade down:

1. Lower tier
2. Disable shadows
3. Disable particles
4. Disable neon pulse / animation
5. Static scene render (one frame, no loop)
6. Show the splash with an error (never a black screen)

This is docs/FALLBACK.md applied to the whole engine, not just one asset.

---

3. The Full Cascade (summary)

```
root seed
  ├─ system seed (terrain, roads, buildings, palms, neon, ships, …)
  │    └─ device tier (low / mid / high) → counts, sizes, distances
  │         └─ fallback chain → never crash
```

Mechanistic because it is deterministic, inspectable, and debuggable.
Cascading because it flows top-down and can fall back at any layer.

---

4. Seeded NPC Templates

An NPC is not a model. It is a seed + a template.

```js
npcSeed = deriveSeed(Seeds.for('npcs'), 'resident:4412')
```

From that seed, deterministically pick:

Trait Source Example options
skin tone tone palette (8) #f1d0b5, #c69a76, #8d5524, #5c3a21
hair style style set (12) short, curly, bun, ponytail, bald, wrapped
hair colour palette (8) #1a120c, #3b2a1e, #8a6a4a, #cbb184, #9a9a9a
top shape set (8) shirt, tee, jacket, dress, uniform, vest, hoodie, wrap
top colour muted palette (10) earth, navy, sand, olive, muted red
trousers / bottom shape set (6) jeans, shorts, skirt, trousers, uniform, wrap
footwear set (4) sneakers, sandals, boots, barefoot
height 1.55 – 1.92 m continuous
build 3 options slim, average, broad
accessory set (6) none, cap, bag, glasses, scarf, headphones

Optional: role tag (resident, tourist, worker, cop, crew) that nudges
choices (workers get vests, cops get uniform, tourists get bright colours).

Every choice is deterministic. Same seed → same person, every time.

Counts are device-tiered (a low-tier device shows fewer residents),
but any given resident looks the same whenever they appear.

---

5. Seeds as a Feature

Once the engine is in place:

· Share a seed — "My Paradisio is 20261226-9931." Another player can
  enter it and visit the exact same island.
· Named variants — a small list of curated roots for special islands
  (e.g. Paradisio-Classic, Paradisio-Night, Paradisio-Test).
· Bug reports — "Seed 20261226, building snapped into road at x,z" is
  instantly reproducible.
· Determinism test — compare the first 100 PRNG values across a run to
  detect drift.

---

6. Rules for Coders

1. No Math.random() in world modules. Use Seeds.for(system).
2. One stream per module. Never share a PRNG across systems.
3. Device tier changes density/detail only. Never layout.
4. Fall back, never crash. If a system fails, drop to the previous
   tier or silent path.
5. Log the seed on boot (console.info) so playtest reports can include it.
6. Keep seeds in cockpit.js. No magic numbers in modules.
7. Document your system's seed in the module header comment.

---

7. Future Work

· Seeded flora across the parks (currently Math.random() in some places).
· Seeded traffic — each vehicle gets a seed for colour, type, route.
· Seeded radio variety — line selection derived from seed so different
  islands get different broadcast rhythms.
· Seed sharing UI (Pass later) — a small code shown in the HUD.
· Determinism test in the CI workflow (optional).

---

8. Related

· docs/PHILOSOPHY.md — "It's all code anyway"
· docs/FALLBACK.md — cascading fallback mechanism
· docs/q_and_a/FILE_SIZE.md — local assets rule
· www/js/cockpit.js — root seed (to be added)

```