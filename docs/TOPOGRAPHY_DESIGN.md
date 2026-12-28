🏔️ Topography & Terrain — Paradisio Island Design
 
File:  docs/DESIGN-TOPOGRAPHY.md 
 
 
 
Overview
 
The underlying shape of the island — how the land rises, falls, and frames the city. Gentle, readable, and procedurally efficient — keeping budget-phone performance front of mind.
 
 
 
🗺️ Island Shape & Structure
 
Overall Silhouette
 
- Rounded, irregular heart/teardrop island — soft organic coastline, not a perfect circle
- Highest ground toward the north/west end — slopes gently down toward the harbour and sea on the south/east side
- Central ridge runs roughly north-to-south — never steep, always walkable
- Smaller satellite islets offshore — visual framing, not explorable
 
Elevation Zones
 
Zone Height Slope Character 
Shoreline 0–2m Flat — gentle Beaches, promenade, harbour edge 
Low Terraces 2–8m Very gentle 2–5° Downtown, residential districts, parks 
Mid Slopes 8–20m Gentle 5–12° Suburbs, gardens, viewpoints 
High Ground 20–35m Moderate 10–20° Forested ridge, landmark buildings, reservoir 
Summit 35–45m Rounded peak — no sharp cliffs Island viewpoint, communications tower 
 
 
 
📐 Terrain Features
 
Coastline
 
- Mixed edges: sandy beaches, smooth stone shores, small rocky headlands
- Gentle underwater slope — visible seabed fades into blue
- Harbour area: sheltered natural cove on the leeward side — calm water, curved breakwater arm
 
Inland Landforms
 
- Broad shallow valley running from central ridge down to harbour — main road and river follow it
- Small streams — dry or wet depending on season; carved gentle gullies, never deep canyons
- Open plateaus at mid-height — flat buildable ground for neighbourhoods
- Terraced slopes — natural benches following contour lines, ideal for gardens and pathways
 
Contour Philosophy
 
- Contour lines are smooth, flowing curves — no jagged zig-zags
- Approx 5m vertical interval — easy to read on map and in-world
- Roads and paths follow contours — rarely cut across slopes
- Buildings sit on naturally flat ground or gentle terraces — no visible retaining walls everywhere
 
 
 
🧮 Low-Poly Terrain Strategy
 
Mesh Approach
 
- Regular grid heightfield — lightweight, predictable, easy to optimise
- Base grid: 32 × 32 or 64 × 64 vertices — balances smoothness vs cost
- Each quad = 2 tris → total island mesh: ~2K–8K tris — very budget-phone friendly
- Smoothing passes — soften sharp angles, round peaks, broaden valleys
 
Procedural Rules
 
1. Start with a base shape → falloff from centre to sea
2. Add central ridge → gentle sine wave elevation along north–south axis
3. Add noise → subtle bumps and undulations, never uniform
4. Smooth → 2–3 iterations — soften everything
5. Flatten building zones → harbour, city centre, plazas get levelled automatically
6. Erode → slightly soften coastlines, add small bays and inlets
 
Performance Targets
 
- Terrain mesh: ≤ 8,000 triangles total
- No per-pixel heightmap blending — solid colour zones with subtle gradient textures
- All elevation data stored in compact JSON — not heavy image files
 
 
 
🌍 How It Connects
 
- Harbour sits at valley mouth — lowest point, sheltered
- Main road follows valley floor inland — naturally level route
- Ring road follows mid-contour around the island — scenic, gentle gradient
- Viewpoints placed at ridge ends — short climb, panoramic reward
- All neighbourhoods sit on ground ≤ 8° slope — no steep inaccessible zones
 
 
 
✅ Design Principles Recap
 
Gentle topography, not dramatic cliffs. Readable contours, not chaotic noise. Function first — the city fits comfortably on the land, not fighting it.
 
Every slope, curve and elevation serves both visual character AND gameplay usability. 🚁