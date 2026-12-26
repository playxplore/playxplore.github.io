// "Python, part 2" in plain words and for an interview, without the stepwell. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['stepwell', 'stairs', 'lamp', 'stone', 'tablet', 'snake'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true, into: '.py-intro',
  titles: ['What is it?', 'Why do we need it?', 'How does it work?'],
  textwork: {
    what: 'A string brings its own functions along, called **methods**. `strip()` removes the spaces at both ends, `split()` cuts the text into a list, and `join()` puts a list together again.',
    why: 'Text from people and from files is messy: too many spaces, mixed capitals, five values in one line. You have to clean it before you can compare it, sort it or save it.',
    how: 'A string is **immutable**: it never changes. Each method gives back a new value, and you keep it in a variable: `name = name.strip()`.',
    asked: [
      { q: 'How do you reverse the order of the words in a sentence?', a: ['`" ".join(text.split()[::-1])`. `split()` cuts the text into a list of words, `[::-1]` gives me the list in reverse order, and `join()` makes one string out of it, with a space between the words.', 'The original string doesn’t change, because strings are immutable. All of this takes time in proportion to the length of the text.'], words: ['split', 'slice', 'join', 'immutable'] },
      { q: 'Why do we use join() to build a long string, and not += in a loop?', a: ['Because strings are immutable. Each `+=` creates a new string and may have to copy everything again that is already there, so the work can grow with the square of the length.', 'With `join()`, I collect the pieces in a list first. Python adds up their lengths, reserves the memory once, and copies each piece one time. For three or four pieces it makes no difference, and an f-string is easier to read.'], words: ['immutable', 'copy', 'linear time', 'quadratic time'] },
    ],
  },
  nested: {
    what: 'Lists and dictionaries can hold other lists and dictionaries. That’s called **nested data**. **JSON** is a text format for nested data, and programs in all languages use it to send each other values.',
    why: 'Real data is nested: an order has a customer and a list of items, and every item has a name and a price. You have to find your way to the value you need.',
    how: 'Write one pair of brackets for every step, from the outside to the inside: a key for a dictionary, an index for a list. `json.loads()` makes Python values out of a JSON text, and `json.dumps()` makes text again.',
    asked: [
      { q: 'What is JSON, and how do you read it in Python?', a: ['JSON is a text format for nested data. It knows objects, arrays, strings, numbers, true, false and null. Nearly every web service uses it.', '`json.loads()` turns the text into Python values: an object becomes a dictionary, an array a list, `null` becomes `None`. `json.dumps()` goes the other way. JSON has no dates, so I store them as text in the ISO format.'], words: ['text format', 'json.loads()', 'json.dumps()', 'None'] },
      { q: 'How do you read a value from nested data if a key may be missing?', a: ['With `get()`: `user.get("phone")` gives me `None` instead of a KeyError, and `user.get("phone", "unknown")` a value of my choice. For several steps, I can write `user.get("address", {}).get("city")`.', 'But I only do this if it’s normal that the value is missing. If it must be there, I let the KeyError happen, so that the mistake is found early.'], words: ['get()', 'default value', 'KeyError'] },
    ],
  },
  sortkey: {
    what: '`sorted()` puts the items of a list in order. With a **key** function, you say what counts: the price, the length, the date. A **lambda** is a small function without a name, and it’s often used as the key.',
    why: 'Python can compare numbers and strings, but it can’t know what matters to you. Should the cheapest product come first, or the newest one?',
    how: '`sorted()` calls the key function once for every item and compares only the results: `sorted(items, key=lambda i: i["price"])`. If the key gives back a tuple, the first value counts first, and the second one decides if two are the same.',
    asked: [
      { q: 'How do you sort a list of dictionaries by price, and then by name?', a: ['`sorted(items, key=lambda i: (i["price"], i["name"]))`. The key returns a tuple, and Python compares tuples from left to right.', 'If the price should go down and the name up, I write `-i["price"]`. Python’s sort is stable, so I could also sort twice: first by name, then by price.'], words: ['key', 'lambda', 'tuple', 'stable'] },
      { q: 'What’s the difference between sorted() and list.sort()?', a: ['`sorted()` takes anything I can loop over and gives back a new list. The original stays as it is.', '`.sort()` is a method of lists. It changes the list in place and returns `None`. It needs less memory, but I lose the old order. Both take `key` and `reverse`, and both take O(n log n) time.'], words: ['new list', 'in place', 'returns None', 'O(n log n)'] },
    ],
  },
  calendar: {
    what: 'The module `datetime` brings types for days and times: `date` for a day, `datetime` for a day with a time, and `timedelta` for a span of time. You can calculate with them.',
    why: 'Months have different lengths, some years have a 29 February, and clocks show different times in different places. Nobody should have to work that out by hand.',
    how: 'Date plus `timedelta` gives a date, and date minus date gives a `timedelta`. A time is only clear with its **time zone**: save it in UTC, and change it with `astimezone()` when you show it.',
    asked: [
      { q: 'What’s the difference between a naive and an aware datetime?', a: ['An aware datetime has a time zone, a naive one doesn’t. So only the aware one stands for one exact moment.', 'If I subtract one from the other, or ask which is earlier, Python raises a TypeError. I store times in UTC, with `datetime.now(timezone.utc)`, and change them to somebody’s time zone only when I show them.'], words: ['time zone', 'UTC', 'TypeError'] },
      { q: 'How do you turn a text such as 24.02.2027 into a date?', a: ['With `datetime.strptime(text, "%d.%m.%Y").date()`. The second argument is the format. If the text doesn’t fit, I get a ValueError, and I can tell the user.', 'If I can choose the format myself, I take ISO, `2027-02-24`, and read it with `date.fromisoformat()`. Everybody reads it the same way, and as text it sorts correctly.'], words: ['strptime()', 'format', 'ValueError', 'ISO format'] },
    ],
  },
  patterns: {
    what: 'A **regular expression** is a pattern that describes what a text looks like: three digits, a hyphen, four digits. Python’s module `re` finds everything that fits.',
    why: 'With `find()` you can only look for a text that you know. But often you only know what it looks like: a phone number, a date, a price.',
    how: 'Most characters stand for themselves, and some have a special meaning: `\\d` is a digit, `+` means once or more, round brackets make a **group**. `re.search()` finds the first place, `re.findall()` finds all of them.',
    asked: [
      { q: 'What’s the difference between re.match(), re.search() and re.findall()?', a: ['`match()` looks only at the beginning of the text, `search()` finds the first place anywhere, and `findall()` returns all matches in a list.', 'If nothing fits, `match()` and `search()` return `None`. So I check for that before I call `.group()`. If the whole text has to fit, I use `fullmatch()`.'], words: ['beginning', 'first match', 'list', 'None'] },
      { q: 'When would you not use a regular expression?', a: ['If a string method does the job: `startswith()`, `split()` or `in` are faster to read. And for nested formats such as JSON or HTML I use a real parser, because a pattern can’t follow brackets inside brackets to any depth.', 'If I do need a longer pattern, I test it with examples that should fit and examples that shouldn’t.'], words: ['string methods', 'parser', 'JSON', 'tests'] },
    ],
  },
  anynumber: {
    what: 'With `*args`, a function takes any number of further values and collects them in a tuple. With `**kwargs`, it takes any number of further names with values and collects them in a dictionary.',
    why: '`print()` takes one value or twenty. If you write a function like that, or one that passes everything on to another function, you can’t know in advance what will come.',
    how: 'In the `def` line, the stars **collect**: `def order(table, *dishes, **wishes)`. In a call, they do the opposite and unpack: `area(*size)` takes a list apart. The stars do the work, the names are only a habit.',
    asked: [
      { q: 'What do *args and **kwargs do?', a: ['In a definition, `*args` collects all further positional arguments in a tuple, and `**kwargs` all further keyword arguments in a dictionary.', 'In a call, the stars do the opposite: they unpack a list or a dictionary into single arguments. The names are only a convention. I often see both together in decorators, because they pass on whatever comes in.'], words: ['tuple', 'dictionary', 'positional', 'keyword', 'unpack'] },
      { q: 'What is a keyword-only argument, and when is it useful?', a: ['A parameter that stands behind `*args` or behind a single star, for example `def save(data, *, overwrite=False)`. It can only be given by its name.', 'It’s useful for switches: `save(data, True)` says nothing to a reader, but `save(data, overwrite=True)` does. And I can add more of them later without breaking old calls.'], words: ['behind the star', 'by name', 'readable'] },
    ],
  },
  itself: {
    what: '**Recursion** means that a function calls itself. It solves a problem by solving a smaller one of the same kind first.',
    why: 'Some data is nested to any depth: folders in folders, comments with answers, lists in lists. With loops alone, that gets complicated. With recursion, it takes a few lines.',
    how: 'You always need two cases: a **base case**, where the answer is clear and the function stops, and a **recursive case**, where it calls itself with something smaller. Every call waits on the **call stack** until the one inside it is finished.',
    asked: [
      { q: 'What is recursion, and what can go wrong?', a: ['A function that calls itself. It needs a base case where it stops, and every call has to come closer to it. Otherwise Python raises a RecursionError, by default at about 1,000 calls inside each other.', 'It fits nested data, such as folders or trees. For simple repetition I use a loop, because every waiting call needs memory on the call stack.'], words: ['base case', 'call stack', 'RecursionError', 'nested data'] },
      { q: 'A recursive function for Fibonacci numbers is very slow. Why, and what do you do?', a: ['Because it works out the same numbers again and again: `fib(30)` needs over a million calls, and the number grows exponentially.', 'I remember the results. `@functools.cache` above the function is enough, and then every number is worked out only once. Or I write a loop that keeps just the last two numbers.'], words: ['same work again', 'exponential', 'cache', 'memoization'] },
    ],
  },
  wrapper: {
    what: 'A **decorator** is a function that takes another function and gives back a new one, usually with something added. You put it above a definition with an `@`.',
    why: 'Sometimes many functions need the same extra: measure the time, write a line into the log, check who’s asking. You don’t want to write that into each of them.',
    how: 'A function is a value, so it can be an argument and a result. `@log` above `def work():` means `work = log(work)`. Inside, a **wrapper** function does the extra part, calls the old function and passes on its result.',
    asked: [
      { q: 'What is a decorator?', a: ['A function that takes a function and returns a new one, usually with something added before or after. `@timer` above `def work()` means the same as `work = timer(work)`.', 'I use it for measuring time, logging, caching and checking rights. The wrapper takes `*args` and `**kwargs`, so it fits every function, and with `functools.wraps` the new function keeps its name and its docstring.'], words: ['takes a function', 'returns a function', '*args, **kwargs', 'functools.wraps'] },
      { q: 'What is a closure?', a: ['A function that remembers variables from the function around it, even after that one has ended.', 'Every decorator uses this: the wrapper still knows which function it has to call. I can also use it to make small functions with settings, for example `times(3)`, which gives me a function that multiplies by three.'], words: ['inner function', 'remembers', 'enclosing scope'] },
    ],
  },
  oneatatime: {
    what: 'A **generator** is a function with `yield`. It hands out one value, pauses, and goes on when somebody asks for the next one. Everything that a `for` loop can go through gives it an **iterator**, and a generator is one.',
    why: 'A file with a million lines doesn’t have to be in memory as a whole. If you need one line at a time, make one at a time.',
    how: 'Calling the function only makes the generator. `next()` runs it up to the next `yield`. A `for` loop calls `next()` for you, until a `StopIteration` says that it’s over. After that, the generator is empty.',
    asked: [
      { q: 'What’s the difference between return and yield?', a: ['`return` ends the function and gives back one result. `yield` hands out a value and pauses. When the next value is asked for, the function goes on right there, with all its variables.', 'So a generator never has all values in memory, which is good for big files and long streams. It works only once: after that, it’s empty.'], words: ['pauses', 'one value at a time', 'memory', 'only once'] },
      { q: 'What’s the difference between an iterable and an iterator?', a: ['An iterable is anything I can loop over: a list, a string, a file. `iter()` gives me an iterator from it, and that’s the object that knows the next value.', 'An iterator has the method `__next__`, and it raises StopIteration at the end. A list can be looped over again and again, because every loop gets a new iterator. An iterator itself can be used up.'], words: ['iter()', 'next()', 'StopIteration', 'used up'] },
    ],
  },
  special: {
    what: '**Special methods** such as `__eq__` and `__len__` tell Python what `==` and `len()` mean for your objects. A **property** is a method that you read like an attribute.',
    why: 'Python can compare numbers and strings, but it can’t know when two of your objects are equal, or which one is smaller. If you tell it once, `==`, `sorted()` and `print()` work everywhere.',
    how: 'Write the method into the class. For `a == b`, Python calls `a.__eq__(b)`. With `@property` above a method, `room.area` works without brackets, and a **setter** can check a new value before it’s stored.',
    asked: [
      { q: 'What are __str__ and __repr__ for?', a: ['`__str__` is the friendly text for people, and `print()` uses it. `__repr__` is the exact one for programmers, and lists use it for their items.', 'If a class has only `__repr__`, `print()` takes that. So if I write just one, I write `__repr__`, and I try to make it look like the line that creates the object.'], words: ['for people', 'for programmers', 'print()', 'fallback'] },
      { q: 'What is a property, and when do you use one?', a: ['A method that is read like an attribute. I put `@property` above it, and then it’s `room.area`, without brackets.', 'I use it for a value that depends on others, so it can never be out of date. And with a setter I can check new values. The code that uses the class stays the same, so I can start with a simple attribute and add the property later.'], words: ['read like an attribute', 'worked out each time', 'setter', 'check'] },
    ],
  },
  dataclass: {
    what: 'A **data class** is a class that mainly holds values. You list its fields, and `@dataclass` writes `__init__`, `__repr__` and `__eq__` for you.',
    why: 'In a normal class, you write every name four times or more, and it’s easy to forget one. A list of fields is short, and everybody sees at once what the object has.',
    how: 'Import `dataclass`, write `@dataclass` above the class, and one line for every **field**: `price: int = 10`. Options add more: `order=True` for `<`, and `frozen=True` for objects that nobody can change.',
    asked: [
      { q: 'What does @dataclass give you?', a: ['From the fields, it writes `__init__`, `__repr__` and `__eq__`. With `order=True` I can also compare objects with `<`, and with `frozen=True` they can’t be changed and can be keys in a dictionary.', 'It’s still a normal class, so I can add methods. What it doesn’t do is check the types: they’re only a note for people and tools.'], words: ['__init__', '__repr__', '__eq__', 'order', 'frozen', 'no type check'] },
      { q: 'Why can’t a field have an empty list as its default value?', a: ['Because the list would be made only once, and all objects would share it. If one of them adds something, all the others have it as well. Python stops me with a ValueError.', 'The answer is `field(default_factory=list)`: then every object gets a new list. The same trap exists with the parameters of a normal function, but there Python doesn’t warn me.'], words: ['made only once', 'shared', 'default_factory', 'mutable'] },
    ],
  },
  isorhas: {
    what: '**Inheritance** says “is a”: a child class gets everything from its parent. **Composition** says “has a”: an object has other objects as its parts and leaves work to them.',
    why: 'Both let you use code again. But a child class is tied to its parent for good. A part can be exchanged, even while the program is running, and that’s why composition is often easier to change.',
    how: 'Inheritance: `class Sparrow(Bird):`, and `super()` calls the parent’s method. Composition: `self.engine = Engine()`. An **abstract class** only lists what its children must be able to do.',
    asked: [
      { q: 'When do you use inheritance, and when composition?', a: ['Inheritance if the new class really is a special kind of the old one, and can stand in for it everywhere. Composition if it only has or uses something: a car has an engine.', 'When I’m not sure, I take composition. Each part can be replaced and tested alone, and I don’t need a new class for every mixture.'], words: ['is a', 'has a', 'stand in for it everywhere', 'replace a part'] },
      { q: 'What is an abstract class?', a: ['A class that says which methods its children must have, without writing them itself. In Python it inherits from `ABC`, and the methods have `@abstractmethod` above them.', 'Nobody can make an object of it, and a child that forgets one of the methods can’t be used either: Python raises a TypeError. So a mistake shows up early, not in the middle of the work.'], words: ['ABC', '@abstractmethod', 'TypeError', 'promise'] },
    ],
  },
  ownwith: {
    what: 'A **context manager** does something before a block and something after it. You use it with `with`, for example `with open("a.txt") as f:`.',
    why: 'Files, locks and connections have to be closed again. If an error comes in between, a line at the end would never run. A `with` tidies up in any case.',
    how: 'Python calls `__enter__()`, then runs your block, then calls `__exit__()`, also after an error. The short way is a generator with `@contextmanager`: set up, `yield` inside a `try`, and tidy up in the `finally`.',
    asked: [
      { q: 'What happens when Python runs a with statement?', a: ['It calls `__enter__()` and puts the result behind `as`. Then the block runs. At the end Python calls `__exit__()`, also after an exception, so files are closed, whatever happens.', 'The short way to write my own is a generator with `@contextmanager`: everything before the `yield` is the beginning, and the tidying up stands in a `finally`.'], words: ['__enter__', '__exit__', 'after an exception', '@contextmanager'] },
      { q: 'Why don’t you simply call close() at the end?', a: ['Because an error in between would skip that line, and the file or the connection would stay open. In a long-running program, that adds up until nothing works any more.', 'I could write `try` and `finally` by hand, and it does the same. But `with` is shorter, and nobody can forget it.'], words: ['error in between', 'stays open', 'try and finally'] },
    ],
  },
  testing: {
    what: 'A **test** runs your code with an example and compares the result with what it should be. In Python, that’s one line with `assert`.',
    why: 'Nobody can check everything by hand after each change. Tests can, in a second. So you dare to change old code, because you find out at once if something breaks.',
    how: 'Write `assert` and a comparison, for example `assert total([4, 9]) == 13`. Test the normal case, the **edges** and wrong input. The package **pytest** runs all your tests with one command.',
    asked: [
      { q: 'What makes a good unit test?', a: ['It checks one thing, it’s fast, and it doesn’t need another test to run first. If it fails, I see at once what’s broken.', 'I test the normal case, the edges, such as an empty list or zero, and that wrong input raises the right error. When I repair a mistake, I first write a test that shows it.'], words: ['one thing', 'independent', 'edge cases', 'regression test'] },
      { q: 'What’s the difference between a unit test and an integration test?', a: ['A unit test looks at one function on its own. An integration test looks at several parts together, for example my code and a real database.', 'Unit tests are fast, and they show exactly where the mistake is. Integration tests find mistakes between the parts. So I write many small tests, and a few big ones.'], words: ['on its own', 'parts together', 'fast', 'many small, few big'] },
    ],
  },
  debugging: {
    what: '**Debugging** means finding a mistake. A **debugger** stops the program at a line and shows all values. A **log** is a diary that the program writes while it’s running.',
    why: 'Not every mistake gives you an error message. Sometimes only the result is wrong, and then you have to see the values on the way. And on a server, nobody is watching.',
    how: 'Set a **breakpoint**, or write `breakpoint()` into the code, and compare the values with what you expect. For a log, use `logging.info()`, `logging.warning()` or `logging.error()`, and choose a **level**.',
    asked: [
      { q: 'How do you find a bug in a program that you don’t know?', a: ['First I make it happen again, with the smallest example I can find. If there’s a traceback, I read its last line first. Otherwise I stop the program with `breakpoint()` and compare the values with what I expected.', 'I cut the place in half until one line is left. Then I write a test that shows the bug, and only then I repair it. For a program that runs somewhere else, I read its log.'], words: ['make it happen again', 'traceback', 'breakpoint()', 'cut it in half', 'test first'] },
      { q: 'Why would you use logging instead of print()?', a: ['A log message has a level, so I can switch the small ones off without touching the code. It can write down the time and the place, and it can go into a file.', 'With `logging.exception()` inside an `except` block, the whole traceback goes into the log. `print()` is fine for a quick look, but I don’t leave it in the program.'], words: ['level', 'time', 'file', 'logging.exception()'] },
    ],
  },
  packages: {
    what: 'A **module** is a file with Python code, and a **package** is a folder with modules. A **virtual environment** keeps the packages of one project apart from all others.',
    why: 'In one file with 3,000 lines, nobody finds anything. And if two projects need different versions of the same package, one of them would always be broken.',
    how: '`from shop.cart import total` gets a function out of the file `cart.py` in the folder `shop`. For the environment: `python -m venv .venv`, switch it on, and then `pip install` what the project needs.',
    asked: [
      { q: 'What does if __name__ == "__main__": do?', a: ['In the file that I start, `__name__` is `"__main__"`. In a file that’s imported, it’s the name of the module. So the block runs only if somebody starts the file directly.', 'I need it because an import runs the whole file. Without this line, a small test at the end would also run every time another file imports the module.'], words: ['started directly', 'imported', 'import runs the whole file'] },
      { q: 'What is a virtual environment, and why do you use one?', a: ['A folder with a Python of its own and its own packages, for one project. I make it with `python -m venv .venv`.', 'Two projects can then have different versions of the same package. I write the versions into `requirements.txt` or `pyproject.toml`, so that everybody in the team and the server get the same ones. The environment itself doesn’t go to GitHub.'], words: ['own packages', 'versions', 'requirements.txt', 'not on GitHub'] },
    ],
  },
  howfast: {
    what: '**Big O** says how the work grows when the data grows. **O(1)** stays the same, **O(n)** grows with the data, and **O(n²)** grows much faster.',
    why: 'With ten entries, every program is fast. With a million, one needs a second and another one a whole day, although both give the same result.',
    how: 'Look at the loops: one loop is O(n), a loop inside a loop is O(n²). `x in` a list is a loop, too. A set or a dictionary finds an entry in one step, so another container often helps the most.',
    asked: [
      { q: 'Why is x in my_set faster than x in my_list?', a: ['A list looks at one item after the other, so the work grows with its length: O(n). A set works out the place from the value’s hash, so on average it takes the same time for ten items and for a million: O(1).', 'The price for that: a set needs more memory, it has no order, and its items have to be hashable, so no lists in it.'], words: ['O(n)', 'O(1)', 'hash', 'on average', 'more memory'] },
      { q: 'What is the GIL, and when do threads help?', a: ['The global interpreter lock. In the usual Python, it lets only one thread at a time run Python code. So threads don’t make calculations faster.', 'They do help when the program waits, for the network or for files, because another thread can go on in the meantime. For calculations on several cores I use processes, with `multiprocessing`. Since 3.14, there’s also an official version without the GIL.'], words: ['one thread at a time', 'waiting: threads', 'calculating: processes', 'multiprocessing'] },
    ],
  },
};
