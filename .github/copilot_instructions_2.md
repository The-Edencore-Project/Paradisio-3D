PARADISIO-3D CODE RECYCLING AUDIT

Perform a systematic repository audit to
identify opportunities for code reuse.

Inspect existing source files, modules,
dependencies and configuration.

Identify:

1. Duplicate functions.
2. Repeated gameplay logic.
3. Similar world-generation routines.
4. Reusable animation components.
5. Shared vehicle behaviour.
6. Repeated event-handling logic.
7. AI systems that could share utilities.
8. Seed components suitable for reuse.
9. Unnecessary code duplication.
10. Opportunities for safe modularisation.

For every finding, report:

- Files involved.
- Existing functionality.
- Proposed reusable component.
- Expected benefit.
- Dependencies and risks.
- Tests required.

Rank findings by practical benefit,
implementation risk and relevance
to current development.

Do not modify code during the audit.

Do not assume undocumented systems exist.

Preserve the World Foundation,
flight functionality and APK build pipeline.

Recommend the single best improvement
to implement first.

Follow Controlled Organic Development.
 
Keep the first prompt as permanent instructions. Use the second when you want a dedicated audit.
The distinction matters because you don't want GC attempting a complete repository refactor every time you ask it to add a streetlight!
The main writing change is separating continuous reuse awareness from deliberate, comprehensive auditing. That gives your future lead coder useful guidance without encouraging unnecessary changes.
And here's the principle I'd carry forward:
Paradisio should accumulate capabilities, not accumulate duplicate code. 🌴♻️🙏

## Permanent Development Workflow

Paradisio uses direct-to-APK development.

1. Inspect existing code before editing.
2. Preserve working functionality.
3. Make and test changes.
4. Commit directly to main.
5. Push to GitHub.
6. Verify the APK build succeeds.
7. Report the APK artifact.

Do not leave completed changes in
temporary clones or uncommitted files.

Avoid unnecessary branches and PRs.

Preserve previous code through Git history.

Never discard unfinished work.

Follow Controlled Organic Development.

Finish every coding task with 4 clear lines

COMMIT: <SHA>
BRANCH: main
APK BUILD: <run number and status>
ARTIFACT: <download name>

