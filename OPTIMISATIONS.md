# OPTIMISATIONS

Project: Paradisio

Status: Draft

This document records optimisation ideas for the Paradisio 3D prototype.

## Current Priority

Stabilise the existing `www/` layout before making performance changes.

The current focus is the World Foundation.

## World

- Keep the island simple for the first build
- Use low-poly geometry
- Limit the number of buildings
- Reuse materials where possible
- Keep fog enabled to hide distant edges
- Review draw calls after the world is visible
- Do not add detailed harbour assets until the base layout is stable

## Rendering

- Keep the renderer pixel ratio capped
- Use shadows carefully
- Consider disabling shadows on smaller devices
- Keep lighting simple
- Review performance on a real Android device
- Record frame rate and battery impact where possible

## Data

- Keep `world.json` as the active World Foundation
- Keep `map-data.json` as legacy gameplay data
- Do not merge the datasets yet
- Validate JSON before committing
- Avoid loading unnecessary data

## Code

- Keep files small where practical
- Give each module one responsibility
- Avoid duplicating scene setup
- Add basic error handling to `main.js`
- Dispose unused geometry and materials where appropriate
- Test after each major change

## Build

- Confirm `www/index.html` before the APK build
- Confirm Capacitor dependencies are installed
- Keep `webDir: "www"`
- Review the GitHub Actions build after each change
- Do not treat Vite as active until it is properly configured

## Documentation

- Keep the README accurate
- Update the roadmap when priorities change
- Record any project-specific audio notes here
- Remove or correct references that do not belong to Paradisio

## Future Work

- Distinct districts
- Harbour detail
- Better night lighting
- Water reflections
- Patrol markers
- Mini-map
- HUD
- Performance profiling
