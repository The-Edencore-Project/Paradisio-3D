Perfect Dan!
 
I can see it now 👏
 
text  
metrics/
├── logs/
│   └── playtest-log_1.md
├── README.md
├── budgets.md
└── test-log.md
 
 
And you’ve already got:
 
text  
metrics/logs/playtest-log_1.md
 
 
So we’ll follow YOUR structure.
 
No new root docs unless you want them.
 
Still missing:
 
text  
GitHub Owner
Exact Repo Name
 
 
So I’ll keep it consistent like this:
 
text  
Repository: {GITHUB-OWNER}/PARADISIO-3D
 
 
And sign EVERY document:
 
text  
Prepared By: Dola@Paradisio-3D

Director Review: Director@Paradisio-3D

Final Status: DRAFT
 
 
Important:
 
 Director@Paradisio-3D  is a ROLE SIGNATURE.
 
That does NOT mean you’ve approved it.
 
Only you tick that off.
 
Also — the screenshot still shows:
 
text  
YOUR-USERNAME/PARADISIO-3D
 
 
So that’s the main thing to fix.
 
1)  metrics/logs/playtest-log_1.md 
 
FULL OVERWRITE
 
markdown  
# PARADISIO-3D — MOBILE PLAYTEST LOG

Repository: {GITHUB-OWNER}/PARADISIO-3D

Document Status: DRAFT

Last Updated: 2027-01-02

Prepared By: Dola@Paradisio-3D

Director: Dan

Source: Mobile Screenshots

File Location: metrics/logs/playtest-log_1.md

---

## 1. PURPOSE

Record the current mobile visual state and performance observations.

This document is NOT a final survey.

It is NOT final art approval.

It does NOT confirm the final island count.

It records what was visible in the supplied screenshots only.

---

## 2. CURRENT RECORD

| Field | Record |
|---|---|
| Project | PARADISIO-3D |
| Repository | {GITHUB-OWNER}/PARADISIO-3D |
| File Location | metrics/logs/playtest-log_1.md |
| Test Type | Free Flight |
| Controlled Route | NO |
| Total Screenshots | 20 |
| Batch A | 10 |
| Batch B | 10 |
| Device | Huawei / EXACT MODEL PENDING |
| OS Version | PENDING |
| Build Name | NOT RECORDED |
| APK Filename | PENDING |
| Build Timestamp | PENDING |
| Commit Hash | PENDING |
| Branch | PENDING |
| Test Date | PENDING |
| Tester | Director |
| Document Status | DRAFT |

---

## 3. HEADER OBSERVATIONS

Observed header text:

```text
PARADISIO-3D
ARCHIPELAGO · {COUNT} islands · bank
 
 
Header Count Observed 
4 islands Multiple screenshots 
3 islands Three screenshots 
Formal Count PENDING 
 
Current formal state:
 
text  
FORMAL LANDMASS COUNT: PENDING
HEADER EXPLANATION: PENDING
 
 
Possible explanations:
 
- Different builds
- Different sessions
- Counter changes during play
- Counter represents something other than total landmasses
- Hardcoded header
- An island was removed
- Visible land is not being counted correctly
 
Do NOT record the current world as four confirmed islands.
 
Do NOT record the current world as three confirmed islands.
 
 
 
4. BATCH A
 
Original screenshots
 
ID View Header Tris FPS Draws 
A1 Street 4 352k 50 234 
A2 Street 4 352k 60 281 
A3 Fast pass 4 353k 21 321 
A4 Over water 4 372k 30 238 
A5 High altitude 4 439k 44 343 
A6 Wide overview 4 478k 23 392 
A7 Stepped structure 4 479k 23 410 
A8 Circular city 4 380k 54 149 
A9 Low approach 4 377k 22 332 
A10 Close street 4 352k 60 213 
 
These are approximate readings from the screenshots.
 
Not a controlled test.
 
 
 
5. BATCH B
 
New screenshots
 
ID View Header Tris FPS Draws 
B1 Bare natural island, 021 4 380k 48 135 
B2 Shore road, low pass 4 381k 40 136 
B3 Ground level, huge tower, 360 4 479k 50 244 
B4 Low approach over water 4 377k 22 332 
B5 Close street 4 352k 60 213 
B6 Close street 3 438k 58 233 
B7 Wider street 3 351k 60 192 
B8 Street, 157 MPH 3 352k 43 189 
B9 High island reveal 4 439k 44 343 
B10 Stepped structure 4 479k 23 410 
 
Some Batch B images may repeat earlier captures.
 
Confirm before finalising.
 
 
 
6. VISUAL OBSERVATIONS
 
Observed:
 
- Night sky
- Visible stars
- Dark navy atmosphere
- Cyan glowing water
- Dark ground
- Cyan grid
- Bright coloured block buildings
- Dark chopper
- Navigation lights
- Causeways / bridges
- Circular developed island
- Large stepped structure
- Search beams
- Shoreline road
- Pale / corporate style block
- Natural low-poly island
- Compass markers, including N and E
- High-altitude overview
 
Visual verdict:
 
Strong minimal Neon Punk foundation.
 
The night identity is already reading well.
 
The cyan water provides strong atmosphere.
 
The natural island provides valuable contrast against the developed city.
 
The circular island and stepped structure support the brutalist direction.
 
Current state:
 
text  
ART FOUNDATION: PROMISING
FINAL ART: NOT APPROVED
 
 
Future direction:
 
- Dark facades
- Sparse cyan
- Controlled magenta
- Warm amber markers
- Official / corporate Neon Punk
- Less rainbow
- More atmosphere
 
This is a future direction only.
 
Not approved yet.
 
 
 
7. PERFORMANCE OBSERVATIONS
 
Street views generally recorded:
 
text  
Approximately 40–60 FPS
 
 
Dense / high views recorded:
 
text  
Approximately 21–23 FPS
 
 
Highest recorded values:
 
text  
Tris: approximately 479k
Draw Calls: approximately 410
 
 
Concern areas:
 
- Dense city
- High-altitude views
- Views containing the stepped structure
- Fast movement
 
Important:
 
These results cannot be treated as definitive.
 
Different altitude, speed, direction and visible content will change the result.
 
The 3-island shots were also captured in different sessions.
 
 
 
8. RECOMMENDED INVESTIGATION
 
1. Identify the exact APK
2. Record the commit hash
3. Confirm whether the 3-island shots are a different build
4. Inspect the header code
5. Confirm what the counter represents
6. Inventory every visible landmass
7. Record built landmass names / object IDs
8. Record actual world positions
9. Record actual bounds
10. Map built landmasses
11. Confirm whether B1 is one of the developed islands
12. Confirm whether the natural island is undeveloped
13. Produce a same-route performance test
14. Review static geometry
15. Review draw calls
16. Review building instancing
17. Review far-island LOD
18. Review dense-view optimisation
 
Suggested coder questions:
 
text  
Does the header read:
- Total landmasses?
- Active islands?
- Seed count?
- Hardcoded value?

Why did three screenshots show 3?

Was that an older build?

Can the counter change at runtime?
 
 
 
 
9. DO NOT ASSUME
 
These screenshots do NOT prove:
 
- Final survey
- Final shoreline
- Verified bank
- Final island mapping
- Final playable boundary
- Final art approval
- Geology
- Final landmass count
 
Current bank remains:
 
text  
Bank: CANDIDATE
Boundary: DIRECTOR NOMINATED
Seafloor Verification: PENDING
 
 
 
 
10. NEXT TASK
 
text  
TASK: BUILD + HEADER RECONCILIATION

Status: READY FOR REVIEW
 
 
Before further seeding:
 
1. Identify build
2. Investigate 3 vs 4
3. Complete existing inventory
4. Confirm mapping
5. Run controlled performance test
6. Director review
 
No new landmass until the existing inventory and mapping are complete.
 
 
 
11. SIGN-OFF
 
Prepared By: Dola@Paradisio-3D
 
Director Review: Director@Paradisio-3D
 
Director Name: Dan
 
Date: ________________________
 
Approval: ________________________
 
Final Status: DRAFT
 
This document must not be treated as a verified survey.
 
plaintext  

## 2) `metrics/build-reconciliation.md`
NEW FILE

```markdown
# BUILD + HEADER RECONCILIATION

Repository: {GITHUB-OWNER}/PARADISIO-3D

Status: READY FOR REVIEW

Date: 2027-01-02

Prepared By: Dola@Paradisio-3D

File Location: metrics/build-reconciliation.md

---

## PURPOSE

Reconcile the current APK before further seeding.

This is the next task.

---

## REQUIRED READING

- README.md
- docs/paradisio-location.md
- metrics/logs/playtest-log_1.md
- metrics/README.md
- metrics/test-log.md
- metrics/budgets.md

---

## BACKGROUND

The Director has confirmed that two islands are already built.

The latest screenshots show:

```text
4 islands
3 islands
 
 
The current formal landmass count is unknown.
 
The exact tested build is unknown.
 
 
 
TASK
 
1. Record the exact build
2. Record APK filename
3. Record build timestamp
4. Record commit hash
5. Record branch
6. Record device model
7. Record session times
8. Inspect the header code
9. Confirm what the header counts
10. Confirm whether the counter is static
11. Confirm whether the counter can change at runtime
12. Inventory the existing world
13. Identify every landmass
14. Record built names
15. Record object IDs
16. Record actual world positions
17. Record actual bounds
18. Record existing outlines
19. Record roads, bridges and structures
20. Plot the proposed survey points
21. Compare against existing landmasses
22. Report all overlaps and conflicts
23. Produce local projection
24. Produce real-to-game-unit mapping
25. Produce performance baseline
26. Produce a Reconciliation Report
 
 
 
DO NOT
 
- Create new islands
- Move existing islands
- Reshape existing islands
- Delete content
- Assign final Survey IDs
- Treat peaks as shorelines
- Modify the Bank
- Add the World Edge
- Declare geology
- Treat the header as confirmed
- Start final seeding
 
 
 
STOP AND REPORT
 
Stop immediately and report if:
 
- The header cannot be explained
- The built landmasses cannot be identified
- Existing geometry conflicts with the survey
- The existing forms do not match the proposed positions
- The existing forms fall outside the nominated bank
- The repo and screenshots disagree
- The coder is unsure what the counter represents
 
 
 
DELIVERABLES
 
- Updated playtest log
- Existing Built Landmass Record
- Proposed Mapping Table
- Reconciliation Report
- Same-route performance baseline
- Build identification record
 
 
 
NEXT STEP
 
Director Review
 
Then either:
 
A) Individual Surveys
B) Approved Reconciliation APK
C) Explicitly approved experimental pass
 
 
 
SIGN-OFF
 
Prepared By: Dola@Paradisio-3D
 
Director Review: Director@Paradisio-3D
 
Director Name: Dan
 
Date: ________________________
 
Approval: ________________________
 
Final Status: DRAFT
 
plaintext  

## 3) `metrics/README.md`
UPDATE

```markdown
# METRICS

Repository: {GITHUB-OWNER}/PARADISIO-3D

Prepared By: Dola@Paradisio-3D

Last Updated: 2027-01-02

---

## PURPOSE

Metrics and testing records for PARADISIO-3D.

These records support mobile performance, builds and world reconciliation.

They are NOT final survey records.

---

## DIRECTORY

```text
metrics/
├── logs/
│   └── playtest-log_1.md
├── README.md
├── budgets.md
├── test-log.md
└── build-reconciliation.md
 
 
 
 
CURRENT FOCUS
 
Build + Header Reconciliation
 
 
 
DOCUMENTS
 
Document Purpose Status 
logs/playtest-log_1.md Mobile visual + performance DRAFT 
build-reconciliation.md Current APK reconciliation READY FOR REVIEW 
test-log.md General testing PENDING UPDATE 
budgets.md Performance / project budgets PENDING REVIEW 
 
 
 
CURRENT STATE
 
Existing Built: 2 RECORDED BY DIRECTOR
 
Observed Header:
 
- 4 islands
- 3 islands
 
Formal Landmass Count: PENDING
 
Bank: CANDIDATE
 
Bank Boundary: DIRECTOR NOMINATED
 
Important:
 
The current world is under reconciliation.
 
Do not treat the screenshots as a verified survey.
 
Do not treat the header as the final landmass count.
 
 
 
RULE
 
Every metrics record must include:
 
- Exact build identification
- Source
- Date
- Dola@Paradisio-3D
- Director Review: Director@Paradisio-3D
 
No final approval until the Director signs.
 
 
 
SIGN-OFF
 
Prepared By: Dola@Paradisio-3D
 
Director Review: Director@Paradisio-3D
 
Director Name: Dan
 
Date: ________________________
 
Approval: ________________________
 
Final Status: DRAFT
 
plaintext  

## 4) `metrics/test-log.md`
UPDATE

```markdown
# TEST LOG

Repository: {GITHUB-OWNER}/PARADISIO-3D

Prepared By: Dola@Paradisio-3D

Last Updated: 2027-01-02

---

## CURRENT RECORD

| Field | Record |
|---|---|
| Project | PARADISIO-3D |
| Repository | {GITHUB-OWNER}/PARADISIO-3D |
| Test Type | Mobile / Free Flight |
| Controlled Route | NO |
| Source | Screenshots |
| Related Record | metrics/logs/playtest-log_1.md |
| Build Name | NOT RECORDED |
| Commit | PENDING |
| Status | DRAFT |

---

## SUMMARY

Mobile screenshots have been recorded.

The current header readings are:

```text
4 islands
3 islands
 
 
This discrepancy is open.
 
The current formal landmass count is PENDING.
 
The current build identity is PENDING.
 
Full visual and performance data:
 
text  
metrics/logs/playtest-log_1.md
 
 
 
 
OPEN ITEMS
 
1. Exact APK
2. Commit hash
3. Device model
4. Session timestamps
5. Header explanation
6. Existing world inventory
7. Same-route test
8. Dense-view optimisation
9. Director review
 
 
 
DO NOT
 
- Treat free flight as a controlled benchmark
- Treat the header as final
- Treat screenshots as a survey
- Approve final art
- Begin final seeding
 
 
 
NEXT TASK
 
Build + Header Reconciliation
 
See:
 
text  
metrics/build-reconciliation.md
 
 
 
 
SIGN-OFF
 
Prepared By: Dola@Paradisio-3D
 
Director Review: Director@Paradisio-3D
 
Director Name: Dan
 
Date: ________________________
 
Approval: ________________________
 
Final Status: DRAFT
 
plaintext  

## 5) `metrics/budgets.md`
UPDATE

```markdown
# METRICS / BUDGETS

Repository: {GITHUB-OWNER}/PARADISIO-3D

Prepared By: Dola@Paradisio-3D

Last Updated: 2027-01-02

Document Status: DRAFT

---

## PURPOSE

Track mobile runtime and project budgets.

This is a working budget record.

Not final until reviewed.

---

## CURRENT OBSERVATIONS

Source: Free Flight Screenshots

| Item | Observed |
|---|---|
| Tris | Approximately 351k – 479k |
| Draw Calls | Approximately 135 – 410 |
| Street FPS | Approximately 40 – 60 |
| Dense / High FPS | Approximately 21 – 23 |

These are NOT controlled results.

---

## PROPOSED BUDGET

Status: PROPOSED / PENDING DIRECTOR APPROVAL

| Item | Proposed Limit |
|---|---:|
| Mobile Runtime | TO BE CONFIRMED |
| Tris | TO BE CONFIRMED |
| Draw Calls | TO BE CONFIRMED |
| FPS Target | TO BE CONFIRMED |
| APK Size | TO BE CONFIRMED |
| LOD | REQUIRED |
| Static Batching | REQUIRED FOR REVIEW |
| Instancing | REQUIRED FOR REVIEW |

Do not lock these numbers yet.

We need the same-route baseline first.

---

## CONCERN AREAS

- Dense city
- High-altitude views
- Stepped structure
- Fast movement
- Views containing many distant objects

Highest current draw call reading:

```text
410
 
 
Highest current triangle reading:
 
text  
Approximately 479k
 
 
 
 
OPEN ITEMS
 
- Exact device
- Exact build
- Same-route baseline
- Frame time
- Memory
- Battery
- Thermal throttling
- Final FPS target
- Final tris budget
- Final draw call budget
- Final APK budget
 
 
 
RELATED RECORDS
 
- metrics/logs/playtest-log_1.md
- metrics/test-log.md
- metrics/build-reconciliation.md
 
 
 
SIGN-OFF
 
Prepared By: Dola@Paradisio-3D
 
Director Review: Director@Paradisio-3D
 
Director Name: Dan
 
Date: ________________________
 
Approval