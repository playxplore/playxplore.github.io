# How we make PlayXplore

For Raunak, Ghanshyam and their Claudes. Read this before you start a course, a level, a game or a film. It counts for every course, old and new.
Most of these rules come from things we had to repair. If we learn something new, it gets added here.

## The goal

Somebody who's afraid of technical words opens a course, has fun, and stays. At the end, they can explain every concept in a job interview, in the real words and **without our story**.

So there are two ways to fail: a beginning that frightens people away, or so much story that nobody learns the real thing.

## The short version

1. The real thing comes first, then the picture for it.
2. Everything has its real name: levels, signs, labels, machines.
3. Every level answers three questions: What is it? Why do we need it? How does it work?
4. Every level has a real interview question with a good answer.
5. Short, plain sentences. Every technical word is explained once, and then used.
6. People play. They don't fill in a quiz.
7. Films are calm, say the real term, and have no music.
8. Every course has a look of its own.
9. Nothing is invented without saying so.
10. It works on a phone that's 360 pixels wide.
11. `node tools/check_course.mjs <course> --pages --voice` finds nothing to repair.
12. Nothing goes online without Raunak's yes.

## 1. The concept comes first

A story helps people start and remember. It must never hide what a thing really is.

**What the story may do:** give the pictures, the characters, the job in a game, and a smile. It may explain a thing once: "`WHERE` looks at one row after another, like a doorman."

**What the story may not do:** give things its own names. A node is a node, not a room. After the first comparison, only the real word is used.

| Not like this | Like this |
|---|---|
| Level: "Into piles" | Level: "GROUP BY" |
| "The finder brings the page to the writer" | "The retriever finds the chunk, and it goes into the prompt" |
| "Now it's in ink" | "COMMIT: it's saved" |
| "What freezes the kitchen?" | "What blocks the event loop?" |
| "Nine corners got slower" | "Nine cases got worse. That's called a regression" |
| A machine with the sign "Packer" | The same machine with the sign "Prompt" |

Real words are used in: level names, the first explanation, drawings and signs, what a game says after a move, the takeaway of a game, films, the quick questions, and the interview.

**The test:** cover the pictures and read only the text. Does a newcomer know what the thing is? Would an interviewer accept this answer?

## 2. What a level looks like

From top to bottom, 10 to 15 minutes in all:

1. **The title** is the real name.
2. **One or two sentences** that make people curious. Here the story may speak.
3. **The box: What is it? Why do we need it? How does it work?** It's on the first screen, and on a phone it comes before the first toy. The words are in `js/<course>/clear.js`, and `js/lib/clear.js` puts them on the page.
4. **Something to try at once,** with one or two controls.
5. **New words** to tap, three to five.
6. **The film.**
7. **Two to four short parts** that explain, each with a drawing, a real example, or code in Python and TypeScript.
8. **A game** with three parts.
9. **"In an interview":** one or two questions, also from `clear.js`.
10. **Three quick questions** with pictures.
11. **One line that says what's real and what's made up.**

The last level is a practice interview. After it comes the final boss, where people need everything they've learned. **The boss is a real game, not a questionnaire:** something to do with skill and timing, quick feedback, a goal such as a best time, and something new in every run. What people know decides which action is the right one. People who can't play fast games, or have no 3D, get a calm version. An example is race night (`js/evals/boss/race.js`).

There's no limit on levels. All important topics of the subject belong in the course.

## 3. Words

- Simple English, short sentences, one thought at a time. "You", not "the user".
- First in plain words, then the term in **bold**, then use the term.
- Why something matters comes before how it's done.
- A good interview answer: "I" form, three to five sentences, the real terms, an example, and one limit or trade-off. No word of the story.
- Check facts in the official documentation, not from memory.

An entry in `clear.js` (the whole format is explained at the top of `js/lib/clear.js`, a good example is `js/rail/clear.js`):

```js
export const CLEAR = {
  theme: ['train', 'railway', 'signal'],      // the words of your story. The check looks for them, because they must not be needed here
  names: true,                                // the level's name becomes the title of the page
  titles: ['What is it?', 'Why do we need it?', 'How does it work?'],
  repeat: {
    what: 'A request is **idempotent** if sending it twice has the same effect as sending it once.',
    why: 'Connections break. If you send an order again, it may be there twice.',
    how: '`GET`, `PUT` and `DELETE` are meant to be idempotent, `POST` isn’t. For `POST`, many services accept an **idempotency key**.',
    asked: [{ q: 'What does idempotent mean?', a: ['An operation is idempotent if …'], words: ['retry', 'side effect', 'idempotency key'] }],
  },
};
```

## 4. Games

- **Not a question-and-answer game.** People do the thing themselves: sort, connect, build, steer, repair, or decide while something is running.
- **As real as possible.** A real database answers, the real LangGraph runs, real models wrote the answers. If something is simplified, the page says so.
- **Three parts,** from easy to hard. After a mistake, say what happened and why, and let people try again.
- **The instruction (`how`) names the concept:** "The first round is blocking code: you have to hold the pot. The second round is async: your hands are free."
- **The takeaway at the end** is one or two sentences in the real words, good enough for an interview.
- **No points.** No beads, stars or tickets to collect: Raunak had them removed from every course. A game ends with what people have learned. Touch, mouse and keyboard all work, and nothing depends on colour alone.

## 5. Films

After 40 seconds, people can say what the thing is and what it's good for. One film, one idea.

**The text** has six or seven lines:

1. The problem, in everyday words
2. The term: "That's called a regression." In the third line at the latest
3. What it does
4. How it works
5. The mistake that everybody makes
6. What to remember

**The rules**

| | |
|---|---|
| Pace | 30 to 45 seconds, about 2.4 words a second. `SPEED=0.93`, 0.9 seconds between two lines, 2 seconds before the first and after the last |
| Pictures | One thing at a time, long enough to read. The term stands in the picture while it's spoken (`"terms"`, drawn by `films/signs.py`) |
| Title | The real name of the level. If the level gets a new name, the film does too |
| Voice | Paradee, no other (`films/paradee.mjs`) |
| Music | **None.** Raunak finds it distracting, however quiet it is |
| Effects | Quiet ones for things you can see, about 18 dB below the voice (`films/quiet.mjs`) |
| Loudness | -16 LUFS with one steady gain. Not ffmpeg's `loudnorm`, it turns every pause up |
| Movement | An even rhythm and smooth curves. Nothing trembles. No quick flashes one after the other |
| Files | 1280 × 720, with captions (`.vtt`) and a first picture (`.jpg`), about 3 to 5 MB |

**Where they go:** the finished films (`.mp4`, `.jpg`, `.vtt`) belong into a repository of their own, not into this one. [playxplore/film](https://github.com/playxplore/film) (folder `film/`) is nearly full, so new courses use [playxplore/film2](https://github.com/playxplore/film2) (folder `film2/`): add the first word of your films in `js/lib/filmhouse.js`. See the [README](README.md). Push the films first, then the course.

**Before you make all of them:** make one, show it, and wait for a yes. Look at a strip of pictures from each film, and check it for single white or wrong pictures. How to make films with each of our tools is in the [README](README.md#the-films).

## 6. The look

- Every course is a world of its own, with its own colours, fonts, drawings, sounds and course page. These are taken:

| Course | Look |
|---|---|
| Transformer | A painted moon base at night |
| RAG | A sea chart in daylight, with small models |
| Machine learning | A rainforest |
| Python & TypeScript | Old anime, a ramen kitchen at night |
| SQL | A grand hotel in 1928, Art Deco |
| APIs and MCP | A railway in the mountains |
| Agents | An expedition on the ice |
| Evals | A miniature race track, built in Blender |
| LangChain & LangGraph | A newspaper, glued from paper scraps in stop motion |
| Context engineering | A baroque theatre by candlelight, with wooden stage machinery |
| Python basics | A real python in a red desert, from morning to night |
| Python, part 2 | An old Indian stepwell in the evening sun |
| How AWS, Azure and Google Cloud work | A container harbour in the evening |
| Build and ship an AI app | An airship in its hangar, from the first ribs to the flight |
| Data collection and preparation | A night city made of falling green data, our own design |
| How fine-tuning works | A bonsai garden on an autumn morning |
| Machine learning, part 2 | A watchmaker's workshop: gears, rubies, a pale cloth and night blue |

- **Quality:** detailed, with light, shadow and real materials. Simple shapes with even outlines look cheap. Show a first picture early.
- Text is always easy to read. Nothing important lies on a busy picture.
- No real people, no brands, no logos. Say where AI painted the pictures. Fonts, sounds and models need a free licence, and it's noted.
- The poster on the start page is one scene in the inked style of `js/home/ink.js`: no portrait, no numbers, and a smooth flight into the course.

## 7. Honest

- Never invent results. Run the model or the program, save the answer in `data/`, and name the model.
- Made-up people, places, prices and numbers are labelled on the page.
- If something is simplified, say what's different in reality.

## 8. For everybody

- From 360 × 740 to a big screen, upright and on its side, without sideways scrolling.
- Touch, mouse and keyboard. With reduced motion, everything still works.
- Voice and sound are on at first and easy to switch off. While a text is read, the spoken word gets bigger and bolder. No coloured marker.
- The voice spells words it doesn't know letter by letter. Check new words (`--voice`) and add them to `OWN` in `js/lib/speaker.js`.
- The course page says how long the course takes (`time` in `js/courses.js`, worked out with `tools/course_times.py`).

## 9. A new course, step by step

1. Get the newest `main`. Say in Slack which subject you take and which look you have in mind.
2. **Write the plan first:** `plans/<course>.md`. For each level: the real name, the concept in one sentence, the interview question with its answer, the game, and only then the picture from the story. If you can't write the interview answer yet, the level isn't ready to be built.
3. Make one picture of the look and show it to Raunak.
4. Build **one complete level**, with film and game, and show it before you build the others.
5. Add the course to `js/courses.js`: `id`, `name`, `line`, `question`, `intro`, `sections`, `time`, `clear: true`, `boss`. The opening text says what the subject is and what it's good for. Level ids must be new, because progress is saved by them.
6. Build all levels, the practice interview, the final boss, the films and the poster with its still picture.
7. Run `python tools/loads.py`.
8. Run `node tools/check_course.mjs <course> --pages --voice` until there's nothing left to repair.
9. Read every page like somebody who has never heard of the subject. Watch every film with sound. No tool can do that for you.
10. Open a pull request. When Raunak has said yes, merge it and look at the live site once more.

**Its place on the home page:** the courses stand in the best order to learn them, one after the other. A new course goes where everything it needs has already been learned, in `js/courses.js`. The order now: Python basics; Python, part 2; SQL; machine learning, part 1; machine learning, part 2; data collection and preparation; Transformer; APIs and MCP; Python & TypeScript; RAG; AI agents; context engineering; LangChain & LangGraph; evals; fine-tuning; build and ship an AI app; the cloud.

## 10. Working together

- Never push to `main`. Work on your own branch, open a pull request, and wait for Raunak's yes.
- Get `main` before every change. Say in Slack before you change something that everybody uses: `js/courses.js`, `js/main.js`, `js/lib/`, `js/home/`, `css/site.css`, `css/play.css`, `css/home.css`, `index.html`.
- Post in #all-edulater when something starts, is finished, goes online or gets stuck. Short, with a link.
- No passwords, keys, private data or paths of your computer in the repository or in Slack. No paid services without asking.

## What we had to repair, so nobody has to do it twice

| What happened | Since then |
|---|---|
| After the film and the first paragraphs, Raunak still didn't know what LangChain does. The newspaper had renamed everything | The concept comes first, with real names (1, 2) |
| People would have talked about race cars and hotels in an interview | Interview questions in every level, and no story words in the answers (3) |
| Films were too fast | A calm pace, with pauses (5) |
| Films explained a thing without ever naming it: the one about safe repeats never said "idempotent" | The term is spoken and stands on a sign. The tool names every film without one (5) |
| Levels got new names, but the films still showed the old ones | After renaming a level, make its film again (5) |
| The music was distracting, even when it was quiet | No music (5) |
| The voice said "L, A, N, G, C, H, A, I, N" | Check new words with `--voice` (8) |
| Pictures in stop motion trembled and stopped | One even rhythm (5) |
| Single white pictures flashed in films | Look at every film before it goes online (5) |
| Level names were invisible on the map of a course, and nobody noticed | Open every page at PC and phone size with `--pages` (9) |
| Replacing words in all files broke the code of a game | After a big change of words, play the games again (9) |
| A look was "too basic", characters looked "low quality" | Show one picture before building (6, 9) |
