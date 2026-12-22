# Edulater

Learn how things work by playing with them: games, 3D models, simulations and short films.
Topic 1 is the **Transformer**, the kind of AI behind chatbots.

**Live: [raunakpatil.github.io/edulater](https://raunakpatil.github.io/edulater/)** · **Plan: [ROADMAP.md](ROADMAP.md)**

**Ready to play:** 1 The problem, 5 Position, 6 Attention, 7 Many heads, 8 The block, and 12 The interview
(so far with questions about those five). The other stations show what's planned.

## Run it

```
git clone https://github.com/raunakpatil/edulater.git
cd edulater
python -m http.server 8770
```

Open http://localhost:8770. There is no build step. Opening `index.html` directly won't work, because browsers block modules there.

## Where things are

| File | What it is |
|---|---|
| `js/stations/<id>.js` | One file per station. Work in your own ones |
| `js/stations.js` | Names, owners and plans of all stations (shared) |
| `js/main.js` | Shows the home page or a station (shared) |
| `js/lib/` | Ready-made parts for every station: game frame, film player, picture questions, new words, 3D stage, sounds, progress (shared) |
| `css/site.css`, `css/play.css` | The look, and the look of the ready-made parts (shared) |
| `css/<id>.css` | Styles for one station only (`css/inside.css`: stations 5 to 8 and 12) |
| `data/` | Real model results the pages show |
| `tools/make_problem.py` | Asks GPT-2 small and writes `data/problem.json` |
| `tools/make_inside.py` | Looks inside GPT-2 small and writes `position.json`, `attention.json`, `heads.json` and `block.json` |
| `films/`, `film/` | The code of the films, and the finished videos |
| `vendor/`, `fonts/` | three.js and Tone.js (MIT), Barlow (OFL), with their licences |

To start a station, fill in `build(root)` in its file and set `ready` to `true`. Station 1 is the example to copy from:
its page is in `js/stations/problem/`. Its parts:

```js
game({ id, title, how, start({ body, right, wrong, finish }) {} })   // finish(beads 1 to 3, headline, what it taught)
film('problem', 'The problem', 33)                                   // plays film/problem.mp4, with captions
questions('problem', [{ q, pic, o: ['...'], a: 0, why }])            // a: index of the right answer
```

For the interview, add your questions to `js/stations/interview/ghanshyam.js` or `raunak.js`, in the same form as the ones there.

Write `[[term]]` in a text to link a word to its explanation in `js/lib/glossary.js`.

## The films

Each film is code: what the narrator says is in `films/scripts.json`, what happens is in `films/scenes/<id>.js`.
Films with `"look": "night"` share one style: dark sets, pools of light, a slow camera. Its ready-made parts (cork board, paper slips,
beads, threads, lamps, labels, camera moves) are in `films/cinema.js`. Real GPT-2 numbers used in films are in `films/real.js`. To make one you need
Node, ffmpeg, Python with `kokoro-onnx` and `soundfile`, the two Kokoro model files, and `gsap.min.js` and the sound effects in
`films/assets/` (they come with HyperFrames and aren't in this repo; Raunak has them).

```
python films/voice.py <folder with the Kokoro model> problem
node films/build.mjs problem
node films/make.mjs problem
```

## Work together

1. `git switch main`, `git pull`, then `git switch -c station/tokens` (your station's id)
2. Commit, then `git push -u origin station/tokens`
3. Open a pull request. The other person tries it out and reviews it
4. Merge it. The live site updates by itself within a few minutes

Say it in Slack before you change a shared file. Never commit passwords, keys or personal data. This repo is public.
