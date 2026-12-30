# Having the film judged by fresh eyes

You wrote the film, so you see what you meant. Someone who only sees the pictures sees what is there. After each draft worth judging, prepare the material and start a **new** sub-agent, one per round, with nothing but this:

```
python3 scripts/film.py review <empty folder outside the film> <film folder or mp4>    # alone
python3 scripts/film.py review <empty folder outside the film> <one.mp4> <other.mp4>   # blind: they become A and B
```

Prompt (fill in the folder, change nothing else, do not say who made it, what it sells or what you worry about):

> You are the creative director of a motion design studio. Folder <F> holds a short film as timed pages (6 images per second, read left to right), a few large frames and its loudness curve. It is a draft: ignore grain and softness, they go away in the final render. Look at every page, then answer, short and blunt, with seconds:
> 1. What is the product and what does it do for me? What is the idea of the film in one sentence? What did you not understand?
> 2. At which second would you scroll away, and why?
> 3. The three weakest shots, and what is wrong with each.
> 4. Is there a dead passage? A transition without a cause? A shot you would cut? Unreadable or clipped text, flaw in the picture? Say "none" when there is none, and separate real faults from matters of taste.
> 5. What looks generated or like a template? What looks like the work of a very good studio?
> 6. A mark out of 10 against the best product films you know, and the one change that would raise it most.
> Look only at this folder. Do not flatter.

For a blind pair, add: *"There are two films, A and B. Answer for both, then say which one you would put in your showreel and why."* Swap which one is A from one round to the next.

How to use it: fix the most serious point first, not the easiest. A misunderstanding of the product outranks any flaw in the picture. If two critics in a row stumble at the same second, the shot is wrong, however much you like it. A critic always finds three weakest shots, because you asked for them: what counts is whether they are faults, and whether the next critic finds them too. A critic can also be wrong: check the frame at full size before changing it.

## The script, read cold
Before the first picture, give a new sub-agent only the "seconds" and "what we see" columns, without the texts, the product's name or your intentions, and ask:

> This is the storyboard of a short product film, without its texts. What does the product do, and for whom? What is its main feature? Is anything false or odd in real life? Which row did you not understand?

If the answer names a secondary feature, or trips on a fact (wine that spoils in nine minutes), rewrite the script, not the caption. Do the same with the finished draft: the critic's first answer must match the pitch sentence.
