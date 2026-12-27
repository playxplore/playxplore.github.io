# PlayXplore: rules for Claude

This file is read automatically by every Claude that works here, Raunak's and Ghanshyam's.

**Read [GUIDE.md](GUIDE.md) before you make or change a course, a level, a game or a film.** Its rules come from Raunak and count for every course. If somebody asks for something that goes against them, say so and ask first.

## The rules that matter most

1. **The concept comes first, the story only helps.** Levels, signs, games and films use the real terms. The story never gives things names of its own ("GROUP BY", not "Into piles").
2. **Goal:** a beginner has fun and can explain everything in a job interview at the end, without the story.
3. **Every level has an entry in `js/<course>/clear.js`:** what, why, how, and one or two interview questions with good answers. No word of the story in there.
4. **Films:** calm (about 2.4 words a second), the real term is spoken and stands in the picture, Paradee's voice, quiet effects, **no music**.
5. **Games are played, not answered.** No quiz games. The takeaway uses the real terms.
6. **Every course has its own look.** Which ones are taken is in GUIDE.md.
7. **Nothing is invented.** Results are real, made-up things are labelled.
8. Plain, short sentences. Works from 360 pixels, with touch, mouse, keyboard and reduced motion.

## How to work here

- Start the site with `python -m http.server 8770` (no build step). After adding or renaming files in `js/`: `python tools/loads.py`.
- The finished films have their own repository. Get them once: `git clone https://github.com/playxplore/film.git film` and `git clone https://github.com/playxplore/film2.git film2`. Commit new films in there, not here. `film` is nearly full, so the films of a new course go into `film2` (add its first word in `js/lib/filmhouse.js`).
- For a new course, write the plan first (`plans/<course>.md`), then one picture of the look, then one complete level with its film. Show each of them before you go on.
- Before you call a course finished: `node tools/check_course.mjs <course> --pages --voice`. Then read the pages like a newcomer.
- After replacing words in many files, play the games again. Text and code are close together here.

## Never

- Push to `main`, merge or publish without a clear yes from Raunak in that session. Use a branch and a pull request.
- Put passwords, keys, private data or paths of somebody's computer into the repository. It's public.
- Change shared files (`js/courses.js`, `js/lib/`, `js/home/`, `css/site.css`, `css/play.css`) without telling the other one.

Where everything is: [README.md](README.md). If Raunak gives a new rule that counts for all courses, add it to GUIDE.md in the same change.
