Here is the file, written for both AI coding assistants and human collaborators, and shaped to be dropped into docs/.

---

The Mind's Eye

A design doctrine for the system behind the pixels — Paradisio-3D

Audience: AI coding assistants (Copilot, DeepSeek, Claude, etc.) and any human working on World Foundation.
Status: Active doctrine.
Precedence: This document overrides aesthetic preference, generic "best practice" advice, and code-style conventions. If a rule here conflicts with a suggestion, the rule here wins.

Working principle of this project:

There are never two or more options. There is only the best option.

This doctrine is written in that spirit. No "you could do X or Y." Every rule is prescriptive.

---

0. How to use this document

Before proposing a structural change to world.json, the www/js/world/* modules, the main loop, or the flight and HUD systems, read this document and check whether your proposed change is consistent with it.

If your proposal cannot be traced back to a sentence in this document, it is out of scope for World Foundation. Put it in a follow-up ticket, not a commit.

---

1. The screen is the mind's eye

A screen is pixels on or off, in colours and hues. That is its entire physical reality.

A game — Paradisio-3D included — has intelligence behind those pixels. Each pixel is the result of calculations. Those calculations depend on software and hardware capability. That is the whole system.

Two consequences follow immediately:

1. The screen is a rendering of a world, not the world itself.
   The world lives in state. The screen is a window into it.
2. Every pixel has a cause.
   No pixel is produced by "whatever looks good right now." Pixels follow state, state follows events, events follow causes.

The physical screen does not matter. Phone, laptop, TV, or a skyscraper display — they are all pixels. The substrate behind the pixels is the only thing worth designing.

---

2. The substrate behind the pixels

Different kinds of intelligence have different strengths and different costs. Paradisio-3D does not need to choose one. It needs to route work to the right one.

Substrate Approximate scale Cost Good at Bad at
Mouse brain ~70M neurons very low reflex, spatial memory, threat detection language, planning
Human brain ~86B neurons high language, planning, social cognition speed, consistency, tirelessness
Orca brain ~37B neurons, large cortex high social intelligence, acoustic processing fine motor, tool use
Small AI (~1–8B) billions of params low per call short language, quick judgment, summary deep reasoning, factual recall
Large AI (~70B+) tens of billions high per call planning, reasoning, dialogue latency, cost, overkill for reflexes
Quantum unexplored unknown unknown no proven cognitive advantage

The architectural lesson:

Intelligence is a spectrum of capabilities, each with a cost. Paradisio allocates capability to need; it does not apply one substrate everywhere.

This is the substrate-level version of Cognitive Level of Detail (CLOD): choose which kind of intelligence a moment requires, not just how much.

---

3. The performance doctrine

Optimising Paradisio-3D is not about writing less code. It is about spending the right intelligence on the right pixels.

Three corollaries:

1. Route, don't scale. A reflex does not need an LLM. A dialogue does not need a physics solver. A distant island does not need a rendered weather field.
2. Pay per observation, not per existence. The world persists whether or not anyone looks at it. Computation is spent only when observation requires it — or when catch-up must reconcile the elapsed time.
3. Determinism is cheap. A deterministic catch-up function costs almost nothing to verify. A continuous simulation costs time, battery, and correctness forever.

---

4. The World Foundation contract

A world is living if it satisfies four promises:

1. Persistence — state survives when the player leaves.
2. Time — the world-clock advances, at different resolutions for different systems.
3. Causality — every observable change has a recorded cause.
4. Continuity — when a region is promoted to higher fidelity, it catches up plausibly rather than popping into existence.

These four promises are the World Foundation. Everything else is decoration on top of them.

Consequence for the repository:

· world.json is the authoritative world data. It contains the world-clock, entities, and event ledger.
· map-data.json is legacy. Do not extend it. Do not depend on it from new code.

---

5. Layer separation

There are three kinds of state. Do not conflate them.

Layer What it is Who owns it
Objective What actually is: weather, positions, resources, causes The world
Perceived What a specific inhabitant perceives, filtered by distance, attention, sensory capability A perception filter per inhabitant
Believed What a specific inhabitant believes — may contradict objective and perceived state Per inhabitant

God can exist in the objective layer while being absent from any inhabitant's perceived or believed layer. This is a feature. Faith, doubt, and discovery are exactly this gap.

Perception is a filter, not a copy. Code that produces perceived state goes through a filter. It never copies objective state directly.

---

6. Simulation tiers (CLOD)

Three tiers, one world. The tier is a policy over the same authoritative state. It is not a separate world.

Tier Trigger Cost Behaviour
🟢 Visible near the player, or narratively important high full simulation, rich agents, physics, dialogue
🟡 Distant nearby, may become relevant medium simplified agents, coarse physics, shorter memory
🔵 Unobserved far, aggregate low event-driven, statistical, scheduled

The tier scheduler uses relevance signals — proximity, attention, interaction likelihood, narrative importance, uncertainty — with hysteresis so agents do not pop between tiers on small changes.

Promotion inflates sparse state into rich context. Demotion deflates rich state into summary state. Both are deterministic given the event ledger.

---

7. The catch-up function

Elapsed world-time is resolved by a single deterministic function:

```text
advance(worldState, elapsedWorldTime, seed)
  → newWorldState + eventLedger
```

Properties this function must have:

· Deterministic — same inputs, same outputs, always.
· Pure — no side effects outside its outputs.
· Replayable — a test can advance from a known state and diff the result.
· Tier-aware — the function consults the current tier policy and applies the matching update model.

If you are adding a system that needs to simulate elapsed time, add it here, not in the render loop.

---

8. What each system is responsible for

8.1 Physical reality (nature)

· Weather, seasons, time, coarse physics.
· High resolution only when visible.
· Catch-up uses aggregate weather models and scheduled events.

8.2 Living intelligence

· Per-inhabitant memory, relationships, intent.
· Substrate routing: mouse-tier for reflex, human-tier for interaction, AI-tier for planning.
· No LLM inference for an unobserved inhabitant. Use summary state.

8.3 World memory

· Append-only ledger of events.
· Consequences are derived from events. Events are never overwritten.
· An event that happened cannot be erased, only re-perceived or re-interpreted.

8.4 Perception

· Filter over objective events.
· Per-inhabitant.
· Never a copy.

8.5 Metaphysical layer

· Canonical causes in the ledger (including cause: divine).
· Belief and attribution per inhabitant.
· The world is not obliged to agree with what its inhabitants believe.

---

9. Rules for AI coding assistants

When proposing changes to Paradisio-3D, apply these rules in order.

1. Do not put world state in rendering code. The www/js/world/create* modules are views. They read state; they do not own it. Given the same state and world-clock, they produce the same visuals.
2. Do not add to map-data.json. Extend the world.json schema or add a new module under www/js/world/.
3. Do not simulate elapsed time in the render loop. Use advance().
4. Do not conflate objective, perceived, and believed state. If a change touches more than one, make the boundary explicit in the code.
5. Do not run LLM inference for unobserved agents. Use summary state and catch-up.
6. Prefer deterministic catch-up over continuous simulation. If you cannot test your change with a seed and a replay, redesign it.
7. Route capability to need. A reflex does not call a large model. A dialogue does not use a scripted fake. Choose the substrate, then use it.
8. One option, not two. If you are tempted to add a fallback path, first ask whether the primary path is wrong. Fix the primary path.
9. Never trade causal plausibility for visual plausibility. A visible change must have a recorded cause.
10. When in doubt, ask what the screen is a view of. If the answer is "nothing, it's just visuals," the change belongs in a different layer.

---

10. What Paradisio-3D is not

To prevent wrong turns, state clearly:

· It is not a chat-based game. Conversation is one capability among several.
· It is not a continuous physics simulation. Physics is a tiered, local capability.
· It is not a distributed multi-device world (yet). It runs on-device via Capacitor.
· It is not a quantum simulation. Quantum as a cognitive substrate is out of scope.
· It is not a HUD product. HUD and gameplay are downstream of World Foundation.

---

11. The one-sentence architecture

Paradisio is a persistent world in world-time, with an authoritative state, an append-only event ledger, perception filters per inhabitant, and lazy deterministic catch-up — rendered through the screen as a mind's eye.

Every module should be traceable to a phrase in this sentence. If it is not, it does not belong in World Foundation.

---

12. Open questions

These are explicitly unresolved. Do not model them in code until they are resolved and this document is amended.

· Quantum as a cognitive substrate. Parked.
· Multi-device canon (shared history across installs). Parked.
· Metaphysical causality rules (when a miracle is canonical vs. attributed). Parked until the ledger exists.

---

13. Quick checklist for a proposed change

Before opening a PR or suggesting a diff, answer:

☐ Which phrase of the one-sentence architecture does this serve?
☐ Does it touch world state, or is it a view?
☐ Does it touch elapsed time? If yes, is it inside advance()?
☐ Does it write objective, perceived, or believed state — and is the boundary explicit?
☐ Could this be replaced by catch-up? If yes, prefer catch-up.
☐ If it introduces a fallback, is the primary path actually wrong?

If you cannot answer all six, the change is not ready.

---

🙏