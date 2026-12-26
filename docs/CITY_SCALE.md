# Paradisio — City Scale, Population & Building Taxonomy

Project: Paradisio
Status: Pass 3 locked (apartments, houses, civic landmarks)

## Purpose

Record the physical scale of the island, the agreed building taxonomy,
asset ceilings, population estimates and traffic targets.

## Island

| Measure | Value |
|---|---|
| Radius | 1,750 m |
| Diameter | 3,500 m (3.5 km) |
| Area | ~9.62 km² |
| Coastal ring circuit | ~9.5 km |
| Primary road length | ~20 km |
| Secondary road length | ~8–10 km |
| Total road network | ~30 km |
| Cruise ship ring | 2,150–2,850 m |
| Flight envelope | radius 3,050 m, altitude 4–450 m |

~2.8 × Central Park (3.41 km²), ~5 × Monaco.

## Building taxonomy (Pass 3 locked)

| Type | Role | Where | Ceiling | Roof | Window language |
|---|---|---|---|---|---|
| Towers | Office / skyline | Downtown, Bank frontage | 50 (incl. spire) | Flat + parapet + penthouse | Ribbon (55%) / punched (45%) |
| Apartments | Mid-rise residential | Arterial roads (outside core) | 80 | Flat + parapet + core | Balcony bands |
| Hotels | Tourist / resort | Harbour road, East Ave, quays | 18 | Flat + roof plant | Punched + lit lobby |
| Terraces | Low-rise neighbourhood | Street / local roads | 110 | Pitched gable | 2-storey sash + rear garden |
| Detached houses | Garden-city homes | Residential North only | 40 | Pitched gable | Small punched + garden all round |
| Beach villas | Luxury estates | Coastal ring | 60 | Flat / low | Sea glass + driveway + garden + pool |
| Sheds | Industrial / docks | Docks, Industrial West, Harbour | 40 | Flat | Strip windows / roller doors |
| Civic landmarks | City identity / story | District centres | 10 | Bespoke | Bespoke |

Helipad visuals (3): hospital, harbour, police precinct. No landing/collision logic yet.

### Zones

- **Downtown / Bank** → towers, city hall, police precinct
- **Harbour / Waterfront** → hotels, ferry terminal, museum, helipad
- **Residential East / South** → apartments on arterials, terraces on side streets
- **Residential North** → detached houses, terraces, parks (garden district — keep low & green)
- **Coastal ring** → villas, lighthouse
- **Docks / Industrial West** → sheds, fire station

## Civic landmarks (10)

1. Police precinct — downtown south edge
2. Hospital — Residential East / East Avenue
3. City hall — downtown north side
4. Church — Residential South
5. School North
6. School South
7. Fire station — Industrial West
8. Museum / library — Waterfront Green edge
9. Ferry terminal — Harbour quays
10. Lighthouse — coastal point near docks

Each is a merged vertex-coloured mesh (1 draw call) plus shared instanced
emissive beacons/signals (1 draw call). Positions live in `cockpit.js` under
`buildings.civicLandmarks`.

## Asset ceilings (current)

| Asset | Ceiling |
|---|---|
| Palms | 1,000 |
| Road dashes | 1,500 |
| Terraced homes | 110 |
| Apartments | 80 |
| Detached houses | 40 |
| Hotels | 18 |
| Towers | 50 |
| Villas | 60 |
| Civic landmarks | 10 |
| Sheds | 40 |
| Ports | 5 |
| Street lamps | ~550 |
| Triangles (target / soft / hard) | 500k / 650k / 1M |

## Population estimates

### Literal capacity of what is built

| Group | Estimate |
|---|---|
| Apartments (80 × ~30) | ~2,400 |
| Terraces (110 × 3.5) | ~385 |
| Houses (40 × 4) | ~160 |
| Villas (60 × 4) | ~240 |
| **Permanent residents** | **~3,200** |
| Hotel guests (≈5,400 rooms × 1.5) | ~8,000 |
| Hotel staff | ~3,000 |
| Tower workers (mixed-use) | 30,000–60,000 |
| **Daytime total** | **~45,000–75,000** |

### Real-world equivalent for 9.62 km²

| Measure | Range |
|---|---|
| Residents | 30,000–60,000 |
| Density | 3,000–6,000 / km² |
| Homes needed | 12,000–22,000 |
| Day visitors / cruise | 5,000–10,000 |

The built world is a stylised ~1:40 sample; apartments close the
resident/worker ratio without losing the garden-city feel.

## Traffic targets

Road traffic: ~1 vehicle per 90–120 m of road.

| Type | Count | Notes |
|---|---|---|
| Cars | 180–250 | 1 instanced mesh, instance colours |
| Vans | 25–40 | taller box |
| Lorries | 10–18 | long box + cab |
| Bikes | 30–50 | narrow, faster |
| **Total** | **~250–350** | 4 draw calls |

Sea traffic: 10 cruise ships (static), 8–12 tenders, 5 pier boats, 2–4 narco
boats, 6–10 sailboats → ~25–35 moving boats (2–3 instanced meshes).

Air: 20–40 birds (1 instanced mesh).

## Performance guardrails

- Everything repeated is instanced.
- Static scene target ≤ 500k triangles; soft 650k; hard 1M.
- Startup budget guard trims windows → palms → lamps → dashes if over target.
- Traffic later updates matrices only; no per-frame allocations.
- Shadow map frozen.
- Stats line reports Palms, Dashes, Homes, Apts, Houses, Hotels, Towers,
  Villas, Civic, Ports, Lamps, Tris, Pts, FPS, Draws.

## Related

- `docs/MAP_DESIGN.md`
- `docs/NEON_AND_FLIGHT.md`
- `www/js/cockpit.js` — ceilings, spacing, budgets, civic positions