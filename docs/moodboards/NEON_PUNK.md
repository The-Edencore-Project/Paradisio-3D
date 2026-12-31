# PARADISIO-3D
## NEON PUNK — ART DIRECTION

**Status:** DRAFT
**Owner:** Dan
**Audience:** Lead Coder / Asset Builder
**Date:** ____________
**Build / Commit:** ____________

---

## 1. THE ONE-LINE VISION

> PARADISIO = MINIMAL NIGHT ARCHIPELAGO WITH A RESTRAINED NEON PUNK SOUL

Sleek island utopia.

Grit underneath.

This is an **evolution**, NOT a full replacement.

We are NOT building a wall-to-wall, dense cyberpunk city.

---

## 2. CORE IDENTITY

The existing game is the foundation.

Keep:

- Deep navy night sky
- Bright cyan water
- Long, clean coastlines
- Open space
- Minimal towers
- Warm coastline lights
- Strong readability from the chopper

Then introduce Neon Punk:

- Industrial character
- Bold silhouettes
- Strong colour blocking
- Selective glowing windows
- Teal / magenta accents
- A little amber and orange
- Pipes, panels and signage only where they earn it

### THE BALANCE

> **80% CLEAN**
> **20% PUNK**

That’s a starting target, not a rigid rule.

The city should feel like a polished island paradise…

…with an industrial, slightly rough undercurrent.

Not every building should scream.

---

## 3. COLOUR PALETTE

### PRIMARY ENVIRONMENT

- Deep navy
- Dark blue-black
- Cyan water
- Cool teal

### NEON ACCENTS

- Hot magenta
- Purple
- Teal glow

### WARM ACCENTS

- Amber
- Warm yellow
- Muted orange

### MATERIALS

- Dark shells
- Matte concrete
- Dark metal
- Slightly weathered surfaces
- Glossy panels only where appropriate

### COLOUR RULES

- Environment stays dominant
- Neon is an ACCENT
- One main accent per feature
- Avoid rainbow buildings
- Avoid every surface glowing
- Keep the coastline warm
- Preserve contrast against the cyan sea

Exact hex values: **TO BE AGREED**

---

## 4. BUILDING DIRECTION

### GENERAL

- Bold massing first
- Simple, readable silhouettes
- Chunky industrial forms
- Clean geometric shapes
- Strong roof shapes
- Recessed windows
- Limited panel detail

### RESIDENTIAL

Quiet.

Mostly dark shells.

Warm windows.

Subtle variation.

Only occasional neon.

Should read as homes / apartments.

### CIVIC

Cleaner.

More architectural.

More refined.

Less clutter.

Can use stronger lighting.

Should feel like the “respectable” side of the island.

### INDUSTRIAL / UTILITY

This is where the PUNK lives.

Allowed:

- Exposed pipes
- Vent stacks
- Mechanical boxes
- Panel seams
- Small warning lights
- Weathering
- Bold colour blocking

Still must remain simple.

### LANDMARKS

Allowed to be bolder.

Can carry:

- Signature crown
- Strong vertical form
- A larger neon feature
- Unique silhouette

But must still respect the overall identity.

---

## 5. DETAIL GRADIENT

This is a key guideline.

> DETAIL INCREASES AS THE PLAYER GETS CLOSER

### ALTITUDE / DISTANT VIEW

- Clean massing
- Silhouette
- Colour blocking
- Simple glowing windows
- Coastline and skyline readability

NO tiny props.

NO dense pipes.

NO high-frequency detail.

### MID-RANGE

- Window rhythm
- Panel divisions
- Roof equipment
- A few neon accents

### STREET LEVEL

- Signage
- Pipes
- Awnings
- Street furniture
- Weathering
- Small props

Important:

> If a detail disappears at altitude, it probably should NOT be on the distant buildings.

---

## 6. VEHICLES

### ROAD CARS

- Low, sleek bodies
- Dark shells
- Simple forms
- Subtle lights
- Restrained neon strips

### SERVICE VEHICLES

- More industrial
- Boxier forms
- Orange / amber details
- Slightly rougher character

These can carry more of the punk style.

### FUTURE HOVER VEHICLES

- Only when approved
- Clean silhouette
- Subtle glow
- No excessive particles

### RULE

Not every vehicle gets underglow.

Glow should help identify the vehicle, not decorate it.

Vehicles must remain readable at speed.

---

## 7. LIGHTING

- Night remains the default
- Warm windows provide life
- Cyan environment ties everything together
- Magenta / teal for selected features
- Amber for street and coastline
- Neon should create focal points

### GUIDELINES

- Avoid flooding the scene with coloured lights
- Limit active lights
- Glow must be cheap
- Emissive materials are preferred over real lights where possible
- Bloom must be tested
- Watch for neon washing out the image
- Preserve the open night atmosphere

> A pretty asset is not a good asset if it destroys the frame rate.

---

## 8. MATERIALS

Target:

- Matte dark surfaces
- Slight roughness variation
- Subtle weathering on industrial assets
- Limited glossy surfaces
- Simple panel lines
- No heavy texture detail unless justified

Avoid:

- Excessive grunge
- Dense scratches
- Too many material slots
- Unnecessary transparent materials
- Heavy normal maps on distant objects

---

## 9. PERFORMANCE

This is NON-NEGOTIABLE.

Every asset must be designed for the mobile game.

### TARGET APPROACH

- Low-poly first
- Simple geometry
- Repeated modules
- Reuse materials
- Batch / instance where appropriate
- Avoid unique geometry per window
- Avoid tiny geometry that will never be seen
- Control texture resolution

### BEFORE BUILDING

Agree:

- Asset type
- Size
- Poly budget
- Material count
- Texture size
- Whether it will be instanced
- Expected quantity

### AFTER BUILDING

Report:

- Triangles
- Vertices
- Meshes
- Materials
- Draw calls
- Texture memory
- Frame time
- APK impact

Current baseline:

- Tris: ~471k
- FPS: 50
- Draws: 187

These are reference figures only.

They are NOT final targets.

Must be tested on the agreed device.

> If the asset looks right but causes a regression, it is NOT accepted.

If the asset cannot fit the budget:

> STOP AND REPORT

Do not silently increase the budget.

Options should be presented first.

---

## 10. WHAT TO AVOID

- Full dense cyberpunk
- Every wall covered in signs
- Excessive wires
- Too many colours
- Random neon everywhere
- Overly busy facades
- High-frequency detail
- Realistic clutter for its own sake
- Replacing the existing game look
- Making the city feel cramped
- Forgetting the coastline
- Beautiful but unreadable assets
- Beautiful but expensive assets

---

## 11. MOOD REFERENCES

Use the supplied references for:

- Shape
- Silhouette
- Colour blocking
- Industrial character
- Warm/cool contrast
- Isometric presentation

They are INSPIRATION.

NOT a direct copy.

The final judge remains the actual game.

### REFERENCE NOTES

Add individual notes here:

1.
2.
3.
4.

---

## 12. APPROVAL PROCESS

For each new asset:

1. Submit concept / description
2. Confirm it fits Neon Punk
3. Confirm asset category
4. Confirm poly / material target
5. Build a single example
6. Place in the ACTUAL night scene
7. Test at altitude
8. Test at street level
9. Test at speed
10. Run the agreed flight test
11. Record metrics
12. Dan approves
13. Then duplicate / mass produce

Do NOT mass produce before approval.

### APPROVAL CHECKLIST

- [ ] Fits the existing identity
- [ ] Reads from the chopper
- [ ] Fits Neon Punk
- [ ] Colour is restrained
- [ ] Silhouette is strong
- [ ] Detail is appropriate
- [ ] Fits the category
- [ ] No unnecessary materials
- [ ] Poly count acceptable
- [ ] No draw-call issue
- [ ] Tested in the real scene
- [ ] Tested on target device
- [ ] Metrics recorded
- [ ] No regression
- [ ] Approved

---

## 13. LEAD CODER INSTRUCTION

> Read this document before creating assets.
>
> Paradisio is a minimalist night archipelago.
>
> We are introducing a restrained Neon Punk style.
>
> Preserve the existing identity.
>
> Use bold shapes, dark materials, warm windows and selective neon.
>
> Put the industrial character mainly into utility buildings and selected landmarks.
>
> Detail must be appropriate for distance.
>
> Do not turn the entire city into dense cyberpunk.
>
> Do not change the art direction without approval.
>
> Do not exceed the agreed runtime budget.
>
> If there is a conflict between this document and the current build, STOP and report.
>
> If the asset cannot meet the target, present options and wait.
>
> The live game and agreed metrics remain the final source of truth.

---

## 14. OPEN QUESTIONS

- Exact colour values
- Final Neon Punk ratio
- Whether the style should apply to the whole city
- How strong the weathering should be
- Whether hover vehicles are included now
- Final per-asset poly budgets
- Final runtime targets
- Whether street-level detail is actually visible enough to justify the cost

---

## 15. CHANGE LOG

| Date | Change | By |
|---|---|---|
| | Initial draft | |

