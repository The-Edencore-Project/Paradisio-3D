# Models

Format: `.glb` (binary glTF). Low-poly, vertex colours or shared materials.
**No embedded textures** — keeps the APK small and draw calls low.

## Tri budgets
- Hero helicopter (gunship): ≤ 5,000 tris
- Hero vehicles (police car, narco boat, race car): ≤ 2,000 tris
- Characters / NPCs: ≤ 3,000 tris

## Style
Match the world: stylised cinematic low-poly, flat-shaded or vertex-coloured.
The city is coded geometry — models should feel like part of the same world.

## Folders
- `helicopter/thunderoll.glb`
- `vehicles/police-car.glb`, `narco-boat.glb`, `race-car.glb`
- `characters/pilot.glb`, `npc-civilian.glb`

## Rules
- Everything local (bundled in APK).
- One material per model where possible (one draw call).
- No physics rigs, no animation graphs — future passes add those.