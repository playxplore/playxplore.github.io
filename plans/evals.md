# Plan: a course about evals and error analysis

Status: a plan, 24 December 2026. Nothing is built yet. Raunak's order: "Automated test suites, regression checks, latency/cost trade-offs, and systematic failure reviews."

## Goal

Somebody who has built something with an AI can, at the end, say how good it is, notice when a change makes it worse, choose between
fast, cheap and good, and turn every failure into a test, so that it never comes back unnoticed.

**Not in this course:** how to check answers against sources (RAG course, level "checks"), and tests for ordinary code. Testing an agent has a level in
Ghanshyam's course about agents. We point there.

## The case that travels through the course

A toy workshop has an AI helper that answers letters from customers. On Monday it wrote to a child: "Your bear is wet? Put him in the oven."
Everybody fixes something, and everybody says "It feels better now."

**"How do you know it got better?"**

## Levels

| # | Level | What it teaches | Game |
|---|---|---|---|
| | **Look first** | | |
| 1 | It feels better | Why trying it three times proves nothing | Two versions, three tries: bet on the better one, then see a hundred |
| 2 | Read the letters | Reading real answers one by one, with a note for the first thing that went wrong | Read, mark the spot, write the note |
| 3 | Shelves for mistakes | From notes to a few named kinds of failure | Sort broken toys onto shelves you name yourself |
| 4 | Which one first? | How often, and how bad | Fill the repair bench with the few that matter most |
| | **Build the test bench** | | |
| 5 | A box of test letters | Ordinary, rare and nasty cases, and where to get them | Pack a box that catches six faulty helpers |
| 6 | Gauges | Checks in plain code: exact, contains, format, length | Set gauges that let good toys through and stop bad ones |
| 7 | The strict judge | An AI as a judge: one question, yes or no, with examples | Write the judge's rules, and watch it judge |
| 8 | Who tests the tester? | Compare the judge with people: false alarms and misses | Tune the judge until it agrees with you |
| | **Keep it good** | | |
| 9 | Or just luck? | How sure a score is, and how many cases you need | Shake two boxes of marbles, and say when it's no longer luck |
| 10 | What broke? | Regression: compare case by case, not only the average | Find the toy that used to work |
| 11 | The gate | Tests that run by themselves with every change | Build the gate: what stops a release, what only warns? |
| 12 | Peeking | Tuning to the test, and cases kept in a drawer | Catch the version that has learned the answers by heart |
| | **Fast, cheap, good** | | |
| 13 | The slowest letter | Median and p95, and the time to the first word | Race the helpers, and look at the end of the queue |
| 14 | Coins | What an answer costs, and what makes it cheaper | Run the workshop for a month with one purse |
| 15 | You can't have it all | The edge of the best choices, and a budget for each task | Choose a helper for five jobs |
| | **After the launch** | | |
| 16 | The night watch | Samples from real use, complaints, and slow change | Watch the lamps, and don't sleep through the drift |
| 17 | What did we learn? | A failure review without blame, and a new test at the end | Follow the chain back to the real cause |
| 18 | The interview | Practice questions about everything above | New questions each time |
| | **Final boss** | Launch day: a new helper, one hour, one budget, and a box of letters nobody has seen | |

## Numbers

As in the other courses, the pages show real results. A small model on this PC answers a box of invented letters, in several versions, and we save what it wrote,
how long it took, and how it was judged. The letters, the workshop and its customers are made up. `tools/make_evals.py` will do this. Nothing is spent on paid models.

## Look

Raunak decides. No course has a world that was rendered in 3D software, so both ideas are rendered in Blender (about 25 seconds a picture on this PC):

- **A, the toy workshop** (recommended): felt bears, tin robots, a conveyor belt and a testing machine with a stamp, like a stop-motion film. Test, gate, failed toys on shelves: the story and the topic are the same thing. `tools/blender/toy_workshop.py`
- **B, the race track:** a miniature circuit at night. Strong for speed and cost, weaker for reading failures. `tools/blender/race_track.py`
