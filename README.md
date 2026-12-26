# Paradisio

Paradisio is an early 3D island city prototype.

The current focus is the World Foundation.

## Working Principle

There are never 2 or more options.. There is only the best option..

## Current Status

- World Foundation in progress
- `world.json` is the active world data
- `map-data.json` is legacy gameplay data
- The build system is being stabilised
- Flight placeholder and neon pass under test
- HUD and gameplay are not the current priority

## Repository

```text
Paradisio-3D/
├── .github/
│   └── workflows/
│       └── build-apk.yml
├── docs/
│   ├── MAP_DESIGN.md
│   ├── NEON_AND_FLIGHT.md
│   └── moodboards/
│       ├── CHARACTERS.md
│       ├── Paradisio_Island_City_2.jpg
│       └── Paradisio-Island-City.jpg
├── www/
│   ├── css/
│   │   └── style.css
│   ├── data/
│   │   ├── map-data.json
│   │   └── world.json
│   ├── js/
│   │   ├── world/
│   │   │   ├── createAtmosphere.js
│   │   │   ├── createBuildings.js
│   │   │   ├── createHarbour.js
│   │   │   ├── createIsland.js
│   │   │   ├── createNeon.js
│   │   │   ├── createParks.js
│   │   │   ├── createRoads.js
│   │   │   └── createWater.js
│   │  