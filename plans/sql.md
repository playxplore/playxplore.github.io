# Plan: a course about SQL

Status: a plan, 24 December 2026. Nothing is built yet except the test data (`tools/make_hotel.py`, `data/hotel.sql`).

## Goal

Someone who has never seen SQL can, at the end, ask a database their own questions, notice when an answer is wrong,
and check a query that an AI wrote.

**Not in this course:** how a data warehouse is built. The [Olist Warehouse Explorer](https://raunakpatil.com/warehouse) already does that,
and the last level links to it.

## The story (for look A)

A grand hotel, the night of 17 November 1928. The key to suite 312 was taken at 23:40 and never came back, though nobody is staying there.
You're new at the front desk. The hotel writes everything down, so the answer is in its books. Every level opens one more book.

This question travels through the course: **"Who has the key to 312?"**

## Levels

| # | Id | Level | What it teaches | Game |
|---|---|---|---|---|
| | | **Ask one book** | | |
| 1 | keyrack | The key rack | Table, row, column, primary key | Hang keys back by row and column |
| 2 | showme | Show me | `SELECT`, `ORDER BY`, `LIMIT`, `DISTINCT` | Send the lift for exactly the right columns and order |
| 3 | only | Only these | `WHERE`, `AND`, `OR`, `IN`, `LIKE` | Light up only the right windows of the hotel front |
| 4 | emptyhook | The empty hook | `NULL`, and why `= NULL` finds nothing | Find the key that never came back |
| | | **Count and sort** | | |
| 5 | howmany | How many? | `COUNT`, `SUM`, `AVG`, and what they do with `NULL` | Close the till: which number is wrong? |
| 6 | piles | Into piles | `GROUP BY` | Sort luggage into piles faster and faster |
| 7 | sieve | Which piles? | `HAVING`, and the order SQL really works in | Send a query through the kitchen in the right order |
| | | **Connect the books** | | |
| 8 | registers | Why many books? | Keys, foreign keys, no double entries | Tear one messy book into three clean ones |
| 9 | match | The match | `JOIN` | Join guests, stays and rooms with ribbons |
| 10 | noshow | Who never came? | `LEFT JOIN` | Set tables for guests who don't arrive |
| 11 | double | Counted twice | Why a join can multiply rows, and totals become wrong | Find the bill that's too high |
| | | **Think in steps** | | |
| 12 | stepwise | One step at a time | Subqueries and `WITH` | Build a big question out of small ones |
| 13 | ranking | Ranking | Window functions: `RANK`, running totals | Put every floor's rooms on the podium |
| | | **Work with care** | | |
| 14 | change | Changing things | `INSERT`, `UPDATE`, `DELETE`, transactions, a forgotten `WHERE` | Undo a disaster before the manager comes |
| 15 | fast | Fast | Indexes, and reading a query plan | Race: leaf through 1,880 lines, or use the card index |
| 16 | wary | SQL and AI | SQL injection, and checking queries an AI wrote | Four queries from an AI, and one of them lies |
| 17 | frontdesk | The interview | Everything above | New questions each time, answered by writing SQL |
| | | **Final boss** | The case of suite 312: ten questions, one night, your own queries | |

## Real SQL, not pretend SQL

Visitors write queries, and a real database answers, inside the browser and without a server.

| Engine | Size | Licence | |
|---|---|---|---|
| **sql.js** 1.17 (SQLite) | 0.7 MB, about 0.3 MB compressed | MIT | **Suggested** |
| sqlite-wasm 3.55 (SQLite) | 0.9 MB, about 0.35 MB compressed | Apache 2.0 | Good, but larger with no gain here |
| PGlite 0.6 (Postgres) | over 15 MB | Apache 2.0 | Too heavy for a phone |

It loads only on the pages that need it. Where Postgres does something differently from SQLite, the page says so.

**The data** is one small invented hotel: 72 rooms, 240 guests, 520 stays, 971 orders, 1,880 key entries, 171 KB.
The page says that it's made up. The same seed always gives the same hotel, so answers can be checked.
One query for almost every level has already run on it, including the traps:
adding up nights after a join gives 2,638 instead of 1,424, and `= NULL` finds 0 keys where `IS NULL` finds one.

**Typing on a phone:** queries are put together from word tiles that can be tapped. Who wants to can type.
A wrong query is never just "wrong": the database's answer is shown next to the wanted one.

## The look: three ideas

- **A. The grand hotel** (Art Deco, emerald, black and brass, a heron as night porter). Suggested: it's the only one with a mystery to solve, and none of our courses looks like it.
- **B. The post office** (clay and felt, like a stop-motion film, pigeons in blue caps). The most cheerful one.
- **C. The desert dig** (ink and watercolour, an explorer's journal). The calmest one.

## What else has to change

- **Start page:** it's laid out for four posters. With API and MCP (course 5, Ghanshyam) and this one there are six, so it needs a new arrangement. Best done once, for both.
- **Shared files:** `js/courses.js`, `js/home.js`, `css/home.css`, `js/loads.js`, `README.md`.
- **Speaking SQL:** Paradee has to say words like "SELECT" and "COUNT" well. That needs a listening test first.

## Steps

1. Choose the look, and download sql.js.
2. Course page, and level 4 ("The empty hook") completely finished as the model, on a PC and a phone. Then stop and look at it together.
3. Levels 1 to 11, then 12 to 17.
4. Films, final boss, poster.
5. Test everything, then publish.
