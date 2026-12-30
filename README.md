# Spectacular video

**Two [Claude Code](https://claude.com/claude-code) skills that turn a project into a short launch video that doesn't look AI-made.**

### ▶ [Watch the films with sound](https://juiiceee.github.io/video-spectaculaire/)

They play right in your browser, nothing to download.

[![The film: a text cursor becomes a screen, plays two films made with the skill, then writes its name](docs/film.gif)](https://juiiceee.github.io/video-spectaculaire/)

*Click the picture to open the page. Films: the skill filmed by itself, [Kve](https://github.com/Juiiceee/kve) and [Facio](https://github.com/Juiiceee/Facio).*

Every frame is computed: real reflections, refraction, depth of field and motion blur, from shapes written in code. No video generator, no stock footage, no template. The music is built from recorded loops and cut to the picture.

## Use it

Open Claude Code in your project and ask:

- "make a video of this project"
- "make a video about the label scan, fast and techy"
- "make the video for version 0.4.1 to 0.5.1"

It works with you in steps, and you decide at each one:

1. **Ideas and script.** It finds the main thing your project does, pitches 2 or 3 concepts, then writes a short script. You approve it before any picture.
2. **Stills.** You approve the look before anything moves.
3. **Draft.** A moving version with 2 or 3 soundtracks to compare. Fresh critics review it, and you say what bothers you.
4. **Render.** 1080p, horizontal or vertical, in **express** (30 fps) or **final** (60 fps) quality, with automatic checks for missing, black or frozen frames, colour shifts and loudness.
5. **Tidy.** Once you like it, only the film and its small source folder stay.

It keeps a private notebook of your feedback and the ideas already used, so the next film starts from there.

## Install

You need a **Mac**, [Claude Code](https://claude.com/claude-code), Node.js, Python 3 with NumPy, and ffmpeg.

```sh
git clone https://github.com/Juiiceee/video-spectaculaire.git
mkdir -p ~/.claude/skills && cp -R video-spectaculaire/skills/* ~/.claude/skills/
pip3 install numpy && npx playwright-core install chromium
```

The music comes from the Apple Loops that GarageBand and Logic Pro install. Without them, supply your own track. To update, pull and run the `cp` line again: your notebook is kept.

## What's inside

| | |
|---|---|
| [`spectacular-video`](skills/spectacular-video/SKILL.md) | the method, the renderer (a WebGL2 path tracer driven by headless Chromium) and the checks |
| [`soundtrack`](skills/soundtrack/SKILL.md) | arranges loops at any tempo, tunes sound effects to the key, follows an energy score, mixes, and detects holes and flat passages. Works on its own too |

## Good to know

- **macOS only for now.** The renderer asks for Metal, and the loops are Apple's. Ports are welcome.
- **It is young.** A new subject means new shapes, so expect a few rounds of feedback. The source of two more films is in [`references/examples`](skills/spectacular-video/references/examples).
- **Rendering takes time.** For a 20-second film on an Apple M5: about 8 minutes in express, 43 in final. The two look almost the same.
- **Claude can't hear.** It measures the sound; you judge it.

## Licence

Code: [MIT](LICENSE). The Geist typeface is under the [SIL Open Font License](skills/spectacular-video/assets/starter/stage/geist-OFL.txt). The Kve and Facio names and logos are not covered by the MIT licence.

No Apple Loops are included. Apple [allows them in your own commercial videos](https://support.apple.com/en-us/102034), but not redistributed as loops. Check the terms that apply to you before publishing.
