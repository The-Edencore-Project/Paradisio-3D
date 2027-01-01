Here it is. This is CLOD.md — focused on Cognitive Level of Detail itself, written to be absorbed by a lead coder and creatively implemented without breaking the contract.

---

CLOD.md

Cognitive Level of Detail — the fidelity paper

Paradisio-3D · World Foundation

Audience: lead coders (human or AI) implementing World Foundation.
Precedence: overrides aesthetic preference, generic best-practice, and convenience.
Working principle: There are never two options. There is only the best option.

---

1. The idea, in one paragraph

Every pixel on the screen is the result of calculations behind it. Those calculations have a cost, and that cost is not constant across the world. Cognitive Level of Detail (CLOD) is the discipline of spending cognitive and physical fidelity where it matters, and cheapening it where it does not — without the world stopping, and without the player noticing. It is the analogue of graphics LOD, applied to behaviour, memory, perception, and reasoning instead of triangles.

---

2. The problem CLOD solves

A naive living world runs every system at every layer of fidelity, all the time, everywhere. That is wasteful, unbuildable on a phone, and unnecessary.

A naive cheap world freezes everything the player is not looking at. That destroys the illusion — the world stops being a world and becomes a stage set that only exists in frame.

CLOD is the third path: the world is continuous, but fidelity is allocated. The screen is the mind's eye, and the mind's eye does not render the whole visual field at full sharpness either.

---

3. The contract

Three sentences. Every CLOD implementation must satisfy all three.

1. One authoritative world state. There is not a "high-fidelity world" and a "low-fidelity world." There is one world, represented at different resolutions.
2. Fidelity is allocated by relevance, not by proximity alone. Distance is one signal among several.
3. Promotion and demotion are deterministic. Given the same event ledger and the same elapsed time, the same state is reached. Always.

If a change breaks any of these three, it is not a CLOD change.

---

4. The four axes of fidelity

CLOD is not one dial. It is at least four, and a well-behaved implementation moves them together.

Axis What it scales Cheap end Expensive end
Model size which inference substrate handles the agent rules / script small model
Context depth how much memory, history, perception is in scope summary only recent events
Reasoning effort how deep the deliberation goes reflex reactive
Update cadence how often the agent's state is recomputed scheduled / on-demand occasional

Coupled movement is the design rule. If you cheapen an agent on one axis, cheapen the others to match. A large model fed a summary is not CLOD — it is waste. A small model given full context is not CLOD either — it is misallocated.

---

5. The relevance function

CLOD is only as good as what triggers it. A single-signal relevance function (distance) is a failed CLOD.

Use a multi-signal relevance score per (agent, region, or system). Minimum viable signals:

· Proximity — how close to the player or an observed event.
· Attention — is the player looking, listening, near, or otherwise engaged.
· Interaction likelihood — probability the player will act on this entity in the near future.
· Narrative importance — is this a named character, a known location, a tracked thread.
· Uncertainty — how much the system is unsure about this entity's state.
· Recency — has this been touched recently; is it "warm."

The score is a weighted aggregate, not a threshold on one input. Weights are tunable; the aggregate is not. Hard-coded distance thresholds are wrong; relevance scores with hysteresis are right.

Hysteresis is mandatory. An agent does not promote and demote every frame. A relevance score must cross a promotion threshold and separately a demotion threshold, with a cooldown between transitions. This is the same reason graphics LOD uses hysteresis — popping is cheap, and popping cognition is visible.

---

6. The three tiers

Three tiers, one world. A tier is a policy over the authoritative state, not a separate universe.

🟢 Visible

· Trigger: near the player, or narratively important, or in active interaction.
· Cost: high.
· Behaviour: full simulation — physics, perception, reasoning, dialogue, planning.
· Cadence: real-time or near-real-time.

🟡 Distant

· Trigger: nearby, plausible to become relevant, or in the periphery of attention.
· Cost: medium.
· Behaviour: simplified simulation — coarse physics, short memory, small-model reasoning, summary state.
· Cadence: periodic catch-up.

🔵 Unobserved

· Trigger: far, aggregate, or otherwise unlikely to be observed.
· Cost: low.
· Behaviour: event-driven, statistical, scheduled. State changes are recorded as events, not simulated frame-by-frame.
· Cadence: on schedule, on event, or on demand.

A tier is not a place in the world. It is a resolution setting for that part of the world right now. The same island can be visible at noon and unobserved at midnight, in the same play session.

---

7. Substrate routing — which intelligence does the work

CLOD does not just decide how much cognition. It decides which kind. Different substrates have different costs and strengths, and CLOD routes each moment to the cheapest substrate that is honest.

Substrate Strength Use for
Rules / script free, deterministic reflex, patrol, routine, ambient
Mouse-tier (reflex) tiny cost, fast threat detection, spatial memory, low-stakes reaction
Small AI low cost per call short judgment, summarisation, quick dialogue
Large AI high cost per call planning, deep dialogue, narrative weight
Human-tier reasoning (not a substrate, but the reference) social cognition, multi-step intent
Orca-tier (reference) acoustic, social, group dynamics — pattern, not product
Quantum unexplored parked — do not implement

Routing rule: the substrate is chosen by the moment, not the agent. An NPC does not "have a large model." An NPC's moment does. Reflex → rules. Greeting → small model. Grief → large model. The same NPC uses all three across a day.

Parked items (do not touch until amended): quantum as a substrate; multi-device canon; metaphysical causality rules.

---

8. The catch-up function

The single most important architectural piece of CLOD. Elapsed world-time is resolved by one deterministic function:

```
advance(worldState, elapsedWorldTime, seed) → newWorldState + eventLedger
```

Requirements:

· Deterministic. Same inputs, same outputs, always.
· Pure. No side effects outside its outputs.
· Replayable. A test can advance from a known state and diff the result.
· Tier-aware. It consults the current tier policy and applies the matching update model.
· Ledger-writing. Every state change that a promoted view might later need to explain goes into the ledger.

If you are adding a system that needs to simulate elapsed time, add it inside advance(). Not in the render loop. Not in a background timer. Not in a per-frame update.

The default world-time policy is: elapsed world-time is wall-clock time since the last known timestamp, resolved deterministically on catch-up. This is the default, not a law — but no CLOD system may override it without an amendment to this file.

---

9. Consistency across tiers

The failure modes of CLOD are all consistency failures. Guard against them explicitly.

· Sparse-state inflation. When an agent is promoted, its sparse state must inflate plausibly. Do not invent; derive from the ledger.
· Rich-state deflation. When an agent is demoted, rich state must deflate to a summary that a future advance() can work from.
· Cross-tier causality. A visible agent's decision can affect a distant one. This propagates via the event bus, not via side-channel state.
· Aggregate/local mismatch. When a local view disagrees with an aggregate, the ledger is the tiebreaker.
· Missing causes. Every visible change must have a recorded cause. A pixel without a cause is a bug.

Use hysteresis everywhere, not just in tier promotion. Perception filters, attention, narrative weight — anything that toggles should have separate on and off thresholds.

---

10. What CLOD is not

· Not a freeze. The unobserved world continues to exist and continues to move. It is deferred, not absent.
· Not a cheat. Cheap does not mean wrong. A reflexive agent is a correct reflexive agent, not an agent pretending.
· Not distance-only. Proximity is one signal, not the function.
· Not a per-agent setting. Fidelity is chosen per-moment, per-axis.
· Not a rendering trick. CLOD applies to cognition and physics, not to draw calls.
· Not an options menu. This is the one-option principle. The system decides; the user does not configure fidelity tiers.

---

11. Rules for coders

Read these before touching world.json, the www/js/world/* modules, the main loop, or the flight and HUD systems.

1. World state lives in world.json. The create* modules under www/js/world/ are views over state. They read. They do not own.
2. map-data.json is legacy. Do not extend it. Do not depend on it from new code.
3. Elapsed time belongs in advance(). Not in the render loop.
4. Every axis of fidelity moves together. Do not cheapen one and leave the rest.
5. Every visible change has a recorded cause. No pixels without provenance.
6. Hysteresis on every toggle. Promotion, demotion, attention, focus.
7. Substrate is chosen by moment, not by agent. Do not pin a model to an NPC.
8. LLM inference is never spent on the unobserved. Use summary state and catch-up.
9. Determinism is cheap; simulation is expensive. If you cannot test with a seed and a replay, redesign.
10. One option, not two. If you want a fallback path, first ask whether the primary path is wrong. Fix the primary path. Do not add the fallback.

---

12. Checklist for a proposed change

Before a PR or a diff, answer:

☐ Which axis or axes of fidelity does this touch?
☐ Which tier(s) does this affect? All three, or one?
☐ Does it change the relevance function? If so, which signal, which weight?
☐ Does it change elapsed-time behaviour? If so, is it inside advance()?
☐ Is the change deterministic under a seed and replay?
☐ Does it introduce a toggle without hysteresis?
☐ Does it write state, or is it a view?
☐ If it introduces a fallback, is the primary path actually wrong?

If you cannot answer all eight, the change is not CLOD-ready.

---

13. The one-sentence CLOD

CLOD is the discipline of allocating cognitive and physical fidelity by relevance, with one authoritative state, deterministic catch-up, and hysteresis at every boundary — so that Paradisio stays living in world-time while its computation stays cheap.

Everything in this file is a consequence of that sentence. If a change cannot be traced to it, it is not CLOD.

---

Version: 1.0
Applies to: World Foundation phase
Amendment rule: To change a rule here, propose the amendment, name the sentence in §13 it serves, and explain what becomes possible that was not before. Otherwise, the rule stands.