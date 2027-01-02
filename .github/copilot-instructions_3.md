# Copilot Instructions 3

Paradisio-3D

Subject: FPS

Date: 2027-01-02
Status: DRAFT

## Main objective

Improve FPS in the current build.

Use the existing project.

Keep the archipelago intact.

## Requirements

- Raise / improve FPS
- Do NOT remove assets
- Do NOT delete landmarks
- Do NOT remove the volcano
- Do NOT remove the concentric structure
- Do NOT remove the temple
- Preserve the night identity
- Preserve the cyan water
- Preserve the overall visual result
- Keep the mountain as it currently is
- Keep Neon City intact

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

If it becomes absolutely necessary to hide, disable or remove something, do NOT do it.

Make the best possible improvement while keeping the world.

## Execution

Handle the work end to end.

- Investigate
- Make the changes
- Build
- Resolve any build issues
- Produce the APK
- Push the APK

Do not create branches.

Do not stop for discussion during the task.

Do not leave a pile of questions.

Do not reorganise the project.

Do not refactor unnecessarily.

Do not overwrite existing records.

Read the existing copilot instructions first.

Follow the existing project rules.

If the existing project rules conflict with these instructions, follow the existing rules and note it in the final summary.

## Final report

At the end provide a short summary only:

- What was changed
- Main files
- What you believe caused the performance issue
- Before / after figures if available
- Whether the visual result was preserved
- Build result
- APK location
- Push result
- Any remaining concerns

If you cannot preserve the world and improve performance, complete everything else, then clearly state:

> Could not complete without sacrificing the world.

Do not claim success.

Do not claim the APK is good until it has successfully built.

## Important

This task is:

> Improve the FPS

Not:

> Redesign Paradisio

The archipelago remains the hero.

Do not change the creative direction.

— End

## Diagnostic HUD

Add a toggleable DEBUG section to the existing HUD.

Do not replace the existing readouts.

Display:

- FPS
- Frame time
- Tris
- Draw calls
- CPU frame time (if available)
- GPU frame time (if available)
- Active lights
- Shadow-casting lights
- Transparent object count
- Post-processing state
- Render scale
- Memory (if available)

Only display a true fill-rate figure if the device and Unity version support it reliably.

If a true fill-rate metric is unavailable, display:

Fill: N/A

Do not estimate and label it as fact.

Throttle updates to approximately 2–4 times per second.

Keep the diagnostic HUD disabled by default.

Do not change the world, lighting, water, or visual result.

This task is diagnostics only unless the Director gives further instruction.

Report whether CPU and GPU timings are actually available on the test device.
