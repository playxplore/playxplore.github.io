// The levels of "Python, part 2". Each has a page js/python2/<id>.js. A level can say soon: true until it's built. The plan: plans/python2.md
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Ghanshyam', teaches, games }), later = (...x) => ({ ...s(...x), soon: true });
export const STATIONS = [
  s('textwork', 'Working with text', 'Take a text apart, clean it, and put it together again.', 'Clean a messy guest list with a chain of methods'),
  s('nested', 'Nested data and JSON', 'Lists inside dictionaries, and the text that programs send.', 'Write the path that leads to the marked value'),
  s('sortkey', 'Sorting and lambda', 'Tell sorted() what to sort by, with a tiny function.', 'Write the key until the shelf is in the right order'),
  s('calendar', 'Dates and times', 'Calculate with days, and get time zones right.', 'Write the line that lands on the marked day'),
  s('patterns', 'Regular expressions', 'Describe a pattern, and find everything that fits it.', 'Catch every phone number, and nothing else'),
  s('anynumber', '*args and **kwargs', 'Write a function that takes any number of arguments.', 'Change the def line until it takes every call'),
  s('itself', 'Recursion', 'A function that calls itself with a smaller problem.', 'Move the Tower of Hanoi, then write the function that does it'),
  s('wrapper', 'Decorators', 'Put something around a function, without touching it.', 'Put the decorators in the right order'),
  s('oneatatime', 'Iterators and generators', 'Hand out one value at a time, and save memory.', 'Send a million lines through a small memory'),
  s('special', 'Properties and special methods', 'Say what == and len() mean for your own objects.', 'Teach your class ==, <, + and len()'),
  s('dataclass', 'Data classes', 'Let Python write the boring part of a class.', 'The same class with the fewest lines'),
  s('isorhas', 'Inheritance or composition', '“Is a” or “has a”? Decide how classes belong together.', 'A penguin is a bird and can’t fly: rebuild the classes until no test fails'),
  s('ownwith', 'Context managers', 'Clean up after a block, whatever happens in it.', 'Leave everything tidy, wherever the block crashes'),
  s('testing', 'Testing', 'Let the computer check your code, again and again.', 'Write the tests that catch seven hidden mistakes'),
  s('debugging', 'Debugging and logging', 'Stop a program in the middle, and read its diary.', 'Find the wrong line with as few stops as you can'),
  s('packages', 'Projects and packages', 'Many files, one program, and its own environment.', 'Eleven files and nothing starts: put them in order'),
  s('howfast', 'How fast is it?', 'See how the work grows when the data grows.', 'Make three slow programs fast'),
  s('nexttalk', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
];
