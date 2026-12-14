# InterviewSurge Landing Redesign — V3 Implementation Spec

This document is for an IDE agent to recreate the InterviewSurge landing page redesign with the **correct brand direction** and **alive, interactive motion system**.

---

## 1) Core visual direction

### Brand truth
- **Primary canvas:** white / off-white background.
- **Accent color:** black.
- **Text palette:** black, charcoal, gray.
- **Do not** turn the site into a dark-theme landing page.
- Preserve the overall InterviewSurge feeling:
  - clean
  - airy
  - premium
  - editorial
  - minimal
  - not “AI slop”

### Must preserve
- Official InterviewSurge logo.
- Existing information architecture and section intent.
- Black CTA buttons.
- Serif hero typography style where applicable.
- Subtle dotted background/grid feel from the real site.

---

## 2) Biggest correction from previous versions

The redesign must **not** use a solid black hero background.

Correct approach:
- White / warm white hero canvas.
- Black components and typography.
- Soft gray dotted field in the background.
- Jobby should feel embedded into the page, not placed inside a random flat box.
- Motion should connect the hero to the next section.

---

## 3) Motion philosophy

The page should feel **alive**, but still clean and premium.

Motion should communicate:
- warmth
- intelligence
- playfulness
- responsiveness
- guidance

The site should never feel noisy or childish.

### Motion priorities
1. **Jobby feels alive**.
2. **Dots react to hover**.
3. **Hero transitions smoothly into the next section**.
4. **Micro-interactions feel intentional**.
5. **All motion must degrade gracefully for reduced-motion users**.

---

## 4) Jobby animation system

Jobby is the emotional anchor of the page.

He is a bulb-like mascot, so his motion language should feel like:
- light
- bounce
- glow
- curiosity
- helpful energy

### Required idle animation
Jobby should not remain static.

Implement a subtle idle loop:
- gentle up-down bobbing
- slight squash-and-stretch on landing
- very small side-to-side sway or head tilt
- intermittent soft glow pulse
- occasional tiny shine pass across the glass bulb

### Required “alive” behavior
User specifically wants:
- the agent should be “jumping or something”
- it should “look alive”
- since it is a bulb, it should “shine then go down”

Translate that into a refined animation sequence.

### Recommended motion loop for Jobby
Use a repeating 4-part loop:

#### Phase A — Rest
- Jobby sits at baseline.
- Very subtle breathing/bobbing.
- Light glow at 15–20% intensity.

#### Phase B — Rise / jump
- Jobby lifts upward by ~10–18px.
- Slight scale-up (1.02–1.04).
- Tiny rotation (1–2 degrees max).
- Glow intensity increases.

#### Phase C — Shine
- Bulb brightens.
- A soft radial light bloom appears behind the bulb.
- A narrow shine sweep crosses the bulb glass.
- Light rays can slightly pulse outward.

#### Phase D — Settle down
- Jobby drops back down.
- Add tiny squash on landing.
- Glow reduces back to idle.
- Motion eases naturally — no harsh snap.

### Timing recommendation
Suggested total loop: **3.2s to 4.5s**

Example:
- Rest: 1.2s
- Jump up: 0.45s
- Shine peak: 0.55s
- Settle down: 0.45s
- Quiet pause: 0.8s

### Easing recommendations
- rise: `easeOutCubic`
- shine pulse: `easeInOutSine`
- drop/settle: `easeOutBack` or gentle spring
- idle bob: `easeInOutSine`

### Motion constraints
Do **not** make Jobby:
- bounce wildly
- spin continuously
- blink aggressively
- move too far from layout alignment
- create distraction from CTA and heading

The result should feel **premium playful**, not cartoon chaos.

---

## 5) Dotted background interaction

The dotted pattern is an important part of the brand feel.

### Required behavior
**Dots should move when we hover.**

Interpretation:
- When the pointer moves across the hero, nearby dots should react.
- Reaction can be:
  - slight displacement away from cursor
  - slight scale-up
  - opacity shift
  - subtle parallax drift
- The effect must remain soft and lightweight.

### Recommended hover interaction
For dots within a radius of the cursor:
- translate 2px to 10px away from cursor
- scale from 1 to 1.2 max
- darken slightly or increase opacity a bit
- spring back to original position after cursor leaves

### Recommended technical approach
Use one of these:
- canvas dots layer
- SVG dot field
- absolutely positioned generated dots

Best option: **canvas or SVG** for performance and control.

### Behavior rules
- Only nearby dots react.
- Dots farther away remain static.
- The effect should feel like a soft magnetic disturbance.
- Movement must be subtle.
- Avoid chaotic particle explosions.

### Suggested parameters
- dot radius: 1px to 2px
- grid gap: 20px to 30px
- reaction radius: 80px to 140px
- max displacement: 8px
- return easing: spring / ease-out

---

## 6) Hero-to-next-section transition

The user explicitly wants a clean animation from hero section into the next section.

This means the page should not feel like isolated blocks stacked vertically.

### Desired effect
As the user scrolls:
- hero content should smoothly transition upward
- Jobby can subtly reposition / scale / float
- dots can gently fade or shift into the next section
- the next section should reveal itself as a continuation of the same experience

### Recommended scroll choreography
#### Initial hero state
- headline and CTA visible
- Jobby floating on the right
- dotted field alive

#### Scroll progression (0% → 40% of next section reveal)
- heading shifts up slightly
- body text fades a little
- Jobby scales down slightly and moves upward / inward
- glow reduces a bit
- dotted field continues soft motion

#### Mid-transition
- first “How it works” or next-section label fades in
- one or two supporting UI cards can drift into place
- Jobby may guide the eye toward the walkthrough

#### Final state
- next section locks in cleanly
- no jarring hard cut
- Jobby either:
  - remains partially visible as a bridge element, or
  - gracefully exits if the walkthrough becomes the main focus

### Avoid
- excessive pinned animations
- heavy scroll-jacking
- long narrative scroll scenes
- complex GSAP storytelling that hurts performance

Keep it elegant and product-focused.

---

## 7) Recommended implementation stack

### Preferred frontend setup
- Next.js / React
- Tailwind CSS (if already used)
- Framer Motion or GSAP for micro-motion
- React Three Fiber / Drei for 3D mascot

### Recommended division
#### 3D mascot
Use:
- `react-three-fiber`
- `@react-three/drei`

Responsibilities:
- render `Jobby.glb`
- idle jump loop
- glow pulse
- subtle hover response
- responsive scale/positioning

#### Dots background
Use:
- canvas or SVG background layer
- custom pointer interaction logic
- optional requestAnimationFrame loop

Responsibilities:
- render dot field
- respond to cursor proximity
- spring back after hover
- preserve performance

#### Scroll transition
Use:
- Framer Motion scroll hooks
or
- GSAP ScrollTrigger if already part of stack

Responsibilities:
- hero-to-next-section continuity
- progressive reveal
- subtle transform of Jobby and hero content

---

## 8) Detailed implementation requirements

### Hero layout
Left side:
- eyebrow badge
- serif headline
- supporting paragraph
- primary CTA (Book a call)
- secondary CTA (Sign in)

Right side:
- actual 3D Jobby
- floating related UI fragments or cards
- soft glow/light accent around mascot

### Background
- white / off-white base
- dotted pattern layer
- optional soft radial gradient behind Jobby
- optional faint shadow pools under floating cards

### 3D scene styling
- use actual `Jobby.glb`
- soft studio lighting
- gentle contact shadow
- no random black square card behind mascot unless design intentionally uses a shaped container
- ideally allow Jobby to “live” in open space

### Floating UI cards around Jobby
Optional but recommended:
- matched jobs card
- CV analyzer card
- application submitted card

Cards can lightly float / rotate to reinforce depth.

Motion must be subtle.

---

## 9) Animation spec — implementable

### Jobby idle state
- `y`: oscillate between 0 and -6px
- `rotationZ`: oscillate between -1deg and 1deg
- `scale`: oscillate between 1 and 1.015
- duration: ~2.4s
- repeat: infinite
- easing: sine in/out

### Jobby jump cycle
Every few seconds trigger:
- move up to -14px
- scale to 1.03
- slightly brighten emission / glow
- optional rays scale to 1.08
- then settle to y=0 with light squash

### Shine effect
Use one or more:
- animated emissive intensity on bulb material
- soft radial halo behind model
- transparent shine sweep overlay

### Dots hover effect
For each dot near cursor:
- compute distance from cursor
- compute normalized force
- apply translate offset away from cursor
- scale slightly based on force
- lerp back to original state when cursor moves away

### CTA micro-interaction
Buttons should have:
- subtle lift on hover
- shadow deepen slightly
- arrow nudge to the right
- active press micro-compression

### Card hover / floating behavior
- tiny rotation or lift on hover
- shadows slightly intensify
- do not over-animate

---

## 10) Accessibility / performance rules

### Reduced motion
If `prefers-reduced-motion: reduce`:
- disable jump loop
- disable aggressive dot movement
- keep only minimal fades
- keep Jobby mostly static with maybe a very subtle opacity pulse or none

### Performance
- dot layer must stay lightweight
- avoid expensive re-renders on mousemove
- use requestAnimationFrame wisely
- throttle pointer calculations if needed
- keep Three.js scene optimized
- lazy-load heavy 3D assets if possible
- test on laptop performance, not only high-end devices

### Mobile behavior
On mobile:
- reduce dot interactivity
- simplify Jobby animation
- preserve gentle glow + light bob
- avoid large continuous GPU-heavy effects

---

## 11) Suggested component structure

```text
LandingPage
  Navbar
  HeroSection
    DotBackground
    HeroContent
    HeroActions
    JobbyScene
    FloatingInfoCards
  WalkthroughSection
  ComparisonSection
  PricingSection
  CTASection
  FAQSection
  Footer
```

### Suggested dedicated motion components
```text
DotField.tsx
JobbyScene.tsx
GlowHalo.tsx
FloatingCard.tsx
HeroScrollBridge.tsx
```

---

## 12) Pseudocode guidance

### Dot hover logic
```ts
for each dot:
  dx = dot.x - cursor.x
  dy = dot.y - cursor.y
  dist = sqrt(dx*dx + dy*dy)

  if dist < influenceRadius:
    force = 1 - dist / influenceRadius
    angle = atan2(dy, dx)
    dot.offsetX = cos(angle) * force * maxShift
    dot.offsetY = sin(angle) * force * maxShift
    dot.scale = 1 + force * 0.2
    dot.opacity = baseOpacity + force * 0.2
  else:
    dot.offsetX -> 0
    dot.offsetY -> 0
    dot.scale -> 1
    dot.opacity -> baseOpacity
```

### Jobby loop idea
```ts
idleLoop:
  bob gently forever
  every 3.5s:
    animate up
    brighten glow
    trigger shine pass
    animate down with soft squash
```

### Scroll bridge idea
```ts
on scroll progress between hero and next section:
  move hero heading slightly upward
  reduce hero text opacity a bit
  scale Jobby slightly down
  move Jobby toward transition anchor
  fade in next section heading / cards
```

---

## 13) Acceptance criteria

The implementation is only acceptable if all of the following are true:

### Visual acceptance
- Background is white / off-white, not solid black.
- Dotted pattern is present and matches brand feel.
- Official InterviewSurge brand remains recognizable.
- Hero feels premium and clean.

### Motion acceptance
- Dots visibly but subtly react on hover.
- Jobby clearly feels alive.
- Jobby performs a jump / rise + shine + settle loop.
- Transition from hero to next section feels continuous.
- Nothing looks gimmicky or overly cartoonish.

### Product acceptance
- Existing site information architecture remains intact.
- CTAs remain clear.
- Walkthrough / next section is readable and connected.

### UX acceptance
- Motion does not hurt readability.
- Motion respects reduced-motion preferences.
- Desktop performance remains smooth.
- Mobile still feels polished.

---

## 14) Direct instruction to IDE agent

Use the current InterviewSurge website as the **source of truth** for:
- typography
- content
- section ordering
- CTA labeling
- brand tone

Use this document as the **source of truth** for:
- redesigned visual direction
- motion behavior
- 3D Jobby interaction
- dotted hover animation
- hero-to-next-section continuity

Do **not**:
- revert to a dark full-background hero
- replace Jobby with a flat placeholder illustration
- remove the dotted brand background
- add generic AI gradients and glassmorphism
- over-animate everything

Do:
- make the page feel alive
- make Jobby shine, jump, and settle
- make the dots react to hover
- make scroll feel clean and connected
- keep everything elegant and production-credible

---

## 15) Final build target

Target outcome:
A premium white-background InterviewSurge landing page where:
- the brand remains intact,
- the mascot feels alive,
- the dots respond to user presence,
- the hero smoothly transitions into the next section,
- and the whole experience feels polished enough to show a detail-oriented reviewer.
