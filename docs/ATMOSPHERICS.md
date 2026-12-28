# PARADISIO — ATMOSPHERICS & PHOTOGRAPHIC DIRECTION

**Captured:** 28 December 2026
**Status:** Design intent — nothing built yet. Build after the current playtest.

---

## 1. THE THESIS

Paradisio is not chasing digital realism. GTA VI can spend a thousand artists on
pores and reflections; we cannot, and we should not try.

Instead: **a work of art in a photographic manner.** The target is a night
photograph, not a game engine render.

A cheap renderer does not lose to realism. It loses to **flatness** — surfaces
that are evenly lit, clearly seen, and obviously low-poly. Grain, haze, bloom and
falloff do not hide geometry; they hide uniformity.

> **The rule: never let the eye see a clean, evenly-lit surface.**

Design sins — low-poly palms, simple building silhouettes, flat facades — are
covered by atmosphere, not by more polygons.

---

## 2. THE LAYERS OF TRICKERY

Ordered by cost. The first four are effectively free.

| Trick | Cost | What it hides |
|---|---|---|
| Film grain (animated noise overlay) | ~0 | banding, flat walls, digital cleanliness |
| Vignette | ~0 | the edge of the world, frame focus |
| Colour grade (contrast / saturation / teal shadow lift) | ~0 | the "default Three.js" look |
| Depth fog, tinted | already present | draw distance, distant low detail |
| Halation — glow sprites stacked on every bright source | cheap | flat emissive neon, hard lamp points |
| Ground light pools under lamps | cheap | unlit pavement |
| Ground mist cards | cheap if patchy | palm trunks, building feet, plane of the ground |
| Distance-scaled light halos (fake bokeh) | cheap | the absence of depth of field |
| Real depth of field / bokeh | **expensive** | — needs a depth pass |
| Motion blur, chromatic aberration, SSR | **refused** | reads as video-game effect |

### Bokeh, specifically
Real DOF needs a depth texture and a full-screen pass — the first thing to die on
a Mali-G57 at 720p.

But photographic bokeh is mostly about **bright points**, not the whole frame.
Make distant lamp and neon halos **grow** with distance while their brightness
falls. Out-of-focus lights bloom. That behaviour is what the eye reads as
cinematic depth — and the sprite system already exists.

---

## 3. THE LENS LAYER

A single `lens.js` module: grain, vignette, grade, halation.

- Lives as DOM overlays and CSS on the canvas — **no shaders, no post-processing pass**
- Each effect individually toggleable
- A quality switch so the A07 can run a reduced set
- One file, one call from `main.js`

This is the difference between "engine looking at geometry" and "someone filming a
night flight".

### The strongest single move
Not bokeh. **Two-temperature grading**: cool moonlight over the whole frame, warm
sodium pooling on the streets. That contrast does more artistic work than any
amount of blur.

---

## 4. GROUND MIST

Yes — one of the best value effects available. Three jobs at once:

1. Separates layers: harbour / city / mountain
2. Hides the base of everything — palm trunks, building feet, pavement seams
3. Makes distance *read* as distance rather than as smaller objects

### Method
Not volumetric fog. **Mist cards**:

- 3–4 horizontal planes at 2–6 m
- Soft noise texture **with holes punched through it**
- Very low opacity, drifting slowly
- Opacity driven by camera height: full above 60 m, gone below 20 m

### The trap
A **solid** mist layer over a 3.5 km island is enormous overdraw — frame rate
gone on a budget phone, and it looks like a grey sheet rather than mist.

The holes are the fix: patchy alpha means only about a third of the covered
pixels get shaded. Same read, a third of the cost.

Second trap: flying *into* it at low altitude. Hence the height-driven opacity.

### Pairing
Mist plus **light pools** — each street lamp casting a soft warm ellipse, the
mist catching it from below. Sodium light bleeding into low fog, harbour
dissolving into it.

---

## 5. SMOKE THAT HANGS

Sometimes bonfire smoke hangs low when the air pressure is right — an inversion:
cold air trapped under warm, smoke unable to rise through it. It is *the*
signature of a still night.

**Nearly free to fake.** `smokeRiseMin/Max` is already randomised per fire. Give
it a skewed distribution: most plumes low and flat, a few punching up high.

Inverted smoke at 2–5 m catching sodium light, over mist, is the shot — the same
photograph as the mist layer, with warmth in it.

---

## 6. PARKS, LAKES, MOONLIGHT

The spaciousness kept between roads, blocks and beachfront is what makes this
possible. Wide parks give:

- **Negative space** so the eye can rest
- **Reflective area** so light has somewhere to land
- **Mist reservoirs** in the low ground
- **Framing** — palm rings already outline the parks, so a lake in the middle is
  already composed

> The lake does not need to be designed. The park already told you where it goes.

A park is negative space; **a lake in a park is a light source.** It doubles the
moon, doubles the neon, and gives the fog something to sit on.

### Three layers make a moonlit lake read as real

1. **Mirror sky** — flat gradient near the moon's direction, warmer at the horizon
2. **The glitter path** — the long broken streak of light running from the moon
   toward the viewer, brightest toward the moon azimuth, breaking into sparkles
   at the edges
3. **Stillness** — slow vertical wobble on the glitter, not choppy waves. At night
   a lake is a mirror, not the sea

Real planar reflections mean rendering the scene twice. The glitter path gets 90%
of the read for about 1% of the cost — and it is *more* photographic than a
technically correct mirror, because that is how the eye remembers moonlit water.

**Requirement:** put the moon's azimuth in the panel as a number. The glitter
path must point at it or the illusion breaks.

### Birds on the water
Instanced, drifting slowly, bobbing on the same sine. A dozen mallard-sized
silhouettes crossing the glitter path will do more for atmosphere than a hundred
in flight.

---

## 7. REFUSED

Deliberately not doing these, on cost and on taste:

- Full-screen motion blur
- Chromatic aberration
- Screen-space reflections
- True volumetric fog
- Technically correct planar water reflections

All expensive, all read as *video-game effect* rather than photograph.

---

## 8. BUILD ORDER

1. **Lens layer** — grain, vignette, grade, halation, with per-effect toggles
2. **Lakes with glitter paths** — the strongest single visual addition
3. **Ground mist + inverted smoke** — they share the same light
4. **Ground light pools** — pairs with mist
5. **Birds on the water** — cheap life
6. **Two-temperature grading pass** — the final art direction sweep

All of it sits on top of the existing world. No new geometry systems, no shaders
required, every effect toggleable for the A07.

---

## 9. OPEN QUESTIONS

- Moon azimuth and elevation: fixed for now, or slowly moving across the night?
- Are lakes raised (reservoir) or at sea level with the harbour?
- Does mist density follow a per-district value, or one global setting?
- Grain: fixed strength, or does it scale down on high-DPI screens?
