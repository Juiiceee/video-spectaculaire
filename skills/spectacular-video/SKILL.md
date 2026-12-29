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

Everything the film claims must be true. If a piece of data is staged (invented name, example), tell the user.

## 2. Pitch 2 or 3 ideas, then wait for a choice
Each idea fits in a few lines: the object we follow, the material, the mood, the sequence with its seconds, the last image. Say which one you prefer. When the user gives a mood or references, translate them into material, light, rhythm and music, not only colours. Extract frames from their videos with ffmpeg and study them: take the principles, never the shots.

A good idea follows these rules:
- **One object** followed from start to finish. It transforms; it is not replaced.
- **A material of its own**, drawn from the subject (wine, paper, light, metal, fabric…) and not yet in the notebook.
- **Every transition has a visible cause**: an impact, a fall, passing through something. A plain fade is a confession.
- **The product is really there**: its data, its screens, its shapes, melted into the material.
- **It would not work for another project.** If you can swap the logo and change nothing else, keep looking.

Length: 15 to 20 s for a big announcement, 6 to 10 s for a small one. A strong shot in the first second, one sentence on screen at a time, a real ending on the logo.

## 3. Stills, shown before anything moves
```
python3 <skill>/scripts/film.py new <folder>
```
Put the folder outside the repository being filmed, unless told otherwise. Read `references/engine.md`, then write `stage/scene.glsl` (shapes, materials, lights), `stage/film.js` (timeline) and the text in `stage/index.html`.

Render 3 or 4 key moments with `node render.js stills 0.8,4,9`, **look at them yourself**, fix them, and only show what you would be proud of. The user approves the look here, because redoing it later costs far more.

## 4. Moving draft with music
1. Put the picture's impacts on the beat (120 BPM: one beat = 0.5 s).
2. Run `node render.js draft`, then `film.py sheet <folder> draft`, and look at the contact sheet. For fast passages, render closely spaced stills.
3. Make 2 or 3 musical moods with the **soundtrack** skill, as `sounds/1-name.m4a`, `sounds/2-name.m4a`…
4. Run `film.py choose <folder>`, then open `choose.html` for the user.

Ask what bothers them, and at which second. Tell them you cannot hear the sound. When they criticise a passage, look for the cause: "the dot is too far left" may also mean "there is nothing behind it". Fix picture and music together.

Rules that hold for almost every film:
- the thing that matters sits close to the centre;
- nothing floats in a void: it needs a ground, a ring, a line, something behind it;
- when an element moves, what it measures changes too;
- the music never stops dead in the middle.

## 5. Final render
First measure the time per frame with `node render.js stills` on one instant of each scene, and announce a computed duration. A scene above 1 s per frame deserves to be lightened (see `engine.md`).

Run `node render.js final` in the background, then `film.py build <folder> sounds/<choice>.m4a`. The script prints `OK` or `FIX`: fix every `FIX`. Then look at the contact sheet and a few full-size frames:
- text is readable, nothing touches it or passes in front;
- blacks are neutral, no band on the horizon, no dirty grain in reflections;
- numbers and dates agree from one shot to the next;
- no empty frame between two scenes.

**Vertical** (TikTok, Reels, Shorts): add `v` at the end of each command. Really reframe, with `V` in `film.js` and `.v` in the CSS, and keep text away from the top, bottom and right edge, which the apps cover with buttons. Ask which formats are wanted before the final render.

## 6. Deliver
Give the path of the video, a short post in the user's own tone, what is staged, and a reminder to check the licence of the sounds. The user does the publishing.

## 7. Keep the notebook
Update `notebook.md` as soon as the user has given an opinion: it is what makes the next video better.
- their feedback, turned into a general rule with its reason;
- the idea, material and music used, so they are not repeated;
- effects that worked, with the path to the code.

Keep it short, merge duplicates, and only write what they really said or approved.
