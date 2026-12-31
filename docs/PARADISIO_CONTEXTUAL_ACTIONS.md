Of course, Dan! 🌴🙏

Here's the complete content of **`PARADISIO_CONTEXTUAL_ACTIONS.md`**, ready to copy into your GitHub repository.

---

# Paradisio Contextual Actions

**Project:** Paradisio-3D  
**Status:** Proposed living-world interaction design  
**Principle:** The world suggests. The player decides.

## Purpose

Paradisio Contextual Actions presents a small set of relevant, optional actions based on the player's location, role, nearby characters, active events, and current world state.

Like suggested replies in a chat interface, the actions should be easy to understand and quick to select.

Unlike a conventional mission menu, they emerge naturally from the living world.

This is a proposed feature, **not a claim that it already exists in the repository**.

It should fit Paradisio's Controlled Organic Development approach without disrupting the World Foundation.

## How It Fits the Four-Part Engine

1. **User interaction:** The player accepts, ignores, or dismisses an action.
2. **AI:** An optional director ranks relevant, eligible actions using current context.
3. **Seeds:** Recipes define social scenes, observations, interactions, and their outcomes.
4. **Deterministic code:** Checks permissions, proximity, available animations, safety constraints, and whether an action can actually execute.

**Shared world state** supplies the context.

**Event memory** records meaningful outcomes.

## Example: Thunderoll Lands at Headquarters

A valid landing is completed by the flight system.

The resulting event may make these actions available:

- **Inspect aircraft:** Begin a maintenance interaction.
- **Speak to ground crew:** Start an eligible conversation seed.
- **Return home:** Offer a route or transition to a homecoming scene.

The player may also do nothing.

Ground crew and other characters can continue their own seed-driven routines without waiting for the player.

## Selection Pipeline

```text
World state + player context + nearby events
                    |
          Candidate action recipes
                    |
       Deterministic eligibility checks
                    |
        Contextual ranking (rules first;
           AI optional when useful)
                    |
        Small, unobtrusive suggestion UI
                    |
          Player chooses or ignores
                    |
        Validated action / seed execution
                    |
          World update + event memory
```

## Action Recipe Contract

Each suggestion should specify:

- **id:** Stable identifier.
- **label:** Short player-facing wording.
- **trigger:** Event or context that makes it a candidate.
- **conditions:** Requirements checked by code.
- **action:** A supported command or seed recipe.
- **priority:** A bounded ranking hint, not permission to override rules.
- **cooldown:** Prevents repeated prompting.
- **dismissal:** Whether and when a declined suggestion may return.

Illustrative JSON, not an existing game schema:

```json
{
  "id": "speak_to_ground_crew",
  "label": "Speak to ground crew",
  "trigger": "helicopterLanded",
  "conditions": {
    "location": "thunderoll_base",
    "playerOnFoot": true,
    "crewAvailable": true
  },
  "action": {
    "type": "startSeed",
    "recipeId": "ground_crew_greeting"
  },
  "priority": 50,
  "cooldownSeconds": 120,
  "dismissible": true
}
```

## Interaction Rules

### 1. Optional by default

Suggestions must never force a role, conversation, or mission.

### 2. Never promise unavailable actions

Validate all candidates before displaying them and again before execution.

### 3. Keep the interface quiet

Show only a few high-value suggestions.

Avoid interrupting driving, racing, flying, or critical gameplay.

### 4. Respect observation

Scenes can unfold without the player participating.

### 5. Avoid repetition

Use cooldowns, dismissals, and recent-event memory.

### 6. Prefer predictable behaviour

Start with deterministic ranking.

Introduce AI ranking only when it measurably improves relevance.

### 7. Protect game rules

AI cannot bypass landing checks, collisions, permissions, or other invariants.

### 8. Respect player preferences

Allow prompts to be reduced or disabled.

Do not assume every player wants guidance.

## Relationship to Seeds and Memory

- A **seed** is a reusable event recipe, not the suggestion itself.
- A **contextual action** is an invitation to invoke a supported action or seed.
- **AI** may help select which invitation is most relevant.
- **Memory** tracks outcomes and recent interactions; it does not imply that neural-network weights are being retrained.

## First Implementation Slice

Implement one working interaction at a known location:

1. Observe a verified `helicopterLanded` event or its equivalent in the existing code.
2. Validate that the player is able to interact and ground crew are available.
3. Show **Speak to ground crew** as a dismissible suggestion.
4. On selection, run a simple reusable greeting seed.
5. Record completion and apply a cooldown.
6. Verify that ignoring the suggestion does not interrupt flight or world behaviour.

Before implementation, inspect the repository to confirm the actual event system, world data, UI conventions, and animation support.

Do not create duplicate infrastructure if an equivalent mechanism already exists.

## Acceptance Criteria

- [ ] Suggestions appear only when their conditions are met.
- [ ] Suggestions can be ignored or dismissed.
- [ ] Selection invokes an existing, validated action or seed.
- [ ] No suggestion bypasses deterministic game rules.
- [ ] Repeated prompts are controlled.
- [ ] The feature does not disrupt World Foundation rendering, flight, or Android builds.
- [ ] Relevant tests and build checks are reported honestly.

## Development Principle

Build the smallest useful contextual action first.

Reuse existing world events and seed recipes.

Add sophistication only when playtesting shows a clear benefit.

### **The world suggests. The player decides.**

---

💙 **Dan, this document establishes a new interaction principle for Paradisio:** the world can offer meaningful opportunities without forcing the player into activities.

The design deliberately keeps AI suggestions separate from game rules, making the system easier to extend, test and maintain.

**Recommended repository location:**

`docs/PARADISIO_CONTEXTUAL_ACTIONS.md`