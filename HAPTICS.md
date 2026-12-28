HAPTICS.md
 
Paradisio Haptic Feedback Design
 
Core Philosophy
 
Haptics are used to reinforce physical feeling, but they must be subtle, battery‑friendly, and fully toggleable.
Weapon feedback is stronger than movement feedback. Constant strong vibration is strictly avoided.
 
Haptic Breakdown
 
🔫 Weapon Feedback
 
- Machine gun fire: Rapid, short repeating pulses while firing.
- Rocket launch: One strong, sharp pulse at the moment of launch.
- Bomb detonation: Deep, heavy rumble pulse on impact.
 
🚁 Helicopter Movement Feedback (very faint)
 
- Climb / descend: Slow, very subtle low pulse.
- Bank / turn: Gentle faint buzz.
- Turbulence / near buildings: Slightly stronger short buzz.
- Hard impact / near‑miss: Short, sharp jolt.
 
Critical Rules
 
1. Haptics are optional: A simple on / off toggle in settings. Players can disable all vibration to save battery.
2. Movement haptics are always much weaker than weapon haptics.
3. No continuous strong vibration. All vibration is short, intermittent, or very low‑intensity.
4. Budget phone priority: We test to make sure haptics do not impact frame rate.
 
Implementation Order
 
1. Weapon haptics first (machine gun, rocket, bomb)
2. Subtle movement / turbulence haptics
3. Haptic on / off setting
4. Fine‑tune all intensity levels during playtesting