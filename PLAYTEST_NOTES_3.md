## G17 playtest notes (the Director's, 30 Dec 2026)

Ten tablet screenshots seen (1920×1200): 200–600 m over the coast and volcano,
and 3,147 / 4,824 / 5,672 / 5,988 / 5,997 m top-down.

### The Director's notes
1. Flicker: can't remember at what height, but it flickers a lot. → must cure at every height.
2. Turquoise: want to experiment — archipelago bank vs keep strips. Try the bank
   first, but bear in mind we might go back to strips.
3. If strips stay: Temple Island's shoreline should have lobes, not a jagged coast.
   Earlier the jagged bits were hidden with rock boulder piles. May introduce rock
   piles — Seychelles-style, "rocks are actually low-poly in real life".
4. Bridge: yes — a long bridge connecting both islands (so far). May later connect
   all islands with bridges → "the world's largest race track".

### What the screenshots showed
- Turquoise today: each island wears its own two-tone ribbon (bright cyan inner,
  mid-blue outer) hugging the coast — reads as a drawn outline. Faceted ticks along
  the band from 3–6 km = the flicker. The lagoon between the islands is dark navy.
- Chopper: ~7% of screen width in every frame — small. Camera comes closer; world
  scale stays true.
- Console: speed banana still present (right, SPEED above it), MG/BMB/RKT right,
  GO pad left — as expected for G17.
- Altitude: 600 m normal chase view (good). 3,147 m already fully top-down (tilt
  arrives far too early). 5,988 m bird's-eye is the classic shot.
- New finding — horizon glow ring outgrown: the horizon glow cylinder is centred on
  the world origin, radius 6,800 m, but Disc World sits at x = 8,900 m — outside it.
  Seen as: hard vertical cut in the purple band at low level, a huge dark dome edge
  in the sea, and a faint arc line crossing the sea between the islands from above.
  Fix: make it follow the camera and grow for the 8,000 m ceiling.
- New finding — top-down is the expensive view: 54/40/60 FPS low level and 52/48 at
  600 m, but 21–34 FPS at 3–6 km with up to 181 draws and ~490k tris. Worth trimming
  for bird's-eye.
- Volcano from above reads as a dartboard — concentric rings with lights; confirms
  the lily terraces will transform that view. Crater lake + orange rim already
  lovely; islet is a dot (temple's spot).

### Bridge numbers
- Lagoon between Temple Island's east coast (x = 6,000) and Disc World's west shore
  (x = 7,150): 1,150 m gap. A lit bridge across it would be the first thing that
  visibly joins the two islands at night, and the seed of the race-track idea.
