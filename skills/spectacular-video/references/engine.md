# The engine

Light is computed on the graphics card, frame by frame, in a headless Chromium. Several passes add up in each frame, each at a slightly different instant and lens position: that is where motion blur and depth of field come from.

## Files of a film
| File | Role |
|---|---|
| `stage/scene.glsl` | shapes, materials, light. Rewritten for every film |
| `stage/film.js` | `FILM` (length, cuts, look), `U(t)` (the shot at instant t), and if needed `setup()`, `paint(t)`, `over(x,t)` |
| `music.py` | the soundtrack |
| `stage/core.glsl`, `post.frag`, `engine.js`, `index.html`, `render.js` | common base, not edited per film. Fix a real defect in the skill itself |

## Commands
```
node render.js stills 0.8,4,9 [samples] [v]  -> check/        full size
node render.js strip 7.6 8.3 [step] [v]      -> check/        every frame of a passage, side by side
node render.js draft [from to] [fresh] [v]   -> draft/        half size, 30 fps, 10 samples
node render.js fast [from to] [fresh] [v]    -> fast/         1080p, 30 fps, 10 samples: the express version
node render.js final [from to] [fresh] [v]   -> final/        1080p, 60 fps, 32 samples
```
A stopped render resumes where it was. If the film changed it refuses: `fresh` redoes everything, `from to` (seconds) redoes one passage. One render at a time: they share the graphics card, and several tabs gain nothing.

## `U(t)`: the shot
Returns one shot, or a list of shots that share the picture through `wipe`:
`{s: scene number, A..F: 4 free numbers each (uA..uF), arr: up to 64 rows (uArr), ro: camera, ta: what it looks at and focuses on, up, cam: [zoom, lens opening], shift, key: [direction, size], keyc: colour of the sun, wipe, look}`

- `key` with a size below 0 is a **lamp** standing at that point: its light falls with distance. Make the object around it glow with `emit`.
- `wipe`: `[1,x,y,radius]` disc, `[2,angle,offset]` half plane, `[3,angle,progress,count]` slats, `[4,...]` your own `mask()`.
- `look`: `exp con sat film bloom vig grain fringe barrel flash tint lift`, all free to change with time. `code:[reach, rows, first line, dim]` rewrites the picture with the characters of its own `scene.glsl`, spreading from `codec:[x,y]`.

**Speed ramps**: `FILM.ramp=[[film second, story second], …]` stretches or squeezes time without touching any other number. Hold the instants that matter (.4 of normal speed) and squeeze the ones where nothing happens. Everything else in `film.js`, `cuts` included, stays in story seconds; `dur` and the commands are in film seconds. Give the same list to `Mix(ramp=…)`.

Motion helpers: `ss out inn io` (easings), `spr` (spring), `back pop` (anticipation, overshoot), `wob` (jelly), `fall` (bounces), `keys` (list of poses), `shake`, `mx mv` (mix), `col mixc` (colours), `cl`, `V` (true in vertical).

## `scene.glsl`: the world
- `FAR`, `vec3 bg(uv, rd)` what the camera sees behind everything, `float seen(p)` 1 visible, 0 melted into it
- `float solid(p, out m)` opaque things, `float clear(p, out m)` glass and liquids (`1e3` when none), `vec3 absorb(m, p)`
- `Mat material(m, p, n)`: colour, roughness, metal, emitted light
- `vec3 amb(d)` the soft light of the place, **keep it smooth**, it is what keeps grain away; `vec3 env(d)` what reflections see, with panels (`bx`)
- shapes: `box cyl ell cap smin smax rot noise fbm h1 hex lin`

**Type in the scene**: `type(slot, "words", {font, gap})` in `setup()`, then `type3(p, slot, size, half thickness, bevel)`. For letters that move alone, `letters(slot, (i,n)=>({y,turn,s}))` fills rows of `arr`, read by `type3l(p, slot, size, half thickness, bevel, first row, count)`. The box is centred: a word stands on the floor at a height of about .36 of its size, .58 if it has letters like g or p.

**Flat layer**: `over(x, t)` draws on a 2D canvas, blurred with its own motion. Return `false` when nothing is drawn, it is much faster.

## Putting the interface into the scene
Paint an `OffscreenCanvas` and send it with `up(0, canvas)`: a screen, a label, numbers. Read it in `material` with `texture(uTex0, uv)`. Only call `up` when the content changes. Small text that must stay readable belongs in `over`, always sharp. A screen that shows a picture or a film: `Mat(vec3(0),.8,1.,lin(texture(…).rgb))`, a black metal that shines by itself. Any other material reflects the set and turns its blacks grey and grainy.

## Making materials beautiful
- **Light makes the material.** Glass and metal only show what they reflect: large bright panels with dark between them. In a bright set, glass only shows by what it bends: put a pattern behind it (stripes on the floor, a word), or it reads as blue plastic.
- **Bright worlds**: matt sets (.7 to .8), one clear sun with a small size for crisp shadows, soft `amb` in the colour of the set. Keep the sun under 1.8 or the floor burns out.
- **The world changes colour** by a circle that grows from the point of impact, on the floor first, then in `bg`.
- Milky or candy liquid: raise `absorb`. Floor in the dark: very dark colour, roughness .1 to .4.
- Dark letters on a dark reflection show grain: roughness .3 or more.

## Speed and defects
- No loop over many objects: fold space (`floor`, `mod`) and compute only the nearest one, plus its neighbour if they can lean on each other.
- Grouped objects: outside their volume, return the distance to that volume. **Inside a folded zone, the ray must also know that something exists beyond it**, or it lands inside: black tops and missing objects come from there.
- Holes or torn edges mean the distance is overestimated: multiply by .5 to .8.
- When you move a boundary between two shots, search for the old number everywhere: `FILM.cuts`, the `if(t<…)`, `over`, `music.py`. A leftover shows the wrong shot for a second.
- Bright emitters clip: in fast motion their blurred shape looks dented. Dim them while they fly.
- Two poses that jump within one image show up as a double exposure: declare the instant in `FILM.cuts`, or join the poses.
- An object that spins turns around the point it is drawn from. If that is its foot, it dives under the floor: shift it so that it turns around its middle.
- A film played on a screen must stop before its own next move, or the last image held is a blurred one.
- `engine.js` keeps one- and two-letter globals (`T TT TY TW TH A P Q L K OV OC GL SR SW SH V W H`) and its helpers (`cl ss mx mv out inn io spr back pop wob fall keys col mixc shake lines letters type up`). Redeclaring one in `film.js` breaks textures with an obscure WebGL error.
- A free uniform used for two things at once is the classic silent bug. Note what each one carries at the top of `scene.glsl`.
- **Skip what is far.** Most of the time goes into testing objects the ray will never reach. Before computing an object, compare its bounding sphere with the distance already found: `bool near(vec3 p,vec3 c,float r,float d){vec3 q=p-c;float k=max(d,0.)+r;return dot(q,q)<k*k;}` then `if(near(p,centre,radius,d)){…}`. The picture stays identical, 20 to 30% faster on a table with ten objects. The radius must hold the whole object, turned any way.
- The engine stops early where the picture is already clean, then removes the grain that is left without touching edges. `FILM.noise` (.012, lower is slower and finer; 0 turns the early stop off) and `FILM.clean` (1.4, 0 turns the cleaner off). Worm-like patterns in a soft shadow: more samples or a higher `clean`. Fine texture washed out: lower `clean`.
- Each image is drawn in short strokes, so the computer stays usable during a render. A stopped render resumes.
- Measure with `stills` on one instant of each scene. About 2 s per image at final quality is normal; a scene well above the others deserves lightening.

## Full examples
`references/examples/` holds two complete films: their `scene.glsl`, `film.js` and `music.py`. **avocado**: hard cuts, bright sets, a phone screen that is also a wall. **cursor**: one continuous take, a crowd by folded space, a lamp, letters moving one by one, the picture turned into code. To run one, copy `scene.glsl` and `film.js` into `stage/` and `music.py` next to it, then replace `@SKILLS@` in it with the folder that holds the skills. **cursor** also shows a film on a screen: it needs its frames as `stage/clip-….jpg` (see the top of its `film.js`). Take techniques from them, never their ideas.
