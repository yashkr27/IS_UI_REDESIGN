# 3D Mascot Models

Drop `Jobby.glb` into this folder (`public/models/Jobby.glb`).

`JobbyScene` automatically detects `/models/Jobby.glb` on load and renders the real GLB model with:
- Auto-centered pivot and normalized hero scale
- 4-phase living loop (Rest -> Rise/Jump -> Shine Peak -> Settle with soft squash)
- Animated bulb emissive glow, studio lighting, and pointer-following tilt

When `Jobby.glb` is not yet present, `JobbyScene` renders a studio-lit procedural 3D glass-bulb Jobby fallback so the hero stays alive and polished.
