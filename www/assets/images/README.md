# Images

Format: `.png` (with alpha) for UI/billboards, `.jpg` for photos.

## Folders
- `billboards/` — repo billboard images + `manifest.json`
- `splash/` — optional splash background (CSS can also handle it)
- `ui/` — app icon source, HUD icons

## Billboards
- Size: 512×256 or 1024×512
- Keep each under 200 KB
- One draw call per unique image — cap at 12–16 billboards total
- Fallback: if an image is missing, procedural neon poster is drawn
- Uploaded to repo by the Director; runtime user uploads are a later, opt-in
  local-only feature