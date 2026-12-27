// The courses on PlayXplore. A course is a list of stations, visited in order.
// Shared file: tell the other person in Slack before you change it.
import { STATIONS } from './stations.js';
import { STATIONS as RAG } from './rag/stations.js';
import { STATIONS as LEARN } from './learn/stations.js';
import { STATIONS as KITCHEN } from './kitchen/stations.js';
import { STATIONS as HOTEL } from './hotel/stations.js';
import { STATIONS as RAIL } from './rail/stations.js';
import { STATIONS as ICE } from './agents/stations.js';
import { STATIONS as RING } from './evals/stations.js';
import { STATIONS as NEWS } from './news/stations.js';
import { STATIONS as CONTEXT } from './context/stations.js';
import { STATIONS as SNAKE } from './python/stations.js';
import { STATIONS as WELL } from './python2/stations.js';
import { STATIONS as DOCK } from './cloud/stations.js';
import { STATIONS as SHIP } from './ship/stations.js';
import { STATIONS as RAIN } from './rain/stations.js';
import { STATIONS as TUNE } from './tune/stations.js';
import { STATIONS as MODELS } from './models/stations.js';

// clear: its levels say in plain words what, why and how, and have interview answers (js/lib/clear.js; true: the words are in js/<folder>/clear.js).
// time: how many minutes the whole course takes, worked out from its words, films, games and questions (tools/course_times.py). The course page says it.
// boss: stop 13, after the interview. key opens it (lib/progress.js), won is where it's saved that you've beaten it. Its page is boss.js in the course's folder.
// The order is the best way to learn them, one after the other: Python and SQL, how AI works, how programs talk to an AI, building with AI, and making it reliable.
// A new course goes to the place where everything it needs has already been learned (GUIDE.md).
export const COURSES = [
  {
    id: 'python', clear: true, css: 'css/python.css', snake: true,      // snake: its course page is js/python/way.js
    name: 'Python basics', poster: 'Python Basics',
    line: 'Write your first programs.',
    time: 320,
    question: 'How do you write a program?',
    ask: 'How do you tell a python what to do?',
    intro: 'Python is a programming language that’s easy to read, and one of the most used in the world: for websites, for data, and for AI. Here you start from zero. You write real Python right on the page, and a real python shows what your program does.',
    folder: 'python',
    sections: [['Values and text', 4], ['Decide and repeat', 4], ['Functions and collections', 4], ['Real programs', 4]],
    stations: SNAKE,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Write one program that needs everything you learned.', owner: 'Ghanshyam', games: ['A whole program of your own, built in six steps'], key: 'python-boss', won: 'jobtalk-boss' },
  },
  {
    id: 'python2', clear: true, css: 'css/python2.css', well: true,      // well: its course page is js/python2/well.js
    name: 'Python, part 2', poster: 'Python Intermediate',      // poster: another name, only for its poster on the home page
    line: 'Go on after the basics.',
    time: 365,
    question: 'What comes after the basics?',
    intro: 'You know the basics of Python. Now learn what comes next, step by step: better functions and classes, tests, and the tools that professionals use.',
    folder: 'python2',
    sections: [['Text and data', 5], ['Functions that do more', 4], ['Classes that do more', 4], ['Work like a professional', 5]],
    stations: WELL,
    boss: { id: 'boss', name: 'The final boss', teaches: 'A web shop stopped at 12:07. Write the program that finds out why.', owner: 'Ghanshyam', games: ['What happened at 12:07?'], key: 'python2-boss', won: 'nexttalk-boss' },
  },
  {
    id: 'sql', clear: true, time: 195, css: 'css/hotel.css', rack: true,      // rack: its course page is js/hotel/lobby.js
    name: 'SQL basics',
    line: 'Ask a database anything.',
    question: 'How does SQL work?',
    ask: 'Who has the key to suite 312?',      // this case travels through the course
    intro: 'Almost every company keeps its data in a database: customers, orders, bills. SQL is the language for asking it questions. You’ll learn it at the front desk of an old hotel. Somebody took the key to suite 312 and never brought it back, and the answer is somewhere in the tables.',
    folder: 'hotel',
    sections: [['Ask one table', 4], ['Count and group', 3], ['Connect tables', 4], ['Bigger queries', 2], ['Change data, fast and safe', 4]],
    stations: HOTEL,
    boss: { id: 'boss', name: 'The case of suite 312', teaches: 'One night, all the tables, and only your own queries.', key: 'hotel-boss', won: 'frontdesk-boss' },
  },
  {
    id: 'learning', clear: true, time: 180, css: 'css/learn.css', stem: true,      // stem: its course page is js/learn/stem.js
    name: 'Machine learning, part 1',
    line: 'Supervised and unsupervised learning.',
    question: 'How does a machine learn from examples?',
    ask: 'Which kind of iris is this?',      // this question travels through the course
    intro: 'Machines can find a rule themselves if you show them examples. With name tags on the examples, it’s supervised learning. Without them, it’s unsupervised. You’ll try both with 150 real flowers, and then two more ways: with rewards, and with a part hidden.',
    folder: 'learn',
    sections: [['First steps', 2], ['Predict something', 5], ['Is it any good?', 3], ['Learning without answers', 2], ['Other ways to learn', 4]],
    stations: LEARN,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Train the right machine for every room of the treetop lab.', key: 'learn-boss', won: 'viva-boss' },
  },
  {
    id: 'models', hidden: 'here', clear: true, css: 'css/models.css', gears: true,      // gears: its course page is js/models/train.js
    name: 'Machine learning, part 2',
    line: 'Build models for real jobs.',
    time: 240,
    question: 'How do you build a model that works in a real job?',
    intro: 'You know how a machine learns. Now build models like in a real company: prepare the data, measure honestly, make them better, and keep them running.',
    folder: 'models',
    sections: [['Set up the project', 3], ['Measure it properly', 3], ['Get better results', 4], ['Neural networks', 2], ['Can you trust it?', 2], ['Typical jobs', 3], ['Use it', 3]],
    stations: MODELS,
    boss: { id: 'boss', name: 'The final boss', teaches: 'One day, one workshop, and all of your models at work.', owner: 'Ghanshyam', games: ['The big order'], key: 'models-boss', won: 'mltalk-boss' },
  },
  {
    id: 'data', clear: true, css: 'css/rain.css', rain: true, hidden: 'here',      // rain: its course page is js/rain/street.js. hidden: until Raunak says yes ('here': your own computer shows it)
    name: 'Data collection & preparation',
    line: 'Turn a messy pile into a clean table.',
    time: 390,
    question: 'Where does good data come from?',
    intro: 'Find the right data, collect it, and turn a messy pile into a clean table that a model can learn from. You work with real pandas, right on the page.',
    folder: 'rain',
    sections: [['Plan and collect', 7], ['Store and look', 5], ['Clean', 6], ['Prepare for a model', 5], ['Labels, text and pictures', 6], ['Keep it running', 5]],
    stations: RAIN,
    boss: { id: 'boss', name: 'The final boss', teaches: 'A flood of raw data hits the city. Slow down time, read each row, and let through only what’s right.', owner: 'Raunak', games: ['The flood'], key: 'data-boss', won: 'datatalk-boss' },
  },
  {
    id: 'transformer', clear: 'transformer', time: 205, css: 'css/transformer.css',                       // its address: #transformer, and #transformer/<station> for a station
    name: 'How a Transformer works',
    line: 'Find out how AI picks its next word.',      // under the name on the home page. Its 3D picture there: js/home/transformer.js
    cover: { src: 'film/attention.jpg', alt: 'A big lamp in a cave shines on words. A thick golden thread runs from “it” to “animal”.' },
    question: 'How does a machine guess the next word?',
    intro: 'You probably filled that gap without thinking. Chatbots do it too, with an invention from 2017 called the Transformer. Here you’ll follow this one sentence through every step, until you can explain tokens, embeddings, attention and training yourself.',
    sentence: 'The animal didn’t cross the street because it was too',
    folder: 'stations',                      // where its station files are, inside js/
    // the course page shows the stations as a path in sections: [name, how many stations]
    sections: [['Words become numbers', 4], ['Inside the machine', 4], ['The answer, and how it was learned', 4]],
    stations: STATIONS,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Three rounds in space: tokens, attention and training.', key: 'boss', won: 'interview-boss' },
  },
  {
    id: 'apis', clear: true, time: 145, css: 'css/rail.css', rail: true,      // rail: its course page is js/rail/line.js
    name: 'How APIs and MCP work',
    line: 'Give an AI tools it can use.',
    question: 'How do APIs and MCP work?',
    ask: 'Is the 21:40 train on time? If not, tell Mira.',      // this question travels through the course
    intro: 'An AI can’t do that alone. It has to ask one program and tell another one. An API is how programs talk to each other, and MCP is a standard that lets an AI use them as tools. Here you’ll build the line that connects them.',
    folder: 'rail',
    sections: [['APIs', 5], ['MCP', 5], ['Build it, keep it safe', 3]],
    stations: RAIL,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Connect the servers, hand out the keys, and stop the wrong calls.', owner: 'Ghanshyam', games: ['An AI wants to answer the train question, and you build everything it needs'], key: 'rail-boss', won: 'talk-boss' },
  },
  {
    id: 'kitchen', clear: true, time: 230, css: 'css/kitchen.css', street: true,      // street: its course page is js/kitchen/street.js
    name: 'Python & TypeScript basics',
    line: 'Code that doesn’t get stuck.',
    question: 'Why does my code get stuck?',
    ask: 'One cook, many orders. How does nobody have to wait?',
    intro: 'An app that talks to an AI mostly waits, and things go wrong all the time. Here you learn what to do about it, in Python and TypeScript: async code, streaming, types, validation, errors, timeouts and retries. A small ramen kitchen shows how each part works.',
    folder: 'kitchen',
    sections: [['Don’t block', 6], ['Clean up and check', 4], ['Fail loudly', 4], ['The big night', 2]],
    stations: KITCHEN,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Build a tool loop that survives a full Saturday night.', key: 'kitchen-boss', won: 'hiring-boss' },
  },
  {
    id: 'rag', clear: true, time: 160, css: 'css/rag.css', chart: true, stop: 'station',      // stop: what its texts call a stop. Without it, it's a level
    name: 'How RAG works',
    line: 'Teach AI to look things up first.',
    cover: { src: 'film/rag.jpg', alt: 'A page glows on a desk, and threads of light carry it to a machine that reads.' },
    question: 'How can an AI know what it never read?',
    ask: 'It’s a Sunday in July. When does the last boat leave Tindle Island?',      // this question travels through the course
    intro: 'A chatbot can’t know that: we made up the island. With RAG, short for retrieval-augmented generation, it can answer anyway. The app looks up the right page first, and the AI writes its answer from it. That’s how companies let an AI use their own documents.',
    folder: 'rag',
    sections: [['An open book', 4], ['Finding the right page', 4], ['A good answer', 4]],
    stations: RAG,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Build the answering machine for the whole island in one night.', key: 'rag-boss', won: 'exam-boss' },
  },
  {
    id: 'agents', clear: true, time: 195, css: 'css/agents.css', ice: true,      // ice: its course page is js/agents/route.js
    name: 'How AI agents work',
    line: 'An AI that decides its own next step.',
    question: 'How do AI agents work?',
    ask: 'Station 4 has been silent since Tuesday. Find out why, and get it talking again.',      // this order travels through the course
    intro: 'Nobody can write down every step of this trip beforehand. So you send an agent: an AI that decides its next step by itself, takes it, and looks at what happened. Real agents work the same way, only with files, websites and programs. Here you’ll build one.',
    folder: 'agents',
    sections: [['Out on the ice', 4], ['Keeping its head', 4], ['On its own', 5]],
    stations: ICE,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Build the whole agent, and send it to Station 4 for one night.', owner: 'Ghanshyam', games: ['Station 4 is silent, and you set up the agent that goes there'], key: 'ice-boss', won: 'station-boss' },
  },
  {
    id: 'context', clear: true, time: 330, css: 'css/context.css', stage: true,      // stage: its course page is js/context/house.js
    name: 'Context engineering',
    line: 'Give AI what it needs, and no more.',
    question: 'What should a model get to read?',
    ask: 'Can I move my tickets, and what does it cost?',      // this question travels through the course
    intro: 'A language model only knows its training and the text in front of it. Context engineering means choosing that text: instructions, facts, memory and history. Too little, and the model guesses. Too much, and it gets things mixed up.',
    folder: 'context',
    sections: [['What the model sees', 4], ['Instructions', 4], ['Dynamic filters', 4], ['Memory', 4], ['Making room', 4], ['In real operation', 4]],
    stations: CONTEXT,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Build the whole context for one long evening.', key: 'context-boss', won: 'finalrole-boss' },
  },
  {
    id: 'langgraph', css: 'css/news.css', press: true,      // press: its course page is js/news/house.js
    name: 'LangChain & LangGraph',
    line: 'Build AI apps that don’t lose their way.',
    time: 305,
    question: 'Build AI apps, step by step',
    ask: 'A model answers one question. An app has to do a whole job.',
    intro: 'LangChain and LangGraph are free code libraries for apps that use a language model. LangChain gives you ready-made parts, for example an agent that can use your functions. LangGraph lets you write your app as steps, saves after each one, and can stop to ask a person. You’ll learn both by building one app: a helper for a small newspaper.',
    folder: 'news',
    sections: [['LangChain: ready-made parts', 6], ['LangGraph: your app as steps', 6], ['Save, wait and recover', 5], ['Bigger apps', 5]],
    stations: NEWS,
    boss: { id: 'boss', name: 'Build the whole app', teaches: 'Eight tasks, one for each big idea. Then the real LangGraph runs what you’ve built.', owner: 'Raunak', games: ['Eight tasks, and one night to solve them'], key: 'news-boss', won: 'presscard-boss' },
  },
  {
    id: 'evals', clear: true, time: 205, css: 'css/evals.css', ring: true,      // ring: its course page is js/evals/track.js
    name: 'Evals & error analysis',
    line: 'Find out if your AI got better.',
    question: 'How do you know it got better?',
    ask: 'A visitor of the race track writes, and an AI answers. Is the new version better than the old one?',
    intro: 'An eval is a test for an AI: many questions, and a clear rule for a good answer. Without one, people only say “It feels better now.” The track is made up, the AI’s answers are real.',
    folder: 'evals',
    sections: [['Find the mistakes', 4], ['Build a test', 4], ['Test every change', 4], ['Fast, cheap, good', 3], ['After the release', 3]],
    stations: RING,
    boss: { id: 'boss', name: 'Race night', teaches: 'A new helper, one hour, one tank, and messages nobody has seen.', key: 'evals-boss', won: 'paddock-boss' },
  },
  {
    id: 'tune', clear: true, css: 'css/tune.css', garden: true,      // garden: its course page is js/tune/garden.js
    name: 'How fine-tuning works',
    line: 'Teach a finished model a new job.',
    time: 290,
    question: 'How do you change what a model does?',
    intro: 'A finished model can learn your job, your style or your format. Prepare the examples, train it with LoRA, and test whether it’s really better.',
    folder: 'tune',
    sections: [['Do you need it?', 3], ['The training data', 4], ['The training', 7], ['Learning from feedback', 4], ['Into real life', 6]],
    stations: TUNE,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Bring a real training through a storm.', owner: 'Ghanshyam', games: ['The storm'], key: 'tune-boss', won: 'fttalk-boss' },
  },
  {
    id: 'ship', clear: true, css: 'css/ship.css', hangar: true,      // hangar: its course page is js/ship/hangar.js
    name: 'How to build and ship an AI app',
    line: 'Build one complete app and put it online.',
    time: 385,
    question: 'How does an AI app get to its users?',
    intro: 'Build one complete AI app: a chat page, a backend, a database, a login, and answers from your own documents. Then put it online and keep it running.',
    folder: 'ship',
    sections: [['Plan and prepare', 3], ['Build the app', 5], ['Data and users', 6], ['Make it solid', 4], ['Ship it', 6]],
    stations: SHIP,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Launch day: thousands of visitors come, and things go wrong one after the other. Keep the app online.', owner: 'Ghanshyam', games: ['Launch day'], key: 'ship-boss', won: 'shiptalk-boss' },
  },
  {
    id: 'cloud', clear: true, css: 'css/cloud.css', dock: true,      // dock: its course page is js/cloud/dock.js
    name: 'How AWS, Azure and Google Cloud work',
    line: 'Rent computers, and run your app.',
    time: 492,
    question: 'What is the cloud?',
    intro: 'The cloud is a huge number of computers that you can rent over the internet. Here you learn how it works from zero: how to run an app, store data, keep it safe, and pay less. You learn every concept once, and see it on all three clouds.',
    folder: 'cloud',
    sections: [['Start safely', 6], ['Who may do what', 3], ['Run your programs', 6], ['Networks', 4], ['Data', 6], ['Connect services', 2], ['Keep it running', 5], ['Safe and affordable', 5], ['Choose and explain', 3]],
    stations: DOCK,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Put a web shop online in five steps. Then comes the busiest day of the year.', owner: 'Ghanshyam', games: ['A web shop, from the empty account to the busiest day'], key: 'cloud-boss', won: 'cloudtalk-boss' },
  },
];
