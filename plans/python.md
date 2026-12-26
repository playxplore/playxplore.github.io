# Plan: Python basics

Status (25 December 2026): all 16 levels, the final boss, the poster and all 15 films are built, and the levels work with real Python in the browser.
The course is hidden (`hidden: true` in `js/courses.js`) until Raunak has said yes. What was tested stands in [ROADMAP.md](../ROADMAP.md).

## Goal

Somebody who has never written a line of code can, at the end, read and write small Python programs, find their own mistakes, and explain the basics in a job interview.

**Not in this course, because "Python & TypeScript basics" has it:** async code, type hints and validation, timeouts and retries. That course is for people who already write code. This one comes before it.

## The look

A real python (the snake) in a red desert, painted by our own code (`tools/make_desert.mjs` makes the desert, `js/python/gl.js` and `snake.js` the snake). The day passes: morning in part 1, noon in part 2, evening in part 3, night in part 4.
The snake is the screen of the programs: `band("gold")` paints a band on it, `paint("cream", "sand")` paints all of it. So people see at once what a line does. Everything else has its real name: a list is a list, not a snake.

## Real Python runs in the page

Pyodide 314.0.8 (Python 3.14.2) in `vendor/pyodide/`, 13 MB, loaded when somebody opens a level. `js/python/runner.js` runs the programs, watches every line, and stops endless loops. Nothing is sent anywhere.
`band()` and `paint()` are our own two functions. Level 1 says so.

## Levels

| # | id | Level | The concept in one sentence | Question in an interview | Game |
|---|---|---|---|---|---|
| | | **Values and text** | | | |
| 1 | hello | Your first program | A program is a list of statements, and Python runs them from top to bottom | What happens when you run a Python program? | Put the lines in the right order, until the program does what it should |
| 2 | names | Variables | A variable is a name that refers to a value | What is a variable in Python? | Trace programs, then repair a swap |
| 3 | numbers | Strings and numbers | Every value has a type, and the type decides what an operator does | Why does `"3" + 4` raise a TypeError? | Choose the types and the operator until every target is hit |
| 4 | gaps | input() and f-strings | `input()` always returns a string, and an f-string puts values into text | What is an f-string? | One line that's right for every guest |
| | | **Decide and repeat** | | | |
| 5 | ifelse | if, elif and else | A condition is True or False and decides which block runs | What's the difference between `=` and `==`? | Write the condition for the gate |
| 6 | lists | Lists | A list keeps many values in order, and an index gets one of them | How do you get the last item of a list? | Change the list with one line until it's like the picture |
| 7 | foreach | for loops | A for loop runs its block once for every item | What does `range(5)` give you? | The same pattern in fewer lines |
| 8 | aslong | while loops | A while loop runs as long as its condition is true | When do you use while instead of for? | Repair loops that never end |
| | | **Functions and collections** | | | |
| 9 | ownwords | Functions | A function is a named block of code with parameters and a return value | What's the difference between `print` and `return`? | Write functions that pass every test |
| 10 | lookup | Dictionaries | A dictionary finds a value by its key | List or dictionary: when do you use which? | Fill, change and count with a dictionary |
| 11 | tuples | Tuples and sets | A tuple can't be changed, a set has no duplicates | What does mutable mean? | Choose the container that makes the program work |
| 12 | oneline | List comprehensions | A list comprehension builds a new list from an old one in one line | Rewrite this loop as a list comprehension | Turn one list into another with one line |
| | | **Real programs** | | | |
| 13 | broken | Errors and exceptions | A traceback says what went wrong and where, and `try`/`except` handles it | How do you handle errors in Python? | Ten broken programs, ten repairs |
| 14 | readymade | Files and modules | `with open()` reads a file, `import` brings in code that others have written | What does `with` do when you open a file? | Find the answers in a year of data |
| 15 | classes | Classes and objects | A class is a blueprint, an object is one thing built from it | What are a class, an object and `self`? | Build a class until every test passes |
| 16 | jobtalk | The interview | All of it, as in a real interview | | New questions every time |
| | boss | The final boss | One program that needs everything | | Six steps, one real program |

The answers are in `js/python/clear.js`.

## Rules for the texts

- First in plain words, then the term in bold, then only the term: string, variable, function, comment, index, method.
- Examples come from everyday life: a cinema ticket, a bill, a guest list, a shopping list. The snake is only the screen.
- Every program on a page can be run and changed. Results are never written by hand.
