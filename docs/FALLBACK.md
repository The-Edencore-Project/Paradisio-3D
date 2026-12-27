docs/FALLBACK.md
# Cascading Fallback

If an asset fails to load, the game tries the next one in the list.
Never crashes. Never freezes. Always drops to a safe fallback.

## Order
1. Primary file
2. Alternate format (e.g. `.ogg` → `.mp3`)
3. Substitute file
4. Procedural fallback (`proc:*` / `synth:*`)
5. Silent / blank (`silent`)

## Rules
- Loader takes a list of candidates, not one path.
- Try top to bottom. Catch errors silently.
- Log one `console.info` on fallback.
- End with a safe fallback so the game always continues.
- Candidate lists live in `cockpit.js`.