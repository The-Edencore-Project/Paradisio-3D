**Filename:** `PARADISIO_ADAPTIVE_WORLD_DETAIL.md`

**Repository location:** `docs/PARADISIO_ADAPTIVE_WORLD_DETAIL.md`

---

# Paradisio Adaptive World Detail (AWD)

**Project:** Paradisio-3D  
**Status:** Proposed rendering and performance architecture  
**Target:** Mobile-first 3D world, including Android builds  
**Development approach:** Controlled Organic Development

> **One world. One gameplay experience. Graphics that adapt to the device.**

## 1. Purpose

Paradisio consists of five islands used for racing, boating, underwater racing, tourism, and Thunderoll flight. The same geography and gameplay should remain available on low-end and high-end phones, with graphical detail adapting to real performance.

AWD should protect smooth interaction without sacrificing the recognisable island silhouette, skyline, roads, water, or atmosphere.

A deliberately stylised low-poly presentation is acceptable; a visibly broken or constantly changing world is not.

**This is a design proposal, not a claim that AWD is implemented.** Inspect the repository and renderer before modifying anything.

## 2. Current Reference and Verification

The project owner reports a HUD limit of approximately **500,000 triangles**.

Before using that value as a hard rendering budget, determine whether it represents:

- An actual enforced cap.
- A displayed warning or target.
- A measured triangle count for a frame.

Record how triangle counts are measured, whether the HUD reports the current frame or a cumulative value, and which renderer metrics are available.

Do not assume 500K is a safe limit for every device or the correct target for high-end phones.

## 3. AWD Responsibilities

AWD manages rendering quality, **not game rules**:

- Distance-based level of detail (LOD) for buildings, roads, vegetation, props, and other suitable assets.
- Adaptive internal rendering resolution / pixel ratio.
- Shadow quality, shadow distance, and optional visual effects.
- Draw distance and visibility decisions, including island-level opportunities.
- Performance monitoring and cautious quality adjustments.

**Do not change collision geometry, landing permissions, route topology, seed outcomes, or player progression when changing visual quality.**

## 4. Geometry LOD

Use a small number of reusable LOD representations for eligible objects:

| Range | Visual treatment | Design intent |
|---|---|---|
| Near | Highest appropriate geometry detail | Clear objects and close-up interaction |
| Mid | Simplified geometry and materials | Preserve shape at lower cost |
| Far | Low-polygon silhouette or grouped geometry | Preserve skyline and landmarks |
| Beyond visibility | Culling or suitable distant representation | Avoid invisible work |

Distance thresholds are **configuration values to be tested**, not fixed universal numbers.

Use hysteresis to avoid rapid switching at boundaries.

Prioritise consistent silhouettes and avoid popping where practical.

For procedurally generated buildings, favour shared generator parameters or prebuilt variants rather than expensive per-frame mesh simplification.

## 5. Adaptive Quality

Start with three **internal** quality tiers, with adjustable values established through testing:

### Low
- Reduced pixel ratio.
- Cheaper shadows and effects.
- Simplified distant geometry.

### Balanced
- Moderate resolution.
- Balanced geometry.
- Balanced lighting and effects.

### High
- Increased resolution.
- Richer geometry.
- Enhanced effects where the device can sustain them.

These are initial policies, not permanent device classifications.

Avoid deciding quality solely from the phone model.

Allow the player to override automatic settings where feasible.

### Performance Feedback Loop

1. Measure frame time over a rolling window, not a single frame.
2. Distinguish sustained slowdowns from loading spikes or brief interruptions.
3. If performance stays below the selected target, lower one quality cost at a time.
4. Allow a recovery period before changing quality again.
5. Restore detail cautiously only after sustained headroom.
6. Apply hysteresis and cooldowns to prevent oscillation.
7. Record the active tier and reason for adjustments for debugging.

Select target frame rate and thresholds from real-device tests; do not hard-code assumed universal values.

**Important:** Triangle count alone is not a complete performance measure.

Track frame time, draw calls, memory pressure, texture cost, shaders, shadows, and GPU fill rate where measurable.

## 6. Prioritisation When Performance Drops

Use a predictable order based on observed bottlenecks:

- **Pixel/fill-rate pressure:** Reduce internal resolution or costly screen-space effects.
- **Geometry or draw-call pressure:** Simplify distant objects, batch suitable geometry, or adjust visibility.
- **Shadow cost:** Reduce shadow resolution, update frequency, or distance.
- **Memory pressure:** Review textures, assets, and scene retention.

Do not assume reducing triangles will fix every slowdown.

Avoid degrading the entire scene if only one subsystem is responsible.

## 7. Five-Island Visibility

Use existing camera/frustum culling first.

Evaluate additional island-level visibility or distance management only after measuring the need.

Thunderoll flight and long coastal sightlines require distant islands to remain visually coherent even when detailed geometry is not drawn.

Avoid loading or rebuilding entire islands every frame.

Preserve stable coordinates and world-state identities independently of LOD.

## 8. Relationship to Paradisio's Systems

- **User interaction:** Same controls, routes and gameplay regardless of quality tier.
- **AI:** AI and NPC decisions remain independent of graphics quality.
- **Seeds:** Scenes and outcomes continue even if distant actors use cheaper visuals or are not rendered.
- **Deterministic code:** Renderer and visibility rules enforce supported quality transitions.
- **World state:** Remains authoritative; AWD is a visual representation layer.

AWD does not require a neural network.

Use deterministic feedback and profiling before considering more elaborate optimisation.

## 9. Proposed Module Boundaries

The exact paths must follow the existing repository after inspection.

Conceptual responsibilities:

```text
AWD controller
  |- performance sampler
  |- quality policy / tier selection
  |- LOD manager
  |- visibility integration
  |- renderer quality adapter
  |- debug telemetry
```

Configuration may be stored in validated JSON, but avoid creating another competing world-data source.

The AWD configuration should contain rendering policies, not island geometry or gameplay state.

## 10. First Implementation Slice

1. Audit existing rendering code and HUD triangle metrics.
2. Establish a baseline on at least one lower-powered and one higher-powered target device when available.
3. Add non-intrusive telemetry for frame time, draw calls, and rendered triangles where supported.
4. Apply LOD to **one repeated asset class**, such as buildings or street furniture.
5. Add a conservative, configurable quality adjustment with cooldown and hysteresis.
6. Compare visual stability and measured performance before extending AWD.
7. Verify the World Foundation, flight controls, landing behaviour, and Android build remain functional.

Do not perform a wholesale world-rendering rewrite for the first AWD implementation.

## 11. Acceptance Criteria

- [ ] Existing world geography and gameplay remain unchanged.
- [ ] HUD triangle-count meaning and measurement are documented.
- [ ] At least one asset class demonstrates working distance-based LOD.
- [ ] Quality changes respond to sustained performance, not single-frame spikes.
- [ ] Quality changes do not oscillate continuously.
- [ ] Low quality retains coherent landmarks, roads, water, and island silhouettes.
- [ ] High quality improves appearance only where measured performance permits.
- [ ] Changes do not break flight, collision, seed events, or AI decisions.
- [ ] Available builds/tests and device observations are recorded honestly.
- [ ] Unverified performance claims are clearly labelled.

## 12. Guidance for GitHub Copilot

Before coding, inspect existing Three.js/Vite/Capacitor integration and world-generation modules.

Search for existing LOD, pixel-ratio, culling, and telemetry utilities before adding replacements.

Reuse working components.

Keep changes modular, testable, reversible, and consistent with Controlled Organic Development.

### Required Report

GitHub Copilot should report:

1. Files inspected and confirmed renderer architecture.
2. Current triangle-budget implementation, if found.
3. Measured bottlenecks and device/test conditions.
4. Smallest justified change.
5. Files changed, tests run, performance results, and remaining warnings.

## Final Principle

**Paradisio should not punish a player for owning a modest phone, nor unnecessarily limit the visuals on a powerful one.**

### One world. One gameplay experience. Graphics that adapt to the device.

---

## 13. AWD Performance Flowchart

```mermaid
flowchart TD
    A[Start Game] --> B[Load AWD Settings]
    B --> C[Select Initial Quality]
    C --> D[Run Game]
    D --> E[Monitor Performance]

    E --> F{Performance Status}

    F -->|Too Slow| G[Reduce Graphics Detail]
    F -->|Stable| H[Maintain Current Quality]
    F -->|Sustained Headroom| I[Increase Graphics Detail]

    G --> J[Apply Cooldown]
    H --> J
    I --> J

    J --> D
```

### Operating Rules

- Reduce detail only after sustained performance problems.
- Increase detail only when sufficient performance headroom exists.
- Prevent rapid switching between quality levels.
- Never alter gameplay physics, AI decisions or world state.
- Preserve the same five-island world across all graphics settings.
