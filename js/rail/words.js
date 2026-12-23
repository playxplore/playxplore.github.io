// New words of the course "How APIs and MCP work", in plain language: [name, what it means, an everyday comparison]
import { addWords } from '../lib/glossary.js';

addWords({
  api: ['API', 'The agreement on how one program may ask another: which requests it understands, and what comes back. The letters stand for application programming interface.', 'Like the menu in a restaurant: it says what you can order, and not how it’s cooked.'],
  request: ['Request', 'What a program sends when it wants something from another program.', 'Like the slip with your order that goes to the kitchen.'],
  response: ['Response', 'What the other program sends back: the data, or a note that says why it can’t help.', 'Like the plate that comes out of the kitchen, or “sorry, we’re out of soup”.'],
  method: ['Method', 'The first word of a request. It says what you want: GET means “give me”, POST means “here is something new”.', 'Like the counter you choose in a post office: collect, or send.'],
  address: ['Address', 'Where the request goes, and what it’s about. People also call it a URL.', 'Like the address on a parcel: town, street, door.'],
  header: ['Header', 'A short note that travels with a request or an answer, such as “the body is JSON”.', 'Like the stickers on a parcel: “fragile”, “this side up”.'],
  body: ['Body', 'The load of a request or an answer: the data itself. A request that only asks for something has none.', 'Like what’s inside the parcel.'],
  json: ['JSON', 'A way to write data as text, with names and values. Almost every API uses it.', 'Like a form: the name of each field, and what somebody filled in.'],
  'status code': ['Status code', 'A number with three digits at the start of every answer. It says how it went, such as 200 for “worked” and 404 for “not found”.', 'Like a signal next to the track: green, yellow or red.'],
  'api key': ['API key', 'A long secret text that says who is asking. The program looks up what this key may do.', 'Like the key card of a hotel: it opens your door, and not the others.'],
  permission: ['Permission', 'What a key may do, such as “read trains” or “send messages”.', 'Like a ticket that’s valid for some trains only.'],
  idempotent: ['Idempotent', 'Doing it twice has the same result as doing it once.', 'Like the button of a lift: press it five times, and still only one lift comes.'],
  'order number': ['Order number', 'A number you make up for one job and send along. If the same number comes again, the program knows it’s the same job. In APIs it’s often called an idempotency key.', 'Like a receipt number: the shop sees that you’ve already paid.'],
  tool: ['Tool', 'Something a program can do for an AI, such as looking up a train. The AI gets its name and a description.', 'Like a phone number on a note: “call here for trains”.'],
  'tool call': ['Tool call', 'What an AI writes when it wants to use a tool: the name of the tool, and the values it needs.', 'Like a slip with an order: one train, number 2140.'],
  mcp: ['MCP', 'An agreed way for AI apps and tools to talk to each other. The letters stand for Model Context Protocol.', 'Like one kind of plug that fits every socket.'],
  standard: ['Standard', 'Something many people agree on, so that their parts fit together.', 'Like the size of a sheet of paper: every printer takes it.'],
});
