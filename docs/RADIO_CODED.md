File: 3/3
Title: docs/RADIO_CODED.md
Status: NEW
Description: Defines how Paradisio's three radio stations work code-first — JS text lines, optional speechSynthesis voices, optional audio clips through the cascading fallback, and rule-based event triggers for the "world notices you" system.

Code:

```markdown
# Paradisio — Coded Radio

Project: Paradisio
Status: Approved

## Purpose

How the three stations — Harbour Radio, Breeze Radio, Crossroads FM — work
without requiring audio files.

Text and voice are driven by code first, with optional `.ogg`/`.mp3` clips
slotted in later through `docs/FALLBACK.md`.

---

## 1. The Three Stations

| Station | Format | Bias | Voice Profile |
|---|---|---|---|
| **Harbour Radio** | Talk — news, traffic, call-ins, press conferences | Defends the Police Chief | Warm, urgent, local, slightly clipped |
| **Breeze Radio** | Music / lifestyle — community updates | Defends the Mayor | Smooth, relaxed, seductive, resort-paced |
| **Crossroads FM** | Late-night news / discussion | Serves criminal interests | Low, sceptical, measured, "just asking questions" |

The player hears one station at a time (switchable) or as ambient ticks
when an event fires.

---

## 2. The Cascading Resolution Order

Every radio line request resolves top to bottom:

1. **HUD text line** — always available. Shown in the radio ticker.
   (This is `text:fallback` — guaranteed.)
2. **`speechSynthesis` voice** — optional browser/WebView TTS using a
   station-specific rate, pitch and voice when available.
3. **Audio clip file** — optional `.ogg` or `.mp3` from `www/assets/audio/radio/`.
4. **Silent** — no sound, no text (only if even the text is missing, which
   should not happen because text lines are code).

Because layer 1 is code, the radio **always works**. Every higher layer
adds polish.

---

## 3. Code-First Lines

Lines live in a module (e.g. `www/js/radioLines.js`), not in an external
file:

```js
export const RADIO_LINES = {
  harbour: {
    opening: [
      "Good evening, Paradisio. Harbour Radio on the night desk.",
      "Another busy night over the bay — keep it clean out there."
    ],
    contact: [
      "Thunderoll, this is Harbour Radio. Reports of a gun car near the quay.",
      "Incident confirmed on the coastal ring. Units responding."
    ],
    casualty: [
      "We're getting reports of a civilian near-miss on the promenade.",
      "Chief's office has issued a statement — we're asking questions."
    ]
  },
  breeze: {
    opening: [
      "You're listening to Breeze Radio. Another quiet night in paradise.",
      "The Mayor reminds visitors that Paradisio is open for business."
    ],
    casual: [
      "Warm waters, clear skies, and the lights are on along the bay.",
      "Breeze Radio — the sound of the island."
    ]
  },
  crossroads: {
    opening: [
      "Crossroads FM. We're just asking questions.",
      "Late-night on the island. We hear things."
    ],
    doubt: [
      "We're hearing conflicting reports about tonight's operation.",
      "Sources close to the harbour suggest not all is as it seems."
    ]
  }
};
```

Rules:

· No real countries, real organisations, or real people.
· Lines are short (one to two sentences) — they play over gameplay.
· Tone matches the station's bias and voice profile.
· Lines reference the world (Thunderoll, harbour, quay, coastal ring,
  promenade, Mayor, Chief, civilians, casualties).

---

4. Optional Speech Synthesis

When window.speechSynthesis is available and the player has audio
enabled:

· Select a voice — prefer local English voices if present.
· Apply station settings (all from cockpit.js or audioConfig.js):
  · Harbour Radio: rate: 1.05, pitch: 1.0, slightly clipped delivery.
  · Breeze Radio: rate: 0.92, pitch: 1.02, smooth delivery.
  · Crossroads FM: rate: 0.90, pitch: 0.88, low and sceptical.
· Route through a bandpass filter + static bed (Web Audio) so the TTS
  sits inside the same AM-radio ambience rather than sounding dry.
· Cancel on interruption — new line cancels the old one.
· Silent fallback — if TTS is unavailable or muted, text still shows.

TTS is optional and off on some devices — the game must never require it.

---

5. Optional Audio Clips

If a real recorded voice is ever supplied:

· Dropped into www/assets/audio/radio/<station>/<clip>.ogg or .mp3.
· Named by event, e.g. harbour/opening-01.ogg, crossroads/doubt-03.ogg.
· Loaded via the cascading fallback (docs/FALLBACK.md).
· Clip plays instead of TTS for that line; text still shows.

Adding a clip never breaks the fallback — if the file is missing, TTS or
text takes over.

---

6. Event Triggers — "The World Notices You"

Radio reacts to game state. All triggers are rule-based and offline:

· Player enters a district → station may play a local reference.
· Player hits or avoids a civilian → Harbour Radio casualty line.
· Mayor-related event → Breeze Radio community update.
· Operation runs → Crossroads FM doubt line.
· Night / time-of-day → Breeze Radio evening / late-night tone.

LLM-driven lines are a later, optional layer:

Tension: The player is noticed by the world.
Counter-tension: The world is a machine that does not know you.
Resolution: Rule-based triggers first. Optional remote LLM later,
opt-in, fails safe. Core experience works without it.

See ROADMAP.md Specialist AI section for the two-tier noticing rule.

---

7. Switching Stations

Players can switch between the three stations:

· Stations switch in the HUD radio ticker (visible station name).
· Switching takes effect on the next line — never cuts a line mid-sentence
  unless the player switches twice quickly.
· Default station: Harbour Radio (the Chief's station — the player is the
  good guys).
· Breeze and Crossroads become more prominent as the story deepens.

---

8. Configuration (cockpit.js or audioConfig.js)

Example shape:

```js
radio: {
  defaultStation: 'harbour',
  tickerDurationMs: 4500,
  ttsEnabled: true,
  ttsRate: { harbour: 1.05, breeze: 0.92, crossroads: 0.90 },
  ttsPitch: { harbour: 1.0, breeze: 1.02, crossroads: 0.88 },
  clipPriority: false, // if true, clips override TTS when present
  stations: {
    harbour:   { label: 'Harbour Radio',  bias: 'chief' },
    breeze:    { label: 'Breeze Radio',   bias: 'mayor' },
    crossroads:{ label: 'Crossroads FM',  bias: 'criminal' }
  }
}
```

Everything tunable lives in config, not hardcoded in modules.

---

9. Rules for Coders

1. Text first. Radio works with zero files.
2. Never block gameplay — radio lines are asynchronous and short.
3. Fail safe. If TTS fails, show text. If a clip fails, use TTS. If
   both fail, show text. If everything fails, silent — game continues.
4. No external URLs. All audio clips live inside www/.
5. No real-world references. Stations are fictional voices of a
   fictional island.
6. Station identity is editorial. Harbour defends the Chief; Breeze
   defends the Mayor; Crossroads serves the criminals. Tone must match.

---

10. Related

· docs/STORY.md — narrative frame, three stations, tensions
· docs/PHILOSOPHY.md — "It's all code anyway"
· docs/FALLBACK.md — cascading fallback mechanism
· ROADMAP.md — Paradisio Media, Specialist AI
· www/assets/audio/README.md — radio folder structure when files are added

```