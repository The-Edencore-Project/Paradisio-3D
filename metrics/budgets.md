# METRICS BUDGETS

**Project:** PARADISIO-3D
**Status:** DRAFT
**Owner:** Dan
**Last updated:** ____________

---

## 1. PURPOSE

This file holds the agreed limits for Paradisio.

It does NOT explain the whole system.

That lives in `metrics/README.md`.

This file answers:

> What are we aiming for?

Most values below are UNDECIDED.

Do NOT treat a blank as permission.

Do NOT invent numbers.

Once Dan approves a value, it becomes the working budget.

---

## 2. GOLDEN RULE

If a significant change cannot meet the budget:

> STOP AND REPORT

Then present:

- Before result
- After result
- What caused it
- The facts
- Possible options

Wait for approval.

Do NOT silently:

- Increase the budget
- Ignore the regression
- Change the rules
- Claim success from one number

If the budget itself no longer makes sense:

> STOP AND DISCUSS

Not automatically change it.

---

## 3. PACKAGE / APK

| Item | Working Value | Status |
|---|---:|---|
| Current baseline | ~12 MB | REPORTED ONLY |
| Initial target | 20 MB | PROPOSED |
| Final target | __________ | UNDECIDED |
| Installed size limit | __________ | UNDECIDED |
| JS size | __________ | UNDECIDED |
| Texture / asset size | __________ | UNDECIDED |
| Audio size | __________ | UNDECIDED |
| Compression target | __________ | UNDECIDED |

### NOTES

- The ~12 MB figure must be confirmed.
- APK size is a delivery constraint.
- A small APK does NOT mean good runtime.

If the build exceeds the agreed target:

STOP AND REPORT.

Include:

- New APK size
- Installed size
- Largest contributors
- Code
- Textures
- Audio
- Models
- Whether the increase is expected

Then options before raising the limit.

---

## 4. RUNTIME

| Item | Working Value | Status |
|---|---:|---|
| Target FPS | __________ | UNDECIDED |
| Minimum acceptable FPS | __________ | UNDECIDED |
| Frame time target | __________ | UNDECIDED |
| Maximum acceptable frame time | __________ | UNDECIDED |
| 95th percentile frame time | __________ | UNDECIDED |
| Worst-case hitch limit | __________ | UNDECIDED |
| CPU time | __________ | UNDECIDED |
| GPU time | __________ | UNDECIDED |
| Input latency | __________ | UNDECIDED |
| Chopper update time | __________ | UNDECIDED |

### REFERENCE ONLY

- 60 FPS ≈ 16.7 ms
- 30 FPS ≈ 33.3 ms

These are NOT Paradisio targets.

Earlier readings:

- Tris: ~471k
- FPS: 50
- Draws: 187

Another reading:

- Tris: ~438k
- FPS: 42
- Draws: 179

These are historical figures only.

They must be re-tested.

---

## 5. RENDERING

| Item | Working Value | Status |
|---|---:|---|
| Triangles | __________ | UNDECIDED |
| Vertices | __________ | UNDECIDED |
| Draw calls | __________ | UNDECIDED |
| Shadow draw calls | __________ | UNDECIDED |
| Visible objects | __________ | UNDECIDED |
| Meshes | __________ | UNDECIDED |
| Instances | __________ | UNDECIDED |
| Active lights | __________ | UNDECIDED |
| Shadow casters | __________ | UNDECIDED |
| Overdraw | __________ | UNDECIDED |
| Pixel ratio | __________ | UNDECIDED |
| Texture memory | __________ | UNDECIDED |
| Materials | __________ | UNDECIDED |
| Shader programs | __________ | UNDECIDED |

### POST FX

| Item | Working Value | Status |
|---|---|---|
| Bloom | ON / OFF | UNDECIDED |
| Bloom resolution | __________ | UNDECIDED |
| Bloom strength | __________ | UNDECIDED |
| Render target size | __________ | UNDECIDED |
| Post FX frame cost | __________ | UNDECIDED |

If available, record GPU frame time.

Bloom is not just a number.

Record the actual settings and cost.

---

## 6. MEMORY

| Item | Working Value | Status |
|---|---:|---|
| Total app memory | __________ | UNDECIDED |
| Native memory | __________ | UNDECIDED |
| JS heap | __________ | UNDECIDED |
| Peak memory | __________ | UNDECIDED |
| GPU memory | __________ | UNDECIDED |
| Geometry memory | __________ | UNDECIDED |
| Texture memory | __________ | UNDECIDED |
| GC events | __________ | UNDECIDED |
| GC time | __________ | UNDECIDED |
| Memory after 5 min | __________ | UNDECIDED |
| Memory after 10 min | __________ | UNDECIDED |

### RULE

Watch for memory creep.

A stable reading at the start is NOT enough.

---

## 7. WORLD / STREAMING

| Item | Working Value | Status |
|---|---:|---|
| Islands | Current: 2 | CONFIRMED EARLIER |
| Loaded chunks | __________ | UNDECIDED |
| Buildings | __________ | UNDECIDED |
| Windows | __________ | UNDECIDED |
| Beacons | __________ | UNDECIDED |
| Roads | __________ | UNDECIDED |
| Colliders | __________ | UNDECIDED |
| Street furniture | __________ | UNDECIDED |
| Visibility range | __________ | UNDECIDED |
| Streaming | YES / NO | UNDECIDED |

---

## 8. ASSET BUDGETS

These must be agreed BEFORE building.

| Asset Type | Poly | Vertices | Materials | Texture | Instances |
|---|---:|---:|---:|---|---:|
| Residential | __________ | __________ | __________ | __________ | __________ |
| Civic | __________ | __________ | __________ | __________ | __________ |
| Industrial | __________ | __________ | __________ | __________ | __________ |
| Landmark | __________ | __________ | __________ | __________ | __________ |
| Road car | __________ | __________ | __________ | __________ | __________ |
| Service vehicle | __________ | __________ | __________ | __________ | __________ |
| Future hover | __________ | __________ | __________ | __________ | __________ |

### RULES

- Low-poly first
- Reuse modules
- Reuse materials
- Batch / instance where appropriate
- Avoid unique geometry per window
- No tiny detail that disappears at altitude
- Test the single example BEFORE mass production

If the asset looks right but fails the budget:

> NOT ACCEPTED

Report and wait.

---

## 9. GAMEPLAY

| Item | Working Value | Status |
|---|---:|---|
| Chopper speed | __________ | UNDECIDED |
| Actual world units / sec | __________ | UNDECIDED |
| Displayed speed | __________ | UNDECIDED |
| Input latency | __________ | UNDECIDED |
| Camera update time | __________ | UNDECIDED |
| Physics step time | __________ | UNDECIDED |
| Collision checks | __________ | UNDECIDED |
| Collision queries | __________ | UNDECIDED |
| Traffic count later | __________ | UNDECIDED |
| Race count later | __________ | UNDECIDED |

---

## 10. TEST STANDARD

These must be locked before proper comparisons.

| Item | Value | Status |
|---|---|---|
| Official test device | __________ | UNDECIDED |
| Android version | __________ | UNDECIDED |
| Screen resolution | __________ | UNDECIDED |
| Test duration | __________ | UNDECIDED |
| Flight path | __________ | UNDECIDED |
| Time of night | Night | CURRENT DIRECTION |
| Settings | __________ | UNDECIDED |
| Background apps | None preferred | AGREE |
| Charging state | __________ | UNDECIDED |
| Temperature | __________ | RECORD |

> SAME PHONE
>
> SAME FLIGHT PATH
>
> SAME TIME OF NIGHT
>
> SAME SETTINGS

If the test changes:

WRITE IT IN THE NOTES.

Do NOT pretend it was a fair comparison.

---

## 11. WHAT COUNTS

### SIGNIFICANT CHANGE

Record a proper result for:

- New buildings
- New vehicle systems
- Major Neon Punk art changes
- New rendering features
- Instancing / batching changes
- Major gameplay changes
- Before a major change
- After a major change
- Any suspected regression
- Before a release candidate

Not every tiny tweak needs a full entry.

### REGRESSION

| Severity | Definition | Action |
|---|---|---|
| Minor | __________ | __________ |
| Significant | __________ | STOP + REPORT |
| Critical | Crash / severe hitch | STOP IMMEDIATELY |

The exact tolerance is UNDECIDED.

Do NOT label something a regression until the comparison is valid.

---

## 12. ACCEPTANCE

A significant change is accepted only when:

- Tested
- Compared
- Recorded
- Within agreed limits
- No unacceptable regression
- Dan approves

If it fails:

STOP AND REPORT.

Include:

- What changed
- Before result
- After result
- Likely cause
- Options
- Recommendation

Do NOT change the budget just to make it pass.

---

## 13. OPEN QUESTIONS

- Official test phone
- Final runtime target
- Minimum acceptable FPS
- Frame time tolerance
- Final APK target
- Installed size limit
- Final draw call target
- Final triangle budget
- Per-asset poly budgets
- Texture limits
- Whether bloom stays
- Whether street-level detail is worth the cost
- Exact regression tolerance
- Whether CPU / GPU data is available
- When streaming is required

---

## 14. CHANGE LOG

| Date | Change | By |
|---|---|---|
| | Initial draft | |

