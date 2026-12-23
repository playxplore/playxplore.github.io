// New words of the course "Python & TypeScript basics", in plain language: [name, what it means, an everyday comparison]
import { addWords } from '../lib/glossary.js';

addWords({
  'blocking': ['Blocking', 'Code that waits and lets nothing else happen in the meantime. The whole program stands still.', 'Like a cook who stares at the water until it boils.'],
  'async': ['Async', 'Short for asynchronous. The program starts something, and does other things until the answer is there.', 'Like putting the noodles on and serving somebody else.'],
  'api call': ['API call', 'Your program asks another computer for something over the internet, for example an AI for an answer. Then it has to wait.', 'Like ordering from a supplier: you call, and the delivery comes later.'],
  'i/o': ['I/O', 'Short for input and output: everything where your program waits for the outside, such as the internet, a disk or a database.', 'Like everything a cook gets from outside the kitchen.'],
  'thread': ['Thread', 'The one pair of hands that runs your code, line by line. asyncio and JavaScript usually have only one.', 'Like a kitchen with one cook.'],
  'coroutine': ['Coroutine', 'A function that can stop in the middle and go on later. In Python and TypeScript, it has “async” in front of it.', 'Like a recipe with a pause: “let it rest, then go on”.'],
  'await': ['Await', 'The word that says: I have to wait here. Until my answer comes, others may go on.', 'Like putting the pot down and saying: call me when it’s ready.'],
  'event loop': ['Event loop', 'The part of Python or JavaScript that keeps a list of everybody who waits, and always calls someone who is ready.', 'Like the person at the counter who calls: next, please!'],
  'task': ['Task', 'A coroutine that is on the list of the event loop, so it runs by itself. In Python, you make one with asyncio.create_task.', 'Like an order that’s already hanging in the kitchen.'],
  'gather': ['Gather', 'Starts many things at once and waits until all are finished. In Python it’s asyncio.gather, in TypeScript Promise.all.', 'Like one waiter who brings the whole table its food together.'],
  'promise': ['Promise', 'What TypeScript gives you right away when an answer comes later. With await, you get the answer out of it.', 'Like the number you get when you order at a counter.'],
  'dependency': ['Dependency', 'One step needs the result of another step, so it can’t start earlier.', 'Like eggs that must be cooked before you can cut them.'],
  'rate limit': ['Rate limit', 'How often, or how many times at once, you may ask an API. If you ask more, it refuses.', 'Like a sign at the bakery: three rolls per person.'],
  'semaphore': ['Semaphore', 'A gate that only lets a certain number through at the same time. The others wait in front of it.', 'Like a kitchen with three burners: the fourth pot has to wait.'],
  '429': ['429', 'The number an API sends back when you ask too often. Its name is “Too Many Requests”.', 'Like a supplier who says: slow down!'],
  'streaming': ['Streaming', 'An answer comes in small pieces while it’s still being made.', 'Like getting your dumplings one by one, fresh from the pan.'],
  'async generator': ['Async generator', 'A function that hands out one piece after the other, and waits in between. You collect the pieces with “async for” in Python, or “for await” in TypeScript.', 'Like a belt that brings one small dish after another.'],
  'token': ['Token', 'A piece of text that an AI writes at a time: a word, or only a part of one.', 'Like one bite of a long sentence.'],
});
