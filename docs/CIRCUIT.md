# Paradisio — The Circuit

Project: Paradisio
Status: Approved — Pass A reference

## Purpose

Define the narrative and design frame for Paradisio's road network.

The circuit is not scenery. It is the reason the island looks the way it does,
the reason the roads are wide, and the reason future modes (traffic, chases,
car racing, boat racing) can reuse the existing world instead of building a
new one.

## The Story

Paradisio was built as a luxury island resort around a major world racing
circuit. The resort is still there: palm-lined boulevards, grand hotels,
pavements, seating, promenades, fountains. The circuit is still there too:
the coastal ring, the downtown loop, the wide arterial straights.

Then the island became a crossroads — organised crime, terrorism, rogue-state
proxies, espionage. The city bought a flagship gunship to hold the line.
Thunderoll patrols the old track.

The circuit is now where the cops chase the criminals.

## Tensions

The docs hold contradictions on purpose. Do not flatten to one.

**Tension:** A luxury resort built for the world's richest visitors.
**Counter-tension:** The most dangerous crossroads in the hemisphere.
**Resolution is the coder's and designer's job — do not flatten to one.**

**Tension:** The circuit is a world-class racing heritage.
**Counter-tension:** It is now a chase route for cops and criminals.
**Resolution is the coder's job.**

**Tension:** Wide, generous boulevards.
**Counter-tension:** Narrow service lanes at the docks.
**Resolution is the coder's job — the contrast is intentional.**

## Road Taxonomy

| Class | Type key | Carriageway | Pavement/side | Kerb | All-in | Dashes | Lamps | Palms |
|---|---|---|---|---|---|---|---|---|
| Circuit / coastal | `coastal` | 24 m | 10 m (12 m seaward promenade) | 0.4 m | 44 m | yes, pitch 12 | 32 m | 20 m |
| Main arterial | `arterial` | 20 m | 8 m | 0.4 m | 36 m | yes, pitch 12 | 36 m | 22 m |
| Main street | `main` | 16 m | 6 m | 0.4 m | 28 m | yes, pitch 14 | 44 m | 24 m |
| Industrial / dock | `industrial` | 10 m | 4 m | 0.3 m | 18.6 m | no | 60 m | no |

All ex-`street` and ex-`local` (non-industrial) roads in `world.json` retype
to `main` at width 16. `noDashTypes` is `['industrial', 'back']`.

## Circuit Layout

- **Coastal ring** (`coastal_ring`) — the primary circuit. Closed loop, the old
  grand prix straight. Widest road on the island. Seaward side is a promenade.
- **Downtown loop** (`downtown_loop`) — the secondary circuit. Closed loop.
- **Arterials** (`east_avenue`, `north_arterial`, `northeast_arterial`,
  `south_arterial`, `downtown_ns_mid`, `downtown_ew_mid`) — pit lanes and
  paddock access. Connect the circuits to the districts.
- **Main streets** — residential grids, harbour quays. Formerly `street` /
  `local`, now `main`, wide enough for traffic and palmed pavements.
- **Industrial / dock service roads** — narrow, working, no luxury. The
  contrast is the point.

## What the Circuit Unlocks

- **Traffic** — wide, consistent roads with lanes and flow.
- **Car racing** — the circuit is already there. A race mode reuses the road
  network; it does not build a track.
- **Chases** — a gun car can slide wide across four lanes; a gunship can
  follow the old track at speed.
- **Boat racing** — the harbour and cruise ring already exist; a water mode
  reuses them.

## Rules

- Every road dimension reads from `COCKPIT.roads` / `COCKPIT.pavement`.
- No magic numbers in modules.
- The road network is authored in `world.json` in design metres.
- The circuit is a world asset, not a mode-specific asset.