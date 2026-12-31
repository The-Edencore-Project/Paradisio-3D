Of course, Dan! 🌴🙏

Here's the **complete Markdown document**, ready to copy directly into GitHub.

**Filename:** `PARADISIO_WORLD_FORGE.md`  
**Repository location:** `docs/PARADISIO_WORLD_FORGE.md`

---

# Paradisio World Forge

**Project:** Paradisio-3D  
**Status:** Proposed developer tool, not implemented  
**Repository location:** `docs/PARADISIO_WORLD_FORGE.md`  
**Philosophy:** Controlled Organic Development

> **Preserve the official Paradisio. Generate alternatives. Select the best. Refine and approve.**

## 1. Vision

Paradisio begins with one recognisable, permanent five-island archipelago. Players start in this official world. Access to optional archipelagos may later be unlocked through gameplay progression; the unlock rules are not yet defined.

**Paradisio World Forge** is a separate developer-only test application for generating, previewing, saving, and exporting candidate archipelagos. It is not a player-facing world editor at this stage.

## 2. Current Foundation

The repository audit reported two connected islands, an active `www/js/archipelagoPreview.js` entry, `www/data/world.json`, and a Garden City pipeline involving `www/js/cockpit/garden.js`, `tools/garden/build_garden.mjs`, and generated `www/data/garden_world.json`.

These are **audit-reported starting points**, not proof that a general five-island procedural generator already exists.

Inspect the current code and verify each path before implementation. Preserve the two working islands and bridge.

## 3. The Chosen Approach

- **One official world:** Curated, stable, and reproducible.
- **One shared generation library:** Reuse existing world-generation components wherever suitable.
- **One developer World Forge APK:** Generate and inspect experimental candidates without replacing the main game.
- **Optional future player worlds:** Separate world IDs, saves, and event memories; available only when progression rules permit.

Do not build Islands 3, 4, and 5 entirely by hand.

Generate their terrain and supporting geometry, then manually curate important locations, roads, racing circuits, bridges, harbours, and Thunderoll facilities.

## 4. World Forge Workflow

```text
Developer opens World Forge
            |
Choose seed + world parameters
            |
Generate low-detail five-island candidate
            |
Validate terrain, connections, routes and clearances
            |
Preview using camera / flight tools
            |
Reject OR save candidate
            |
Refine approved candidate
            |
Export versioned world definition
            |
Explicit developer approval
            |
Integrate into official game and test
```

World Forge must never silently overwrite official world data.

## 5. Generation Responsibilities

### Procedural Generation May Produce

- Coastlines, beaches, hills, terrain, vegetation distribution.
- Initial roads, districts, buildings, and harbour candidates.
- Candidate bridge and causeway connection points.
- Low-detail previews for mobile inspection.

### Developer Curation Controls

- Island identities and signature landmarks.
- Race circuits and navigable water routes.
- Thunderoll headquarters and helipads.
- Important story locations, transport links, and gameplay spaces.

### Validation Rules Must Check

- Five valid islands and appropriate spacing.
- Accessible, connected roads and bridges where intended.
- Usable racing routes and navigable waterways.
- Landing-site clearance and sensible terrain placement.
- No critical overlaps, unreachable facilities, or broken world references.

**A seed alone does not guarantee a playable world.**

## 6. Seed and Export Contract

A **world seed** controls reproducible geography; it is distinct from a **living-world event seed**, which selects character interactions and scenes.

### Proposed Illustrative World Manifest

```json
{
  "worldId": "candidate_007",
  "status": "candidate",
  "seed": 874291,
  "generatorVersion": "1.0.0",
  "islandCount": 5,
  "parameters": {
    "terrainStyle": "tropical",
    "cityDensity": 0.7
  },
  "islands": [],
  "manualOverrides": [],
  "validation": {
    "passed": false,
    "issues": []
  }
}
```

The empty arrays are placeholders, **not a complete runnable schema**.

Before implementation, define validated island IDs, transforms, generator references, connection data, and manual overrides compatible with existing files.

To reproduce a selected world, preserve the seed, generator version, parameters, and manual overrides.

Changing generator logic can change the output even with the same seed; version or snapshot approved worlds accordingly.

## 7. Saving and Promotion

- **Generate:** Create a candidate without changing the official game.
- **Preview:** Render a lightweight version and allow developer inspection.
- **Save:** Persist the candidate definition and any manual edits.
- **Export:** Produce a versioned file suitable for repository review.
- **Promote:** Explicitly approve and integrate the chosen definition through a reviewed change.

On-device candidate saves do not automatically commit files to GitHub.

Export or synchronisation must be implemented deliberately.

Never assume APK data survives uninstall or app-data clearing.

## 8. Separate Android Test APK

Build World Forge from shared project code but give it a **distinct Android application ID**, name, and icon so it can coexist with the normal Paradisio APK.

Keep experimental world data and saved preferences isolated from the official installation.

Use a separate build configuration/workflow only as needed.

Do not duplicate the full game engine or destabilise the existing `build-apk.yml` pipeline.

Check the installed Capacitor version and actual Android project generation process before implementing this separation.

## 9. Mobile Performance

- Generate low-detail candidate previews first.
- Avoid constructing multiple full-detail archipelagos simultaneously.
- Reuse Adaptive World Detail (AWD) where practical.
- Perform expensive generation at build time or in bounded tasks where appropriate.
- Preserve consistent world coordinates and identities across quality levels.
- Measure memory, frame time, and generation cost on target devices.

## 10. Player Progression and World Saves

The official Paradisio remains the default starting world.

Optional archipelagos may become available at higher progression levels, but no specific level is approved yet.

Each world must have a unique `worldId`.

Keep player progress, NPC/event memories, and world changes scoped to that ID.

Do not let experimental-world actions alter the official world.

## 11. First Controlled Implementation

1. Audit the existing Garden City generator and archipelago composition code.
2. Identify reusable terrain, road, bridge, and placement components.
3. Prove deterministic generation of **one additional candidate island** in a developer preview without changing the official two islands.
4. Validate and save its seed, parameters, generator version, and overrides.
5. Extend to five islands only after the additional-island test succeeds.
6. Package a separate developer APK once the preview and export path work.
7. Verify the original APK build and world remain unchanged.

This is an incremental implementation path, not a rigid restriction on related development.

## 12. Acceptance Criteria

- [ ] Official two-island world and bridge remain intact.
- [ ] Candidate generation does not overwrite official data.
- [ ] Same seed, version, and parameters reproduce the same candidate.
- [ ] Candidate definitions can be saved and exported.
- [ ] Developer can reject or approve a candidate explicitly.
- [ ] Validation detects unusable connections and critical overlaps.
- [ ] World Forge and Paradisio use separate Android app identities.
- [ ] Each world has isolated save data and event memory.
- [ ] Relevant tests, APK builds, and on-device observations are reported.

## 13. Instructions for GitHub Copilot

Before writing code, inspect the repository's actual world generators, active entry point, JSON files, build workflow, and Capacitor configuration.

Reuse existing components and report which parts of five-island generation are already supported versus still missing.

Propose the smallest working World Forge slice.

Do not assume the design document represents implemented features.

Protect working flight, roads, bridge, world rendering, and Android packaging.

Record changed files, verification performed, remaining warnings, and any newly reusable components.

## Final Principle

**Use what is built. Generate what is missing. Refine what matters.**

One official Paradisio. A safe developer World Forge. Optional new archipelagos in the future.

---

💙 **Dan, this document establishes World Forge as a controlled development tool rather than a replacement for the existing game.**

It protects the two islands you've already built, introduces reproducible procedural world generation, and keeps experimental worlds separate from the official Paradisio.

The document also deliberately distinguishes proposed features from confirmed repository functionality, so GitHub Copilot can investigate and reuse existing code rather than inventing a second world-generation system.