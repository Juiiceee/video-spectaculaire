# The engine

Light is computed on the graphics card, frame by frame, in a headless Chromium. Several passes add up in each frame, each at a slightly different instant and lens position: that is where motion blur and depth of field come from.

## Files of a film
| File | Role |
|---|---|
| `stage/scene.glsl` | shapes, materials, lights. Rewritten for every film |
| `stage/film.js` | `FILM` (length, cuts), `U(t)` camera and values, `dom(t)` text, optional `paint(t)` |
| `stage/index.html` | text and its style |
| `stage/post.frag` | glow, contrast, grain. Rarely touched |
| `stage/core.glsl`, `engine.js`, `render.js` | common base, not edited per film. Fix a real defect in the skill itself |

## Commands
```
node render.js stills 0.8,4,9 [passes] [v]   -> check/ (check-v/)
node render.js draft [from to] [v]           -> half size, 30 fps
node render.js final [from to] [v]           -> 1080p, 60 fps
```
A stopped render resumes where it was. If the film changed in the meantime it refuses: `fresh` redoes everything, `from to` (in seconds) redoes one passage. Only use `from to` when the change really affects nothing else.

## What `scene.glsl` provides
- `BG` (background), `FAR` (maximum distance)
- `float solid(p, out m)`: distance to opaque things; `m` = material number
- `float clear(p, out m)`: distance to glass and liquids; `1e3` when there are none
- `vec3 absorb(m, p)`: colour swallowed per unit of thickness
- `Mat material(m, p, n)`: `Mat(colour, roughness, metal, emitted light)`
- `vec3 env(d)`: the light panels that reflections see, built with `bx`
- `float seen(p)`: 1 visible, 0 melted into black

Ready to use: `smin`/`smax` (soft blend), `box`, `cyl`, `rot`, `h1` (fixed randomness), `lin` (screen colour to light). Inputs: `uScene`, `uT`, `uA` to `uD`, and `uTex0`/`uTex1`.

In `film.js`: `ss` (smooth step), `out`/`inn` (slow down / speed up), `spr` (spring), `mx`/`mv` (mix), `cl`, `lines` (text rising out of its mask), `V` (true in vertical).

## Putting the interface into the scene
Paint an `OffscreenCanvas` and send it with `up(0, canvas)`: a screen, a label, numbers. Read it in `material` with `texture(uTex0, uv)`. Only call `up` when the content changes. Text that must stay readable belongs in `index.html`, where it is always sharp.

## Making materials beautiful
- **Light makes the material.** Glass and metal only show what they reflect: place large bright panels with black between them. A dull object almost always lacks panels, not settings.
- Milky or candy-pink liquid: raise `absorb`.
- Outline lost on black: add a panel behind or to the side.
- Floor too bright: very dark colour, roughness .1 to .4. Melt it into black with `seen` to avoid a band on the horizon.
- Use emitted light for rings, status lights and beams.

## Motion
- The camera always moves a little, without jolts, and never cuts through anything by mistake.
- Falls really accelerate, arrivals spring (`spr`); nothing moves at constant speed.
- Declare every cut in `FILM.cuts`, or the blur mixes two scenes.
- Invisible cut: fill the screen with one colour or material and switch scene at that instant.

## Speed
- No loop over many objects: fold space (`floor`, `mod`, angular sector) and compute only the nearest one.
- Grouped objects: outside their volume, return the distance to that volume.
- Keep `FAR` small.
- Holes or torn edges mean the distance is overestimated: multiply it by .5 to .8.
- After an optimisation, compare with the previous frame.
- Do not run two renders at once: they share the same graphics card.

## Full example
`references/kve/` is the Kve film, written before this common base. It is a good model for a timeline and shapes, but names differ (`liq` instead of `clear`, materials handled inside `trace`), and its logo is not included, so it does not run as is. Take pieces from it.
