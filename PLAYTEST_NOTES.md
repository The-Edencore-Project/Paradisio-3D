# PARADISIO — CURRENT PLAYTEST NOTES
**Date:** 2026‑12‑28
**Status:** Post‑gunship arming playtest

## 1. 🛩️ FLIGHT EXPERIENCE
Before arming the gunship, simply flying around the island is genuinely enjoyable. The night city atmosphere works well as a relaxing flight experience on its own.

## 2. 🎨 COSMETIC & VISUAL GLITCHES / TWEAKS

### Palm trees
- **Issue:** Palms look too artificial and flat when viewed up‑close from low helicopter altitude.
- **Cause:** They are currently simple instanced quads, which look fine from high altitude, but break immersion when flying low.
- **Proposed fix:** Use simple flat quads for distant palms (to preserve performance), and use slightly more detailed multi‑leaf palm geometry only for palms within approximately **120 m** of the camera.

### Thunderoll gunship model
- **Issue:** The helicopter sits uncomfortably between two states:
  - Old version: too boxy
  - Current version: too soft, oval, and civilian‑looking
- **Target sweet spot:** Keep sharp, angular gunship fuselage, only slightly soften the rotor edges and nose.
- **Screen scale:** The helicopter mesh appears too small on‑screen. Increase mesh scale by roughly **15%**, or move the cockpit camera slightly backwards, to give the chopper a more present, substantial feel.

## 3. 🔫 COMBAT TUNING

### Rockets
- **Issue:** Rockets currently maintain their velocity and travel for well over a mile, all the way across the island, rather than having a realistic effective combat range.
- **Discovered ideal effective range:** **150 m**
- **Proposed fix:** Add natural drag to rocket velocity, so they slow and fall after approximately 150 m.

### Bombs
- **Issue:** You need to climb to **800 m** to get a good downward viewing angle to watch bombs fall.
- **Target altitude:** **600 m** is much more natural.

### Enemy return fire
- **Current state:** Criminals and suspects do not fire back at the player at all.
- **Why this matters:** Right now the player is only the hunter. Once enemies can fire back, the player will need to manoeuvre, use buildings for cover, and actively manage hull damage. This transforms the experience from a simple shooting gallery into proper flight combat.

### Targeting bug (CRITICAL)
- **Issue:** All civilians are being circled as valid targets.
- **Intended behaviour:** **Only flagged suspects and criminals** should show the target lock ring. Innocent civilians must never appear as targets.
- **Why this is critical:** The core heart of the game is the moral weight of identifying suspects carefully, and suffering heavy penalties for accidentally hitting innocent civilians. This bug completely breaks that core gameplay.

## 4. 🏝️ WORLD DEVELOPMENT (Egg‑shaped Volcano Island)
- **Agreed rule:** Keep the **exact same total land area** as the current circular island. **Do NOT expand the physical size of the island**, as this would double the number of buildings and crush frame rate on budget phones.
- **Only change the shape:** Reshape the existing land into the egg‑shaped stratovolcano island.
- **Key landmark:** The Mayor’s Finca / Villa, perched high on the volcano crater rim, overlooking the whole island.
- **Gameplay impact:** Coves, winding circuit roads, and the high‑altitude estate will completely change how chases play out. Boats will be able to hide in harbour coves, and criminals will be able to flee up the steep mountain roads.

## 5. 🔥 BEACH BONFIRES
- **Issue:** Beach fires are currently placed at a uniform 100 m spacing, which looks artificial.
- **Proposed fix:** Random spacing between **70 m and 120 m** for each beach fire.
- **Addition:** Add rising smoke particles coming from each beach fire.

## 6. 🎵 AUDIO & DIALOGUE
- **Speech bubbles:** Lightweight, zero‑performance cost, work reliably everywhere. This is what we use for now.
- **Full audio dialogue:** Fully voiced character lines would add enormous atmosphere, but must be deferred until the core gameplay is completely stable, and thoroughly tested on the Samsung A07 budget phone.

## 7. 👁️ OPTICS & CAMERA DISTORTION
- **Observation:** The slight cockpit canopy optical distortion subtly warps dimensions, but it adds a strong sense of realism.
- **Proposal:** Make this distortion an **optional toggle**, so players can switch it on or off according to their own preference.

## 📋 PRIORITY ORDER
1. **Fix the civilian targeting bug (CRITICAL)**
2. Tune rocket effective range to 150 m
3. Adjust Thunderoll gunship shape and screen scale
4. Implement enemy return fire
5. Add beach fire smoke and randomised bonfire spacing
6. Begin reshaping the island into the egg‑shaped volcano
