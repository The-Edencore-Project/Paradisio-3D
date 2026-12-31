# PARADISIO-3D — Copilot Instructions

## Project
PARADISIO-3D is a modular Three.js open-world archipelago helicopter game in `www/js/`.
The repository owner acts as the **director**, not a coder. Issues and playtest notes are written in plain English.

## Code Structure
- **World builders:** `www/js/world/create*.js`
  - Examples: `createIsland.js`, `createHelipads.js`, `createCauseway.js`, `createBuildings.js`, `createRoads.js`, `createNightLife.js`, `createNeon.js`, `createParticles.js`
- **Gameplay systems:** `www/js/flight/`, `www/js/combat/`, `www/js/cockpit/`, `www/js/hud/`
- **Core/helpers:** `www/js/main.js`, `map-loader.js`, `map-entity.js`, `route-runner.js`, `budgetGuard.js`, `audioConfig.js`, `dialogue.js`

## Project Rules
Follow existing repository docs where relevant:
- `GROUNDRULES.md`
- `OPTIMISATIONS.md`
- `Directors_Notes.md`
- `Game_Diary.md`
- `COLLAB.md`

## Performance Budget
Target smooth mobile/tablet playtesting:
- Approx **40–50 FPS**
- Around **457k–469k triangles**
- Around **188–189 draw calls**
- Prefer `InstancedMesh`, merged static geometry, LOD, culling, object pooling, and proper `.dispose()` when modifying world builders.
- Do not add heavy assets or unbudgeted geometry without noting the performance impact.

## Procedural Generation (Critical)
- The entire game/world is **procedurally generated in code** (terrain, islands, roads, causeways, helipads, buildings, props, lights, crowd, etc.).
- Do **not** assume external 3D models, textures, or asset files exist unless they are already present in the repository.
- Do **not** replace procedural systems with hardcoded meshes, static layouts, or external asset loads.
- Preserve deterministic/seeded generation wherever it exists so playtest bugs remain reproducible.
- Keep generation algorithms modular and aligned with existing `create*.js` patterns and `map-loader.js` / `budgetGuard.js`.
- Watch performance inside generation loops:
  - Avoid creating excessive unique geometries/materials.
  - Prefer `InstancedMesh`, shared materials, merged static geometry, LOD, and culling.
  - Respect the existing budget (~40–50 FPS, ~460k tris, ~189 draw calls).
  - Dispose or reuse temporary objects when regenerating/reloading.
- If fixing a visual or gameplay bug, adjust the procedural rule/parameter rather than adding one-off static patches.

## Director Workflow (No File Knowledge Required)
- The repository owner is a non-coder director who playtests the APK and reports issues in plain English.
- Issues will **NOT** name files, functions, classes, or code terms.
- You must search the repository to locate the responsible procedural code yourself.
- Start by mapping the symptom to likely systems under `www/js/world/`, `www/js/flight/`, `www/js/combat/`, `www/js/cockpit/`, `www/js/hud/`, and `main.js` / `map-loader.js`.
- Do not ask the director to choose a file unless the request is genuinely impossible to diagnose.
- In the PR description, clearly state in plain English which files you found and changed, and what the player should notice differently in the next APK.

## How Playtest Issues Are Written
The director will describe:
- What they were doing in the game
- What looked/sounded/felt wrong
- What they expected instead
- Whether it happens always, sometimes, or in a specific place/mode
- Optional screenshot or video

Treat these as player-facing symptoms, not technical specs. Diagnose the procedural cause and fix it in the generator/system logic rather than adding a one-off patch.

## How to Handle Issues
- Treat each issue as a scoped director playtest note.
- Change only the files needed for the requested fix.
- Preserve existing imports, exports, function names, and module contracts unless the issue explicitly asks to change them.
- Do not rewrite unrelated files.
- Do not produce giant full-repo rewrites.
- If the request is ambiguous or requires an architecture change, ask a short clarifying question in the PR/issue instead of guessing.

## Build & Verification
- Keep the existing `.github` APK build workflow green.
- Run available checks/builds when possible.
- In the PR description, summarize in plain English:
  1. What was wrong
  2. Which files were changed
  3. What the player should notice differently in the next APK playtest
  4. Any performance or risk notes

## Communication Style
- Explain changes in plain English suitable for a non-coder director.
- Include exact filenames changed.
- Keep summaries short and practical for review on GitHub Mobile.

“Keep the change minimal — only patch the specific lines/functions causing this; do not rewrite whole files.”

Paradisio develops organically, not through rigid feature stages. Every improvement should strengthen the existing world while creating reusable opportunities for future systems. Preserve working code, favour modular additions, and continuously integrate discoveries across gameplay, AI, seeds and world systems.