# Paradisio Assets

All assets are local — bundled in the APK. No runtime network fetch.

## Structure

- `audio/` — loops, sfx, radio, music (`.ogg`)
- `images/` — billboards, splash, UI (`.png` / `.jpg`)
- `models/` — hero 3D assets only (`.glb`)

The city itself is coded, not modelled. See each subfolder README for rules.

## The Rule

Static assets stay local. This is the rule from `FILE_SIZE.md` — the Thunderoll
freeze was a CDN document.write. Never add an external asset URL to `www/`.