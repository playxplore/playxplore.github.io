# Plan: Python, part 2

Name: **Python, part 2**. Look: **an old Indian stepwell**. Status (26 December 2026): Ghanshyam has said yes to this list of levels, to the name and to the look. All 18 levels, the final boss, 17 films and the poster are built. It goes on the home page when Raunak has said yes to its pull request.

## Goal

Somebody who has finished "Python basics" can, at the end, read other people's Python, write a program of several files, test it, and answer the questions that come after the basics in a job interview.

**It goes on where part 1 stops.** Part 1 already has: default values and keyword arguments, copies of a list, `try` and `raise`, one own module, simple inheritance, dict comprehensions. They're used here, not explained again.

**Not in this course, because "Python & TypeScript basics" has it:** async code, type hints and validation, timeouts and retries.

**How the list was made:** part 1 was compared with the contents of the official Python tutorial (docs.python.org/3/tutorial). Everything there that part 1 doesn't have, and that people are asked in interviews, is a level here.

## Real Python runs in the page

The same Pyodide as in part 1 (`vendor/pyodide/`), so there's nothing new to download. Tried on 25 December: `json`, `re`, `datetime`, `functools`, `dataclasses`, `abc`, `contextlib`, `unittest`, `logging`, `timeit`, `collections` and `tracemalloc` all work there.
It can't do four things. We show them with recorded results, or leave them out:

- `pip` and virtual environments (level 16): recorded on a real computer, and the page says so.
- `pytest` (level 14): the tests use plain `assert`, so they look the same as in pytest.
- Threads (level 17): only explained, in the interview answer.
- Real time zones by name (level 4): need the free table `tzdata`, about 350 KB. Without it, the level works with fixed distances such as +5:30.

## Levels

| # | id | Level | The concept in one sentence | Game |
|---|---|---|---|---|
| | | **Text and data** | | |
| 1 | textwork | Working with text | A string never changes: every method gives you a new one, `split()` makes a list out of it, and `join()` makes a string again | Clean a messy guest list with a chain of methods |
| 2 | nested | Nested data and JSON | Lists and dictionaries can hold other lists and dictionaries, and JSON is the text that programs send each other | Write the path that leads to the marked value |
| 3 | sortkey | Sorting and lambda | `sorted()` asks a `key` function what to sort by, and a lambda is a small function without a name | Write the key until the shelf is in the right order |
| 4 | calendar | Dates and times | A date is a value you can calculate with, and a time is only clear with its time zone | Write the line that lands on the marked day |
| 5 | patterns | Regular expressions | A regular expression describes a pattern, and `re` finds what fits it | Catch every phone number, and nothing else |
| | | **Functions that do more** | | |
| 6 | anynumber | \*args and \*\*kwargs | `*args` collects extra values in a tuple, `**kwargs` collects extra names and values in a dictionary | Calls keep coming in: change the `def` line until it takes them all |
| 7 | itself | Recursion | A function calls itself with a smaller problem, until it reaches the base case | Move the Tower of Hanoi by hand, then write the function that does it |
| 8 | wrapper | Decorators | A function is a value, so another function can put something around it, and `@` is the short way to write that | Put the decorators in the right order |
| 9 | oneatatime | Iterators and generators | A generator hands out one value with `yield`, pauses, and goes on when you ask for the next | A million lines have to go through a small memory |
| | | **Classes that do more** | | |
| 10 | special | Properties and special methods | `__eq__`, `__len__` and others tell Python what `==` and `len()` mean for your objects, and a property is a method that's read like an attribute | Teach your class `==`, `<`, `+` and `len()` |
| 11 | dataclass | Data classes | `@dataclass` writes `__init__`, `__repr__` and `__eq__` for you, from a list of fields | The same class with the fewest lines |
| 12 | isorhas | Inheritance or composition | Inheritance says "is a", composition says "has a", and "has a" is often easier to change | A penguin is a bird and can't fly: rebuild the classes until no test fails |
| 13 | ownwith | Context managers | `with` does something before a block and something after it, even after an error, and you can write your own | The block may crash anywhere, and everything still has to be tidy |
| | | **Work like a professional** | | |
| 14 | testing | Testing | A test runs your code with an example and compares the result with what it should be | Eight versions of a function, seven with a hidden mistake: write the tests that catch them |
| 15 | debugging | Debugging and logging | A debugger stops at a line and shows every value, and a log tells you afterwards what happened | Find the wrong line with as few stops as you can |
| 16 | packages | Projects and packages | A bigger program lives in several files, and every project has its own environment with the packages it needs | Eleven files and nothing starts: put them in order |
| 17 | howfast | How fast is it? | Big O says how the work grows when the data grows, and the right container often matters most | Three programs are too slow for a million entries |
| 18 | nexttalk | The interview | All of it, as in a real interview | New questions every time |
| | boss | The final boss | One program that needs everything | What happened at 12:07? |

**The final boss:** the diary (log) of a made-up web shop, about 3,000 lines of one day. At 12:07 the shop stopped. In six steps, the visitor writes the program that finds out why: read a line with a regular expression into a data class, go through the file with a generator, count the errors of every part, count the open connections minute by minute, make a slow function fast, and repair the faulty file with `with`. In the end, the finished program prints its report as JSON.

## Interview questions and answers

These are the first ones. Every level gets one or two, in `js/python2/clear.js`. Each fact here was tried in real Python 3.14.

1. **How do you reverse the order of the words in a sentence?** `" ".join(text.split()[::-1])`. `split()` cuts the text into a list of words, `[::-1]` turns the list around, and `join()` puts it together again. The string itself doesn't change, because strings are immutable.
2. **What is JSON, and how do you read it in Python?** JSON is a text format for nested data. `json.loads()` turns the text into dictionaries and lists, and `json.dumps()` goes the other way. `null` becomes `None`. JSON has no dates, so I store them as text, usually in ISO format.
3. **How do you sort a list of dictionaries by price, and then by name?** `sorted(items, key=lambda i: (i["price"], i["name"]))`. The key returns a tuple, and Python compares tuples from left to right. Sorting is stable: items with the same key keep their order.
4. **What's the difference between a naive and an aware datetime?** An aware one has a time zone, a naive one doesn't. If I subtract one from the other, or ask which is earlier, Python raises a TypeError. I store times in UTC, and change them to somebody's time zone only when I show them.
5. **What's the difference between `re.match()`, `re.search()` and `re.findall()`?** `match()` looks only at the beginning of the text, `search()` finds the first place anywhere, and `findall()` returns all of them in a list. If there's nothing, `match()` and `search()` return `None`, so I check that first.
6. **What do `*args` and `**kwargs` do?** In a definition, `*args` collects all further positional arguments in a tuple, and `**kwargs` all further keyword arguments in a dictionary. In a call, the stars do the opposite: they unpack a list or a dictionary into single arguments. The stars do the work, the names are only a habit.
7. **What is recursion, and what can go wrong?** A function that calls itself. It needs a base case where it stops, and every call has to come closer to it. Otherwise Python raises a RecursionError, by default at about 1,000 calls inside each other. It fits nested things, such as folders in folders. For simple repetition, a loop needs less memory.
8. **What is a decorator?** A function that takes a function and returns a new one, usually with something added before or after. `@timer` above `def work()` means the same as `work = timer(work)`. I use it for measuring time, logging and caching. With `functools.wraps`, the new function keeps its name and its docstring.
9. **What's the difference between `return` and `yield`?** `return` ends the function and gives back one result. `yield` hands out a value and pauses. When the next value is asked for, the function goes on right there. So a generator never has all values in memory, which is good for big files. It works only once: after that, it's empty.
10. **What are `__str__` and `__repr__` for?** `__str__` is the friendly text for people, and `print()` uses it. `__repr__` is the exact one for programmers, and lists use it. If there's only `__repr__`, `print()` takes that. So if I write just one, I write `__repr__`.
11. **What does `@dataclass` give you?** From the fields, it writes `__init__`, `__repr__` and `__eq__`. With `order=True` I can also compare objects with `<`, and with `frozen=True` they can't be changed and can be keys in a dictionary. A field with a list needs `field(default_factory=list)`. Python doesn't check the types of the fields.
12. **When do you use inheritance, and when composition?** Inheritance if the new class really is a special kind of the old one, and can stand in for it everywhere. Composition if it only uses something: a car has an engine. Composition is easier to change, because each part can be replaced alone. With `super()`, a class calls the method of its parent.
13. **What happens when Python runs a `with` statement?** It calls `__enter__()` and puts the result behind `as`. Then the block runs. At the end Python calls `__exit__()`, also after an exception. So files are closed, whatever happens. The short way to write my own is a generator with `@contextmanager`.
14. **What makes a good unit test?** It checks one thing, doesn't need another test to run first, and is fast. I test the normal case, the edges, such as an empty list or zero, and that wrong input raises the right error. When I repair a mistake, I first write a test that shows it.
15. **How do you find a bug in a program that you don't know?** First I make it happen again, with the smallest example I can find. I read the traceback from its last line, stop the program with `breakpoint()`, and compare the values with what I expected. I cut the place in half until one line is left. For a program that's running somewhere else, I read its log.
16. **What does `if __name__ == "__main__":` do?** In the file that you start, `__name__` is `"__main__"`. In a file that's imported, it's the name of the module. So the block runs only if somebody starts the file directly, and not when another file imports it.
17. **Why is `x in my_set` faster than `x in my_list`?** A list looks at one item after the other, so the work grows with its length: O(n). A set works out the place from the value's hash, so on average it takes the same time for ten items and for a million: O(1).

## The look

**An old Indian stepwell in the evening sun** (chosen by Ghanshyam from three pictures on 25 December 2026; the other two were a museum at night and a weaving workshop, and both are free again).

- The python from part 1 goes down the stairs, from the sunlight to the water. Going down means going deeper: that's what this course does.
- **Progress:** every level has a niche in the wall. When the level is finished, an oil lamp burns in it.
- **Programs** stand on dark stone with inlaid letters, in a brass line. The result stands under the line.
- Colours: sandstone, brass, dark green-grey stone, deep teal water, the python's gold and black. Light and shade are computed, not painted (`tools/light/`).
- The four parts of the course are four depths of the well: the sunny rim, the stairs, the shade, the water.

## Rules for the texts

As in part 1: first in plain words, then the term in bold, then only the term. Examples come from everyday life. Every program on a page can be run and changed, and results are never written by hand.
