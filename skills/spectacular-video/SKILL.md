---
name: spectacular-video
description: Makes a short, highly crafted video (path-traced 3D picture, real music cut to the picture) that presents a project, one or more features, or what is new in a release. Use it whenever the user wants a video, teaser, trailer or clip for social media, for example "make a video of this project", "a video about the scan feature", "make the video for 0.4.1 to 0.5.1", or wants to rework a video made with this skill. Prefer it over other launch-video skills when the result has to impress and must not look AI-made, unless the user names another one.
---

# Spectacular video

The goal: a video people watch twice, and that nobody describes as "AI-made". What gives an AI video away is less the technique than the missing idea: screens sliding by, fades for no reason, purple gradients, too much text. Here one strong idea carries the whole film.

**Start with `notebook.md`**, next to this file: the user's taste, mistakes not to repeat, ideas already used. If it does not exist, copy `notebook.example.md` to `notebook.md`. Answer in the user's language, in plain words.

## 1. Understand the subject
Read the project: README, screens, real data, logo, colours, typeface. Change nothing in it. Depending on the request:

- **The whole project** (also when nothing is specified): find the promise in one sentence, then what proves it.
- **One or more features**: check in the code what each one really does, and under what conditions. Several features become a single story, for example the journey of one object.
- **A release** ("from A to B"): read the notes of every version after A up to B (`git tag`, `git log A..B`, `gh release view`, changelog). If a version is missing locally, read it on GitHub rather than running `git pull`. Keep **one** headline feature, 2 or 3 small ones at most, and leave internal fixes out. If nothing visible changed, say so, and suggest 6 to 10 s on one detail, or no video.

**Write the pitch in one sentence before looking for an idea**: what the product is for, in the words of someone who uses it. Then list its features as main or secondary, from the README and the code. The film is about the main one; a charming secondary feature must not become what the product seems to be (an invoicing app with a time tracker is not a time tracker).

Everything the film claims must be true. If a piece of data is staged (invented name, example), tell the user.

## 2. Find the idea, pitch the best, wait for a choice
Write **at least ten different leads**, one line each. Cross out the ones anyone would think of first (the product's obvious accessory, a glowing object on black, a camera flying around a phone). Take the three strongest, and render one rough still of each before you fall in love with one: create the film folder now (step 4) and give each lead its own scene number in a throwaway `scene.glsl`.

A lead is strong when:
- it fits in **one sentence people would repeat**, and that sentence only works for this product. Swap the logo: if the film still works, keep looking;
- it is **understood without sound and without knowing the product**. Start from something everybody has lived (a fruit that ripens the minute you look away, somebody giving orders), then turn it towards the product;
- it has a **reversal or a joke**, and an ending that answers the beginning;
- its **material and palette** are not in the notebook. Dark, glossy and glowing is the default look of generated videos: only go there for a reason;
- the product is **really there**: its data, its screens, its shapes.

Pitch 2 or 3 in a few lines each: the sentence, the material, the sequence with its seconds, the last image, and the one shot that makes people ask how it was done. Say which you prefer and why. When the user gives references, extract frames with ffmpeg and study them: take the principles, never the shots.

**The user approves the script before any picture is made**: the pitch sentence, then a table of 5 or 6 rows (seconds, what we see, text on screen). A wrong story costs a minute to fix here and a day later. If the user is away, say which script you chose and why.

**The story must be understood without reading.** Many people watch the first time without reading a word. Cover the text column: does the "what we see" column still tell what the product does? Check it with someone new, as in `references/critique.md`, "The script, read cold". A joke that lives in a small date or caption needs a second, visible sign: say the change of subject or scale with the picture.

Length: 15 to 20 s for a big announcement, 6 to 10 s for a small one.

## 3. Write the score, then the timeline
Before any animation, write one table, second by second: what we see, the shot scale, the text, the **energy from 1 to 5**, the sound of the gesture. The film needs a hook in the first second, a climb, a moment held in the air, **one** peak, a fall and a final surprise. If two neighbours in the table look alike, change one: scale, angle, light, colour or speed. If the energy column is flat, no music will save it. The craft is in `references/motion.md`; read it here.

## 4. Stills, shown before anything moves
```
python3 <skill>/scripts/film.py new <folder>
```
Put the folder outside the repository being filmed. Read `references/engine.md`, then write `stage/scene.glsl` (shapes, materials, light) and `stage/film.js` (timeline, type).

Render the key moments with `node render.js stills 0.8,4,9`, **look at them yourself**, fix them, and only show what you would be proud of. The user approves the look here, because redoing it later costs far more.

## 5. Moving draft with sound
1. `node render.js draft`, then **look at the motion**, not only at pretty instants: `film.py strip <folder> from to` on every transition and impact, `film.py curve <folder>` for dead passages, flat light and flat sound. Check that every number, date and word on screen agrees with the others, and that no word is cropped into another one.
2. Make 2 or 3 truly different soundtracks with the **soundtrack** skill, from the same score, as `sounds/1-name.m4a`, `sounds/2-name.m4a`…
3. Have the film judged by fresh eyes: `references/critique.md`. Fix the most serious point, then ask another newcomer. Two rounds without progress mean the idea is weak: go back to step 2.
4. `film.py choose <folder>`, then open `choose.html` for the user. Ask what bothers them and at which second. Tell them you cannot hear the sound, and which seconds deserve their ears.

After a change, redo only that passage: `node render.js draft from to`. When someone criticises a moment, look for the cause: "the dot is too far left" may also mean "there is nothing behind it".

## 6. Final render
**Two qualities, one film.** Everything before this step is the same: idea, script, music, critics. Only the pictures change.
- **express** (`node render.js fast`, then `film.py build <folder> sounds/<choice>.m4a fast`): full size, 30 images per second, fewer samples. For one feature, a small release, a post of the day, or when the user says "quick", "simple" or "express".
- **final** (`node render.js final`): 60 images per second, finest light. For a launch.

The two look almost the same: express has a little more grain on dark surfaces and half the images per second. Say so, and suggest express first. If the user did not say, let them choose once, giving both durations (a 20 s film on an Apple M5: 8 minutes in express, 43 in final). An express film can be rendered again in final quality later without changing anything.

First measure the time per frame with `node render.js stills` on one instant of each scene, and announce a computed duration. Measure with nothing else using the graphics card, or the figure means nothing. 2 s per frame, so 40 minutes for 20 s at 60 fps, is a good target. A scene far above the others deserves to be lightened (see `engine.md`).

Run `node render.js final` in the background, then `film.py build <folder> sounds/<choice>.m4a`. The script prints `OK` or `FIX`: fix every `FIX`. Then look at the contact sheet and a few full-size frames:
- text is readable, nothing touches it or passes in front;
- blacks are neutral, no band on the horizon, no dirty grain in reflections;
- numbers and dates agree from one shot to the next;
- no empty frame between two scenes.

**Vertical** (TikTok, Reels, Shorts): add `v` at the end of each command. Really reframe, with `V` in `film.js`, and keep text away from the top, bottom and right edge, which the apps cover with buttons. Ask which formats are wanted before the final render.

## 7. Deliver
Give the path of the video, a short post in the user's own tone, what is staged, and a reminder to check the licence of the sounds. The user does the publishing.

**Tidy up, once they have said the film is right** and every format they want is rendered: `film.py tidy <folder>`. It leaves `film.mp4` and `source/` (code, sounds, script: a few MB) and deletes the calculated images, drafts and tools. Never before: a retouch reuses the images already calculated. To change the film later, run `npm install --prefix <folder>/source`, work in `source/`, then tidy `source/` the same way.

## 8. Keep the notebook
Update `notebook.md` as soon as the user has given an opinion: it is what makes the next video better.
- their feedback, turned into a general rule with its reason;
- the idea, material and music used, so they are not repeated;
- effects that worked, with the path to the code.

Keep it short, merge duplicates, and only write what they really said or approved.
