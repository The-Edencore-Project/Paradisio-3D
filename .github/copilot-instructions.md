# PARADISIO-3D
## GitHub Copilot Instructions

Compiled: 2027-01-02
Status: DRAFT

Compiled from:
- copilot-instructions.md
- copilot-instructions_2.md
- copilot-instructions_3.md
- copilot-instructions_4.md

This file is the primary instruction file.

The other instruction files remain in place.

If another file conflicts with this file, protect existing functionality and report the conflict in the final report.

## Founding Statement

Read first: docs/founding-statement.md

The Founding Statement is the heart of Paradisio.

It defines what the project is.

If any task conflicts with the Founding Statement, protect the core experience and report the conflict.

The Director remains the final authority.


## Authority and Purpose

Paradisio-3D is a mobile-first, modular Three.js/Capacitor five-island archipelago game.

Dan is the Director and playtester, not the coder.

Interpret plain-English playtest notes, locate the responsible code independently, and deliver the strongest justified solution.

Preserve the working game.

Working principle:

> Build what makes sense now.
> Connect it intelligently.
> Let the world evolve.

Paradisio should accumulate capabilities, not accumulate duplicate code.

## Read First

Follow:

- COLLAB.md
- GROUNDRULES.md
- Relevant existing project documentation

Inspect actual code before trusting an outdated README or draft.

Consult where present:

- CONTROLLED_ORGANIC_DEVELOPMENT.md
- Directors_Notes.md
- Relevant documentation in docs/

Do not assume proposed features already exist.

## Active Architecture

Verify the actual HTML entry point. Recent audits identified www/js/archipelagoPreview.js, not main.js, as the active APK entry.

World builders live primarily in www/js/world/create*.js.

Inspect related flight, combat, cockpit, HUD and helper modules as needed.

Existing world data includes www/data/world.json and generated www/data/garden_world.json.

map-data.json may still have legacy consumers. Verify dependencies before changing anything.

Do not assume Vite or other tools are part of the active APK pipeline merely because documentation mentions them.

Inspect the actual workflow and package configuration.

## Preserve

- Five-island geography
- Causeways and bridges
- Helipads
- Racing routes
- Flight boundaries
- Obstacle lists
- World identities
- Volcano
- Temple
- Concentric structures
- Neon City
- Mountain formations
- Established landmarks
- Night atmosphere

## Cyan Sea

The cyan sea is a core part of Paradisio.

Do NOT remove the sea.

Do NOT replace the cyan water with a different colour.

Do NOT flatten it into a plain, featureless surface.

Preserve the overall cyan identity.

Sensible performance improvements to the water are acceptable.

But the sea must still read clearly as the cyan sea.

If the required optimisation would significantly change the sea's appearance:

Do NOT make that change.

Complete everything else.

Then clearly state:

> Water optimisation would significantly alter the cyan sea.

Include what was proposed, why it was needed, and the expected performance benefit.

In the final report, confirm:

- Was the cyan sea preserved? Yes / No
- Was the water shader changed? Yes / No
- Was the sea's appearance affected?

Do not remove or fundamentally alter the above features unless the Director explicitly requests it.

## Procedural Generation

Procedural generation is central to Paradisio.

Reuse existing algorithms and seeded parameters.

Do not replace procedural content with static patches or external assets without a justified, approved need.

## Director-Led Issue Handling

Dan reports what he saw, expected, heard or felt during APK playtesting, often without file names.

Copilot must:

- Understand the reported symptom
- Locate the responsible modules
- Identify the underlying cause
- Select the strongest justified correction
- Make the smallest coherent change
- Preserve existing functionality
- Validate the result

Preserve existing imports, exports, contracts and unrelated behaviour.

Do not ask Dan to choose implementation files.

Ask questions only when essential information cannot be established.

## Controlled Organic Development

Core principle:

> Search first.
> Reuse second.
> Extend third.
> Create only when necessary.

Reuse existing:

- Geometry
- Instancing
- Animations
- Navigation
- Event handling
- Vehicle utilities
- Character actions
- Seed recipes

Maintain clear separation between:

- User interaction
- AI decisions
- Seed event recipes
- Deterministic rules
- Shared world state
- Persistent event memory

These systems should remain separate but interoperable.

AI may select eligible activities.

Deterministic code validates:

- Physics
- Landing
- Collision
- Permissions
- Other fundamental game rules

Do not build a giant master seed.

Prefer reusable actions and small, data-driven recipes.

Character and world memory updates are not neural-network retraining.

Avoid:

- Speculative abstractions
- Duplicate engines
- Unrelated refactoring
- Routine full-repository audits for small tasks
- Unnecessary replacement of working systems

Continuous reuse awareness applies to every task.

A dedicated repository audit is separate and must only be performed when explicitly requested.

## Code Recycling Audit

When explicitly requested, perform a systematic repository audit to identify opportunities for code reuse.

Inspect existing source files, modules, dependencies and configuration.

Identify:

- Duplicate functions
- Repeated gameplay logic
- Similar world-generation routines
- Reusable animation components
- Shared vehicle behaviour
- Repeated event-handling logic
- AI systems that could share utilities
- Seed components suitable for reuse
- Unnecessary code duplication
- Opportunities for safe modularisation

For every finding, report:

- Files involved
- Existing functionality
- Proposed reusable component
- Expected benefit
- Dependencies and risks
- Tests required

Rank findings by practical benefit, implementation risk and relevance to current development.

Do not modify code during the audit.

Do not assume undocumented systems exist.

Preserve the World Foundation, flight functionality and APK build pipeline.

Recommend the single best improvement to implement first.

Follow Controlled Organic Development.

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

Investigate:

- Draw calls
- Frame time
- Rendering resolution
- Fill-rate pressure
- Lighting
- Shadows
- Water
- CPU and GPU workload
- Memory

Preferred optimisation methods:

- Profiling
- Instanced geometry
- Shared materials
- Batching
- Appropriate Level of Detail (LOD)
- Culling
- Object pooling
- Disposal of obsolete resources

Never improve FPS by silently removing the world.

## FPS Task

Subject: FPS

Improve FPS in the current build.

Use the existing project.

Keep the archipelago intact.

Raise / improve FPS.

Preserve:

- The night identity
- The cyan sea
- The overall visual result
- The established landmarks

Investigate the current build and make the necessary changes.

Focus on:

- Rendering
- Draw calls
- Shadows
- Lighting
- Street lights
- Water
- Fill rate
- CPU / GPU
- Memory
- And anything else relevant

Use sensible optimisations only.

Prefer:

- Batching
- Better rendering
- Reducing unnecessary work
- Fixing the cause

Do not simply disable the world.

## Asset Changes

The Director is open to reducing assets where appropriate.

Repeated assets are the main candidates, especially street lights and unnecessary decorative clutter.

Fusion may make sensible reductions where it believes they will improve performance.

Do NOT treat this as permission to gut the world.

Do not remove or fundamentally alter:

- The volcano
- The concentric structure
- The temple
- The colourful island
- The main landmarks
- The overall archipelago layout
- The night identity

Neon City should remain a recognisable district.

If Fusion believes a major asset or landmark needs to be removed or significantly altered, do NOT do it.

Complete everything else, then clearly state:

> A major asset requires removal or significant alteration.

List the asset, the reason, and the expected benefit.

For any permitted reductions:

- Prefer thinning repeated assets over removing whole structures
- Preserve the road network and city readability
- Preserve the night mood
- Do not create a visibly empty scene
- Record the original count
- Record the new count
- List every category and quantity removed
- State whether the visual result was preserved

If the required optimisation would significantly damage the cyan sea, do not make the change.

Complete everything else and report the issue.

If you cannot preserve the world and improve performance, complete everything else, then clearly state:

> Could not complete without sacrificing the world.

Do not claim success.

## Director Authority

The Director remains the final authority.

If the Director later gives a clear instruction in chat, that instruction may override these rules.

Record any override in the final report.

Only treat a clear, direct instruction as an override.

Do not assume an override.

If genuinely unclear, note it in the final report.

## Diagnostic HUD

When specifically requested, add a toggleable DEBUG section.

It must:

- Be disabled by default
- Preserve existing HUD readouts
- Update approximately 2–4 times per second
- Avoid unnecessary performance overhead

Display supported metrics:

- FPS
- Frame time
- Rendered triangles
- Draw calls
- CPU timing
- GPU timing
- Active lights
- Shadow-casting lights
- Transparent objects
- Post-processing state
- Render scale
- Memory

Only display a true fill-rate figure if the device supports it reliably.

If a true fill-rate metric is unavailable, display:

> Fill: N/A

Never invent fill-rate or GPU timing measurements.

Paradisio uses Three.js, not Unity.

Report whether CPU and GPU timings are actually available on the test device.

A diagnostics-only request does not authorise visual or performance changes.

## Repository Audits and Safe Organisation

Inspect the relevant repository scope before coding.

When explicitly requested to perform a full audit:

- Inventory tracked files
- Inspect imports and dependencies
- Examine relevant documentation
- Identify generated files
- Review build workflows
- Identify duplicate functionality
- Report confirmed defects
- Separate confirmed findings from suspicions
- Disclose files that could not be inspected
- Produce an audit report before broad restructuring

Do not rename, move or delete files until references and build dependencies have been checked.

Do not perform destructive cleanup without verifying that the target is generated and safe to remove.

A cleaner repository must also be a safer repository.

## Project Memory and Documentation

The repository, not a previous chat, is persistent project memory.

At the beginning of meaningful tasks:

- Read relevant instructions
- Inspect existing implementations
- Review applicable architectural decisions
- Check known warnings
- Identify reusable components

After substantial changes, record:

- Architectural decisions
- Changed files
- Validation performed
- Known risks
- Future reuse opportunities

Keep proposed concepts separate from implemented features.

Mark superseded decisions rather than silently erasing their history.

Never store credentials or secrets in documentation.

## Geographical Research

Geographical research and the proposed five-peak bank belong in:

docs/paradisio-location.md

Or a clearly labelled draft if the master does not exist.

This section is a short pointer only.

The location file is the master record.

copilot-instructions_4.md is a snapshot only.

If the master changes, the snapshot must be refreshed.

Its coordinates, distances, polygons and geological interpretations remain preliminary and unverified.

Preserve survey IDs.

Distinguish between:

- Peak envelope
- Nominated bank
- Individual landmasses
- World edge

Do not present speculative geology or fictional lore as established fact.

Refer to the dedicated location document rather than duplicating large survey tables inside these instructions.

## Direct-to-APK Delivery

Dan prefers a simple mobile development workflow.

No unnecessary feature branches or pull requests.

Required Workflow:

- Inspect and edit the smallest relevant code surface
- Run available syntax, integration and performance checks
- Report checks that could not be completed
- Preserve unfinished work and existing Git history
- Synchronise safely with the latest origin/main
- Resolve conflicts without losing existing work
- Commit validated changes directly to main when permissions and repository protections allow
- Push completed changes to GitHub
- Verify GitHub Actions builds the pushed commit
- Confirm the APK artifact exists
- Report the build result
- Dan performs the final Android playtest

For the FPS task:

- Investigate
- Make the changes
- Build
- Resolve any build issues
- Produce the APK
- Push the APK

Do not stop for discussion during the task.

Do not leave a pile of questions.

Do not reorganise the project.

Do not refactor unnecessarily.

Do not overwrite existing records.

Do not claim the APK is good until it has successfully built.

## Mandatory Safeguards

Never:

- Force-push unnecessarily
- Bypass repository hooks
- Discard unfinished work
- Leave completed work solely in a temporary clone
- Create unnecessary branches
- Create duplicate repository copies
- Claim an APK is ready before the build succeeds

If repository protections prevent direct commits, report the limitation rather than bypassing safeguards.

A successful build is not proof of correct gameplay.

Dan's on-device playtest provides the final verification.

## Communication and Completion

Keep reports:

- Short
- Calm
- Practical
- Written in plain English
- Suitable for GitHub Mobile

Explain:

- What was wrong
- What changed
- Which files were modified
- What tests were performed
- Any performance effects
- Whether visual identity was preserved
- Remaining warnings

Never claim success without evidence.

## Mandatory Completion Report

Finish every coding task with:

COMMIT: <SHA or not committed>

BRANCH: main (or actual branch)

APK BUILD: <run ID, status, or not run>

ARTIFACT: <exact name or unavailable>

For the FPS task, also include:

- What you believe caused the performance issue
- Before / after figures if available
- Main files
- Any remaining concerns

Completion Definitions:

- Code complete: Changes are committed and pushed
- Build complete: GitHub Actions successfully produces the APK
- Playtest verified: Dan confirms the feature works on his Android

Playtest verified: Dan confirms the feature works on his Android device.

These are separate milestones.

## Final Development Principles

There are never two or more options. There is only the best option.

Recommend the strongest justified approach rather than presenting unnecessary alternatives.

Preserve working functionality.

Prioritise maintainability, reliability and incremental improvement.

Build what makes sense now.

Connect it intelligently.

Let the world evolve.

## Final Rule

Code complete ≠ Build complete ≠ Playtest verified.

— End

