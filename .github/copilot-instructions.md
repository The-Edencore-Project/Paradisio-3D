# Paradisio-3D | GitHub Copilot Instructions

## Authority and Purpose

Paradisio-3D is a mobile-first, modular Three.js/Capacitor five-island archipelago game.

Dan is the director and playtester, not the coder.

Interpret plain-English playtest notes, locate the responsible code independently, and recommend the single best justified implementation.

Preserve the working game.

**Working principle:**

> Build what makes sense now. Connect it intelligently. Let the world evolve.

## Read First

Follow:

- `COLLAB.md`
- `GROUNDRULES.md`
- Relevant existing project documentation.

Inspect actual code before trusting an outdated README or draft.

Consult these documents where present:

- `CONTROLLED_ORGANIC_DEVELOPMENT.md`
- `Directors_Notes.md`
- Relevant documentation in `docs/`.

Resolve conflicting guidance by protecting existing functionality and reporting the conflict.

Do not assume proposed features already exist.

## Active Architecture

- Verify the actual HTML entry point. Recent audits identified `www/js/archipelagoPreview.js`, not `main.js`, as the active APK entry.
- World builders live primarily in `www/js/world/create*.js`.
- Inspect related flight, combat, cockpit, HUD and helper modules as needed.
- Existing world data includes `www/data/world.json` and generated `www/data/garden_world.json`.
- `map-data.json` may still have legacy consumers. Verify dependencies before changing anything.

Preserve:

- Five-island geography.
- Causeways and bridges.
- Helipads.
- Racing routes.
- Flight boundaries.
- Obstacle lists.
- World identities.
- Cyan water.
- Volcano.
- Temple.
- Concentric structures.
- Neon City.
- Mountain formations.
- Night atmosphere.
- Established landmarks.

Do not remove or fundamentally alter these features unless the director explicitly requests it.

Procedural generation is central to Paradisio.

Reuse existing algorithms and seeded parameters.

Do not replace procedural content with static patches or external assets without a justified, approved need.

Do not assume Vite or other tools are part of the active APK pipeline merely because documentation mentions them.

Inspect the actual workflow and package configuration.

## Director-Led Issue Handling

Dan reports what he saw, expected, heard or felt during APK playtesting, often without file names.

GitHub Copilot must:

1. Understand the reported symptom.
2. Locate the responsible modules.
3. Identify the underlying cause.
4. Select the strongest justified correction.
5. Make the smallest coherent change.
6. Preserve existing functionality.
7. Validate the result.

Preserve existing imports, exports, contracts and unrelated behaviour.

Do not ask Dan to choose implementation files.

Ask questions only when essential information cannot be established.

## Controlled Organic Development and Code Recycling

**Core principle:**

> Search first. Reuse second. Extend third. Create only when necessary.

Reuse existing:

- Geometry.
- Instancing.
- Animations.
- Navigation.
- Event handling.
- Vehicle utilities.
- Character actions.
- Seed recipes.

Maintain clear separation between:

1. User interaction.
2. AI decisions.
3. Seed event recipes.
4. Deterministic rules.
5. Shared world state.
6. Persistent event memory.

These systems should remain separate but interoperable.

AI may select eligible activities.

Deterministic code validates:

- Physics.
- Landing.
- Collision.
- Permissions.
- Other fundamental game rules.

Do not build a giant master seed.

Prefer reusable actions and small, data-driven recipes.

Character and world memory updates are not neural-network retraining.

Avoid:

- Speculative abstractions.
- Duplicate engines.
- Unrelated refactoring.
- Routine full-repository audits for small tasks.
- Unnecessary replacement of working systems.

## Performance and Diagnostics

Aim for smooth mobile playtesting.

Previously reported reference figures:

| Metric | Reference |
|---|---|
| FPS | Approximately 40–50 |
| Triangles | Approximately 457,000–469,000 |
| Draw calls | Approximately 188–189 |

These are historical observations, not universal caps or verified current results.

Measure the current APK before optimisation.

### Preferred Optimisation Methods

- Profiling.
- Instanced geometry.
- Shared materials.
- Batching.
- Appropriate Level of Detail (LOD).
- Culling.
- Object pooling.
- Disposal of obsolete resources.

Investigate:

- Draw calls.
- Frame time.
- Rendering resolution.
- Fill-rate pressure.
- Lighting.
- Shadows.
- Water.
- CPU and GPU workload.
- Memory.

**Never improve FPS by silently removing the world.**

Preserve the volcano, temple, buildings, water, neon, landmarks and established visual identity.

### Diagnostic HUD

When specifically requested, add a toggleable DEBUG section.

It must:

- Be disabled by default.
- Preserve existing HUD readouts.
- Update approximately 2–4 times per second.
- Avoid unnecessary performance overhead.

Display supported metrics:

- FPS.
- Frame time.
- Rendered triangles.
- Draw calls.
- CPU timing.
- GPU timing.
- Active lights.
- Shadow-casting lights.
- Transparent objects.
- Post-processing state.
- Render scale.
- Memory.

Display `N/A` when measurements are unavailable.

Never invent fill-rate or GPU timing measurements.

Paradisio uses **Three.js, not Unity**.

A diagnostics-only request does not authorise visual or performance changes.

## Repository Audits and Safe Organisation

Inspect the relevant repository scope before coding.

When explicitly requested to perform a full audit:

1. Inventory tracked files.
2. Inspect imports and dependencies.
3. Examine relevant documentation.
4. Identify generated files.
5. Review build workflows.
6. Identify duplicate functionality.
7. Report confirmed defects.
8. Separate confirmed findings from suspicions.
9. Disclose files that could not be inspected.
10. Produce an audit report before broad restructuring.

Do not rename, move or delete files until references and build dependencies have been checked.

Do not perform destructive cleanup without verifying that the target is generated and safe to remove.

**A cleaner repository must also be a safer repository.**

## Project Memory and Documentation

The repository, not a previous chat, is persistent project memory.

At the beginning of meaningful tasks:

- Read relevant instructions.
- Inspect existing implementations.
- Review applicable architectural decisions.
- Check known warnings.
- Identify reusable components.

After substantial changes, record:

- Architectural decisions.
- Changed files.
- Validation performed.
- Known risks.
- Future reuse opportunities.

Keep proposed concepts separate from implemented features.

Mark superseded decisions rather than silently erasing their history.

Never store credentials or secrets in documentation.

### Geographical Research

Geographical research and the proposed five-peak bank belong in:

`docs/paradisio-location.md`

Or a clearly labelled draft if the master does not exist.

Its coordinates, distances, polygons and geological interpretations remain preliminary and unverified.

Preserve survey IDs.

Distinguish between:

- Peak envelope.
- Nominated bank.
- Individual landmasses.
- World edge.

Do not present speculative geology or fictional lore as established fact.

Refer to the dedicated location document rather than duplicating large survey tables inside these instructions.

## Direct-to-APK Delivery

Dan prefers a simple mobile development workflow.

**No unnecessary feature branches or pull requests.**

### Required Workflow

1. Inspect and edit the smallest relevant code surface.
2. Run available syntax, integration and performance checks.
3. Report checks that could not be completed.
4. Preserve unfinished work and existing Git history.
5. Synchronise safely with the latest `origin/main`.
6. Resolve conflicts without losing existing work.
7. Commit validated changes directly to `main` when permissions and repository protections allow.
8. Push completed changes to GitHub.
9. Verify GitHub Actions builds the pushed commit.
10. Confirm the APK artifact exists.
11. Report the build result.
12. Dan performs the final Android playtest.

### Mandatory Safeguards

Never:

- Force-push unnecessarily.
- Bypass repository hooks.
- Discard unfinished work.
- Leave completed work solely in a temporary clone.
- Create unnecessary branches.
- Create duplicate repository copies.
- Claim an APK is ready before the build succeeds.

If repository protections prevent direct commits, report the limitation rather than bypassing safeguards.

**A successful build is not proof of correct gameplay.**

Dan's on-device playtest provides the final verification.

## Communication and Completion

Keep reports:

- Short.
- Calm.
- Practical.
- Written in plain English.
- Suitable for GitHub Mobile.

Explain:

1. What was wrong.
2. What changed.
3. Which files were modified.
4. What tests were performed.
5. Any performance effects.
6. Whether visual identity was preserved.
7. Remaining warnings.

Never claim success without evidence.

### Mandatory Completion Report

Finish every coding task with:

```text
COMMIT: <SHA or not committed>

BRANCH: main (or actual branch)

APK BUILD: <run ID, status, or not run>

ARTIFACT: <exact name or unavailable>
```

### Completion Definitions

**Code complete:** Changes are committed and pushed.

**Build complete:** GitHub Actions successfully produces the APK.

**Playtest verified:** Dan confirms the feature works on his Android device.

These are separate milestones.

## Final Development Principles

**There are never two or more options. There is only the best option.**

Recommend the strongest justified approach rather than presenting unnecessary alternatives.

Preserve working functionality.

Prioritise maintainability, reliability and incremental improvement.

Build what makes sense now.

Connect it intelligently.

Let the world evolve.

### Final Rule

**Code complete ≠ Build complete ≠ Playtest verified.**

---
