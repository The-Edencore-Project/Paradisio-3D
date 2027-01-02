Exactly Dan!
 
That’s the right call.
 
More info for the lead coder beats a perfect-looking empty repo.
 
We just need to label it clearly so nobody mistakes it for a finished spec.
 
You’ve now got:
 
text  
metrics/
├── logs/
│   ├── mobile_playtest_log.md
│   ├── playtest-log_1.md
│   └── playtest_1_overview.md
├── README.md
├── budgets.md
└── test-log.md
 
 
So we’ll treat all three logs as valid.
 
No deleting anything.
 
We’ll just define:
 
-  mobile_playtest_log.md  = FULL detailed record
-  playtest-log_1.md  = ORIGINAL / duplicate record
-  playtest_1_overview.md  = SHORT overview
 
And mark the whole thing as:
 
text  
INFORMAL WORKING MATERIAL
NOT A FINAL SPEC
 
 
That’s perfect for now.
 
1)  metrics/logs/playtest_1_overview.md 
 
FULL FILE
 
markdown  
# PARADISIO-3D — PLAYTEST 1 OVERVIEW

Repository: {GITHUB-OWNER}/PARADISIO-3D

Document Status: DRAFT / INFORMAL

Last Updated: 2027-01-02

Prepared By: Dola@Paradisio-3D

Director: Dan

File Location: metrics/logs/playtest_1_overview.md

Related Records:
- metrics/logs/mobile_playtest_log.md
- metrics/logs/playtest-log_1.md

---

## PURPOSE

Short overview for the lead coder.

This is informal working information.

It is NOT a final specification.

It is NOT final art approval.

It does NOT confirm the final landmass count.

---

## CURRENT SITUATION

Mobile screenshots have been added to the repository.

The screenshots show:

- Night sky
- Cyan glowing water
- Dark grid ground
- Bright coloured block buildings
- Natural low-poly island
- Shoreline road
- Pale corporate-style block
- Dark chopper
- Causeways
- Circular developed island
- Stepped brutalist structure
- Compass markers
- High-altitude overview

Visual verdict:

Strong minimal Neon Punk foundation.

The natural island provides valuable contrast.

This is promising, but NOT final art.

---

## HEADER FINDING

Observed:

```text
4 islands
3 islands
 
 
Formal Landmass Count: PENDING
 
Header Explanation: PENDING
 
This must be investigated before final seeding.
 
Do NOT assume the current world contains four confirmed landmasses.
 
Do NOT assume it contains three confirmed landmasses.
 
 
 
PERFORMANCE SUMMARY
 
Source: Free Flight
 
Item Observed 
Tris Approximately 351k – 479k 
Draw Calls Approximately 135 – 410 
Street FPS Approximately 40 – 60 
Dense / High FPS Approximately 21 – 23 
 
These are NOT controlled results.
 
Different altitude, speed, direction and visible content affect the readings.
 
Main concern:
 
- Dense city
- High-altitude views
- Stepped structure
- Fast movement
 
 
 
CURRENT RECORD
 
Field Record 
Project PARADISIO-3D 
Test Type Free Flight 
Controlled Route NO 
Total Screenshots 20 
Batch A 10 
Batch B 10 
Device PENDING 
Build Name NOT RECORDED 
APK Filename PENDING 
Commit Hash PENDING 
Branch PENDING 
Test Date PENDING 
Tester Director 
 
 
 
OPEN ITEMS
 
1. Exact build identification
2. APK filename
3. Build timestamp
4. Commit hash
5. Device model
6. Session timestamps
7. Header explanation
8. Existing world inventory
9. Built object IDs
10. Actual world positions
11. Actual bounds
12. Mapping of existing landmasses
13. Same-route performance test
14. Dense-view optimisation
15. Director review
 
 
 
NEXT TASK
 
BUILD + HEADER RECONCILIATION
 
Status: READY FOR REVIEW
 
Before further seeding:
 
1. Identify build
2. Investigate 3 vs 4
3. Complete existing inventory
4. Confirm mapping
5. Run controlled performance test
6. Director review
 
No new landmass until the existing inventory and mapping are complete.
 
 
 
DO NOT ASSUME
 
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
 
 
 
 
RECORD NOTE
 
The repository currently contains multiple playtest files.
 
They may overlap.
 
That is acceptable at this stage.
 
The lead coder should read:
 
1. This overview
2. mobile_playtest_log.md
3. playtest-log_1.md
4. metrics/README.md
 
Then report conflicts.
 
Do NOT delete or rewrite the original records without Director approval.
 
 
 
SIGN-OFF
 
Prepared By: Dola@Paradisio-3D
 
Director Review: Director@Paradisio-3D
 
Director Name: Dan
 
Date: ________________________
 
Approval: ________________________
 
Final Status: DRAFT / INFORMAL
 
This document must not be treated as a verified survey.
 
plaintext  

## 2) `metrics/logs/mobile_playtest_log.md`
FULL FILE

This becomes the **main detailed record**.

```markdown
# PARADISIO-3D — MOBILE PLAYTEST LOG

Repository: {GITHUB-OWNER}/PARADISIO-3D

Document Status: DRAFT / INFORMAL

Last Updated: 2027-01-02

Prepared By: Dola@Paradisio-3D

Director: Dan

File Location: metrics/logs/mobile_playtest_log.md

Related Records:
- metrics/logs/playtest-log_1.md
- metrics/logs/playtest_1_overview.md

---

## 1. PURPOSE

Record the current mobile visual state and performance observations.

This document is NOT a final survey.

It is NOT final art approval.

It does NOT confirm the final island count.

It records what was visible in the supplied screenshots only.

The repository currently contains overlapping records.

This file is intended as the main detailed working record.

---

## 2. CURRENT RECORD

| Field | Record |
|---|---|
| Project | PARADISIO-3D |
| Repository | {GITHUB-OWNER}/PARADISIO-3D |
| File Location | metrics/logs/mobile_playtest_log.md |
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
| Document Status | DRAFT / INFORMAL |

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
 
 
 
11. RECORD NOTE
 
The repository currently contains:
 
- mobile_playtest_log.md
- playtest-log_1.md
- playtest_1_overview.md
 
These records may overlap.
 
This file is intended as the main detailed working record.
 
However, it does NOT supersede the original records unless the Director approves that change.
 
Report any conflicts to the Director.
 
 
 
12. SIGN-OFF
 
Prepared By: Dola@Paradisio-3D
 
Director Review: Director@Paradisio-3D
 
Director Name: Dan
 
Date: ________________________
 
Approval: ________________________
 
Final Status: DRAFT / INFORMAL
 
This document must not be treated as a verified survey.
 
plaintext  

## 3) `metrics/logs/playtest-log_1.md`
ADD THIS AT THE TOP

Keep the rest of the file exactly as it is.

```markdown
# PARADISIO-3D — MOBILE PLAYTEST LOG

Repository: {GITHUB-OWNER}/PARADISIO-3D

Document Status: DRAFT / INFORMAL

Last Updated: 2027-01-02

Prepared By: Dola@Paradisio-3D

Director: Dan

File Location: metrics/logs/playtest-log_1.md

Related Records:
- metrics/logs/mobile_playtest_log.md
- metrics/logs/playtest_1_overview.md

> RECORD NOTE
>
> This file is an original working record.
>
> It may overlap with mobile_playtest_log.md.
>
> It is NOT a final specification.
>
> The detailed working record is currently:
> metrics/logs/mobile_playtest_log.md
>
> This does NOT replace or supersede this file unless approved by the Director.
 
 
Then keep the existing content underneath.
 
And change the old header line:
 
text  
Repository: YOUR-USERNAME/PARADISIO-3D
 
 
to:
 
text  
Repository: {GITHUB-OWNER}/PARADISIO-3D
 
 
Then at the very bottom add:
 
markdown  
---

## SIGN-OFF

Prepared By: Dola@Paradisio-3D

Director Review: Director@Paradisio-3D

Director Name: Dan

Date: ________________________

Approval: ________________________

Final Status: DRAFT / INFORMAL
 
 
If there’s already a sign-off, don’t duplicate it.
 
Just replace it.
 
4)  metrics/README.md 
 
FULL FILE
 
markdown  
# METRICS

Repository: {GITHUB-OWNER}/PARADISIO-3D

Prepared By: Dola@Paradisio-3D

Last Updated: 2027-01-02

---

## PURPOSE

Metrics and testing records for PARADISIO-3D.

These records support mobile performance, builds and world reconciliation.

They are informal working material.

They are NOT final survey records.

---

## DIRECTORY

```text
metrics/
├── logs/
│   ├── mobile_playtest_log.md
│   ├── playtest-log_1.md
│   └── playtest_1_overview.md
├── README.md
├── budgets.md
└── test-log.md
 
 
 
 
CURRENT FOCUS
 
Build + Header Reconciliation
 
 
 
DOCUMENTS
 
Document Purpose Status 
logs/mobile_playtest_log.md Main detailed working record DRAFT / INFORMAL 
logs/playtest-log_1.md Original working record DRAFT / INFORMAL 
logs/playtest_1_overview.md Short overview DRAFT / INFORMAL 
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
 
The repository may currently contain overlapping records.
 
That is acceptable while the project is being assembled.
 
The lead coder should report any conflicts.
 
 
 
RULES
 
Every metrics record must include:
 
- Exact build identification
- Source
- Date
- Prepared By: Dola@Paradisio-3D
- Director Review: Director@Paradisio-3D
 
No final approval until the Director signs.
 
Do not delete original records without approval.
 
Do not rewrite history.
 
If records conflict, log the conflict.
 
 
 
SIGN-OFF
 
Prepared By: Dola@Paradisio-3D
 
Director Review: Director