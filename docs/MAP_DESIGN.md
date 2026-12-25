# PARADISIO ISLAND
## Map Design

Version: 0.1
Status: Draft
Project: Paradisio
Gunship: Thunderoll

## Purpose

Paradisio is one shared island city.

The same map is used by:

- Thunderoll
- Player
- Criminals
- Police
- NPCs
- Vehicles
- Boats

This is not just a background image.

It is the world layout for gameplay.

## World Concept

Paradisio is an island city.

The island contains:

- Downtown
- Bank District
- Harbour
- Docks
- Coastal Roads
- Residential Areas
- Police Precinct
- The Apartment
- Main Streets
- Back Streets
- Waterfront Routes

The surrounding sea contains:

- Narco Boat Routes
- Shipping Lanes
- Coastal Patrol Routes

## Island Layout

Top-down view.

North:

- Hills / Residential
- Main Coastal Road

Central:

- Downtown
- Bank District
- High-rise Buildings
- Main Avenue

South:

- Harbour
- Docks
- Warehouses
- Boat Jetties

East:

- Waterfront
- Marina
- Powerboat Dock

West:

- Industrial Area
- Back Streets
- Storage Yards

Outer:

- Coastal Ring Road
- Sea
- Island Shoreline

## Main Locations

### Downtown

- High-rise buildings
- Main streets
- Heavy traffic
- Bank robbery location
- Night patrol corridor

### Bank District

- Main bank
- Nearby streets
- Escape routes
- Close to Downtown

### Harbour

- Main docks
- Warehouses
- Loading areas
- Criminal activity
- Police access

### Docks

- Jetties
- Boat access
- Narco activity
- Coastal routes
- Search areas

### Police Precinct

- Main police station
- Parking
- Briefing area
- Accountability scenes
- Mission start / return

### The Apartment

- Overlooks the harbour
- Home of the two partners
- Balcony scenes
- Social / personal stories
- Emotional resolution

### Residential

- Homes
- Families
- Local shops
- Social story locations
- NPC routes

### Industrial

- Warehouses
- Back streets
- Storage yards
- Criminal hideouts
- Low visibility areas

## Road Network

### Main Avenue

Runs north to south.

Connects:

- Residential
- Downtown
- Bank District
- Harbour

Used for:

- Main traffic
- Police pursuit
- Criminal escape
- Night patrol

### Coastal Ring Road

Runs around the island.

Connects:

- Residential
- Waterfront
- Docks
- Industrial

Used for:

- Coastal patrol
- Car chases
- NPC travel
- Emergency response

### Downtown Grid

Smaller streets forming a grid.

Used for:

- Traffic
- Pedestrians
- Criminals
- Shortcuts
- Blocked routes

### Back Streets

Narrow routes behind buildings.

Used for:

- Criminal escape
- NPC shortcuts
- Ambush locations
- Low visibility

### Dock Access Road

Connects Downtown to the Harbour.

Used for:

- Trucks
- Police
- Criminals
- Cargo movement

## Routes

### Thunderoll

Thunderoll flies above the city.

Possible patrol routes:

- Downtown Night Patrol
- Coastal Patrol
- Harbour Search
- Bank District
- Docks
- Residential

Thunderoll is not limited to roads.

But the HUD and mission system should reference the same map.

### Player

The player controls Thunderoll.

Possible actions:

- Follow targets
- Identify vehicles
- Report positions
- Track criminals
- Support police
- Engage targets

### Criminals

Criminal routes:

- Bank to Back Streets
- Bank to Coastal Ring Road
- Warehouse to Docks
- Docks to Downtown
- Narco Boat to Jetty
- Jetty to Industrial

Criminals should avoid main roads where possible.

### Police

Police routes:

- Precinct to Downtown
- Precinct to Bank District
- Downtown to Harbour
- Coastal Ring Road
- Docks
- Back Streets

Police respond to:

- Reported crimes
- Thunderoll target markers
- Pursuits
- Emergencies

### NPCs

NPC routes:

- Home to Shops
- Residential to Downtown
- Downtown to Waterfront
- Shops to Homes
- Docks to Warehouses
- Coastal walks

NPCs should use the same roads and pavements.

## Water Routes

### Harbour Channel

Main route into the harbour.

Used by:

- Cargo boats
- Police boats
- Narco boats

### Narco Route

Coastal approach to the docks.

Used by:

- Narco boats
- Smugglers

### Marina

Small boats and leisure craft.

Near:

- Waterfront
- Apartment view

### Open Sea

Surrounds the island.

Used for:

- Coastal patrol
- Search and rescue
- Boat pursuit
- Deep water story

## Map Data

The map should eventually be stored as data.

Suggested structure:

- locations
- roads
- streets
- routes
- buildings
- spawn points
- patrol points
- criminal paths
- NPC paths
- water routes

Example:

```json
{
  "city": "Paradisio",
  "type": "island",
  "locations": [
    {
      "id": "downtown",
      "name": "Downtown",
      "x": 0,
      "z": 0
    },
    {
      "id": "bank",
      "name": "Bank District",
      "x": 2,
      "z": -4
    },
    {
      "id": "harbour",
      "name": "Harbour",
      "x": 0,
      "z": 18
    },
    {
      "id": "precinct",
      "name": "Police Precinct",
      "x": -10,
      "z": -6
    },
    {
      "id": "apartment",
      "name": "The Apartment",
      "x": 12,
      "z": 10
    }
  ]
}
