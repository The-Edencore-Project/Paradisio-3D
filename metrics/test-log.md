# METRICS TEST LOG

**Project:** PARADISIO-3D
**Status:** DRAFT
**Owner:** Dan
**Last updated:** ____________

---

## 1. PURPOSE

This is the actual record.

It goes with:

- `metrics/README.md`
- `metrics/budgets.md`

The README explains the system.

Budgets hold the limits.

THIS file holds what actually happened.

One row per meaningful test.

Do NOT fill this in from memory.

Only record results from an actual test.

---

## 2. WHEN TO ADD AN ENTRY

Add a new entry for:

- Baseline confirmation
- New buildings
- New vehicle systems
- Major Neon Punk art changes
- New rendering features
- Instancing / batching changes
- Major gameplay changes
- Before a major change
- After a major change
- Suspected regression
- Release candidate

Not every tiny tweak needs an entry.

If you do add one, keep the notes honest.

---

## 3. QUICK TABLE

| # | Date | Build | Commit | Device | Test | APK | Tris | Draws | Avg FPS | Avg ms | Worst ms | Notes | Regression? | Approved? |
|---|---|---|---|---|---|---:|---:|---:|---:|---:|---|---|---|
| 1 | | | | | | | | | | | | | | |
| 2 | | | | | | | | | | | | | | |

This table is for a quick overview only.

Full details go in the individual entries below.

If the table gets too wide, simplify it.

KISS.

---

## 4. TEST ENTRY TEMPLATE

Copy this for each test.

### TEST #____

**Date:** ____________

**Recorded by:** ____________

**Branch:** ____________

**Build / Version:** ____________

**Git Commit:** ____________

**Status:** BASELINE / BEFORE / AFTER / INVESTIGATION / RELEASE

---

### TEST DETAILS

**Device:** ____________

**Android Version:** ____________

**Screen Resolution:** ____________

**Pixel Ratio:** ____________

**Time of Night:** Night / Other

**Location:** ____________

**Flight Path:** ____________

**Test Duration:** ____________

**Approx Altitude:** ____________

**Chopper Moving:** YES / NO

**Chopper Speed:** ____________

**Settings:** ____________

**Bloom:** ON / OFF

**Background Apps:** ____________

**Charging:** YES / NO

**Device Temperature:** ____________

---

### PACKAGE

**APK Size:** ____________

**Installed Size:** ____________

**JS Size:** ____________

**Asset Size:** ____________

**Other Notes:** ____________

---

### RENDERING

**Triangles:** ____________

**Vertices:** ____________

**Draw Calls:** ____________

**Shadow Draw Calls:** ____________

**Visible Objects:** ____________

**Meshes:** ____________

**Instances:** ____________

**Active Lights:** ____________

**Shadow Casters:** ____________

**Overdraw:** ____________

**Texture Memory:** ____________

**Materials:** ____________

**Shader Programs:** ____________

---

### RUNTIME

**Avg FPS:** ____________

**Avg Frame Time:** ____________ ms

**95th Frame Time:** ____________ ms

**Worst Frame Time:** ____________ ms

**Longest Hitch:** ____________

**CPU Time:** ____________

**GPU Time:** ____________

**Main Thread:** ____________

**Render Thread:** ____________

**Chopper Update Time:** ____________

**Input Latency:** ____________

---

### MEMORY

**Total App Memory:** ____________

**Native:** ____________

**JS Heap:** ____________

**Peak Memory:** ____________

**GPU Memory:** ____________

**Geometry Memory:** ____________

**Texture Memory:** ____________

**GC Events:** ____________

**GC Time:** ____________

**Memory After 5 Min:** ____________

**Memory After 10 Min:** ____________

**Memory Growth:** ____________

---

### WORLD

**Islands:** ____________

**Buildings:** ____________

**Windows:** ____________

**Beacons:** ____________

**Roads:** ____________

**Colliders:** ____________

**Street Furniture:** ____________

**Loaded Chunks:** ____________

---

### POST FX

**Bloom:** ON / OFF

**Bloom Resolution:** ____________

**Bloom Strength:** ____________

**Render Target Size:** ____________

**Post FX Frame Cost:** ____________

**Other FX:** ____________

---

### WHAT CHANGED

1.
2.
3.

---

### OBSERVATIONS

- What looked good:
- What felt wrong:
- Tower slowdown:
- Chopper handling:
- Any visual issues:
- Any crashes:
- Anything unusual:

---

### COMPARISON

**Compared To:** Test #____

**Same Device:** YES / NO

**Same Flight Path:** YES / NO

**Same Settings:** YES / NO

**Same Conditions:** YES / NO

**If NO, Explain:** ____________

**Result:** IMPROVED / SAME / WORSE / UNCLEAR

**Regression:** YES / NO / UNKNOWN

**Severity:** NONE / MINOR / SIGNIFICANT / CRITICAL

---

### CONCLUSION

**Within Budget:** YES / NO / UNKNOWN

**Facts:**

-

**Likely Cause:**

-

**Options:**

1.
2.
3.

**Recommendation:**

-

**Action Required:** NONE / INVESTIGATE / FIX / ROLLBACK

**Approved:** YES / NO

**Approved By:** ____________

**Follow-up Test #:** ____________

---

## 5. HISTORICAL NOTES

These are NOT official results.

They are only remembered readings.

They still need proper confirmation.

| Item | Reading | Source | Status |
|---|---:|---|---|
| Tris | ~471k | Earlier play | UNCONFIRMED |
| FPS | 50 | Earlier play | UNCONFIRMED |
| Draws | 187 | Earlier play | UNCONFIRMED |
| Tris | ~438k | Earlier play | UNCONFIRMED |
| FPS | 42 | Earlier play | UNCONFIRMED |
| Draws | 179 | Earlier play | UNCONFIRMED |

Do NOT compare these directly to a new test.

Not until the test conditions are known.

---

## 6. RULES

- One entry per meaningful test
- Record the commit
- Record the device
- Never guess
- Mark unknown values as UNKNOWN
- If the test was not fair, say so
- A regression is only a regression after a valid comparison
- If it fails: STOP AND REPORT
- Do NOT edit an old result to make it look better
- If a correction is needed, add a note
- Approved only by Dan or the agreed owner

> HUD = quick check
>
> Test Log = the record

---

## 7. OPEN QUESTIONS

- Official test device
- Standard flight path
- Test duration
- Whether CPU / GPU data is available
- What counts as a significant change
- What counts as a significant regression
- Whether the quick table stays in the final version

---

## 8. CHANGE LOG

| Date | Change | By |
|---|---|---|
| | Initial draft | |

