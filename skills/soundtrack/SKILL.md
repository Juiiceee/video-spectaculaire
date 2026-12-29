---
name: soundtrack
description: Builds the soundtrack of a short video (music, sound effects, mix) locked to the picture, from real recorded loops (the Mac's Apple Loops) or a track the user supplies, never generated music. Use it whenever music, sound, effects, mood or mixing come up for a video, an animation or a product launch, even if nobody says "soundtrack", and when existing music sounds AI-made, falls flat, has a hole or does not fit the picture.
---

# Soundtrack

Work like a sound editor: the picture decides, the music follows. You cannot hear the result. Measurements catch technical faults, but only the user can judge by ear, so let them compare truly different versions quickly, and tell them plainly that you could not listen.

## 1. Read the picture's score
Read the timeline in the video's code (or find the cuts with ffmpeg) and note:
- the **impacts**: the exact instant of every hit, appearance and landing;
- the **sections** and their energy, from 1 to 5;
- the continuous **gestures**: a fall, a rise, a zoom, a liquid draining.

Choose the tempo with the picture: at 120 BPM, one beat lasts 0.5 s. If the picture is not locked yet, offer to move its impacts onto the beat.

## 2. Choose the material
`python3 scripts/soundtrack.py 120 [word]` lists loops by family, with their **measured** tempo and key (`t` = beats). A loop's name does not guarantee its tempo.

- Stay in **one family**: same players, same key, same sound. Only the drums may come from elsewhere.
- 3 or 4 elements are enough: drums, bass, chords, perhaps one colour.
- If the user supplies a track, keep it whole and cut the picture to it. Ask whether they have the right to use it.
- Before publication, remind them to check the licence of the sounds.

## 3. Arrange
One piece of music from start to finish. The most jarring mistake is the **change of direction**: everything stops, then something else starts. The ear hears two pieces glued together.

- To lower the energy, **transform** what is playing instead of cutting it: a closing filter (`cut`), drums pulled back (`gain`), always keeping bass or chords as the thread.
- Give each change a **cause in the picture**. The liquid drains, so the music sinks; the drop falls, so it rises again.
- Spread transitions over 1 to 2 bars, and bring elements in one by one.
- Real silence only works **before the first impact**, or as a breath of half a beat at most right before a hit. Declare it in `silences`.
- Let the ending ring out instead of cutting it.

## 4. Sound effects
Tune them: `plink`, `boom` and `glass` take a MIDI note, chosen from the key of the music. A series of objects can become a melody. Place them at the exact instant of the picture, under the music, and pan them by screen position. An effect without a visible cause is one too many.

## 5. Write and mix
Write one small script per video:

```python
import sys; sys.path.insert(0, "<skill folder>/scripts")
from soundtrack import *
m = Mix(17, 120, hits=[2, 8, 14], silences=[(0, 2)])
m.part("Drop the Funk Bass 01", -19, [(4, 16)], "bass", cut=[(10, 16000), (11, 600), (13.8, 6000), (14, 16000)])
m.fx(boom(36), 2, -7)
m.write("track.m4a")
```

`level` is in LUFS for loops and peak dB for effects. Starting points: drums -18, bass -19, chords -21, colour -26; impacts -7, small notes -20. The engine handles loop phase, low end reserved for the bass, breathing with the kick, shared room and final loudness. It refuses a loop that would drift.

`write` prints `OK` or `FIX`. Clear every `FIX` before letting anyone listen, above all `hole` (a drop of more than 6 dB in half a second).

## 6. Let them choose
Offer 2 or 3 contrasting moods, cut **to the video**, on a local HTML page with one button per version. For a criticised passage, restart playback just before it. Give your preference and its reason in one sentence.
