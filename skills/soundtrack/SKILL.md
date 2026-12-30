---
name: soundtrack
description: Builds the soundtrack of a short video (music, sound effects, mix) locked to the picture, from real recorded loops (the Mac's Apple Loops) or a track the user supplies, never generated music. Use it whenever music, sound, effects, mood or mixing come up for a video, an animation or a product launch, even if nobody says "soundtrack", and when existing music sounds AI-made, falls flat, has a hole or does not fit the picture.
---

# Soundtrack

Work like a sound editor: the picture decides, the music follows. You cannot hear the result. Measurements catch technical faults, but only the user can judge by ear, so let them compare truly different versions quickly, and tell them plainly that you could not listen.

## 1. Write the score before any sound
Read the timeline in the video's code (or find the cuts with ffmpeg) and write:
- the **energy, 1 to 5, second by second**: calm, tension, **one** peak, breath, ending. It goes into the code as `energy=[(second, level), …]`, drives the music and is checked at the end;
- the **impacts**: the exact instant of every hit, appearance and landing;
- the **gestures** and what each thing is made of.

If the energy is flat, or the peak lands on a weak image, the problem is the edit: propose a change there first. The strongest contrast is a drop to almost nothing just after the peak, when the picture stops too.

## 2. Two or three real alternatives
Change the genre, tempo, instruments **and** structure, not only the melody: a brass band, plucked strings and nothing but drums are three proposals; three synth loops are one. At least one should surprise. Give each its own air in the calm passages too: with shared effects and no music, the opening, the silence and the ending are the same sound in every version.

`python3 scripts/soundtrack.py 120` lists the families of loops up to 15% away from the tempo; `python3 scripts/soundtrack.py 120 funk brass conga` details those whose name or folder holds one of the words, with measured tempo and key (`t` = beats): loops are stretched to follow the film, even if its tempo moves. Beyond 15 to 20% the stretch starts to be heard: `part` warns you.

- Stay in one family (same players, same key); only the drums may come from elsewhere. `key=±n` moves a loop by semitones to join another one.
- 3 or 4 elements are enough. A bass line that enters says more than a fourth synth.
- If the user supplies a track, keep it whole, cut the picture to it, and ask whether they have the right to use it.

## 3. Arrange
- One piece from start to finish. The most jarring mistake is a stop followed by something else: the ear hears two pieces glued together. To lower the energy, transform what plays (`cut` closes a filter, `gain`), or let the picture stop it (a freeze, a joke that falls flat) and bring back the **same** music.
- Give each entrance a cause in the picture, and start the loop there: `start=second` puts its first beat on the impact.
- Accelerate with the picture: `Mix(20, [(0,120),(8,120),(10,140)])`. If the film has speed ramps, pass the same list as `ramp=` and keep writing story seconds: effects, entrances and hits move with the picture.
- A hit that drowns in a busy bar: cut the music a tenth of a second before it (`m.stop(a, b)`) rather than raising the hit.
- Real silence: before the first impact, at a freeze, before the final joke. Declare it in `silences`.

## 4. Sound design: every gesture sounds like its matter
| Function | For |
|---|---|
| `hit(matter, size, force)` | anything struck or landing: `wood fruit stone glass metal plastic paper clay type`. Size 1 = the palm of a hand |
| `roll(d, matter, speed)` · `slide(d, note, note)` · `squish(d)` | rolling, sagging or growing, soft and wet |
| `whoosh(d, peak, low, high, turn)` · `riser(d, note)` · `sweep(d)` | fast moves, tension, wide air |
| `cork` · `key` · `tick` · `plink` · `glass` · `boom` | pops, typing, small signs, notes, ringing, weight |
| `room(d, low, high)` | the air of a place, so that silence is not empty |
| `cuts("loop name")` | the single strokes of a recorded loop: a real drum or clap to place by hand |
| `lay((sound, delay, dB), …)` | your own layers: contact, body, tail |

- Important gestures have layers: the air before, the contact, the weight, what rings after. Small ones have a single quiet sound.
- Repeated gestures vary by themselves; also vary size, force and `pan` with the place on screen.
- Tune notes to the key. A series of objects becomes a melody.
- Quiet passages need quiet effects. If a tiny gesture is as loud as the peak, the peak is gone: this is the most common reason for a flat mix.
- An effect without a visible cause is one too many. A line of text that lands without a sound, the last one above all, is the opposite fault.

## 5. Write and check
```python
import sys; sys.path.insert(0, "<skill folder>/scripts")
from soundtrack import *
m = Mix(17, 120, hits=[2, 8, 14], silences=[(0, 2)], energy=[(0,1),(2,3),(8,5),(9,1),(14,4),(17,1)])
m.part("Drop the Funk Bass 01", -19, [(2, 8), (9.5, 16)], "bass", start=2, cut=[(2, 600), (8, 16000)])
m.fx(hit("stone", 3), 2, -5)
m.write("track.m4a")
```
`level` is LUFS for loops, peak dB for effects. Starting points: drums -17, bass -19, chords -21; big impacts -3 to -6, gestures -10 to -16, details -20 to -28.

`write` prints the loudness of each second and `OK` or `FIX`: holes, flatness (calm and peak less than 7 dB apart; good films reach 11 to 15), score not followed, impacts with no attack or their delay in ms, spectrum, clashing keys. Clear every `FIX`, or explain why it is wanted. It also writes `track.sources.txt`: every loop used and its licence page.

Then give the score, the printed measures and a sheet of the film to a **new** sub-agent, and ask where the sound contradicts the picture, which gesture is mute, and where it would get bored.

## 6. Let them choose
Put the versions **on the video**, on a local page with one button per version. Give your preference in one sentence, and list the seconds worth listening to: the loudest hit, the quietest passage, every stretched loop, the last sound. Before publication, remind them to check the licence of the sounds.
