# Paradisio — Coded Dialogue

Project: Paradisio
Status: Approved

## Purpose

How conversations work in Paradisio without voice actors, script files or
recorded audio.

Pilot and co-pilot talk to each other. The Mayor speaks both publicly and
privately. Three radio stations broadcast. Silhouettes murmur on the
promenade.

All of it is text in JS, seeded, state-gated, and voiced through
`speechSynthesis` — the same code-first mechanism as `docs/RADIO_CODED.md`.

---

## 1. The Idea

Dialogue is not a script. It is **a pool of tagged lines** picked by the seed
and the current game state.

- Same seed + same events = the same conversations, every time.
- A topic is a **pair or trio** — prompt, response, optional follow-up — so
  the crew talk to *each other*, not just emit one-liners.
- Add a topic = add 3–5 lines to a pool. No script, no actor, no file.
- Same seed drives all dialogue — the island's crew personality is
  deterministic, like the rest of the world.

---

## 2. The Four Pools

1. **Crew banter** (pilot ↔ co-pilot) — the job, the wives, drinking, the
   Chief, the Mayor, the city, the old circuit.
2. **The Mayor** — two voices for one man: public Breeze Radio statements
   (warm, saving the city) and private Summit Estate lines (chilling,
   watching the game).
3. **Radio shows** — Harbour / Breeze / Crossroads pools (see
   `docs/RADIO_CODED.md`).
4. **Ambient chatter** — short silhouette NPC lines heard on the promenade
   (one sentence, half-lost in the wind).

---

## 3. Data Shape

A single module `www/js/dialogueLines.js` (or split `crewLines.js` +
`radioLines.js`) holds tagged pools:

```js
export const DIALOGUE = {
  crew: {
    civilian_hit: {
      mood: 'guilt',
      trigger: 'civilian_near_miss',
      exchanges: [
        { who: 'COPILOT', text: "That was too close to the crowd." },
        { who: 'PILOT',   text: "I know." }
      ],
      cooldown: 45
    },
    quiet_patrol: {
      mood: 'tired',
      trigger: 'no_event_120s',
      exchanges: [
        { who: 'PILOT',   text: "Quiet tonight." },
        { who: 'COPILOT', text: "Don't say that. You'll jinx it." }
      ],
      cooldown: 90
    }
  },
  mayor: {
    public_radio: { /* Breeze Radio statements */ },
    private_estate: { /* Summit Estate lines */ }
  },
  radio: {
    harbour: { /* ... see RADIO_CODED.md ... */ },
    breeze: { /* ... */ },
    crossroads: { /* ... */ }
  },
  ambient: {
    promenade: [ "Long night.", "You seen the boats?", "They say the Chief is furious." ]
  }
};