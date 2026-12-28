🪨 Hardscape Design — Paths, Walls & Arches
 
File:  docs/DESIGN-HARDSCAPE.md 
 
 
 
Overview
 
The permanent, solid structure of Paradisio — how people move through the island and how spaces are defined, connected, and framed. Clean, durable, and consistent at both close distance and aerial view.
 
 
 
🛤️ Paved Pathways
 
Design Principles
 
- Clean, geometric lines — organic but structured
- Paths widen at junctions, narrow through garden areas
- Edges defined by a contrasting border strip
- No cracks or debris — neat, well-maintained
 
Path Types
 
Type Width Material Use Case 
Main Boulevard 4–6m Light grey rectangular slabs Waterfront, city centre, main avenues 
Garden Path 1.5–2m Weathered beige flagstones Parks, residential lanes, garden edges 
Gravel Walk 1–1.5m Cream/golden gravel texture Lake edges, woodland borders, quiet corners 
Plaza Surface Open grid Large square light slabs Public squares, building forecourts 
 
Poly Strategy
 
- Slab pattern: baked into UV texture — no extra geometry needed
- Path shape: simple extruded curve → 24–48 tris per segment
- Edging: thin raised border → 8–16 tris per side
- Total per 10m segment: ~40–64 tris
 
 
 
🧱 Stone Walls
 
Design Principles
 
- Solid, grounded, permanent
- Cleanly mortared — neat but not perfect
- Consistent height within each zone
- Caps and corners defined
 
Wall Types
 
Type Height Stone Style Use Case 
Garden Boundary 0.8–1m Irregular warm grey stones Residential gardens, park edges 
Retaining Wall 1.5–2m Larger rectangular blocks Slopes, harbour edges, terraces 
Formal Wall 1.2m Uniform ashlar blocks Plazas, public buildings, waterfront 
Low Kerb 0.15m Smooth concrete/stone Path edges, road verges 
 
Poly Strategy
 
- Wall face: single plane — stone pattern in texture → 4 tris
- Top cap: thin slab on top → 4 tris
- End/return: side panel at corners → 2 tris
- Total per 2m section: ~10 tris
 
 
 
🏛️ Arches & Gateways
 
Design Principles
 
- Framing, not blocking — define entrances and vistas
- Symmetrical, proportionate, elegant
- Solid base → lighter top
- Anchor points for pathways and routes
 
Arch Types
 
Type Span Style Use Case 
Garden Arch 2.5–3m Rounded, smooth stone Park entrances, pathway crossings 
Plaza Gateway 5–6m Tall rectangular opening Main square approaches, civic areas 
Harbour Arch 4m Weathered stone, slightly wider Waterfront promenade access 
Trellis Arch 2.5m Lighter, open frame Garden paths, residential lanes 
 
Poly Strategy
 
- 2 jambs + 1 lintel/arch curve
- Rounded arch: 8-sided curve → 16 tris
- Rectangular arch: straight lintel → 12 tris
- Total per arch: 12–16 tris
 
 
 
📊 Performance Summary
 
Element Tris per Unit Batching 
Path segment (10m) 40–64 By type — one draw call 
Stone wall (2m) ~10 By type — one draw call 
Arch gateway 12–16 Per unique design 
 
Core rule: All hardscape batched by material → hundreds of metres, still just a handful of draw calls. Budget-phone friendly by default. 🚁