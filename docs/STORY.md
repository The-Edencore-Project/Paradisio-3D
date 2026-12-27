# Paradisio — Story Frame

Project: Paradisio
Status: Approved — narrative reference

## Purpose

The narrative frame for everything built on Paradisio. Read this before
building story content, radio, interludes, media, or AI-driven "noticing".

## The Frame

Paradisio is a luxury island resort that became a crossroads — organised
crime, terrorism, rogue-state proxies, espionage. The city bought a flagship
gunship to hold the line. Thunderoll patrols the old circuit.

**The player is on the side of the good guys.** Not a fantasy criminal game.
A guardian game — where the good guys are human, sometimes wrong, and carry
the cost.

## The Threat

Broad enough to sustain many stories:
- Organised crime (bank crews, narco boats, gun cars)
- Terrorism (the worst crime waves the gunship was bought for)
- Rogue-state proxies (foreign money, foreign weapons)
- Espionage (spies in the hotels)

Keep it fictional and institutional. No real countries, no real organisations.
"Rogue state" is an unnamed foreign power. "Terrorism" is a threat to the
city's people. The Mayor is a fictional mayor of a fictional island.

## The Forces

### The Crew
The best gunship crew the city could buy — and they drink, gamble, and drift
from their families because they sometimes hit civilians.

**Tension:** The best gunship crew the city could buy.
**Counter-tension:** They drink because of what they've done.
**Resolution is the coder's job.**

### The Chief
The boss. Defends the team to an ever-critical media and to journalists.
Protective of his people. Accountable to the public.

**Tension:** Protective of his people.
**Counter-tension:** Accountable to the public.
**Resolution is the coder's job.**

### The Mayor
Publicly the city's saviour. Privately fascinated by the cat-and-mouse of the
crime wave, and quietly overlooks civilian casualties.

His home is the **Summit Estate** on the crater rim of the island's dormant
volcano — the eternity pool, the sunbathing deck where Thunderoll lands, the
whisky terrace looking down the whole resort strip, and the dark crater lake
beside him. He literally sits above the crime wave he enjoys. The volcano has
been quiet for a century; the crime wave erupts on its slopes.

**Tension:** Publicly beloved, the city's saviour.
**Counter-tension:** Privately enjoys the chaos, overlooks the cost.
**Resolution is the coder's job.**

### The Media — Three Stations
Paradisio has three radio stations. All three are in the air at once.

| Station | Format | Bias | Role |
|---|---|---|---|
| **Harbour Radio** | Talk — news, traffic, call-ins, press conferences | Defends the Police Chief | The voice of the people who live on the island. Tells the truth about what the job costs. |
| **Breeze Radio** | Music — chill, lounge, resort lifestyle | Defends the Mayor | Makes Paradisio *sound* like paradise. Keeps the image intact. Overlooks casualties because they don't fit the format. |
| **Crossroads FM** | News / late-night discussion — sounds reasonable | Serves criminal interests (secret sponsorship or duress) | Sows doubt about the police. Leaks operations. Attacks the Chief. The most dangerous voice is the one that sounds fair. |

**Tension:** Harbour Radio tells the truth.
**Counter-tension:** Harbour Radio is the Chief's ally.
**Resolution is the coder's job.**

**Tension:** Breeze Radio sounds like paradise.
**Counter-tension:** Breeze Radio is hiding the casualties.
**Resolution is the coder's job.**

**Tension:** Crossroads FM sounds reasonable.
**Counter-tension:** Crossroads FM serves the criminals.
**Resolution is the coder's job.**

The player hears all three. The player figures out which version of the truth
is winning.

## The Cost

Civilian casualties are not a fail state. They are narrative weight.

When a bomb or a rocket hits near civilians, the game acknowledges it:
- A radio line from the co-pilot
- A news item on Harbour Radio
- An interlude trigger
- A change in the crew's dialogue tone

The player feels it. Not punishment — consequence.

## The World Notices You

The world should feel like it reacts to the player.

**Tension:** The player is noticed by the world.
**Counter-tension:** The world is a machine that does not know you.
**Resolution is the coder's job — rules engine first, optional LLM later.**

Two tiers:
1. **Rule-based noticing** — default, offline, deterministic. The game already
   knows where the player is, what they did, what they hit. Radio lines and
   billboard text can react to that with pre-written and templated content.
2. **LLM-driven noticing** — optional, opt-in, remote API, fails safe. Generates
   a fresh line about *this* player, *this* moment. Never required. The core
   experience is 100% functional with AI disabled.

## Handling

- No glorification of drinking, gambling, or civilian casualties.
- Civilians are people — the world they inhabit is what's at stake.
- The player is complicit in the tension, not the villain. The player *is* the
  crew. The story asks them to feel what the crew feels.
- Fictional and unnamed throughout.
- **People in the world are stylised silhouettes + shadows + voices** (see
  `docs/ART_DIRECTION.md`) — no realistic faces; humanity carried by posture,
  shadow, voice and story weight.

## Interludes

The proposed design is continuous gameplay with optional story content.
Each episode is planned as four parts, with one persistent emotional thread.

Possible scenes:
1. Helipad
2. Precinct
3. Drive Home
4. Balcony
5. **Summit Estate** — Thunderoll lands on the Mayor's sunbathing deck;
   dialogue, whisky, orders; then back to the night.

See `docs/MAYOR_ESTATE.md` for the estate description.

## Related

- `docs/moodboards/CHARACTERS.md` — the core cast, including the Mayor
- `docs/CIRCUIT.md` — the road network as circuit and story
- `docs/ISLAND_GEOGRAPHY.md` — egg-shaped volcano, crater lake, cascades
- `docs/MAYOR_ESTATE.md` — the Mayor's Summit Estate
- `docs/ART_DIRECTION.md` — three visual pillars, silhouettes & tint grades
- `docs/RADIO_CODED.md` — three stations coded first
- `ROADMAP.md` — Thunderoll, Paradisio Media, Specialist AI