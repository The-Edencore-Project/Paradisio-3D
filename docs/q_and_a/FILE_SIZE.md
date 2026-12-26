## Question: will such a world work on mobile.. Data, freezing etc?


## Yes — and the screenshots are already the proof: it's rendering on the Android device. The World Foundation is deliberately lightweight; nothing in it is close to stressing a phone.

## Why this world is safe on mobile

Scene size (from the current code):

Item Count Cost
Buildings 38 meshes trivial boxes
Window strips ~160 meshes tiny boxes, shared basic material
Roads 3 tubes + 3 lines ~3k triangles total
Island / beach / water / edge 4 meshes cylinders + a 1×1-segment plane
Parks 4 meshes flat circles/rings
Lights ambient + 1 directional (shadow) + 2 point standard

· Total ≈ 210 draw calls, ~10k triangles, all flat colours, zero textures, zero post-processing, linear fog — that's a very easy frame for any phone GPU from the last several years.
· Render buffer is capped at min(devicePixelRatio, 2) in main.js, so even a 1080p phone renders ~720×1600 internal — modest fill rate.
· Data: world.json is ~4 KB, map-data.json ~5 KB. three.module.js is ~1.2 MB, parsed once at startup (~100–200 ms on low-end hardware). Memory footprint will sit well under 100 MB.

Freezing risk: effectively eliminated. The Thunderoll freeze was the CDN: ./three.min.js missing → document.write blocking on cdn.jsdelivr.net. Paradisio has no runtime network dependency — Three is vendored locally by CI and resolved through the import map, JSON is local. That's the one rule to keep: never add an external script or asset URL to www/.

The two real costs to watch as it grows

1. Shadow map is re-rendered every frame for a scene that currently doesn't move — renderer.shadowMap.autoUpdate defaults to true. It's affordable at 38 casters, but it's pure waste on battery.
2. One mesh + one geometry per window. Fine at ~160; if districts grow 10×, that becomes the draw-call hotspot. OPTIMISATIONS.md already flags "review draw calls" — the fix when we get there is merging/instancing windows, not shrinking the world.

Battery, not frame rate, is the thing to watch on long sessions — a static scene rendering 60 fps continuously is the main drain. Capacitor pauses the WebView in the background, so it's a foreground-only cost.

Single best next move (when you approve it)

One small change to main.js: freeze the shadow map after the first frame (renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; once) and re-enable it only when something that casts shadows actually moves. Nothing in the world moves yet, so this is a free battery/GPU win, with no visual change. I'll hold it until you want it applied — no other changes pending.