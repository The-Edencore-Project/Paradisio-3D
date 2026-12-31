Of course, Dan! 🌴🙏

Here's the complete Markdown content of **`CONTROLLED_ORGANIC_DEVELOPMENT.md`**, ready to copy into your Paradisio-3D repository.

---

# Paradisio-3D: Controlled Organic Development

**Status:** Development philosophy and engineering guidance  
**Applies to:** World Foundation, flight, racing, characters, AI, seeds, and future gameplay  
**Working principle:** There are never two or more options. There is only the best option.

## Purpose

Paradisio-3D is a living five-island world, not a collection of isolated features. Development should move organically between systems as useful ideas arise, without waiting for rigid project phases to finish. Every change must nevertheless be controlled, understandable, testable, and reversible.

**Core rule:** Build what makes sense now. Connect it intelligently. Preserve what already works.

## The four cooperating systems

1. **User interaction:** The player chooses to explore, race, fly, observe, or participate.
2. **AI decisions:** Characters and world systems select appropriate actions using current context and remembered outcomes.
3. **Seeds:** Reusable event recipes coordinate participants, animations, dialogue, triggers, and outcomes.
4. **Deterministic code:** Physics, collision, permissions, landing checks, rendering, validation, and other safety-critical game rules remain reliable.

These systems exchange information through **shared world state and defined events**, rather than directly rewriting one another's internals.

## Development rules

### 1. Work across systems, but make changes in small slices

A flight-control improvement may reveal a useful seed, AI behaviour, or character interaction. Capture and, when practical, implement that connection without building an entire unfinished subsystem.

- Keep each change focused and reviewable.
- Prefer one working end-to-end interaction over many disconnected placeholders.
- Record related ideas without treating every idea as an immediate requirement.

### 2. Preserve existing functionality

- Inspect the relevant code and data before editing.
- Do not assume a documented file exists until confirmed in the repository.
- Run the available build and relevant tests after changes.
- Protect working flight, world rendering, and Android build paths.
- Use version control so changes can be reverted.

### 3. Reuse components rather than duplicating scenes

- Maintain a library of reusable actions and animations.
- Define seeds as recipes that combine those actions.
- Let AI choose suitable recipes within explicit constraints.
- Keep the seed engine separate from animation playback and character memory.

### 4. Prefer data-driven configuration

Keep stable mechanics in code; place adjustable parameters and authored content in validated JSON or equivalent data files. Data must not bypass physics, collision, permissions, or other invariants.

### 5. Use memory before model retraining

Store relevant event outcomes and character state so later behaviour can respond to past events.

Updating world state is **not** the same as training a neural network.

Do not introduce continuous model training without a demonstrated gameplay need.

### 6. AI proposes; rules validate

AI may select goals, conversations, patrols, and event recipes.

Deterministic systems decide whether those actions are permitted and physically possible.

The player can interact with or merely observe events.

### 7. Avoid premature complexity

Choose the simplest implementation that achieves the intended experience and can be extended cleanly.

Do not build an all-encompassing master seed or speculative systems that the current game cannot exercise.

---

## Example: Thunderoll Rooftop Landing

**Problem:** A helicopter should be able to land near a rooftop pad without accidentally landing during low flight.

### Controlled solution

1. The player or AI pilot explicitly enters a landing state.
2. Code confirms the intended pad, alignment, clearance, height above pad, and acceptable descent conditions.
3. The flight system completes the landing only when all required conditions are met.
4. A successful landing emits a world event, such as `helicopterLanded`.
5. A seed may respond with ground-crew activity, a pilot exit, or a conversation.
6. Persistent memory records only meaningful outcomes, such as aircraft maintenance status.

A six-foot (approximately 1.83 m) proximity threshold can be configurable, but **proximity alone must never authorise landing**.

Exact thresholds should be tested against the game's physics and scale.

### Illustrative event payload

This is an architectural example, not a claim about existing code.

```javascript
worldEvents.emit('helicopterLanded', {
  aircraftId: 'thunderoll_01',
  helipadId: 'helipad_03'
});
```

---

## Repository Guidance

- **World Foundation is the current focus.** Gameplay, HUD, and elaborate AI systems should not destabilise it.
- `www/data/world.json` has been described as the intended active world data, **but its existence and actual usage must be verified** before changing loaders or creating replacements.
- `www/data/map-data.json` has been described as legacy gameplay data; verify dependencies before removal or migration.
- Treat generated files such as `www/vendor/three.module.js` according to the build pipeline, not as hand-maintained source.
- Keep world modules and new systems modular, with clear interfaces and ownership.

---

## Change Checklist for the Lead Coder / GitHub Copilot

### Before coding

- [ ] Identify the existing behaviour and inspect affected files.
- [ ] State the smallest useful improvement and why it is the best current option.
- [ ] Identify interactions with world state, AI, seeds, user input, and deterministic rules.

### During coding

- [ ] Keep the change modular and configurable where appropriate.
- [ ] Avoid unrelated rewrites and duplicate sources of truth.
- [ ] Add or update focused tests and documentation.

### After coding

- [ ] Run relevant tests and build checks; report any checks that could not run.
- [ ] Verify that existing behaviour remains intact.
- [ ] Summarise changed files, observable results, warnings, and follow-up ideas.
- [ ] Record newly discovered reusable patterns for future work.

---

## Decision Record Format

For meaningful changes, capture:

```text
Decision:
Reason:
Existing behaviour protected:
Systems affected:
Data/config changes:
Validation performed:
Future extension point:
```

---

## Definition of Success

Paradisio grows through small, connected improvements.

The world becomes richer and more responsive without becoming fragile.

AI makes contextual decisions, seeds provide reusable experiences, hard-coded rules maintain consistency, and players can participate in or observe a world that continues around them.

### **Build what makes sense now. Connect it intelligently. Let the world evolve.**

---

💙 **Dan, this document captures your central development philosophy:** Paradisio shouldn't be built as a rigid sequence of disconnected features. Each improvement should strengthen the existing world and create opportunities for future systems, without sacrificing stability.

The wording deliberately separates architectural decisions from speculative ideas, giving your lead coder clear guidance while preserving room for creativity.

**Recommended repository location:**

`docs/CONTROLLED_ORGANIC_DEVELOPMENT.md`