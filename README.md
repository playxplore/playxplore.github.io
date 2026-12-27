# PlayXplore

A learning platform: understand how things work by playing with them, with games, 3D models, simulations and short films.
Each subject is a course. The first course is **How a Transformer works**, about the kind of AI behind chatbots.

**Making something new? Read [GUIDE.md](GUIDE.md) first:** our rules for courses, levels, games and films. `node tools/check_course.mjs <course>` checks them.

**Live: [playxplore.github.io](https://playxplore.github.io/)** (until December 2026: Edulater, raunakpatil.com/edulater) · **Plan: [ROADMAP.md](ROADMAP.md)**

**Ready to play in course 1:** all 12 stations. Every station but the interview has a film.

## Run it

```
git clone https://github.com/playxplore/playxplore.github.io.git
cd playxplore.github.io
python -m http.server 8770
```

Open http://localhost:8770. There is no build step. Opening `index.html` directly won't work, because browsers block modules there.

## Where things are

| File | What it is |
|---|---|
| `js/stations/<id>.js` | One file per station. Work in your own ones |
| `js/courses.js` | The list of courses: name, cover, opening and stations of each (shared) |
| `js/rag/` | The second course, "How RAG works": `stations.js` is its plan, `words.js` its new words, and every station has its own file, like in `js/stations/`. It has its own look, a sea chart: `css/rag.css`, `draw.js` (drawings), `day.js` (3D colours and light), `props.js` and `machines.js` (models), `chart.js` (the course page). `rig.js` is the frame of its games, `boss/` its final boss |
| `js/stations.js` | Names, owners and plans of the Transformer course's stations (shared) |
| `js/main.js` | Shows the home page, a course or a station (shared) |
| `js/rag/map/` | The course page of the RAG course as a 3D sea map: `plan.js` says where the islands are for a landscape screen, a phone on its side and a portrait screen, `sights.js` has the landmark of every station, `land.js` the islands, `sea.js` the water, `map.js` puts it together. `js/rag/chart.js` makes the links on top, and a flat chart for browsers without 3D. |
| `js/rag/*/` small games | Besides its main game, a RAG station can have a short second one about a point that is hard to grasp: `vectors/votes.js`, `index/shifts.js`, `search/follow.js`, `augment/customs.js`, `answer/tip.js` and `checks/room.js`. Their numbers and answers come from `tools/rag_more.py`. |
| `js/learn/` | The third course, "Machine learning, part 1" (until December 2026 "How supervised and unsupervised learning work"), finished, films included. `stations.js` is its plan, `words.js` its new words, `stem.js` the course page (a rainforest: every level is a monstera leaf on one liana), `trail.js` the forest behind a lesson, with the liana that holds its headings and its game, `liana.js` draws lianas and twigs for both, `jungle.js` draws the forest and the jaguar, `monstera.js` the leaf of a level, `flower.js` draws an iris from its measurements, and `kit.js` has the parts that levels share (maps, handles, dials, the frame of a game). The machines are real and learn in the browser: `line.js`, `near.js` (nearest neighbours), `fit.js` (lines), `branch.js` (trees), `halves.js` (old and new flowers), `groups.js` (k-means), `shadow.js` (PCA) and `bee.js` (rewards). Its look is `css/learn.css`, and its 150 flowers are `data/iris.json` (made by `tools/make_iris.py`) |
| `js/models/` | The course "Machine learning, part 2", in a watchmaker's workshop. `stations.js` is its plan, `train.js` the course page (a watch movement, one gear for each level), `kit.js` what every level is made of. `ml.js` has all the learners in plain JavaScript (trees, forests, boosting, ridge, a small neural network), so everything is really trained in the page. The data comes from a made-up watch company: `watches.js`, `returns.js`, `sales.js`, `shelf.js`, `lathe.js`, `loans.js`, `months.js` |
| `js/models/order/` | Its final boss "The big order", a real-time game with all of these models. `boss.js` is its page |
| `js/kitchen/boss/` | The final boss of course 4: one Saturday night. `night.js` is the evening from start to end, `hours.js` the seven small games, `midnight.js` the last one, `stage.js` the canvas they're drawn on. To try it on your own computer: `?boss=1#kitchen/boss`, or `?boss=5` for the fifth hour. The program you build is `js/kitchen/code/night.py` and `night.ts` |
| `js/transformer/space/` | The final boss of "How a Transformer works": a space shooter above the moon. `rules.js` has the three rounds (no graphics, so a test player can play them in node), `scene.js` draws them, `game.js` holds everything together. The real GPT-2 splits and chances, and the real training run, come from `tools/make_shooter.py` (`data/boss-space.json`). The calm version is `js/boss/` |
| `js/hotel/pinball/` | The final boss of "SQL basics": a pinball table that builds real SQL queries. `ball.js` moves the ball and computes the line of light (no graphics, so it can be tested in node), `table.js` draws the table, `steps.js` has the questions, `game.js` the three rounds. The calm version is `js/hotel/boss/` |
| `js/hotel/` | The fifth course, "SQL basics", in a grand hotel in 1928. `stations.js` is its plan, `lobby.js` the course page (the key rack), `parts.js` what every level is made of, `desk.js` the front desk: answers as tables, questions made of tiles, and a place to type SQL. `wall.js` shows all 72 rooms, `ribbons.js` two tables with ribbons between matching rows, `draw.js` has the small drawings |
| `js/hotel/db.js`, `db-worker.js` | The hotel's books: a real SQLite database (`vendor/sqljs/`) that runs in the visitor's browser. `main` is read only, `sand` is a copy that may be changed. The data is `data/hotel.sql`, made by `tools/make_hotel.py`. Everybody in it is made up |
| `js/hotel/boss/` | The final boss of course 5: the case of suite 312. `case.js` has the ten steps, `night.js` runs them, `serenade.js` plays the ending. To try it on your own computer: `?boss=1#sql/boss`, or `?boss=5` for the fifth step |
| `js/evals/` | The course "Evals & error analysis", at a club for miniature race cars. `stations.js` is its plan, `track.js` the course page (one long track, and the cars drive on it), `ring.js` the cars, `heat.js` a race with one lane for each car, `parts.js` what every level is made of, `draw.js` the small drawings, `stats.js` the arithmetic of chance. `marshals.js` and `models.js` read the real results |
| `js/evals/boss/`, `css/race.css` | Its final boss: race night. `race.js` is the race (four rounds, a rival, best times and a ghost), `ring3d.js` the track in 3D. `night.js` and `drive.js` are the calm version with eight stations, for reduced motion and devices without 3D. To try it on your own computer: `?boss=1#evals/boss` |
| `tools/blender/export_race.py`, `tools/pack_scans.py` | They make `art/evals/boss/`: the models of the race track from Blender, and the asphalt and the night sky from photoscans (Poly Haven, CC0) |
| `js/news/` | The course "LangChain & LangGraph", in a newspaper glued from paper scraps. `stations.js` is its plan, `house.js` the course page (the house, cut open), `parts.js` and `bits.js` what every level is made of. `stop.js` gives everything its rhythm, twelve pictures a second, and `glue.js` puts pictures together out of scraps |
| `js/news/board.js`, `vendor/langgraph/` | The board with rooms and tubes, and the real LangGraph that runs it, as one file for the browser. What the language models say was recorded before, with local models: `tools/make_news_talk.py` writes `data/news*.json` |
| `js/news/boss/` | Its final boss: one night, from 23:10 to five. `night.js` has the eight rooms, and in the end LangGraph runs what the visitor has built |
| `js/context/` | The course "Context engineering", in a baroque theatre. `stations.js` is its plan, `house.js` the course page, `stage.js` the painted stage where the context hangs on ropes, `parts.js` what every level is made of |
| `tools/context_budget.py`, `tools/context_long.py` | The measurements of levels 2 to 4: how a small window fills up, what similar and unrelated notes do to 20 questions, and whether the place in the text matters. `context_samples.py` and `context_prompts.py` record part 2, `context_filters.py` part 3, `context_memory.py` part 4, `context_room.py` part 5, `context_real.py` part 6 |
| `js/context/boss/`, `css/night.css` | Its final boss: opening night. `night.js` is the evening with its eight settings, `theatre.js` the 3D theatre. To try it on your own computer: `?boss=1#context/boss`, or `?boss=5` for the fifth message. `tools/context_boss.py` recorded the answers |
| `js/lib/cine.js` | Film-like graphics for 3D games: baked surfaces, wood and stone with real depth (parallax occlusion mapping), a mirror floor, car paint with flakes, light and smoke in the room, motion blur, glow. A game that gets slow gives up one effect after the other |
| `js/home/context.js`, `tools/poster_figure.py` | The poster of the course, and the tool that inks its painted figure |
| `tools/make_context.py`, `tools/context_marks.json` | They record what a real language model on your own computer answers to every possible context in the games, five times each, and write `data/context-*.json`. The marks say which answers are right: Claude read them all |
| `tools/stage_art.py` | Cuts the paintings of the theatre into pieces for `art/stage/`. The paintings are on Raunak's computer |
| `js/python/` | The course "Python basics", for people who have never programmed, in a red desert with a real python. `stations.js` is its plan, `way.js` the course page (one long python between the stones), `kit.js` what every level is made of, and `desk.js` the place where visitors write and run programs. `snake.js` and `gl.js` draw the python, `stage.js` puts it into the desert, `threads.js` ties names to values. A browser without WebGL shows coloured fields instead of the python |
| `js/python/py.js`, `vendor/pyodide/` | Real Python 3.14 for this course (Pyodide), in the visitor's browser. `worker.js` keeps it in a thread of its own, so a program that never ends can't freeze the page. `runner.js` watches every line and hands back Python's own error messages |
| `js/python/boss/` | Its final boss: one program in six steps, about where the money goes in a made-up month |
| `js/ship/` | The course "How to build and ship an AI app", in the hangar of an airship. `stations.js` is its plan, `hangar.js` the course page, `kit.js` what every level is made of, and `ways.js`, `rounds.js` and `tables.js` the parts of its games. `server.js`, `worker.js` and `server.py.js` run a real FastAPI app in the visitor's browser (`vendor/pyodide/packages/`), and `provider.py.js` plays the provider of the model. The answers of the model are recorded: `data/ship-*.json` |
| `js/ship/launch/` | Its final boss, a real-time game: `rules.js` are the rules without any picture, `world.js` draws the airship with three.js, `game.js` puts both together |
| `js/rain/` | The course "Data collection and preparation", in a night city made of falling data. `stations.js` is its plan, `street.js` the course page, and `city.js` the moving city (three.js, no picture files). `kit.js` has what every level is made of, `wall.js` the wall of bikes. `lab.js`, `worker.js` and `lab.py.js` run real pandas in the visitor's browser (`vendor/pyodide/packages/`) |
| `js/rain/flood/` | Its final boss, "The flood": a ride through the city, where rows come towards you. `rules.js` has the rounds, the mistakes and the price model at the end (no graphics, so a test player can play it in node), `world.js` draws the city, the rider and the rows with `js/lib/cine.js`, `game.js` holds everything together, and `css/flood.css` is its display |
| `tools/make_bikes.py` | Makes the used bikes of this course, `data/rain/*.csv`. They're made up, so we know the truth behind every gap |
| `js/tune/` | The course "How fine-tuning works", in a bonsai garden. `stations.js` is its plan, `garden.js` the course page, `kit.js` what every level is made of. `brain.js` is a tiny transformer that really trains in the visitor's browser, `worker.js` gives it a thread of its own, and `shop.js` is its small world of words. Its first training and its adapters come from `tools/tune/` (`node tools/tune/pretrain.mjs 1500`, then `node tools/tune/adapters.mjs`), and lie in `data/tune-*`. The saved answers of a big model and the four models of level 19 come from `record.mjs` and `candidates.mjs` in the same folder |
| `js/tune/storm/` | Its final boss, a real-time game with a real training: `deck.js` makes the slips that the storm brings, new every time, and `game.js` is the game itself. Its picture `art/tune/storm.webp` comes from `tools/tune/storm_art.py` |
| `tools/make_desert.mjs` | Draws the desert of this course at four times of day, `art/python/*.webp`, with the same soft random numbers as `js/python/noise.js` |
| `js/python2/` | The course "Python, part 2", for people who know the basics, in an old Indian stepwell. `stations.js` is its plan, `well.js` the course page (the way down the stairs, one lamp for each level), `kit.js` what every level is made of, and `places.js` says where things stand in the pictures. The programs run in the same real Python as in part 1 |
| `js/python2/boss/` | Its final boss: the log of a made-up web shop that stopped at 12:07. `log.js` writes the log, `rooms.js` has the six steps |
| `js/home/serpent.js` | The python on the posters of both Python courses |
| `js/cloud/` | The course "How AWS, Azure and Google Cloud work", at a container harbour in the evening. `stations.js` is its plan, `dock.js` the course page (a ship with one box for each level), `kit.js` what every level is made of (the switch between the three clouds, the commands, the drawings), `practice.js` the practice cloud: a simulation of a terminal and a bill that creates nothing real. `whichcloud/map.js` has the names of 55 services on all three clouds |
| `js/cloud/boss/` | Its final boss: put a bakery's shop online in five steps, and get it through the busiest day. `day.js` computes that day in steps of 5 minutes |
| `tools/light/` | Computes the pictures of the stepwell, `art/python2/*.webp`, and of the harbour, `art/cloud/*.webp`, by following rays of light (`trace.js`). `scenes.js` describes the stairs, the stone and the water, `films.js` what's behind the films of part 2, and `cloud.js` the harbour, the crane, the ship and the servers. `.venv/bin/python tools/light/make.py` says what there is |
| `tools/collage.py`, `tools/make_news.py` | They glue the pictures of the newspaper course together from print. The paintings below them are on Raunak's computer |
| `tools/ring.py`, `tools/make_evals.py` | The made-up club: its handbook, 60 messages, 30 secret ones, and what a good answer must do. `make_evals.py` lets real language models answer them on your own computer, times them, lets other models judge them, and writes `data/evals.json`. `ring_labels.json` says which of 180 answers are bad and why: Claude read them all |
| `tools/blender/` | The race track in Blender. `kit.py` is the box of parts, `map.py` the course page, `scenes.py` the pictures of the levels, `cars.py` the cars from 48 sides, `film.py` the films. `tools/pack_ring.py` makes the web versions in `art/evals/` |
| `js/lib/clear.js`, `js/<course>/clear.js` | The concept first: every level opens with a box that says in plain words what the thing is, why we need it and how it works, in the real terms. Near the end comes "In an interview" (`js/lib/asked.js`): real questions, with answers that work without the course's story. The words are in the `clear.js` of each course; the first lines of `js/lib/clear.js` explain the format. The LangChain course has its own version in its pages (`js/news/parts.js`) and `js/news/answers.js`. The plan and the rules: `plans/clear.md` |
| `js/lib/voice.js` | The voice, Paradee, and there is no other. It loads with the page. `reader.js` puts a small speaker behind every longer text, `guide.js` talks you through every game that uses `game()`, and `speaker.js` turns text into speech with a tiny voice model (`vendor/paradee/`, run by `vendor/ort/`) in the visitor's browser. New texts need no recording. If a word sounds wrong, add it to `OWN` in `speaker.js`. A text that should stay silent gets the class `no-voice` |
| `js/lib/fresh.js` | Tells visitors when PlayXplore was updated while their page was open. It works by itself after every publish |
| `js/boss/` | The final boss, stop 13 after the interview: build a Transformer. Its page is `js/stations/boss.js`, and `gate.js` keeps it locked until the interview goes perfectly. `model.js` is the big one, `rounds.js` its ten parts. To try it on your own computer without the interview, open `?boss=1#transformer/interview` (`?boss=7` starts at part 7) |
| `tools/check_course.mjs` | Checks a course against GUIDE.md: names, explanations, interview answers, films, and with `--pages --voice` every page in Chrome and every word of the voice |
| `js/loads.js` | Which files each station needs, so they load side by side. Made by `tools/loads.py`: run it after adding or renaming a file in `js/` |
| `sw.js` | Makes browsers check for new files on every visit, so nobody gets half an update (shared) |
| `js/lib/` | Ready-made parts for every station: game frame, film player, picture questions, new words, 3D stage, sounds, progress (shared). For bigger 3D games: `workbench.js` (beads, threads, dragging), `glow.js` (sparks, beams, glow), `sfx.js` (effects), `bench.js` (a small 3D bench inside a page) |
| `css/site.css`, `css/play.css` | The look, and the look of the ready-made parts (shared) |
| `css/<id>.css` | Styles for one station only (`css/inside.css`: stations 5 to 8, 12 and part of 11) |
| `data/` | Real model results the pages show |
| `tools/make_problem.py` | Asks GPT-2 small and writes `data/problem.json` |
| `tools/make_inside.py` | Looks inside GPT-2 small and writes `position.json`, `attention.json`, `heads.json` and `block.json` |
| `tools/make_rag.py` | Asks Llama 3.1 and a small meaning model everything the RAG course needs (with `rag_parts.py`), and writes `data/rag*.json` and `data/recipe.json`. The made-up handbook is `tools/handbook.json` |
| `tools/make_broken.py` | Breaks GPT-2 small in six ways for station 11 and writes `broken.json` |
| `films/` | The code of the films |
| `film/` | The finished videos, with their pictures and captions. They aren't in this repository, but in [playxplore/film](https://github.com/playxplore/film): see "The films" |
| `film2/` | The same for newer courses, in [playxplore/film2](https://github.com/playxplore/film2). `js/lib/filmhouse.js` knows which film is where |
| `vendor/`, `fonts/` | three.js and Tone.js (MIT); Barlow, Outfit and Harbour, which is Hammersmith One under a new name (all OFL), with their licences; sql.js 1.17.0 (MIT); Josefin Sans (OFL); EB Garamond (OFL); Pyodide 314.0.8 (MPL 2.0) with Python 3.14 (PSF licence) |

Addresses: `#home` lists the courses, `#transformer` is a course, `#transformer/attention` is a station.
Older links such as `#attention` still work.

To add a course, add an entry to `js/courses.js` with its own `id`, `folder` and list of stations. Give its stations ids that no other
course uses, because progress is saved by station id. Mark stations that aren't built yet with `soon: true`.

To start a station, fill in `build(root)` in its file and set `ready` to `true`. Station 1 is the example to copy from:
its page is in `js/stations/problem/`. Its parts:

```js
game({ id, title, how, start({ body, right, wrong, finish }) {} })   // finish(how well it went, 1 to 3: only the sound tells; headline; what it taught)
film('problem', 'The problem', 33)                                   // plays film/problem.mp4, with captions
questions('problem', [{ q, pic, o: ['...'], a: 0, why }])            // a: index of the right answer
```

For the interview, add your questions to `js/stations/interview/ghanshyam.js` or `raunak.js`, in the same form as the ones there.

Write `[[term]]` in a text to link a word to its explanation in `js/lib/glossary.js`.

## The films

**The finished films have their own repository,** [playxplore/film](https://github.com/playxplore/film), because a site on GitHub Pages may have 1 GB at most. Its page is `playxplore.github.io/film/`, so all links stay the same. It's nearly full, so newer courses have their films in a second one, [playxplore/film2](https://github.com/playxplore/film2).
On your own computer, get them once, into the folder `film/` of this repository (git ignores it here):

```
git clone https://github.com/playxplore/film.git film
git clone https://github.com/playxplore/film2.git film2
```

New films are written into the same folder. Commit and push them **there**: `cd film` (or `cd film2`), then `git add`, `git commit`, `git push`. Do that before the course goes online.

Each film is code: what the narrator says is in `films/scripts.json`, what happens is in `films/scenes/<id>.js`.
The concept comes first in every film: it says the real term, and what the thing does. The theme only gives the pictures. The films are calm and have no music, only the voice and quiet effects (`films/quiet.mjs`).

Films with `"look": "night"` share one style: dark sets, pools of light, a slow camera. Its ready-made parts (cork board, paper slips,
beads, threads, lamps, labels, camera moves) are in `films/cinema.js`. Real GPT-2 numbers used in films are in `films/real.js`. The RAG films (`rag-…`) have a set of their own, `films/chart.js`, with the models of the games. Paradee reads them: `SET=rag SPEED=0.93 node films/paradee.mjs recipe` instead of `voice.py`. To make one you need
Node, ffmpeg, Python with `kokoro-onnx` and `soundfile`, the two Kokoro model files, and `gsap.min.js` and the sound effects in
`films/assets/` (they come with HyperFrames and aren't in this repo; Raunak has them).

```
python films/voice.py <folder with the Kokoro model> problem
node films/build.mjs problem
node films/make.mjs problem
```

The films of course 1 play inside the moon base of its level map. `films/lunar.js` is the engine (painted rooms with depth, the robot as a puppet, light, signs), `films/scenes/moon-<level>.js`
what happens in each film, `films/lunar-sound.mjs` puts the voice and the quiet effects under the pictures. The real numbers are in `films/scenes/moon-data.js`, copied from `data/`. The paintings (`films/assets/moon/`) aren't in this repo; Raunak has them.
Ghanshyam's earlier films of levels 5 to 11 are in `films/space/`.

```
node films/lunar.mjs attention
npx hyperframes render films -c moon-attention.html -o films/out/moon-attention_hd.mp4 --quality high
node films/lunar-web.mjs attention && node films/lunar-sound.mjs attention
```

The films of course 3 (`learn-…`) are drawn with the lessons' own code, so they have the same leaves, flowers and machines. `films/forest/kit.js` has the
parts (the liana, signs, boards, maps, and the jaguar that looks over a board), `supervised.js`, `others.js` and `newer.js` say what happens in each film, and `times.json`
when each word is spoken (`voice.py` writes these times to `films/assets/voice/times.json`; copy the ones you made again). `films/frames.mjs` takes the pictures,
here and for `films/space/`. With the site running on port 8771:

```
python films/voice.py <folder with the Kokoro model> learn-rules
node films/forest/render.mjs rules
```

To look at a film without its sound, open `films/forest/index.html?film=rules&t=0`. Our rules for these films: few words on the screen, one thing at a time,
time to understand it before the picture moves on, and something alive in every scene. They follow the guide of
[Claude Animation Base](https://github.com/JohnHeibel/ClaudeAnimationBase).

The films of "How APIs and MCP work" (`rail-…`) are one journey along the railway. `films/rail/kit.js` has the line, the trains that carry the messages, the boards, the signals and
the weather, all drawn with the course's own code; `films/rail/scenes.js` says what happens in each film. They are made like the films of course 3, with the same
sounds (`films/forest/sound.py`) and the same recorder (`films/render.mjs`):

```
python films/voice.py <folder with the Kokoro model> rail-api
node films/render.mjs rail api
```

Copy the new times to `films/rail/times.json` in between. To look at a film without its sound, open `films/rail/index.html?film=api&t=0`.

The signs with the real terms in these films and in those about agents are in `films/terms.js`. If only words in the pictures have changed, `KEEP=1 node films/render.mjs rail api` films them again
and keeps the voice and the sounds of the finished film. On Windows, `CHROMIUM` has to name a chrome-headless-shell, and `SITE` the address of the local site.

The films of "How AI agents work" (`ice-…`) work the same way: `films/ice/kit.js` has the ice, the rover that really drives, the boards and the maps, all drawn with
`js/agents/ice.js`, and `films/ice/scenes.js` says what happens. The two agents in film 12 really drive their hundred nights (`js/agents/rate/trials.js`).
Record one with `node films/render.mjs ice agent`; its times are in `films/ice/times.json`.

The films of "Context engineering" (`context-…`) play on the painted stage. `films/context.json` has the words, `films/context.js` the engine (camera, the machine in its poses, notes on ropes, signs, cards with real answers), `films/scenes/context.js` what happens:

```
SET=context SPEED=0.93 node films/paradee.mjs onlysees
bash films/context-render.sh onlysees
```

The films of course 4 (`kitchen-…`) are anime: painted figures (Nano Banana 3, made in Google Flow) that our own code bends and moves, twelve drawings a second.
`films/kitchen.json` has the words, `films/kitchen.js` the cast, the places and the props, and `films/scenes/kitchen-<id>.js` what happens. Paradee reads them,
the same voice as on the site. The paintings and sounds are in `films/assets/`, which isn't in this repo
(Raunak has them). With the site running on port 8770:

```
node films/paradee.mjs cook
node films/anime.mjs kitchen-cook
npx hyperframes render films -c kitchen-cook.html -o films/out/kitchen-cook_hd.mp4 --fps 24 --quality high --workers 2 --browser-gpu
node films/web.mjs kitchen-cook 20.3
```

The last number is the second of the film that becomes its poster.

The films of course 5 (`hotel-…`) play in the painted hotel: `films/hotel.json` has the words, `films/hotel.js` draws the rooms, figures, tables and brass signs,
and `films/scenes/hotel-<id>.js` says what happens. The paintings are in `films/assets/hotel/` (Raunak has them). With the site running on port 8770:

```
SET=hotel SPEED=0.93 node films/paradee.mjs keyrack
bash films/hotel-render.sh keyrack
node films/hotel-web.mjs keyrack
```

The films of "Evals & error analysis" (`evals-…`) are filmed in Blender: `films/evals.json` has the words and the terms that appear as a sign, `films/evals.py` plans when each line begins, mixes the voice with quiet effects and puts everything together, and
`tools/blender/film.py` has the shots. With the site running on port 8770, and Blender 5.2 in its usual place:

```bash
SET=evals SPEED=0.95 node films/paradee.mjs onelap
bash films/evals-render.sh onelap
```

The films of "LangChain & LangGraph" (`paper-…`) are a paper theatre in stop motion: `films/paper.json` has the words, `films/paper.js` cuts, glues and moves the paper,
`films/scenes/paper.js` says what happens in each film, with the clear boxes and arrows from `films/diagram.js`. They have voice and quiet sound effects, but no music. The rooms are in `films/assets/news/` (`python tools/make_news.py film`). With the site running on port 8770:

```bash
SET=paper SPEED=0.93 node films/paradee.mjs tubes
bash films/paper-render.sh tubes
node films/paper-web.mjs tubes
```

The films of "Python basics" (`python-…`) use the course's own desert and python: `films/python.json` has the words, `films/python/kit.js` and `lesson.js` the big sandstone with the screen, the code on it and the signs, and
`films/python/part1.js` to `part8.js` say what happens in each film. Everything the screen shows is what real Python answers. They have voice and quiet effects, but no music. With the site running on ports 8770 (voice) and 8771 (pictures):

```bash
SET=python SPEED=0.93 node films/paradee.mjs hello
node films/render.mjs python hello
```

In between, copy the times of the words from `films/assets/voice/times.json` (`python-hello`) to `films/python/times.json` (`hello`). To look at a film without its sound, open `films/python/index.html?film=hello&t=0`.

The films of "Python, part 2" (`python2-…`) are made in the same way, with `SET=python2` and `films/render.mjs python2`. A board of slate in the wall of the stepwell shows everything: `films/python2/kit.js` has the letters, stones, frames and arrows, and
`scenes.js`, `data.js`, `functions.js`, `classes.js` and `projects.js` say what happens in each film.

The films of "How AWS, Azure and Google Cloud work" (`cloud-…`) are made in the same way, with `SET=cloud` and `films/render.mjs cloud`. The scenes are in `films/cloud/`, one file for each part of the course, and `kit.js` there has the crane, the servers, the signs and the cables.

The films of "How to build and ship an AI app" (`ship-…`) are made in the same way, with `SET=ship` and `node films/render.mjs ship …`: `films/ship.json` has the words, `films/ship/kit.js` and `parts.js` the things in the pictures, and `films/ship/scenes.js` and `one.js` to `four.js` say what happens in each film.

The films of "Data collection and preparation" (`rain-…`) are made in the same way, with `SET=rain` and `node films/render.mjs rain …`: `films/rain.json` has the words, `films/rain/kit.js` the code rain, tables and walls, `films/rain/parts.js` everything small (a bike, an arrow, a table), and `films/rain/part1.js` to `part3.js` say what happens. On Windows, set `PYTHON=python`.
The films of "How fine-tuning works" (`tune-…`) are made in the same way, with `SET=tune` and `node films/render.mjs tune …`: `films/tune.json` has the words, `films/tune/kit.js` the stage, and `films/tune/scenes.js` (with `scenes-1.js` and `scenes-2.js`) says what happens. Their matrices show the real numbers of the tiny model.

The films of "Machine learning, part 2" (`models-…`) are made in the same way, with `SET=models` and `node films/render.mjs models …`: `films/models.json` has the words, `films/models/kit.js` the stage, and `films/models/scenes.js` (with `scenes-2.js` to `scenes-4.js`) says what happens. Every number in them comes from the models of the course.

## Work together

1. `git switch main`, `git pull`, then `git switch -c station/tokens` (your station's id)
2. Commit, then `git push -u origin station/tokens`
3. Open a pull request. The other person tries it out and reviews it
4. Merge it. The live site updates by itself within a few minutes

Say it in Slack before you change a shared file. Never commit passwords, keys or personal data. This repo is public.
