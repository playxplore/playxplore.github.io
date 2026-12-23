// The levels of the course "How APIs and MCP work". Each one's page is js/rail/<id>.js, like in the other courses.
// Ids must not be used by another course: progress is saved by id. soon: not built yet.
const BUILT = ['api', 'request', 'response', 'keys', 'change', 'aitool', 'standard', 'roles', 'wire', 'offers', 'server', 'consent', 'talk'];
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Ghanshyam', teaches, games });
export const STATIONS = [
  s('api', 'What is an API?', 'A program can ask another program for something, if it asks in the agreed way.', 'Be the railway’s program and answer requests, then write your own'),
  s('request', 'A request, piece by piece', 'Address, method, headers and body: what each part is for.', 'Put a request together so that it arrives'),
  s('response', 'Reading the answer', 'A status code says how it went, and JSON holds the data.', 'Find the value in the answer, then sort the codes: your mistake or theirs?'),
  s('keys', 'Keys and permissions', 'A key says who is asking. It should open as little as possible.', 'Find the keys that leaked, and hand out the smallest key that works'),
  s('change', 'Read or change?', 'Reading twice does no harm. Ordering twice gives you two of them.', 'The line drops: which requests may you send again?'),
  s('aitool', 'How an AI uses a tool', 'An AI only writes text. It picks a tool by its description, and a program runs it.', 'Describe the tools so that nobody can mix them up'),
  s('standard', 'Why MCP?', 'Three apps and four tools need 12 connections. With one shared standard it’s 7 parts.', 'Connect everything by hand, then with the standard'),
  s('roles', 'Host, client, server', 'Who is who: the app, its connection, and the program with the tools.', 'Build the setup for the train question'),
  s('wire', 'What they say to each other', 'The real messages: what can you do, which tools do you have, please run this one.', 'Be the server, and answer each message'),
  s('offers', 'Tools, resources, prompts', 'Three things a server can offer, and who decides about each of them.', 'Sort what a server offers by who decides'),
  s('server', 'Build your own server', 'A small MCP server in Python and TypeScript, line by line.', 'Put the lines in order, then call your own tool'),
  s('consent', 'Who says yes?', 'A tool can do real things, and a text can hide orders for the AI.', 'Let calls through or stop them, and find the hidden order'),
  s('talk', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
].map((x) => (BUILT.includes(x.id) ? x : { ...x, soon: true }));
