# Neon, Flight and Incremental Detail Plan

Project: Paradisio

Status: Approved

## Purpose

Record how neon lighting, the first flight controls and the gradual detail
build-up will be added without freezing the APK.

## Principles

- No post-processing. Fake bloom with additive geometry and canvas sprites.
- One module per concern.
- Every step must build, install and run on device before the next step.
- Keep draw calls low: instancing and shared materials first.

## Neon Lighting

### Why fake bloom

Real bloom (EffectComposer / UnrealBloomPass) costs a full-screen render pass
per frame and pulls extra modules. Additive blending gives the same night read
at a fraction of the cost on a mobile WebView.

### Building blocks

- Core line: thin bright MeshBasicMaterial geometry
- Halo: wider, low-opacity additive plane behind the core, no depth write
- Glint: small billboard sprite flashing on a slow timer
- Streak: elongated additive plane on water or road, fading with distance
- Sparkle: THREE.Points with a canvas radial-gradient texture, additive,
  one draw call for many points
- Flicker / pulse: animate shared material opacity or colour in the loop;
  individual flicker only for hero signs

### Targets

- Thin neon edge strips on tower corners
- Shop signs at street level: short horizontal bars, a few colours, some flicker
- Water sparkle points on the harbour side
- Light streaks along the downtown loop and coastal ring
- Beacon blinks on the spire, cranes and buoys

## Flight Placeholder

### Controls (4)

- LEFT / RIGHT: yaw turn
- FORWARD: throttle
- BACK: brake / reverse

Keyboard: A / D or left / right, W or up, S or down.

Fixed hover altitude for now. No vertical control until the flight test passes.

### Helicopter placeholder

Simple box-and-cylinder assembly: body, tail boom, tail fin, main rotor,
tail rotor, skids, nav lights. No textures.

No shadow casting while the shadow map is frozen. A faint glow blob under the
craft instead.

### Camera

Chase camera behind and above, lerped follow, look-ahead. Simplified from the
Thunderoll reference.

### Movement rules

- Bounded to island airspace, slightly beyond the coastal ring
- Clamped above water level

### Rendering check

The point of this step is not gameplay. It is verifying the scene stays smooth
with a moving object, a chase camera and per-frame updates on the APK.

## Detail Build-Up Order

1. Neon pass + flight placeholder (this step)
2. Street furniture: lamp posts along roads, traffic lights at downtown
   intersections, street signs (instanced)
3. Shop signage: neon bars and blade signs on building faces (instanced quads,
   shared materials)
4. Water and road sparkle: Points and streaks
5. Animated flicker for hero signs and beacons

Each step: one new module or one file change, APK rebuild, device check.
No freeze, no battery spike. Only then the next step.

## Performance Guardrails

- Draw calls: stay under about 500 total
- Instancing for anything repeated
- Few large additive planes: fill rate is the mobile bottleneck
- No per-frame allocations in the loop
- Shadow map stays frozen; moving casters re-enable updates only when needed
- Test on device every step and record load and stutter

## Files Expected

- www/js/world/createHarbour.js
- www/js/world/createNeon.js
- www/js/flight/controls.js
- www/js/flight/helicopter.js
- www/js/main.js
- www/css/style.css

## Acceptance

- APK builds via GitHub Actions
- App opens with no freeze
- Helicopter visible and controllable in both orientations
- Neon reads clearly without post-processing
- Frame rate stable on device