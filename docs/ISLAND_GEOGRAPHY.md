# Paradisio — Island Geography

Project: Paradisio
Status: Approved

## Purpose

Define the physical shape and natural structure of Paradisio so terrain,
roads, districts, flora, waterfalls, the Summit Estate and the airport all
snap together around one geological fact:

**Paradisio is a volcano that became a paradise.**

---

## 1. Macro Shape — The Egg Island

Paradisio is not a perfect circle. It is an **egg-shaped volcanic island**:

| Measure | Value (design metres) |
|---|---|
| Long axis (radiusX) | ~2,500 m (5 km across) |
| Short axis (radiusZ) | ~1,700 m (3.4 km across) |
| Area | ~13.4 km² |
| Overall form | Ellipse / egg with coves carved into the shoreline |

The egg gives the island direction:
- **Long axis** = the resort strip (boulevards, hotels, beach, scenic climb).
- **Short axis** = the working side (harbour, docks, industrial spine).
- **Volcanic cone** = rising in the centre / slightly off-centre toward the long axis.
- **Crater rim** = Summit Estate + crater lake looking down the long axis.

The shoreline is not a smooth ellipse — it has bays, coves and rocky
headlands (see Section 3).

---

## 2. The Volcano

- **Type:** Stratovolcano cone (Arenal / St Lucia Piton silhouette — steep
  green slopes, dark rocky crown).
- **Status:** Dormant for a century. Quiet while the crime wave erupts on
  its slopes.
- **Base footprint:** ~1.5–1.8 km across, leaving ~1.4–1.7 km of flat/rolling
  land at the ends of the long axis.
- **Slopes:** Lush volcanic jungle (Pass B flora); volcanic soil explains the
  tropical greenery.
- **Crater rim:** Sits at the top, slightly off-centre toward the long axis.
- **Crater lake:** Inside the rim — dark, still, reflecting the sky.
- **Summit Estate:** On the rim, looking outward over the lake and down the
  entire island (see `docs/MAYOR_ESTATE.md`).

---

## 3. Coastline & Coves

The coastline is shaped by volcanic flows and erosion, not a compass:

- **Harbour Bay** (working east side) — cruise ships offshore, docks, marina,
  ferry terminal, industrial spine. The river from the volcano empties here.
- **Resort Beach** (south-west crescent) — pale sand, turquoise shallows,
  grand hotels, beach villas, promenade.
- **Quiet Cove** (north) — calm residential flank, low & green, garden
  district, sparse warm lights.
- **Rocky headlands** between the bays — volcanic rock, scrub, lighthouse.

The **Coastal Ring Road** follows the shoreline. Because the coast has coves,
the ring has named corners, elevation changes and character — it reads as
the old world circuit.

---

## 4. Water System — Waterfalls & River

The volcano is a water mountain:

- **Crater lake** at the rim.
- **Cascade terraces** on one flank — waterfalls stepping down through
  turquoise plunge pools against dark basalt (the resort's natural spa and
  scenic-flight highlight).
- **River** runs from the lowest plunge pool down to **Harbour Bay** — giving
  the harbour fresh water and a natural reason for settlement.
- **Bridges** where the coastal ring and district roads cross the river.
- **Geothermal hot springs** at the volcano's foot — steam wisps, pale
  mineral terraces, warm pools. The resort's economy: built on the volcano's
  warmth and water.

---

## 5. Road & Circuit Logic (summary)

- **Coastal Ring Road** — follows the shoreline / coves; widest boulevard; old
  grand prix circuit.
- **Downtown Loop** — at the volcano's foot / commercial core.
- **Arterial spines** — along the long axis connecting resort end to harbour end.
- **Old Circuit Climb** — one deliberate winding road with switchbacks up the
  volcano flank to the crater rim / Summit Estate.
- **District loops** — one per residential/harbour/industrial flank, inside
  superblocks (no sprawling grids).
- **Flyovers** — elevated overpasses at major junctions (already coded).

Target total road length: **~15–18 miles** (down from ~29 miles of sprawl).

---

## 6. Reserved Airport Flat

One end of the long axis is kept flat and clear for a small private airstrip:

- **Runway target:** ~1,100–1,300 m (handles private jets and turboprops;
  not big airliners).
- **Identity:** the masses arrive by cruise ship; the elite fly in privately.
- **Story:** the same strip serves the rich and the people the Mayor quietly
  does business with.
- **Pass A.4 rule:** reserve the area in `world.json` — no buildings, parks or
  through-roads spawn on it; one access road only. Airport module comes in
  Pass A.5.

---

## 7. Three-Flank Identity

- **Resort flank** — luxury boulevards, hotels, villas, promenade, cascades.
- **Working flank** — harbour, docks, sheds, industrial spine, airstrip.
- **Quiet flank** — residential north, garden district, low and green.

Two miles apart, two different worlds — the motto made physical.

---

## 8. Tensions

> **Tension:** A luxury resort built for the world's richest visitors.
> **Counter-tension:** The most dangerous crossroads in the hemisphere.
> **Resolution is the coder's and designer's job — do not flatten to one.**

> **Tension:** The volcano is a dormant natural threat.
> **Counter-tension:** It is the island's warmth, water and identity — the resort
> is built on it.
> **Resolution is the coder's job.**

> **Tension:** Egg-shaped and natural.
> **Counter-tension:** The coastal ring must still read as a purposeful racing circuit.
> **Resolution is the coder's job.**

---

## 9. Related

- `docs/MAYOR_ESTATE.md` — estate on the crater rim
- `docs/ART_DIRECTION.md` — three visual pillars & atmospherics
- `docs/CIRCUIT.md` — road taxonomy & circuit heritage
- `docs/STORY.md` — narrative frame
- `www/data/world.json` — coordinates