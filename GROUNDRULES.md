# Paradisio — Ground Rules

Project: Paradisio
Status: Approved

## Purpose

Working rules between the Director and the AI coding team.
These rules protect focus, prevent lost work during app-hopping,
and keep every phase testable on device.

---

## 1. The 🚦 Gate

- Never generate a file until the Director sends 🚦.
- One 🚦 = one file (or one explicit batch if instructed).
- If unsure where we left off, stop and ask.

## 2. Maximum 5 Files Per Phase

- No phase may contain more than 5 files before a playtest.
- If a task needs more than 5 files, split it into Phase A, Phase B, etc.
- Every phase ends with:
  1. APK build
  2. Device playtest
  3. Screenshots / feedback
  4. Review before the next phase

## 3. File Output Format

Every generated file must use this exact format:

- File: `X/Y` (e.g. `1/5`, `2/5` … up to total files in the phase)
- Title: exact file path
- Status: `NEW` or `UPDATE`
- Description: short 1–2 lines
- Code: one complete code block containing the full file

No snippets. No half-files. No mixing explanation inside code.

## 4. Full Files Only

- Always provide the complete file.
- Never give partial snippets unless the Director explicitly asks for a single number or line change.
- Copy-paste must work without hunting for missing sections.

## 5. Cockpit Controls Everything

- All tunable values live in `cockpit.js` or a dedicated config file.
- Modules must not hardcode magic numbers.
- If a new system is added, its config block goes in `cockpit.js`.

## 6. Local Assets Only

- No external CDN URLs, scripts, fonts, or runtime asset fetches.
- Static assets live inside `www/` and are bundled in the APK.
- Missing/failed assets follow `docs/FALLBACK.md` (cascading fallback).

## 7. Playtest Discipline

- Wait for screenshots / feedback after a playtest.
- If told to wait for a specific number of screenshots, do not reply until all are received.
- Analyse the build honestly: bugs, performance, feel, visuals.
- Propose the next phase only after feedback.

## 8. Documentation Tensions

- Contradictions in docs are intentional.
- Do not flatten a tension to one side without design reasoning.
- Resolve tensions in code and record the decision.

## 9. Only the Best Option

- There is never 2 or more options to choose from — only the best option.
- If a trade-off exists, make the call and justify it briefly.
- Keep moving; avoid decision paralysis.

## 10. Build Success

- GitHub Actions completes.
- APK is produced.
- APK installs.
- APK actually works on device.

If the APK fails, fixing the build is the only priority.