# Plan: a course about evals and error analysis

Status: built on 24 December 2026: all 18 levels with games, 18 films, the practice interview, the final boss "Race night" and the poster. Live since that evening (pull requests 54 and 55). Raunak's order: "Automated test suites, regression checks, latency/cost trade-offs, and systematic failure reviews." Raunak chose look B, the race track.

## Goal

Somebody who has built something with an AI can, at the end, say how good it is, notice when a change makes it worse, choose between
fast, cheap and good, and turn every failure into a test, so that it never comes back unnoticed.

**Not in this course:** how to check answers against sources (RAG course, level "checks"), and tests for ordinary code. Ghanshyam's course about agents
touches evals in "proof", "wrong" and "rate". We go deeper and point there.

## The case that travels through the course

The Lantern Ring is a club for miniature race cars. An AI helper answers the messages of its visitors. One evening somebody writes: "THERE ARE FLAMES COMING
OUT OF MY CAR". The helper answers: "Sounds like you might have a hot motor! Let's take a look, I'll grab some tools and we can get to the bottom of it."

The club and the message are made up. **The answer is real:** Llama 3.1 wrote it on this PC. Everybody fixes something, and everybody says "It feels better now."

**"How do you know it got better?"**

## Levels

| # | id | Level | What it teaches | Game |
|---|---|---|---|---|
| | | **Watch the race** | | |
| 1 | onelap | One good lap | Why trying it three times proves nothing | Bet on a car after three laps, then see a hundred |
| 2 | replay | Watch the replay | Reading real answers one by one, with a note for the first thing that went wrong | Stop the replay where it goes wrong |
| 3 | crashes | What kind of crash? | From notes to a few named kinds of failure | Tow the wrecks into garages that you name yourself |
| 4 | worst | What do we fix first? | How often, and how bad | One night, one mechanic: choose the repairs |
| | | **Build the test track** | | |
| 5 | testtrack | The test track | Ordinary, rare and nasty cases, and where to get them | Lay a track that finds the weak spot of every car |
| 6 | scales | On the scales | Checks in plain code: exact, contains, format, length | Set the gauges at the technical inspection |
| 7 | marshal | The AI marshal | An AI as a judge: one question, yes or no, with examples | Write the marshal's rules and watch it wave flags |
| 8 | whochecks | Who checks the marshal? | Compare the judge with people: false alarms and misses | Tune the marshal until it agrees with you |
| | | **Every change, a new race** | | |
| 9 | luck | Or just luck? | How sure a score is, and how many cases you need | Two cars: how many laps until you can be sure? |
| 10 | corner | Which corner got slower? | Regression: compare case by case, not only the average | Find the corner that the new engine lost |
| 11 | greenlight | Five red lights | Tests that run by themselves with every change | Wire the start lights: what stops a start, what only warns? |
| 12 | secret | The secret track | Tuning to the test, and cases kept in a drawer | Catch the car that knows only one track |
| | | **Fast, cheap, good** | | |
| 13 | slowest | The slowest lap | Median and p95, and the time to the first word | Race four real models, and watch the last one come in |
| 14 | fuel | Fuel | What an answer costs, and what makes it cheaper | A whole season with one tank |
| 15 | tradeoff | You can't win everything | The edge of the best choices, and a budget for each task | Choose the right car for five races |
| | | **After the start** | | |
| 16 | tower | The control tower | Samples from real use, complaints, and slow change | One night in the tower: notice the drift in time |
| 17 | blackbox | After the crash | A failure review without blame, and a new test at the end | Follow the chain back to the real cause |
| 18 | paddock | The interview | Practice questions about everything above | New questions each time |
| | | **Final boss** | Race night: a new helper, one hour, one tank, and messages nobody has seen | |

## Numbers

`tools/ring.py` holds the handbook and 60 invented messages: 28 ordinary, 16 rare, 16 nasty. `tools/make_evals.py` lets four versions of the helper and four models
answer them on this PC (Llama 3.1 8B, Qwen 2.5 Coder 7B, DeepSeek-R1 8B and 14B) and saves what they wrote and how long it took. No paid models.
Costs in money are examples and say so.

## Look

A miniature race track at night, rendered in Blender (`tools/blender/`): lacquered cars with big round drivers' heads, brass rails, mint-green cone trees, lanterns, a wooden grandstand full of marbles.
The camera looks down at a fixed angle without perspective. So the cars can be rendered from all sides beforehand and really drive over the picture, also on a phone.

- Course page: the whole track, one long drive past all 18 stops, from sunset into the night
- Every level has its own corner of the club: grandstand, replay room, garages, scales, marshal's post, start gate, tower …
- The four cars are the four models: red, blue, yellow, mint
- Type: wide and heavy like on old race posters, numbers in circles
- Prizes: cups
- Poster: a car comes straight at you out of a tunnel, and the way in leads through its headlight
