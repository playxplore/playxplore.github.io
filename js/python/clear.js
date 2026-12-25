// "Python basics" in plain words and for an interview, without the desert. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['snake', 'desert', 'sand', 'skin', 'band'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true, into: '.py-intro',
  titles: ['What is it?', 'Why do we need it?', 'How does it work?'],
  hello: {
    what: 'A **program** is a list of instructions for a computer, called **statements**. Python runs them one after the other, from top to bottom. `print("Hello")` is a statement: it writes a text on the screen.',
    why: 'A computer only does what somebody has written down for it. Once a program works, it can do the same job a million times.',
    how: '`print` is a **function**, a command that Python knows. The brackets **call** it: do it now. What’s inside them is its **argument**, here a text in quotation marks.',
    asked: [{ q: 'What happens when you run a Python program?', a: ['Python first reads the whole file and checks the syntax. If a bracket or a quotation mark is missing, it raises a SyntaxError and runs nothing at all. Then it compiles the code to bytecode, and the interpreter executes the statements one after the other, from top to bottom.', 'If an error happens while the program is running, it stops at that line and shows a traceback. The lines before it have already run.'], words: ['interpreter', 'statement', 'SyntaxError', 'bytecode', 'traceback'] }],
  },
  names: {
    what: 'A **variable** is a name for a value. `price = 12` is an **assignment**: from now on, `price` stands for 12.',
    why: 'You write a value once and use it everywhere. If it changes, you change one line. And a good name says what the value means.',
    how: 'Python works out the right side of the `=` first. Then it ties the name on the left to the result. Another assignment gives the same name a new value.',
    asked: [{ q: 'What is a variable in Python?', a: ['A variable is a name that refers to an object. It isn’t a box with the value inside: after `b = a`, both names refer to the same object, and nothing is copied.', 'I don’t have to declare a type, because Python is dynamically typed. The type belongs to the object, not to the name. So a name could refer to a number first and to a string later, but I avoid that, because it makes the code harder to read.'], words: ['reference', 'object', 'assignment', 'dynamically typed'] }],
  },
  numbers: {
    what: 'Every value has a **type**. Text in quotation marks is a **string** (`str`), `14` is a whole number (`int`), and `14.5` is a number with a decimal point (`float`).',
    why: 'The type decides what Python does with a value. `3 + 4` is 7, but `"3" + "4"` is `"34"`. Many first mistakes are nothing but a wrong type.',
    how: '`int("3")`, `float("2.5")` and `str(7)` **convert** a value to another type. Python doesn’t do that for you: `"3" + 4` is a **TypeError**.',
    asked: [
      { q: 'Why does "3" + 4 raise a TypeError, and how do you fix it?', a: ['Because Python is strongly typed. The plus sign adds numbers or joins strings, but it never converts one into the other on its own. So I say what I mean: `int("3") + 4` gives 7, and `"3" + str(4)` gives `"34"`.', 'With text from a user or from a file, `int()` can fail as well: `int("three")` raises a ValueError, so I have to handle that case.'], words: ['strongly typed', 'type conversion', 'TypeError', 'ValueError'] },
      { q: 'Why is 0.1 + 0.2 not exactly 0.3?', a: ['A float is stored in binary, and 0.1 has no exact binary form, just as one third has no exact decimal form. So there’s a tiny rounding error, and Python shows 0.30000000000000004.', 'I don’t compare floats with `==`, I use `math.isclose()`. For money, I take `Decimal` or count in whole cents.'], words: ['floating point', 'binary', 'rounding error', 'Decimal'] },
    ],
  },
  gaps: {
    what: '`input()` shows a question, waits, and **returns** what somebody types. An **f-string** is a string with an `f` in front of it. It can hold variables in curly brackets: `f"Hello, {name}!"`',
    why: 'With `input()`, the same program works for everybody. With an f-string, you write the answer like a sentence instead of joining pieces with plus signs.',
    how: '`input()` always returns a **string**, even if somebody types 42. For a number, write `int(input("Your age? "))`. In the curly brackets, Python can also calculate: `{price * 3}`',
    asked: [{ q: 'What is an f-string, and why would you use one?', a: ['An f-string, or formatted string literal, is a string with an f before the quotation mark. The expressions in curly brackets are evaluated when the line runs, and their values become part of the text: `f"{name} owes {total:.2f}"`.', 'It’s easier to read than joining strings with plus signs, and I don’t need `str()` for numbers. One limit: I never build SQL queries with f-strings, because that makes SQL injection possible. There I use query parameters.'], words: ['formatted string literal', 'expression', 'format specifier', 'SQL injection'] }],
  },
  ifelse: {
    what: 'An **if statement** checks a **condition**: something that’s either `True` or `False`, such as `age >= 18`. If it’s `True`, Python runs the lines that belong to it. Otherwise it skips them.',
    why: 'Without conditions, a program does the same thing every time. With them, it can react: a lower price for children, or a warning when it’s too hot.',
    how: 'Python checks `if`, then each `elif`, from top to bottom, and runs only the first **block** that fits. `else` takes the rest. **Indentation**, usually four spaces, shows which lines belong to a block.',
    asked: [
      { q: 'What’s the difference between =, == and is?', a: ['`=` is an assignment: it gives a name to a value. `==` compares two values and returns `True` or `False`. `is` asks something else: do both names refer to the very same object?', 'Two lists with the same items are equal, so `==` returns `True`, but `is` returns `False`, because they’re two objects. I use `==` for values, and `is` for `None`: `if result is None`.'], words: ['assignment', 'equality', 'identity', 'None'] },
      { q: 'Which values count as False in Python?', a: ['`False`, `None`, the number 0, and everything that’s empty: `""`, `[]`, `{}`. They’re called falsy. That’s why I can write `if items:` instead of `if len(items) > 0:`.', 'It can hide a mistake, though. If 0 is a valid price, `if price:` treats it like a missing one. Then I write `if price is not None:`.'], words: ['truthy', 'falsy', 'None'] },
    ],
  },
  lists: {
    what: 'A **list** keeps many values in order, in one variable: `["bread", "milk", "eggs"]`. Each value is an **item**, and its position is called the **index**.',
    why: 'You often don’t know beforehand how many values there will be: guests, orders, messages. One list holds them all, and it can grow and shrink.',
    how: 'The index starts at 0: `items[0]` is the first item, `items[-1]` the last one. `items.append("rice")` adds an item, `len(items)` counts them, and `"milk" in items` checks if one is there.',
    asked: [{ q: 'How do you get the last item, the first three items, and a reversed copy of a list?', a: ['`items[-1]` is the last item. `items[:3]` is a slice with the first three. `items[::-1]` is a new list in reverse order. A slice goes from the start index up to the stop index, and the stop index isn’t included.', 'An index that doesn’t exist raises an IndexError, but a slice doesn’t, it just gets shorter. `items.reverse()` is something else: it changes the list in place and returns `None`.'], words: ['index', 'slice', 'IndexError', 'in place'] }],
  },
  foreach: {
    what: 'A **for loop** takes one item after the other and runs the same lines for each of them. One round is called an **iteration**.',
    why: 'You write the lines once, and they work for three items or for three million. If you copied them instead, you’d have to make every change in every copy.',
    how: '`for guest in guests:` puts the next item into the variable `guest` in every round. The indented **block** below it runs once per item. `range(5)` counts for you: 0, 1, 2, 3, 4.',
    asked: [{ q: 'What does range(5) give you, and how do you loop over a list if you also need the index?', a: ['`range(5)` gives the numbers 0 to 4. The stop value isn’t included. It doesn’t build a list in memory, it hands out the numbers one by one.', 'If I only need the items, I loop over the list directly. If I need the position as well, I use `enumerate()`: `for i, name in enumerate(names):`. That’s easier to read than `range(len(names))`.'], words: ['iteration', 'iterable', 'range', 'enumerate'] }],
  },
  aslong: {
    what: 'A **while loop** repeats its block as long as a **condition** is `True`. Python checks the condition before every round.',
    why: 'Sometimes nobody knows how many rounds it takes: ask until the password is right, or save until there’s enough money.',
    how: 'Something in the block has to change, so that the condition becomes `False` at some point. Otherwise it’s an **infinite loop**. `break` leaves a loop at once, `continue` goes on with the next round.',
    asked: [{ q: 'When do you use a while loop, and when a for loop?', a: ['I use a for loop when I go through something: the items of a list, the lines of a file, or a fixed number of rounds. I use a while loop when I only know the condition for stopping, for example asking until the input is valid.', 'With while, I make sure that something in the loop changes the condition, otherwise it runs forever. If I retry something that can fail, such as a network request, I also set a maximum number of attempts.'], words: ['condition', 'infinite loop', 'break', 'iterable'] }],
  },
  ownwords: {
    what: 'A **function** is a block of code with a name. You **define** it once with `def` and **call** it as often as you like. It can take values, its **arguments**, and hand one back, its **return value**.',
    why: 'You don’t write the same lines twice, and you can test each function on its own. A good name also tells people what the code does.',
    how: '`def total(price, count):` names two **parameters**. The indented block does the work, and `return price * count` hands back the result. Without `return`, a function gives back `None`.',
    asked: [
      { q: 'What’s the difference between print and return?', a: ['`print()` shows a text to a person. `return` ends the function and hands a value back to the code that called it, so I can store it, test it, or calculate with it.', 'A function without a return statement returns `None`. That’s a typical mistake: `total = add(2, 3)` is `None` if `add` only prints the sum.'], words: ['return value', 'None', 'function call', 'side effect'] },
      { q: 'What is the scope of a variable?', a: ['The scope is the part of a program where a name is known. A variable that’s assigned inside a function is local: it exists only while the function runs, and the code outside can’t see it.', 'A function can read global variables. If it assigns to the same name, it creates a new local variable instead. I try not to change global variables from a function. I pass values in as arguments and return the result, because then the function is easy to test.'], words: ['local variable', 'global variable', 'scope', 'argument'] },
    ],
  },
  lookup: {
    what: 'A **dictionary** (`dict`) keeps pairs of a **key** and a **value**: `{"tea": 3, "cake": 5}`. You ask with the key, and you get the value.',
    why: 'In a list, you need to know the position. In a dictionary, you ask by name: the price of an article, or the phone number of a person. That’s also fast with millions of entries.',
    how: '`prices["tea"]` gets a value, and `prices["soup"] = 6` adds or changes one. A key that isn’t there raises a **KeyError**. `prices.get("rice", 0)` returns 0 instead. `.items()` gives you all pairs for a loop.',
    asked: [{ q: 'When do you use a dictionary instead of a list?', a: ['I use a list when the order matters and I go through all the items. I use a dictionary when I look things up by a key, for example a user by their ID.', 'A dictionary is a hash table, so a lookup takes about the same time no matter how many entries there are: O(1) on average. Searching a list is O(n), because Python may have to compare every item. In return, a dictionary needs more memory, and its keys have to be unique and hashable.'], words: ['key and value', 'hash table', 'O(1)', 'hashable'] }],
  },
  tuples: {
    what: 'A **tuple** is like a list that can’t be changed: `("Pune", 18.5, 73.9)`. A **set** holds every value only once and has no order: `{"red", "blue"}`',
    why: 'A tuple keeps things together that belong together, such as a point on a map. A set removes duplicates, and it’s very fast at saying whether something is in it.',
    how: '`lat, lon = point` **unpacks** a tuple into variables. `set(names)` makes a set out of a list. Lists, dictionaries and sets are **mutable**, so they can change. Tuples and strings are **immutable**.',
    asked: [
      { q: 'What does mutable mean, and why does it matter?', a: ['A mutable object can be changed after it has been created, for example a list, a dictionary or a set. Numbers, strings and tuples are immutable: what looks like a change creates a new object.', 'It matters as soon as two names refer to the same object. After `b = a`, `b.append(4)` also changes what I see through `a`. If I don’t want that, I make a copy with `a.copy()`. And keys of a dictionary have to be hashable, so a tuple can be a key, but a list can’t.'], words: ['mutable', 'immutable', 'reference', 'copy', 'hashable'] },
      { q: 'What’s the difference between a list, a tuple and a set?', a: ['A list is ordered and mutable. A tuple is ordered and immutable. A set is mutable, but it has no order and no duplicates.', 'I use a list for a collection that grows, a tuple for a fixed record such as latitude and longitude, and a set to remove duplicates or to check quickly if something is in it. That check is O(1) on average in a set, and O(n) in a list.'], words: ['ordered', 'immutable', 'duplicates', 'membership test'] },
    ],
  },
  oneline: {
    what: 'A **list comprehension** makes a new list out of an old one, in one line: `[price * 2 for price in prices]`',
    why: 'Changing or filtering a list is one of the most common jobs. A loop needs three or four lines for it, a comprehension only one.',
    how: 'Start reading at the `for`: it goes through the list. The part before it says what goes into the new list. An `if` at the end is a **filter**: `[p for p in prices if p < 10]`',
    asked: [{ q: 'What is a list comprehension, and when would you not use one?', a: ['It’s a short form of a for loop that builds a list, such as `[x * x for x in numbers if x > 0]`. It transforms and filters in one expression, and it’s usually a bit faster than a loop with `append()`.', 'I don’t use one if it gets hard to read, for example with two loops and several conditions, or if I only want a side effect such as printing. And if I need the values just once, a generator expression with round brackets saves memory, because it doesn’t build the whole list.'], words: ['expression', 'filter', 'generator expression', 'readability'] }],
  },
  broken: {
    what: 'When Python can’t go on, it raises an **exception** and shows a **traceback**. That’s a report: what went wrong, and in which line.',
    why: 'Programmers see errors every day. If you can read a traceback, you find most mistakes in a minute. And some errors aren’t yours: a file is missing, or somebody types “ten” instead of 10.',
    how: 'Read a traceback from the bottom. The last line says what’s wrong, the lines above it say where. If you expect an error, put the line into a `try:` block, and `except ValueError:` says what to do instead.',
    asked: [{ q: 'How do you handle errors in Python?', a: ['With try and except. The code that may fail goes into the try block, and except catches a certain kind of exception, for example `except ValueError`. `else` runs if nothing went wrong, and `finally` runs in any case, for example to clean up.', 'I only catch exceptions that I expect and can do something about. A bare `except:` hides real bugs, because it catches everything, even a misspelled variable name.'], words: ['exception', 'traceback', 'try / except / finally', 'bare except', 'raise'] }],
  },
  readymade: {
    what: 'A **module** is a file with Python code that your program can use: `import random`. A **file** keeps data when your program is over, and `open()` opens it.',
    why: 'Nobody writes everything alone. Python’s **standard library** has modules for dates, tables, random numbers and much more, and people share hundreds of thousands of **packages** on the internet.',
    how: '`import` at the top brings a module in. `with open("sales.csv") as file:` opens a file and closes it again by itself, and `for line in file:` goes through its lines. `pip install` fetches a package.',
    asked: [
      { q: 'Why do you open files with the with statement?', a: ['`with open(path) as file:` uses a context manager. It closes the file as soon as the block ends, even if an exception is raised inside it. Without it, I’d have to call `file.close()` in a finally block myself.', 'For big files, I loop over the lines instead of calling `read()`, because then only one line at a time is in memory. And I name the encoding, usually UTF-8.'], words: ['context manager', 'exception', 'encoding', 'memory'] },
      { q: 'What is a virtual environment, and why do you need one?', a: ['A virtual environment is a folder with its own set of installed packages. I create one for each project with `python -m venv .venv`, and pip installs into it.', 'So two projects can use different versions of the same package without getting in each other’s way. I list the versions in `requirements.txt` or `pyproject.toml`, so that others can install the same ones.'], words: ['venv', 'pip', 'dependency', 'requirements.txt'] },
    ],
  },
  classes: {
    what: 'A **class** is a blueprint: it says which data a thing has and what it can do. An **object** is one thing built from it. Its data are **attributes**, and its functions are **methods**.',
    why: 'If data and functions belong together, a class keeps them in one place. You’ve used objects all along: every string and every list is one, and `append()` is a method.',
    how: '`class Account:` starts the blueprint. `__init__` runs when an object is created and stores its attributes in `self`, the object itself. `ana = Account("Ana")` creates one, and `ana.deposit(50)` calls a method.',
    asked: [
      { q: 'What are a class, an object and self?', a: ['A class is a blueprint that defines attributes and methods. An object, or instance, is created from it, for example `ana = Account("Ana")`. Every instance has its own attributes.', '`self` is the instance on which a method is called. Python passes it in as the first argument, so `ana.deposit(50)` is the same as `Account.deposit(ana, 50)`. For a few simple fields without behaviour, a dictionary or a dataclass is often enough.'], words: ['instance', 'attribute', 'method', '__init__', 'dataclass'] },
      { q: 'What is inheritance?', a: ['A class can inherit from another one: `class SavingsAccount(Account):`. It gets all the methods of the parent class, and it can add new ones or override old ones. With `super()`, I call the version of the parent class.', 'I use it if the new thing really is a special kind of the old one. Otherwise I prefer composition: an object that has another object as an attribute.'], words: ['parent class', 'override', 'super()', 'composition'] },
    ],
  },
};
