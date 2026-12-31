Edencell and Paradisio actually belong together.
 
Edencell
 
First, the code itself
 
As a concept, it’s excellent. A council of five tiny networks, each with a different rule, each learning live, and all visible on screen. That’s far more interesting than one giant model pretending to be intelligent.
 
And honestly, it’s the right starting point.
 
The five seats already have distinct personalities:
 
- Solon – chamber open?
- Lumen – something odd?
- Vertex – good to continue?
- Prism – pattern holds?
- Ripple – all well?
 
That maps naturally onto the five islands.
 
But here’s the honest part:
 
In the current code, they’re still five independent learners.
 
Each one gets its own training examples. Each network has its own weights, its own loss, its own history. Nothing is shared. There’s no voting. No conflict. No memory between seats. No connection to the game.
 
So right now it’s:
 
Five separate brains on display.
 
Not yet a council.
 
And that’s fine. It’s a strong V2. But we should be clear about that, otherwise the concept starts to outrun the reality.
 
Also, technically, the networks are learning very simple Boolean rules:
 
- OR
- XOR
- AND
- AND
- AND
 
A two-input, two-hidden network can handle those, although XOR is the one that really tests the hidden layer. With only two hidden neurons, a learning rate of 0.6, and a fresh random starting point, training may be unstable. Sometimes it’ll converge, sometimes it’ll struggle. That’s actually fine for a visual piece, because you can see the struggle.
 
But the displayed loss is also an exponential moving average, not the raw current error. And the percentage counts every prediction, including early mistakes. So the numbers are meaningful, but they shouldn’t be treated like a rigorous benchmark.
 
A few things in the pasted source would need checking before it’s considered a clean build:
 
-  def init(self, seed)  should be  __init__ 
- Several lines have lost spacing, like  1.0scale 
-  canvas.bind("", on_tap)  should be something like  <Button-1> 
- The draw functions appear to be defined after they’re called in the layout section
-  hash(s)  is not guaranteed to be stable between Python runs
- The chart maps loss directly into the range 0–1, so once loss exceeds that, the line clamps to the top
 
Those are presentation/engineering issues, not a failure of the idea.
 
Edencell × Paradisio
 
Now for the exciting part.
 
My preferred version would be:
 
Edencell is the visible council.
Paradisio is the world they observe.
The council advises.
The world responds.
The designers retain final control.
 
That gives you a direct link between the two projects.
 
Imagine the five seats becoming the five island voices:
 
- Solon – Main Island
The metropolis. Commerce, traffic, civic life, crime.
- Lumen – Volcano Island
The wild one. Emergencies, anomalies, mystery.
- Vertex – Leisure Island
Celebration, nightlife, events.
- Prism – Garden Island
Community, families, routines.
- Ripple – Industrial Island
The working economy, logistics, disputes.
 
They don’t have to literally control their island. At first, they could simply observe.
 
For example:
 
- Solon notices the main roads are overloaded
- Lumen flags an unusual event near the volcano
- Vertex sees the beach district is thriving
- Prism detects that the garden area is quiet and stable
- Ripple reports delays at the docks
 
Then the council discusses it.
 
Not in a human sense, of course. It would be a structured exchange:
 
Solon: Main district pressure rising.
Lumen: Anomaly near the mountain.
Ripple: Dock deliveries slipping.
Prism: Community stable.
Vertex: Nightlife strong.
 
Then an orchestrator decides:
 
“The docks are affecting the city. A delivery dispute may be developing.”
 
And the game creates an event.
 
That’s the bridge.
 
What each network learns
 
In the current Edencell, each network learns a hidden rule from examples. That’s a good demonstration.
 
For Paradisio, each seat could eventually learn a different kind of pattern.
 
Solon might learn:
 
“When does the city become unstable?”
 
Lumen:
 
“Is this natural, or is something unusual happening?”
 
Vertex:
 
“Is this district healthy and worth expanding?”
 
Prism:
 
“Are the normal routines holding together?”
 
Ripple:
 
“Is the supply chain breaking down?”
 
But I wouldn’t feed raw gameplay into a neural network at first.
 
Start with compact, meaningful signals:
 
- Traffic density
- Average speed
- Number of incidents
- Police activity
- Population activity
- Delivery delays
- Event success
- Player satisfaction
- Island stability
 
For example:
 
 [traffic_pressure, incident_rate] → city_stress 
 
That’s still a tiny network. It’s understandable. And you can visualise exactly what it’s doing.
 
Then the output could become a simple label:
 
- Stable
- Busy
- Strained
- Critical
 
That’s much more realistic than asking a tiny network to invent an entire drama.
 
The council
 
This is where it becomes genuinely interesting.
 
There are three stages.
 
Stage 1: Independent
 
This is the current Edencell.
 
Each network learns separately.
 
They don’t communicate. They just display their own loss and accuracy.
 
That’s the “five instruments” stage.
 
Stage 2: Advisory
 
Each network produces an opinion.
 
Then a simple orchestrator collects them.
 
For example:
 
- Solon says: city under pressure
- Ripple says: logistics failing
- Lumen says: unusual incident
- Prism says: community still stable
- Vertex says: leisure unaffected
 
The orchestrator combines those outputs using fixed rules:
 
If city stress is high AND logistics are failing, then an economic event is likely.
 
That’s not yet a hive. It’s a committee.
 
And honestly, that’s the sweet spot for V3.
 
Stage 3: Negotiating
 
Now the seats can influence one another.
 
Solon’s output could become part of Ripple’s input.
 
Or the orchestrator could weigh each opinion according to recent reliability.
 
For example, if Prism has repeatedly been accurate about community stability, its vote carries more weight. If Lumen keeps raising false alarms, its influence drops.
 
Then the council could produce a joint state:
 
“The archipelago is under pressure.”
 
That’s the true council.
 
But it must be controlled. Otherwise, the seats can reinforce each other’s mistakes.
 
For example:
 
Solon sees congestion.
 
Ripple interprets it as a supply failure.
 
Lumen labels it an anomaly.
 
The orchestrator then declares a major crisis.
 
But it was just rush hour.
 
That’s exactly the kind of emergent behaviour that could be brilliant. But the system needs a confidence score, a cooldown, and a human-readable explanation.
 
So the council should always be able to say:
 
“Why did you decide that?”
 
Not a vague answer. Something like:
 
City pressure: 0.82
Dock delay: 0.71
Incident: 0.34
Conclusion: supply disruption
 
That’s essential. Otherwise, it becomes magic.
 
Federation
 
Now, where does federation fit?
 
Here’s my view.
 
Federation should probably arrive later.
 
For Edencell itself, there’s no real reason to federate yet. You’ve got one screen, one machine, five learners.
 
Federation would make sense for Paradisio.
 
For example:
 
- Each player’s phone observes local gameplay
- It runs a small local model
- It produces a compact summary
- The server collects thousands of summaries
- It improves the global island models
 
Like:
 
“Players consistently struggle with the docks junction.”
 
Or:
 
“The beach event is the most popular activity.”
 
That’s valuable.
 
But the phone shouldn’t be training the whole council while the player is driving. That’s a recipe for heat, battery drain, and unstable behaviour.
 
The realistic arrangement would be:
 
- While playing: local simulation and inference
- Afterwards: a short summary
- While charging, opted in: optional local adapter training
- Server: aggregation, validation, merging
- Designers: approval before anything goes live
 
And the federated system would improve the game’s understanding. It wouldn’t automatically make the five seats smarter.
 
So my preferred final architecture remains:
 
Lots of specialists.
A council/orchestrator.
Local district agents later.
Federation for collective learning.
Designers in charge of story.
 
Not one giant model.
 
The visual connection
 
This is where Edencell could really shine.
 
Imagine the Paradisio screen in the background:
 
- Moonlight
- The archipelago
- The bridges
- The city lights
 
Then the Edencell panel appears as an overlay.
 
Five columns. Five colours. Five creatures.
 
Each one pulses as its output rises.
 
Lines between the seats light up when they communicate.
 
At the bottom:
 
SOLON: Main district pressure rising.
 
Then the chart shows all five loss curves.
 
And when the council reaches a conclusion:
 
“Dock dispute developing.”
 
On the map, the Industrial Island glows. A delivery route changes. A police presence appears. The event begins.
 
That’s a proper link.
 
The player could tap a seat to inspect it.
 
Solon
Input: traffic, incidents
State: strained
Confidence: 76%
Last update: 14 seconds ago
 
Then the player understands the system.
 
And the Edencell piece stops being an abstract visual. It becomes the nervous system of Paradisio.
 
That’s the magic of the whole thing.
 
The game
 
Now, how would the council actually affect the world?
 
I’d keep it subtle.
 
At first, it shouldn’t generate a whole mission.
 
It should generate a condition.
 
For example:
 
- The main island becomes congested
- The docks fall behind
- A shipment is delayed
- A gang notices the weakness
- An opportunity appears
 
Then the game’s existing event system turns that into something playable.
 
Maybe:
 
- Intercept the shipment
- Help the dock crew
- Race through the city
- Cause chaos
- Or simply watch the consequences
 
The council says:
 
“Something is developing.”
 
The game says:
 
“Here’s the opportunity.”
 
The writers provide the tone and the actual characters.
 
That’s the correct division.
 
If the AI is left completely in charge, the world may become alive, but it could also become repetitive, contradictory, or just annoying.
 
The dream is a civilisation.
 
But the product has to remain a good game.
 
Performance
 
And here’s the big mobile issue.
 
The current screenshots are already showing roughly 21–46 FPS, with nearly half a million triangles. That’s not a disaster, but it’s definitely not headroom.
 
So adding:
 
- A full city
- Five islands
- More traffic
- More people
- Physics
- Audio
- And a live council
 
all at once would be dangerous.
 
The council itself is cheap if it’s just five tiny networks. That’s almost nothing.
 
But the simulation behind it could be expensive.
 
If the server is tracking the whole world, then the phone mainly renders and plays. That’s sensible.
 
If the phone is also simulating every island, every vehicle, every inhabitant, and training models, then it’s a different story.
 
So I’d do this:
 
1. Finish the two-island prototype
2. Stabilise the current build
3. Reduce the road density
4. Improve moonlight and window occupancy
5. Establish the racing loop
6. Add one more island
7. Introduce island-level loading
8. Then add a simple advisory system
9. Only then introduce the full council
10. Federation much later
 
The Edencell overlay could even be a separate mode first. Just a visual piece. No connection to the game. That lets you test the look, the animation, and the learning behaviour without risking Paradisio.
 
My honest verdict
 
I think this is a genuinely strong direction.
 
Edencell has the right feeling. It’s mysterious, visual, and alive. And five seats naturally fit the five-island concept.
 
But I wouldn’t claim it’s a council yet.
 
Right now it’s five learners.
 
The next logical step would be:
 
V3: The seats begin to speak.
 
Then:
 
V4: They begin to influence one another.
 
Then:
 
Paradisio: The council observes the world.
 
Then:
 
The world begins to respond.
 
And much later, if it proves stable:
 
The federation.
 
That gives you a beautiful progression.
 
Not a giant brain suddenly appearing.
 
A small council slowly waking up inside the archipelago.
 
And that, to me, is the Edencore idea in its purest form.
 
Paradisio is the place.
 
The world is the life.
 
Edencell is the intelligence.
 
That’s a compelling trilogy.
 
So my recommendation is: keep Edencell separate for now. Get V2 running cleanly. Then turn it into the advisory layer. Don’t let the grand vision drag the mobile build down.
 
Because if you can make the player look at the council and think:
 
“It’s actually watching the city…”
 
then you’ve got something special.
 
That’s my take. And honestly, it feels like one of those ideas that could become the signature of the whole project.