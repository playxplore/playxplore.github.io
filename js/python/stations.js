// The levels of "Python basics". Each has a page js/python/<id>.js. A level can say soon: true until it's built. The plan: plans/python.md
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Ghanshyam', teaches, games });
export const STATIONS = [
  s('hello', 'Your first program', 'Write print(), press Run, and see how Python goes from line to line.', 'Put the lines in the right order until the program does what it should'),
  s('names', 'Variables', 'Give a value a name, use the name, and change the value later.', 'Follow a variable from line to line, then repair a swap'),
  s('numbers', 'Strings and numbers', 'Why "3" + "4" makes 34, and how int() helps.', 'Choose the types and the operator until you hit every target'),
  s('gaps', 'input() and f-strings', 'Let a program ask for a name, and put it into a sentence.', 'Write one line that’s right for every guest'),
  s('ifelse', 'if, elif and else', 'Let a program choose what to do with a condition.', 'Write the condition that lets the right ones through'),
  s('lists', 'Lists', 'Keep many values in one variable, and get back the one you need.', 'Change a list with one line until it matches the picture'),
  s('foreach', 'for loops', 'Write a block once, and run it for every item.', 'Paint the same pattern with fewer lines'),
  s('aslong', 'while loops', 'Repeat until something changes, and don’t get stuck.', 'Repair the loops that never end'),
  s('ownwords', 'Functions', 'Give a block of code a name, hand something in, and get something back.', 'Write functions that pass every test'),
  s('lookup', 'Dictionaries', 'Find a value by its key, not by its place.', 'Fill, change and count with a dictionary'),
  s('tuples', 'Tuples and sets', 'Values that can’t change, and values that are there only once.', 'Choose the container that makes the program work'),
  s('oneline', 'List comprehensions', 'Make a new list out of an old one, in one line.', 'Turn one list into another with a single line'),
  s('broken', 'Errors and exceptions', 'Read a traceback, fix what it points at, and catch what can go wrong.', 'Ten broken programs, ten repairs'),
  s('readymade', 'Files and modules', 'Read a file, and import what others have already written.', 'Find the answers in a year of data'),
  s('classes', 'Classes and objects', 'Keep data and the functions for it together.', 'Build a class until every test passes'),
  s('jobtalk', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
];
