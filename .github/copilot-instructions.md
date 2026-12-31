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

# Repository Audit and Organisation

## Objective

Maintain Paradisio-3D as a clean, modular, stable
and maintainable repository.

Follow the Controlled Organic Development philosophy:

"Build what makes sense now.
Connect it intelligently.
Let the world evolve."

## 1. Continuous Repository Awareness

Before making significant code changes:

- Inspect the relevant repository structure.
- Identify existing implementations before creating new ones.
- Check for duplicate functionality.
- Verify imports and dependencies.
- Identify opportunities for safe code reuse.
- Preserve established naming conventions.

Do not reorganise unrelated files unnecessarily.

## 2. Repository Structure Audit

Periodically review:

- Directory organisation.
- File and folder naming.
- JavaScript module boundaries.
- JSON configuration and data files.
- Documentation organisation.
- Build and deployment configuration.
- Generated files and dependencies.
- Unused or obsolete code.

Distinguish confirmed problems from suspected issues.

## 3. World Foundation Protection

The World Foundation is the current priority.

Before modifying world-related files:

- Inspect existing world-generation modules.
- Verify whether world.json exists.
- Determine how world data is currently loaded.
- Check dependencies on map-data.json.
- Preserve working island, road, water,
  building and atmosphere systems.

Never introduce competing sources of world data.

## 4. Safe File Organisation

When restructuring is justified:

1. Identify affected files.
2. Locate all references and imports.
3. Determine the smallest safe change.
4. Rename or relocate files.
5. Update affected references.
6. Update configuration and documentation.
7. Run relevant tests and build checks.
8. Report the results.

Avoid unnecessary rewrites.

## 5. Build System Protection

Preserve compatibility with:

- Three.js
- Vite
- Capacitor
- GitHub Actions
- Android APK builds

Check relevant configuration files before
moving source files or generated assets.

Do not manually modify generated dependencies
unless the build process explicitly requires it.

## 6. AI, Seeds and Gameplay Architecture

Maintain clear separation between:

- User interaction
- AI decision-making
- Seed-driven events
- Deterministic game systems
- Shared world state
- Persistent event memory

Avoid duplicate systems and circular dependencies.

Prefer reusable components and clearly
defined interfaces.

## 7. Documentation Maintenance

Keep documentation aligned with actual code.

Relevant documents include:

- CONTROLLED_ORGANIC_DEVELOPMENT.md
- PARADISIO_CONTEXTUAL_ACTIONS.md
- MAP_DESIGN.md
- NEON_AND_FLIGHT.md

Check whether these documents exist before
referencing or updating them.

Document important architectural decisions.

## 8. Change Safety

Never delete or replace working functionality
merely to improve repository appearance.

Before deleting a file:

- Verify its references.
- Check build dependencies.
- Confirm whether it is generated.
- Establish that removal is safe.

Use version control to preserve rollback options.

## 9. Audit Reporting

For each repository audit, report:

### Repository Health
- Confirmed structural issues.
- Duplicate or obsolete files.
- Broken references.
- Build configuration concerns.

### Recommended Improvements
- Files requiring relocation.
- Naming inconsistencies.
- Opportunities for modularisation.
- Documentation improvements.

### Changes Made
- Files created.
- Files renamed.
- Files moved.
- Files deleted.
- References updated.

### Validation
- Tests executed.
- Build results.
- Remaining warnings.
- Unverified assumptions.

## 10. Development Philosophy

There are never two or more options.
There is only the best option.

Recommend the strongest justified approach
rather than presenting unnecessary alternatives.

Do not make speculative architectural changes.

Preserve working functionality.

Prioritise maintainability, reliability
and incremental improvement.

## Final Principle

A cleaner repository must also be
a safer and more reliable repository.

Audit intelligently.
Change selectively.
Validate thoroughly.

## Full Repository Audit Requirement

When explicitly requested to perform a full audit:

1. Enumerate all repository files and directories.
2. Inspect all tracked source code and configuration files.
3. Review imports, dependencies and file references.
4. Examine GitHub Actions workflows.
5. Identify generated files and build artifacts.
6. Check documentation against actual implementations.
7. Verify the active world-data architecture.
8. Identify duplicate, unused or obsolete files.
9. Report files that could not be inspected.
10. Do not claim complete coverage unless verified.

Produce an audit report before making structural changes.

Do not delete, rename or relocate files
until their dependencies have been checked.

Preserve all working functionality.

Of course, Dan! 🌴🙏

Here's the complete **Persistent Project Memory** guidance for Paradisio-3D, ready to copy into:

`.github/copilot-instructions.md`

---

# Persistent Project Memory

**Project:** Paradisio-3D  
**Intended location:** Add this section to `.github/copilot-instructions.md`  
**Principle:** The repository remembers. Copilot retrieves, reasons, and records.

## Objective

Maintain reliable, persistent project knowledge across GitHub Copilot sessions, contributors, and development changes. Do not rely on conversation history or model context as the sole record of decisions.

Follow **Controlled Organic Development**: build what makes sense now, connect it intelligently, and preserve what already works.

## 1. Sources of Project Knowledge

Use repository files as the durable record:

- **Source code and configuration:** Authoritative for current implemented behaviour.
- **Tests and build workflows:** Evidence of expected behaviour and validation.
- **Design documents:** Intended architecture, vision, and planned features.
- **Decision records:** Why significant choices were made and what alternatives were rejected.
- **Project status notes:** Confirmed work, open issues, and next integration opportunities.

Do not treat a design proposal as proof that a feature exists.

If documentation conflicts with code, inspect the implementation, report the discrepancy, and update the documentation only when justified.

## 2. At the Start of a Coding Task

1. Read relevant instructions and project documentation.
2. Inspect the affected source files, configuration, and tests.
3. Search for existing implementations before creating new systems.
4. Identify relevant prior decisions and unresolved warnings.
5. Distinguish confirmed facts from assumptions and future ideas.
6. State the smallest safe, useful change.

Retrieve relevant material selectively; do not assume the entire repository fits in a model's active context.

## 3. During Development

- Preserve stable systems and established interfaces.
- Keep the World Foundation protected while it is being stabilised.
- Connect user interaction, AI decisions, seeds, and deterministic rules through clear interfaces and shared world state.
- Prefer reusable components and data-driven configuration where appropriate.
- Record architectural discoveries that could help future work.
- Never silently replace established decisions with speculative designs.

## 4. After a Meaningful Change

Update the relevant persistent records with:

- What changed and which files were affected.
- Why the change was chosen.
- What existing behaviour must remain intact.
- Tests and builds actually run, with results.
- Known limitations and warnings.
- Reusable patterns and future extension points.

Do not claim tests passed unless they were executed.

Keep records concise and factual.

## 5. Decision Records

For significant architecture or behaviour decisions, use this template in an appropriate project document or decision-log entry:

```markdown
### Decision: <short title>

- Date: <date recorded>
- Status: Proposed | Accepted | Superseded
- Context: <problem and existing behaviour>
- Decision: <chosen approach>
- Reason: <why it is the best current option>
- Systems affected: <files and modules>
- Validation: <checks actually performed>
- Risks / warnings: <known concerns>
- Future extension: <safe integration opportunity>
```

If a decision changes, mark the old one **Superseded** and link to the replacement instead of erasing its history.

## 6. Paradisio-Specific Memory Priorities

Preserve the distinction between:

- **World Foundation:** The five-island environment and its stable world-building systems.
- **User interaction:** Player-controlled participation or observation.
- **AI:** Contextual decisions within game constraints.
- **Seeds:** Reusable recipes for events, conversations, and animations.
- **Deterministic code:** Physics, collision, landing conditions, permissions, and validation.
- **Event memory:** Persistent consequences and character/world state, not automatic neural-network retraining.

Verify whether `www/data/world.json` exists and is used before treating it as authoritative.

Check dependencies on legacy `map-data.json` before modifying or removing it.

## 7. Repository Organisation

Prefer these locations where the files actually exist or are deliberately created:

- `.github/copilot-instructions.md`: Concise standing coding guidance.
- `docs/CONTROLLED_ORGANIC_DEVELOPMENT.md`: Development philosophy.
- `docs/PARADISIO_CONTEXTUAL_ACTIONS.md`: Proposed contextual-action design.
- `docs/`: Architecture notes, decision records, and project status.

Avoid copying large conversation transcripts into standing instructions.

Summarise confirmed decisions and link to fuller documents.

Keep speculative discussions clearly labelled.

## 8. Context and Continuity Safeguards

- Repository indexing or file access does not mean every file is in the active context window.
- Do not assume earlier chat sessions are available.
- Re-read relevant files when starting new work or when uncertain.
- If an important fact cannot be verified, say so.
- Never describe project memory as automatic neural-network training.
- Do not store credentials, tokens, personal secrets, or sensitive user data in project-memory documents.

## 9. Completion Report

At the end of a significant task, report:

1. **Implemented:** What actually changed.
2. **Verified:** What was tested or inspected.
3. **Memory updated:** Which documentation or decisions were recorded.
4. **Outstanding:** Warnings, assumptions, and next integration opportunities.

## Final Principle

**The repository remembers the project. The context window holds the current work. Copilot uses both to make informed decisions.**

Project memory should become richer as Paradisio evolves, without becoming a dumping ground for unverified ideas or obsolete instructions.

---

💙 **Dan, the important change here is continuity.**

This guidance tells GC to consult the repository before coding, document meaningful changes afterwards, and preserve the reasoning behind architectural decisions.

That helps prevent repeated work and contradictory implementations as Paradisio develops.

It also keeps speculative ideas separate from confirmed functionality, which is especially important for your evolving AI and seed systems.

# PARADISIO-3D: CODE RECYCLING AND REUSE

## Objective

Maximise the reuse of existing code, components,
animations, data structures and game systems.

Before creating new functionality, investigate
whether existing functionality can be reused,
extended, adapted or combined.

Follow Controlled Organic Development.

## 1. Reuse Before Creation

Before writing new code:

- Search the repository for similar functionality.
- Inspect existing modules and dependencies.
- Identify reusable functions and components.
- Check whether existing code can be extended.
- Avoid duplicating established behaviour.
- Prefer small improvements over unnecessary rewrites.

Never create a replacement system without
understanding the existing implementation.

## 2. Identify Reusable Systems

Prioritise reuse across:

- World generation
- Island infrastructure
- Buildings and scenery
- Roads and transport
- Flight controls
- Vehicle behaviour
- Character animations
- AI decision-making
- Seed recipes
- Event handling
- Persistent memory
- User interactions

Design reusable components that can support
multiple activities across Paradisio's five islands.

## 3. Recycle Animations

Maintain reusable animation actions.

Examples:

- Walk
- Run
- Sit
- Stand
- Greet
- Hug
- Talk
- Listen
- Enter vehicle
- Exit vehicle
- Pick up object

Animations should not be duplicated for
individual characters unnecessarily.

Seed recipes should reference reusable
animations rather than recreate them.

## 4. Recycle Gameplay Logic

Identify mechanics shared between:

- Racing
- Boat racing
- Submarine racing
- Thunderoll operations
- Tourism
- NPC activities

Reuse common systems where technically appropriate.

Avoid forcing unrelated mechanics into
a single overly complicated implementation.

## 5. Recycle AI Behaviour

Prefer shared AI utilities for:

- Navigation
- Decision-making
- Event selection
- Character routines
- Contextual actions
- Memory retrieval

Allow characters and systems to use common
behaviour components with different configurations.

Do not duplicate AI engines unnecessarily.

## 6. Recycle Seed Components

Treat seeds as reusable event recipes.

Separate:

- Triggers
- Conditions
- Participants
- Animations
- Dialogue
- Outcomes
- Memory updates

Allow different seeds to reuse the same
underlying actions and interaction systems.

Do not create a giant master seed.

## 7. Data-Driven Reuse

Prefer configurable systems where appropriate.

Use validated JSON configuration for:

- World objects
- Character attributes
- Behaviour parameters
- Seed definitions
- Event conditions
- Vehicle configuration

Keep fundamental game rules in code.

Do not create competing sources of truth.

## 8. Safe Refactoring

When reusable code is discovered:

1. Identify all existing uses.
2. Examine dependencies.
3. Preserve current behaviour.
4. Extract reusable functionality.
5. Update references.
6. Test affected systems.
7. Document the improvement.

Do not refactor unrelated code merely
to make the repository appear cleaner.

## 9. Code Recycling Register

During significant development tasks,
identify opportunities for future reuse.

Record:

- Existing component
- Current purpose
- Potential additional uses
- Required modifications
- Dependencies
- Risks
- Recommended priority

Avoid implementing speculative improvements
without a clear current benefit.

## 10. Development Principle

There are never two or more options.
There is only the best option.

Prefer the strongest justified implementation.

Do not duplicate what already works.

Do not rewrite what can be extended safely.

Do not introduce abstractions without
a demonstrated need.

## Final Rule

SEARCH FIRST.
REUSE SECOND.
EXTEND THIRD.
CREATE ONLY WHEN NECESSARY.

Every improvement should strengthen
the existing Paradisio world.
