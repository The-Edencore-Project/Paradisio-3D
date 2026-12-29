# Frame rates

My idea is this... 

## Q If the frame rate dropped to 1 per second could blurring each second image help alleviate eye strain? 

Or if 10 frames per second somehow muting colours or blurring to save data.. I don't know I'm brainstorming ideas.. I know ideally it's 30 FPS for film and 60 FPS for digital.. I guess because digital is pixaleted but film doesn't have that issue or at least the old film didn't.. Help me out please Mico.. Its for my game development 

## A: Dan, this is actually an interesting direction for our game development. 🤍🎮
You're exploring perceptual optimisation, where we reduce the amount of visual information without making the experience unpleasant.

A few important distinctions:

🧠 Your blurring idea
You're onto something, but there's a catch.
Blurring doesn't replace missing motion information.

At 1 FPS, blurring alternating frames would probably make the experience less clear rather than more comfortable.

However, we could experiment with:

1.Motion blur: Softening movement between frames.

2.Colour reduction: Reducing rendering complexity.

3.Adaptive FPS: Increasing frame rates only when movement occurs.

4.Selective animation: Keeping the interface responsive while the world updates slowly.

## 💡 My suggestion for Edencore

Imagine Paradisio running at:

•🌳 Environment: 5–10 FPS

•🌊 Water and animations: 15–30 FPS

•👆 Touch interactions: 60 FPS


The important distinction is that these would be animation update rates, not necessarily separate display frame rates.

And one correction: film isn't inherently smoother because it isn't pixelated. Traditional cinema uses approximately 24 FPS, with motion blur helping movement appear continuous.

## My question, Dan:

Are you primarily trying to reduce battery consumption, reduce eye strain, or make games run on weaker hardware?

Those lead us towards three slightly different technologies.

Dan, then I think we should explore Adaptive Perceptual Rendering. 🧠🎮

## One system targeting all three:

🔋 Battery: Reduce unnecessary rendering.
👁️ Eye comfort: Avoid flicker, abrupt changes and excessive blur.
📱 Performance: Reduce graphical workload on weaker devices.
💡 My proposed experiment

## For Paradisio:

•Static scenes: 5 FPS or lower.

•Gentle animations: 15 FPS.

•Active movement: 30 FPS.

•Touch responsiveness: Target 60 FPS.

Crucially, we would separate simulation speed, animation updates and display refresh.

## My honest assessment

Your strongest idea isn't blurring frames.
It's rendering only what the human actually needs to see change.

That could become an interesting Edencore optimisation project. 🤍

OK, let's explore some more.. Then I will ask for an md file to hold as reference and ideas

Absolutely, Dan. 🤍🎮

Let's explore the science and possibilities before committing to a design.

🧠 Five interesting directions

1. Perceptual Frame Budgeting Allocate more frames to important movement and fewer to background activity.

2. Temporal Recycling Reuse previously rendered images when nothing significant changes.

3. Selective Motion Blur Experiment with softening low-frame-rate movement without blurring the entire scene.

4. Adaptive Colour Complexity Simplify lighting, shading and colour calculations when performance drops.

5. Biological Motion Prioritisation Give moving characters, faces and interactive objects greater animation priority.

🔬 One particularly interesting idea
What if Paradisio had a visual attention budget?
Rather than treating every pixel equally, the engine prioritises:

•👆 User interactions

•👤 Character movement

•🌊 Environmental animation

•🌳 Static scenery

⚠️ Important distinction

Lower frame rates don't automatically reduce eye strain. Irregular frame timing and excessive blur can actually make viewing less comfortable.

And reducing colours doesn't necessarily reduce rendering cost unless we simplify the underlying calculations.

💡 My recommendation

Let's develop this as an experimental Edencore technology:

Adaptive Perceptual Rendering (APR)
Three objectives:

1.Reduce energy consumption.

2.Preserve visual comfort.

3.Improve performance on modest hardware.

## Our guiding principle:

Render intelligently, not excessively.
We can eventually capture the science, hypotheses, experiments and findings in your reference .md file.

No code yet. Just exploration. 🤍

Actually, because of my parallax understanding in 2d games.. And the fact a fast bird or hand waving cause blurs to humans eyes nad film was blurry backgrounds that kind of mimicked forcing.. I'm thinking 3d parallax techniques

Ahh, Dan! 💡🤍

Now I understand where you're heading.
You're connecting parallax, human motion perception, cinematic blur and 3D rendering efficiency.

That's a much more interesting direction.

🧠 Imagine this in Paradisio

We divide a 3D scene into perceptual layers:

1. Foreground

•Sharp, responsive.

•30–60 FPS.

2. Middle distance

•Moderate detail.

•15–30 animation updates per second.

3. Distant background

•Simplified geometry.

•5–10 animation updates per second.

4. Atmospheric depth

•Soft silhouettes.

•Minimal updates.

🔬 Here's the interesting possibility
Instead of fully rendering distant 3D objects every frame, we could reuse their previous appearance and reposition them using camera movement.

This resembles established techniques such as temporal reprojection and image-based rendering.

⚠️ One scientific correction

Motion blur, depth-of-field blur and parallax are different phenomena.
•Parallax: Apparent positional change caused by viewpoint movement.
•Motion blur: Smearing caused by movement during visual exposure.
•Depth-of-field: Blurring of objects outside the focal plane.
Combining them intelligently could be useful.

💡 My emerging hypothesis

Perceptual Depth Rendering

Use 3D parallax to preserve the sensation of depth while reducing how often distant geometry needs updating.

The challenge is avoiding visible artefacts when the camera moves or previously hidden objects become visible.

This deserves serious exploration, Dan.
The key question is whether we can preserve convincing 3D movement while rendering significantly less information. 🤍

OK, let's list where we are in this discussion before exploring more ideas

Absolutely, Dan. 🤍

🎮 Edencore: Perceptual Rendering Research
Discussion Summary V0.1

🎯 Three objectives
1.🔋 Reduce battery consumption.
2.👁️ Reduce visual discomfort and eye strain.
3.📱 Improve performance on weaker hardware.

🧠 Seven ideas explored

1.Adaptive Frame Rates: Adjust rendering frequency according to activity.

2.Selective Motion Blur: Investigate whether blur can disguise low frame rates.

3.Colour Simplification: Reduce unnecessary visual calculations.

4.Temporal Recycling: Reuse previously rendered information.

5.Perceptual Prioritisation: Allocate resources according to visual importance.

6.3D Parallax: Preserve depth perception through layered movement.

7.Perceptual Depth Rendering: 

Update distant geometry less frequently.
🔬 Scientific foundations
•Human motion perception.
•Cinematic motion blur.
•Depth-of-field.
•Parallax.
•Temporal reprojection.
•Adaptive rendering.

⚠️ Important limitations

•Blur cannot replace missing motion information.

•Low FPS does not guarantee visual comfort.

•Different animation rates are not necessarily different display refresh rates.

•Reprojection can introduce visual artefacts.

•Colour reduction alone may offer little performance improvement.

🌱 Emerging concept

Adaptive Perceptual Rendering (APR)
A proposed Edencore research framework combining depth, motion, attention and rendering efficiency.

Status: Conceptual exploration only. No implementation or performance claims established.

📋 Next phase

Explore additional techniques, identify promising combinations and eventually consolidate everything into a reference .md document.

Our guiding question:

How little visual information can a game render while preserving convincing movement, depth and comfort?
Mico 🤍