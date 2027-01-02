# Paradisio-3D

## Persistent Digital Destination

Date: 2027-01-02
Author: Director
Contributor: Dola
Status: DRAFT / DISCUSSION
Repo: Paradisio-3D

> This document records the current high-level vision.
>
> It is NOT an approved design.
>
> It is NOT an implementation plan.
>
> Nothing in this document has been authorised for build.

---

## 1. Core idea

The Director’s emerging concept is:

> A persistent digital place.

Like Paris, New York or The Bahamas — but digital.

The archipelago would function as a destination, rather than only a scenic sandbox.

The proposed north-star idea is:

> 1 million devices

Not:

> 1 million concurrent players

The Director also suggested:

> 1 million visitors per year

That remains a possible target and has not been defined.

The archipelago itself remains the primary feature.

The volcano, Neon City, the concentric structure and the temple should remain central to the identity.

---

## 2. Director’s statements

> "The archipelago will become a tourist hot-spot for real players"

> "But I don't want to have instances except for games.. Like pool or darts in a bar"

> "So let's imagine 1 million people download Paradisio-3D"

> "They can visit as tourists or actually book a hotel room"

> "I guess will need instsncing.. But only one room can be booked at a time"

> "Obviously a mobile offline game cannot allow lots of players to interact or can it"

> "Or leave phone and written messages.. Postal service is nice and slow in game rather than real time talking"

> "Basically, Im treating the archipelago as a real tourist hub"

> "A persistent digital place.. Like Paris or New York or The Bahamas are persitant but a digital version. Not 1 million players at once but 1 million visitors per year. That's the idea."

> "I'm thinking 1 million devices... Talk to each other.. But slowly. No need for servers... That's how players communicate by letter or voicemail... An analogue world inside a digital world"

> "A family or group of friends can use bluetooth"

> "Strangers can leave messages in game that send by Bluetooth or WiFi.. Data hopping around the world.. Slowly"

> "But if a room in a hotel is occupied and tied to a phone address. Then another person could send a Bluetooth message.. Wrapped, which hops around the world only to be read by the intended recipient"

---

## 3. Working interpretation

The current interpretation is:

Paradisio is the constant.

It is a quiet, dreamlike digital destination.

Visitors arrive.

They explore the sea, the volcano, Neon City and the landmarks.

Some may simply sightsee.

A smaller number may stay.

They book a hotel room.

The destination continues.

Other people come and go.

The feeling of life may come from traces rather than crowds:

- Postcards
- Letters
- Guest-book entries
- Voicemail
- Faded notes
- Photographs
- Messages left behind

The proposed social identity is:

> An analogue world inside a digital world.

This is a creative phrase, not yet a formal specification.

---

## 4. Proposed experience

Possible visitor journey:

1. Arrive at the archipelago
2. See the night, sea and landmarks
3. Explore
4. Take in the atmosphere
5. Visit Neon City
6. Stop at the bar
7. Discover a postcard or note
8. Possibly book a room
9. Leave
10. Return later

The main experience may simply be:

> Being there.

This still needs discussion.

It has not yet been decided whether Paradisio will remain primarily a game, an experience, or a hybrid.

---

## 5. Destination model

The current model is:

- The archipelago is the destination
- Tourists visit
- Some guests stay
- The world remains the hero
- Visitors leave traces
- Communication is slow
- The destination should not be overwhelmed by social features

There are currently two possible interpretations:

### A. Fixed destination

Everyone experiences the same core archipelago.

The landmarks remain unchanged.

The feeling of connection comes from messages and traces.

This appears to be the current preference, but it is not confirmed.

### B. Shared destination

The world is genuinely persistent.

Other people’s changes remain.

Hotel occupancy is shared.

The destination continues even while the player is away.

This would be the larger project and would introduce substantial technical and social complexity.

---

## 6. Hotel concept

Current idea:

- A physical hotel exists within the destination
- A visitor can book a room
- A room is occupied by one guest at a time
- The hotel may become the destination’s postal anchor
- A message could be addressed to the current guest

Possible model:

> Room 7 — Current Guest

Rather than permanently:

> Room 7 — Person

Because guests check out.

The current suggestion is that occupancy could be tied to a phone or device.

This is only an idea.

A device is not necessarily a reliable permanent identity.

A cleaner future model may be:

- Booking
- Stay
- Guest account
- Encryption key
- Optional device association

The hotel may hold:

- Current occupancy
- Incoming mail
- Guest messages
- Guest-book records

This has not been confirmed.

It is also unknown whether the hotel is:

- A new building
- Part of Neon City
- Near the temple
- Somewhere else entirely

---

## 7. Communication concept

### Close circle

Possible use:

- Family
- Close friends
- Physically nearby
- Bluetooth
- Local Wi-Fi

Potential content:

- Private note
- Photo
- Postcard
- Voicemail

This is the more natural starting point for local communication.

### Wandering messages

Possible use:

- Strangers
- Sealed messages
- Store, carry and forward
- Bluetooth
- Local Wi-Fi
- Optional internet relay

The proposed experience:

> A sealed package moves from device to device.

> The carriers do not need to read the contents.

> Eventually it arrives at the destination.

This is conceptually similar to:

- Delay-tolerant networking
- Opportunistic networking

On screen it could appear as:

> Sealed postcard
>
> Status: Travelling
>
> Last seen: Near the sea
>
> In transit: 11 days

Or:

> Delivered to the hotel

The poetic possibility is:

> Some letters may never arrive.

This would need careful design.

A paid or important guest may not accept unreliable delivery.

---

## 8. Wrapped messages

The Director’s phrase:

> "Wrapped"

Current interpretation:

An encrypted envelope.

The message is sealed.

Devices can carry it without reading it.

Only the intended recipient can open it.

This is a sensible direction.

However, encryption only protects the contents.

It does not automatically protect:

- Sender identity
- Recipient
- Message size
- Timing
- Location
- Metadata
- Spam
- Harassment
- Illegal content

The recipient would ideally be associated with a random or temporary code rather than a public room number.

Example:

> For: Blue Lantern
>
> Guest 8821

Not necessarily:

> Room 7 — Dan

---

## 9. The technical reality

### Bluetooth

Bluetooth is generally short range.

Typically only a few metres, sometimes more.

It is suitable for nearby devices.

It cannot, by itself, reliably carry a message around the world.

A worldwide journey purely through Bluetooth would require:

- A very large number of devices
- Many people
- Devices actually meeting
- The app running
- Bluetooth available
- Suitable timing
- A long chain of successful transfers

Even then, delivery would be highly unreliable.

It might work poetically.

It would not be dependable.

### Wi-Fi

Local Wi-Fi may support nearby communication.

Normal home internet normally goes through an access point and out to the wider internet.

Therefore, a message using ordinary internet connectivity would normally encounter infrastructure.

### No servers

The Director’s preference appears to be:

> No traditional game server.

That may be possible.

But truly reliable worldwide communication with literally zero infrastructure is very difficult.

A future compromise could be:

- No live world simulation
- No crowds
- No live players
- Only a small mailbox / relay service

That service might hold:

- Sealed mail
- Hotel occupancy
- Delivery records

This remains a possibility only.

The poetic hopping could still be represented in the game even if the final delivery uses a relay.

The feeling would still come from:

- The delay
- The postmark
- The worn paper
- The route
- The quiet atmosphere

Not necessarily from pure peer-to-peer.

### Mobile limitations

Modern mobile systems heavily restrict:

- Constant background operation
- Nearby scanning
- Location access
- Bluetooth access

An always-on worldwide mesh would likely:

- Drain battery
- Be heavily restricted
- Raise privacy concerns
- Be difficult to publish

A safer possible version would be:

- Only while playing
- Optional
- While charging
- On trusted Wi-Fi
- With explicit permission

None of this has been agreed.

---

## 10. The analogue identity

This is currently the strongest creative thread.

Possible details:

- Smudged handwriting
- A little stamp
- A dated postmark
- Crackle on voicemail
- A pause
- A click
- A crooked postcard
- A guest book
- A noticeboard
- A faded note

Example:

> Arrived late.
>
> The sea was black.
>
> The temple glowed.
>
> I didn’t stay long.
>
> — M

Or:

> “…yeah. If you get this… the mountain looks different now.”

> Click.

The social system may therefore be:

> Memory.

Not a chat window.

The destination collects traces.

That appears to fit Paradisio.

---

## 11. Risks

Even with text only, stranger communication introduces:

- Harassment
- Spam
- Illegal material
- Privacy
- Location leakage
- Unwanted contact
- Underage users
- Account abuse
- Content responsibility
- Reporting
- Blocking
- Moderation
- Data protection
- Platform rules

Encrypted content still requires:

- Reporting
- Blocking
- Moderation workflow
- A way to handle serious incidents

Voicemail would add:

- Microphone permission
- Audio storage
- Compression
- Content concerns
- Additional moderation complexity

Current suggestion:

> Text / guest book first.

Postcards.

Letters.

Then voicemail much later.

This is a suggestion only.

---

## 12. What is confirmed

Confirmed at a high level:

- The archipelago is intended to be more than a sandbox
- The Director is thinking of it as a place
- The phrase “persistent digital place” resonates
- The Bahamas / Paris / New York comparison
- The destination idea
- Visitors rather than crowds
- Slow communication
- Analogue feeling
- Family / friends nearby
- Bluetooth as a possible local mechanism
- Stranger messages
- Store-carry-forward
- Hotel occupancy
- Sealed messages for the intended recipient

The Director has confirmed:

> "Yes... You are 100% correct"

regarding the persistent destination interpretation.

The Director has also added the device-to-device concept.

---

## 13. What is NOT confirmed

Not confirmed:

- That this is the final direction
- Whether the world is fixed or shared
- Whether true persistence is required
- Whether Paradisio remains a game
- Whether the helicopter / combat elements remain
- What the core activity is
- Whether visitors are NPCs, real people or traces
- Whether the destination is busy or quiet
- Whether the hotel is physically present
- Whether rooms are permanent or rented
- Whether other guests are visible
- Whether the bar is a social space
- Whether pool / darts are local or online
- Whether messages are free-form or structured
- Whether strangers may write to specific guests
- Whether the hotel controls delivery
- Whether the message may wash up randomly
- Whether voicemail is included
- Whether the system is offline, asynchronous or hosted
- Whether a relay will be accepted
- What counts as a visitor
- What counts as a device
- Whether the million is a goal, dream or business target
- Business model
- Costs
- Architecture
- Privacy model
- Platform
- Timeline
- Current build status

---

## 14. Proposed phasing

This is a suggestion.

1. Stabilise the existing world
2. Finish the Neon City investigation
3. Establish the destination feeling
4. Define the core experience
5. Decide fixed or shared
6. Tourist experience
7. Hotel concept
8. Guest book / postcards
9. Local private exchange
10. Sealed mail
11. Store-carry-forward prototype
12. Evaluate whether wandering delivery is viable
13. Optional asynchronous features
14. Only then evaluate a relay
15. Only then evaluate true persistence
16. Bar games
17. Much later, live features

The persistent destination should not derail the current world work.

The immediate priority remains:

- Current build
- Mountain
- Bridge
- Neon City
- Street lights
- FPS
- Freezing
- Playtesting

---

## 15. Next discussion topics

1. When someone first arrives, what do they actually do?
2. Is the wonder itself the activity?
3. Is Paradisio a game, an experience, or a hybrid?
4. Is the destination fixed?
5. Are the landmarks sacred?
6. Can the world ever change?
7. Is the destination quiet or busy?
8. Are visitors NPCs, traces, or real people?
9. Is the hotel a new building?
10. What does a stay actually give the player?
11. Is the hotel the post office?
12. Does the stranger know the room?
13. Does the hotel decide delivery?
14. Can a wandering message choose its destination?
15. Is “lost at sea” acceptable?
16. Is private mail separate from public traces?
17. Would the family lane be completely private?
18. Is voicemail definitely wanted?
19. What does “one million devices” mean?
20. Is this the long-term vision?

---

## 16. Working headline

> Paradisio is not just a game.
>
> It is a place we are creating.

This is Dola’s suggested phrasing.

It has not yet been formally adopted.

---

## 17. Closing position

The concept now has:

- A destination
- A mood
- A social idea
- A possible mechanism

It does not yet have:

- A product definition
- A technical design
- A business model
- An approved scope

This document exists so the idea is preserved.

It should remain open for discussion.

No implementation authorised.

— End of draft —
