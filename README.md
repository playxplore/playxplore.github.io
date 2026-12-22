# Edulater

Learn how things work by playing with them: games, 3D models, simulations and short films.
Topic 1 is the **Transformer**, the kind of AI behind chatbots.

**Live: [raunakpatil.github.io/edulater](https://raunakpatil.github.io/edulater/)** · **Plan: [ROADMAP.md](ROADMAP.md)**

This is the starter: the home page and twelve station pages that show what's planned. The stations themselves are still to be built.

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
| `css/site.css` | The look (shared) |

To start a station, fill in `build(root)` in its file and set `ready` to `true`.

## Work together

1. `git switch main`, `git pull`, then `git switch -c station/tokens` (your station's id)
2. Commit, then `git push -u origin station/tokens`
3. Open a pull request. The other person tries it out and reviews it
4. Merge it. The live site updates by itself within a few minutes

Say it in Slack before you change a shared file. Never commit passwords, keys or personal data. This repo is public.
