## Thunderoll

Thunderoll is Part One.

A police gunship crew faces an overwhelming crime wave across Paradisio.

The story includes:

- Bank robberies
- Narco boats
- Street crime
- Dangerous pursuits
- Police accountability
- Family and relationship pressure
- The personal cost of the job

The crew consists of two ex-military gunship crew members. Their home lives
form an important part of the story.

**The threat is not one cartel — it's an ecosystem:** organised crime,
terrorism, rogue-state proxies and espionage, all using Paradisio as a
crossroads. The crew's job is to hold the line for the people who live there.
The player is on the side of the good guys — and the good guys are human,
sometimes wrong, and carry the cost.

**The psychological arc:**

- The crew end up with psychological problems — drinking, gambling — because
  they sometimes hit civilians.
- The Chief defends the team to an ever-critical media and to journalists.
- The Mayor secretly enjoys the cat-and-mouse of the crime wave and quietly
  overlooks civilian casualties.
- These pressures and forces contain psychological issues for everyone
  concerned.

See `docs/STORY.md` for the full frame.

## Paradisio Media — Three Stations

Paradisio has three radio stations. All three are in the air at once. They are
the media war made audible.

| Station | Format | Bias | Role |
|---|---|---|---|
| **Harbour Radio** | Talk — news, traffic, call-ins, press conferences | Defends the Police Chief | The voice of the people who live on the island. Tells the truth about what the job costs. |
| **Breeze Radio** | Music — chill, lounge, resort lifestyle | Defends the Mayor | Makes Paradisio *sound* like paradise. Keeps the image intact. |
| **Crossroads FM** | News / late-night discussion — sounds reasonable | Serves criminal interests (secret sponsorship or duress) | Sows doubt about the police. Leaks operations. Attacks the Chief. |

A third station name was considered and Crossroads FM chosen — the name ties to
the island's identity as the world's crossroads, and the irony is that the
station named for the crossroads is the one serving the people who use it for
crime.

Each station has the same three-phase concept:

### Phase 1 — Pre-written, event-driven broadcasts

- Define the station identity
- Write initial lines
- Create event triggers
- Add simple radio UI
- Test frequency and interruption

### Phase 2 — Dynamic rules

- Select approved topics based on game state
- Use templates and approved details
- Keep the game as the source of truth

### Phase 3 — Optional specialist assistance

- Research whether a suitable model can assist
- Require testing, content controls and approval
- Keep the feature optional

Harbour Radio should add atmosphere without overpowering the gameplay or
revealing major story information.

## Specialist AI

Paradisio may investigate small, specialist AI components for specific tasks.

The focus is narrow, task-based assistance rather than a general-purpose AI
running the city.

**Two tiers of "the world notices you":**

1. **Rule-based noticing** — default, offline, deterministic. The game already
   knows where the player is, what they did, what they hit. Radio lines and
   billboard text react to that with pre-written and templated content.
2. **LLM-driven noticing** — optional, opt-in, remote API, fails safe. Generates
   a fresh line about *this* player, *this* moment. Never required.

**Tension:** The player is noticed by the world.
**Counter-tension:** The world is a machine that does not know you.
**Resolution is the coder's job — rules engine first, optional LLM later.**

### The Hard Rule

**Static assets stay local. Runtime AI is optional, async, and fails safe.**

- Static assets (Three.js, JSON, textures) never come from an external URL.
  The Thunderoll freeze was a CDN `document.write`; that rule stands forever.
- Runtime AI calls are opt-in, asynchronous, and never block the render loop.
- If there is no network, no API key, or the call fails, the game falls back to
  pre-written lines and keeps running identically.
- The core experience must remain fully functional without AI.

### Realistic Today

- **Remote inference API** (including Hugging Face Inference API) is the
  realistic path today.
- **Local on-device LLMs** in a mobile WebView are not practical today — model
  size, WebGPU availability on Android, APK budget. A future possibility as
  phones get more capable, not a current feature.

### Privacy and Safety

- Opt-in only.
- Minimal game state sent — no personal data.
- Content filtering and a whitelist of approved topics.
- The game remains the source of truth.

Possible research areas include:

- Harbour Radio / station event selection
- Traffic or atmosphere generation
- NPC behaviour
- Route planning
- Accessibility support
- Local content assistance
- Animation or audio support

Each use case requires separate research, testing and approval.

Possible research area: compatible specialist models from the Hugging Face
ecosystem. No model integration is committed at this stage.

Any AI features would be optional and subject to:

- Device compatibility
- Performance
- Privacy
- Cost
- Licensing
- Content safety
- Reliability

## Tensions Convention

The docs hold contradictions on purpose. Do not flatten to one.

Format:

> **Tension:** [Statement A].
> **Counter-tension:** [Statement B].
> **Resolution is the coder's job — do not flatten to one.**

This is not "two options to pick from" — it is "both are true, find the best
synthesis." The resolution is where the design happens.

Known tensions live in:

- `docs/CIRCUIT.md` — luxury resort vs dangerous crossroads; racing heritage vs
  chase route; wide boulevards vs narrow service lanes
- `docs/STORY.md` — good guys vs good guys who hit civilians; public saviour vs
  private chaos; truth vs loyalty; reasonable voice vs criminal voice;
  noticed vs machine
- `docs/moodboards/CHARACTERS.md` — the crew's cost, the Chief's two
  accountabilities, the Mayor's public/private split, low-poly vs realism
- `ROADMAP.md` — one island many lives vs Thunderoll focus; open universe vs
  don't over-expand; core works without AI vs the world notices you

## Future Experiences

The long-term vision may expand Paradisio into a collection of stories and
experiences.

Possible ideas include:

- Reef Racer — an underwater racing concept
- Other stories involving residents of Paradisio
- Criminal-side narratives
- Additional community or family stories

Because the island is a crossroads, future stories can draw from any of these
threads — a spy thriller, a terrorism plot, a political corruption story —
without changing the world. The player remains on the side of the good guys in
every mode.

These are currently conceptual. They are not included in the initial build
unless approved and scheduled.