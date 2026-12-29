# Paradisio-3D — Garden City Island

Project: Paradisio-3D
Status: Concept — direction agreed with the Director (29 Dec 2026)
Source: Director's IbisPaint X sketches, *"Paradisio Garden City Island"* (plan + aerial perspective)
Amends: `docs/CITY_SCALE_2.md` (30 sq miles — resolved), `docs/ISLAND_GEOGRAPHY.md` (egg → twin-lobe), `docs/MAYOR_ESTATE.md` (estate moves inside the cave)

---

## Purpose

One island, two halves, one idea:

**Paradisio is a volcano that became a paradise — and the paradise was built as a Garden City.**

The volcano is nature's half: organic, uneven, a little wild. The Garden City is man's half: rings, axes, lifted towers like a castle. The tension between the two is the island's identity, and it is also the cleanest possible split for code.

---

## 1. The Sketch — what the Director drew

**Plan view.** A twin-lobed island, shaped like a footprint, pinched at a green saddle.

- **West lobe — the Garden City.** A flat green plain drawn as concentric ring roads crossed by a N–S / E–W axis — the classic Ebenezer Howard garden-city diagram. Dark uprights stand around the inner rings.
- **East lobe — the volcano.** A brown cone with a cyan crater lake in the summit, radial roads running down the apron, and ring roads around its base.
- **Coast.** A sand fringe with squiggly coves and points all the way round, a yellow crescent beach in every cove, and a glowing turquoise halo of shallows fading into deep blue.
- **Four long piers** reaching out N, S, E and W — the cross.
- **Title block** "Paradisio" set vertically down the left edge; stars above in the perspective view.

**Aerial perspective.** The same island from a low three-quarter view: the cone rising on the right with a thin spiral road switchbacking up to the crater lake, a dark cave mouth part-way up the flank; green terraces with ring roads and standing towers on the left; yellow crescents along the shore; boats and a ferry trailing wake.

---

## 2. Design Law — Symmetry Is Man-Made

1. **Man-made is symmetrical and exact.** Rings, axes, piers, bridges and lifted towers come from one parametric **Frame**: perfect circles and straight lines from a handful of numbers.
2. **Nature is not.** Coastline, coves, beaches, the cone's silhouette, where trees and rocks fall — all seeded organic variation. No natural feature is mirrored.
3. **The drawing looks symmetrical only because of the drawing tool.** In game the Frame stays exact; the island around it does not.
4. **Every building snaps to a road.** Nothing floats in open ground without a road, path or plaza it belongs to.

Why: visual truth, and it makes the world generator simple — exact geometry where the eye expects order, seeded noise where it expects wildness.

---

## 3. Macro Shape & Scale

| Measure | Value (design targets — tunable) |
|---|---|
| Long axis (W–E) | **12,000 m** (≈ 7.5 miles) |
| Short axis (N–S) | **6,800 m** (≈ 4.2 miles) |
| Footprint | twin-lobe "footprint" with a pinched saddle |
| Area | ≈ 66 km² (≈ 25 sq miles) |
| Highest point (crater rim) | ≈ 400 m |
| Sea level | y = 0 |
| Land plain (`topY`) | ≈ 2.4 m, as today |

**Why this size.** Current island is a 3.5 km circle (≈ 9.6 km²). At 12 × 6.8 km the island is ~7× the area, but the triangle budget stays ~250k — so density drops to roughly a seventh. That is exactly the garden city: towers clustered on the rings and the volcano, green between, open sky for flying. End to end at max speed (125 m/s) is ~95 s flat out, ~3 min at a comfortable cruise — long enough to feel like a city, short enough to patrol.

### Coordinate frame (world metres)

| Place | Position | Notes |
|---|---|---|
| Origin (0, 0) | the saddle | pinch point between the two lobes |
| Long axis | X — west (−) to east (+) | Garden City west, volcano east |
| Short axis | Z — north (−) to south (+) | the cross pier runs along it |
| Garden City centre | (−2,600, 0) | centre of the rings |
| Volcano summit | (+2,600, 0) | centre of the crater |
| Island extent | x ∈ [−6,000, +6,000], z ∈ [−3,400, +3,400] | organic coast inside this box |

**world v1 stays playable** until the G-phases replace it.

---

## 4. The Frame — the Man-Made Skeleton

One small config block describes every exact structure on the island:

| Parameter | Meaning |
|---|---|
| `gcCentre` | Garden City centre (−2,600, 0) |
| `ringRadii` | list of ring-road radii around `gcCentre` |
| `axes` | long axis (E–W) and cross axis (N–S) |
| `spokes` | radial roads from Ring 1 outward |
| `pierLengths` | the four cross piers |
| `volcanoCentre`, `volcanoBase`, `volcanoHeight` | the cone's exact footprint |

### The rings

| Ring | Radius | Character | Tower lift | Keeps (big towers) | Turrets (small towers) |
|---|---|---|---|---|---|
| The Green | 0–170 m | central circular park, no towers | — | — | — |
| Ring 1 | 200 m | inner boulevard | 30 m | 190–230 m | 90–120 m |
| Ring 2 | 420 m | civic ring | 26 m | 160–200 m | 80–110 m |
| Ring 3 | 680 m | commercial ring | 22 m | 140–180 m | 70–100 m |
| Ring 4 | 980 m | residential ring | 18 m | 120–160 m | 60–90 m |
| Ring 5 | 1,320 m | outer boulevard — the "castle wall" | 14 m | 100–140 m | 55–80 m |
| Coastal ring | follows the natural shore | scenic circuit, outside Ring 5 | — | — | — |

Ring spacing widens outward (220 → 260 → 300 → 340 m): the garden-city idea of rings that breathe.

**Spokes.** Four cardinal spokes along the axes, plus (optional) four diagonals at 45°, from Ring 1 out to Ring 5 and on to the coastal ring.

### The castle skyline

- **Keeps** — the big towers stand at every crossing of a ring road with an axis: four per ring, twenty in all. They are the tallest things in the Garden City.
- **Turrets** — smaller towers spaced along each ring road between the keeps, like battlements.
- **The crown steps down** — inner rings sit higher on their pillars and rise taller; outer rings sit lower. From the air the Garden City reads as one great castle on a mound, with the central Green as its courtyard.
- **The spire** (today's crossroads tower) is simply the first keep built with this rule — Ring 1's east gate, facing the volcano.

---

## 5. The Lifted Tower — one rule for every tower

Already proven by the spire; generalise it.

- Any tower may carry a `lift`. On four corner piers (7 × 7 m section, inset 1.5 m from the tower face) it stands on a transfer slab (tower footprint + 8 m overhang, 4 m deep), with the warm gold soffit band around the slab's underside edge.
- The tower is pushed with `baseY = topY + lift`; windows, cap, mast and beacon are built from `baseTop`; the neon frame follows `baseY` (the `topBarY` fix already in `createNeon.js`).
- Undercrofts stay open: roads and pavements run clean underneath.
- Cost: five extra instanced boxes per tower (≈ 60 tris), zero new draw calls.
- Config: per-ring `lift`, keep height and turret height live in `cockpit/buildings.js`.

---

## 6. The Volcano (east lobe)

| Feature | Value |
|---|---|
| Base radius | ≈ 1,900 m |
| Summit / crater rim height | ≈ 400 m (rim ring at ≈ 390–400 m) |
| Crater rim radius | ≈ 340 m |
| Crater lake surface | ≈ 368 m, radius ≈ 270 m |
| Lake island | radius ≈ 65 m, centre of the lake |
| Apron terraces | ring roads every 25 m of height |
| Upper cone terraces | every 40 m |
| Base rings | two ring roads around the foot |
| Apron spokes | eight radial roads, like the drawing |
| Spiral climb | one switchback road from the base ring to the rim — the old circuit climb |
| Cave mouth | west-south-west flank, facing the Garden City, ≈ 230 m up; ≈ 22 m wide × 30 m tall |

- **Terraced, not smooth.** The cone is stacked rings — flat terraces joined by steep low-poly bands. It matches the boxy art style, keeps the maths simple, and means **only the cone** needs height-aware placement.
- **The cave is the Mayor's residence.** Warm light spills from the mouth at night. Inside: the estate from `docs/MAYOR_ESTATE.md` — dark stone, wide glass, the whisky table. On the rim above: the infinity pool and the helipad. (Interior detail awaits the Director's next sketch.)
- **Crater lake.** Luminous turquoise, flat and still — a bright jewel visible from the coast. In it, a small island with one hotel: a signature building with its own helipad, reachable only by air.

---

## 7. The Water

- **Shallows.** A glowing turquoise halo hugging the coast, fading to deep navy 300–500 m out (per `Directors_Notes.md`). Built as vertex-coloured rings, no transparency.
- **Crater lake.** Bright turquoise, flat disc at lake height; the lake island sits in it.
- **Future.** Cascades and hot springs from `docs/ISLAND_GEOGRAPHY.md` remain optional later features.

---

## 8. The Coast — coves and beaches

- Entirely organic: seeded wobble around the frame, never mirrored.
- **Every cove gets a yellow crescent beach** — a shallow arc of sand at the head of the bay, facing the water.
- Rocky headlands between coves; one carries the lighthouse.
- Coves vary in width and depth; some deep enough for a stilt village or a small jetty.

---

## 9. The Cross Piers and the Harbour

- **Four deep-water piers** on the axes, forming the cross of the plan:
  - West pier — from the Garden City's western shore, on the long axis.
  - East pier — from the volcano's eastern shore, on the long axis.
  - North and South piers — from the saddle, on the cross axis.
- Length ≈ 380 m (east/west), ≈ 420 m (north/south) so the tips reach deep water; deck ≈ 26 m wide, ≈ 3 m above the sea.
- **Cruise ships moor alongside the tips** — the island's visitors arrive by sea.
- **Small jetties** tucked in the coves all round the coast: timber, 40–90 m, for fishing boats, water taxis and the ferry.

---

## 10. Stilt Buildings

Small buildings on stilts, to live with the water rather than fight it:

- Coastal villages, low-lying shore edges, and overwater bungalows on the crater lake.
- Recipe: raised floor box + gable or flat roof + four to nine thin posts, all instanced; a plank walkway where they cluster.
- Cheap, charming, and a quiet story detail — the island floods, and Paradisio shrugs.

---

## 11. The Green Between

Parks, gardens, orchards and farms fill the space between the rings and around the cone. Open land is nearly free in triangles, so the island can be big and still run on a budget phone.

- **Orchards** — rows of 20–30 tri trees, instanced in their thousands (same approach as the palms).
- **Farms** — large ground quads in striped crop colours.
- **Gardens** — flower colour patches, hedges, paths.
- **Parks** — lawns, palms, lamps, benches.

And flying over open dark fields with lit districts on the horizon is half the pleasure of the gunship. The empty space is a feature.

---

## 12. Flight and Budget Check

| Check | Result |
|---|---|
| End to end, max speed 125 m/s | ≈ 95 s |
| End to end, comfortable cruise | ≈ 3 min |
| Current island, for comparison | 3.5 km → ≈ 28 s |
| Altitude ceiling | 6,000 m (soft zone from 600 m) — clears a 400 m cone easily |
| Triangle budget | stays ≈ 250k — density ÷ 7 pays for the extra area |
| Draw calls | unchanged — rings, piers and lifts are instanced boxes |

---

## 13. Terrain Strategy

- **Terraces, not a heightfield.** Flat Garden City plain at `topY`; the cone is stacked ring terraces; the sea is y = 0.
- Roads, pavements, lamps and buildings on the plain keep today's flat logic untouched.
- Only cone roads (base rings, spokes, spiral climb) and buildings beside them carry an elevation.
- `world.json` gains the Frame block and per-road elevation; `topY` remains for the plain.

---

## 14. Build Phases

| Phase | Deliverable | Done when |
|---|---|---|
| **G1 — Frame** | Frame config + seeded coast generator; world v2 JSON (rings, axes, spokes, piers, coves) | Top-down plot shows the plan: rings, cross, piers, organic coves |
| **G2 — Land & water** | Island mesh, beach crescents, shallow halo, terraced cone, crater lake + island | Fly-over reads as the sketch |
| **G3 — Roads** | Ring roads, axes, spokes, coastal ring, cone base rings + spiral climb; pavements | All roads snap to the Frame; cone roads sit at terrace heights |
| **G4 — Castle** | Lifted-tower rule; keeps and turrets on the rings | Garden City skyline reads as a crown of turrets on pillars |
| **G5 — Landmarks** | Crater lake hotel, cave residence mouth + glow, cross piers, cruise ships, stilt villages, jetties | Every landmark visible from the air at night |
| **G6 — Green layer** | Parks, gardens, orchards, farms | Island feels like a garden city, not a grid |

---

## 15. Tensions

> **Tension:** Man-made order — perfect rings and a castle skyline.
> **Counter-tension:** Wild volcanic nature — uneven coast, steep cone.
> **Resolution is the coder's and designer's job — do not flatten to one.**

> **Tension:** A city built for millions.
> **Counter-tension:** A quiet island where open space is the luxury.
> **Resolution: density on the rings, wilderness between.**

> **Tension:** The Mayor lives inside the volcano.
> **Counter-tension:** He watches his city from the rim, pool at his feet.
> **Resolution: cave below, terrace above — the whole island in one silhouette.**

---

## 16. Open Items

- Cave residence interior — waiting on the Director's detailed sketch.
- Name and brand of the crater-lake island hotel.
- Diagonal spokes at 45° — include or keep the rings to the cardinal cross only?
- Archive the egg-island docs (`ISLAND_GEOGRAPHY.md`, `CITY_SCALE_2.md`) or keep them as history.

---

## 17. Related

- `docs/MAYOR_ESTATE.md` — estate now inside the cave; rim keeps pool and helipad
- `docs/TOPOGRAPHY_DESIGN.md` — terrace philosophy (updated by this plan)
- `docs/PLANTING_SCHEMES.md`, `docs/HARDSCAPE_DESIGN.md` — the green layer
- `Directors_Notes.md` — sea colours, sky, moodboards
- `PLAYTEST_NOTES_2.md` — phased build backlog (Phases 2–5 continue alongside)
