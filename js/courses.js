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

// time: how many minutes the whole course takes, worked out from its words, films, games and questions (tools/course_times.py). The course page says it.
// boss: stop 13, after the interview. key opens it (lib/progress.js), won is where its beads are saved. Its page is boss.js in the course's folder.
export const COURSES = [
  {
    id: 'transformer', time: 185, css: 'css/transformer.css',                       // its address: #transformer, and #transformer/<station> for a station
    name: 'How a Transformer works',
    line: 'Find out how AI picks its next word.',      // under the name on the home page. Its 3D picture there: js/home/transformer.js
    cover: { src: 'film/attention.jpg', alt: 'A big lamp in a cave shines on words. A thick golden thread runs from “it” to “animal”.' },
    question: 'How does a machine guess the next word?',
    intro: 'You probably filled that gap without thinking. Chatbots do it too, with an invention from 2017 called the Transformer. Here you’ll follow this one sentence through every step, and play your way to understanding it.',
    sentence: 'The animal didn’t cross the street because it was too',
    folder: 'stations',                      // where its station files are, inside js/
    // the course page shows the stations as a path in sections: [name, how many stations]
    sections: [['Words become numbers', 4], ['Inside the machine', 4], ['The answer, and how it was learned', 4]],
    stations: STATIONS,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Build a working Transformer from everything you learned.', key: 'boss', won: 'interview-boss' },
  },
  {
    id: 'rag', time: 140, css: 'css/rag.css', chart: true, prize: ['shell', 'shells'], stop: 'station',      // stop: what its texts call a stop. Without it, it's a level
    name: 'How RAG works',
    line: 'Teach AI to look things up first.',
    cover: { src: 'film/rag.jpg', alt: 'A page glows on a desk, and threads of light carry it to a machine that reads.' },
    question: 'How can an AI know what it never read?',
    ask: 'It’s a Sunday in July. When does the last boat leave Tindle Island?',      // this question travels through the course
    intro: 'A chatbot can’t know that. We made up the island and its handbook, so no AI has read about it. RAG is how it can answer anyway: it looks up the right page first. Here you’ll follow this one question from the pier to the answer.',
    folder: 'rag',
    sections: [['An open book', 4], ['Finding the right page', 4], ['A good answer', 4]],
    stations: RAG,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Build the answering machine for the whole island in one night.', key: 'rag-boss', won: 'exam-boss' },
  },
  {
    id: 'learning', time: 120, css: 'css/learn.css', stem: true, prize: ['seed', 'seeds'],      // stem: its course page is js/learn/stem.js
    name: 'How supervised and unsupervised learning work',
    line: 'And learning from rewards.',
    question: 'How do supervised and unsupervised learning work?',
    ask: 'Which kind of iris is this?',      // this question travels through the course
    intro: 'Machines can find a rule themselves if you show them examples. With name tags on the examples, it’s supervised learning. Without them, it’s unsupervised. You’ll try both with 150 real flowers, and then two more ways: with rewards, and with a part hidden.',
    folder: 'learn',
    sections: [['First steps', 2], ['Supervised learning', 5], ['Unsupervised learning and more', 5]],
    stations: LEARN,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Train the right machine for every room of the treetop lab.', key: 'learn-boss', won: 'viva-boss' },
  },
  {
    id: 'kitchen', time: 195, css: 'css/kitchen.css', street: true, prize: ['bowl', 'bowls'],      // street: its course page is js/kitchen/street.js
    name: 'Python & TypeScript basics',
    line: 'Code that doesn’t get stuck.',
    question: 'Why does my code get stuck?',
    ask: 'One cook, many orders. How does nobody have to wait?',
    intro: 'An app that talks to an AI mostly waits, and things go wrong all the time. Here you learn to use the waiting, to clean up, to check what comes in, and to never lose an error. All of it in a small ramen kitchen, in Python and TypeScript.',
    folder: 'kitchen',
    sections: [['Don’t block', 6], ['Clean up and check', 4], ['Fail loudly', 4], ['The big night', 2]],
    stations: KITCHEN,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Build a tool loop that survives a full Saturday night.', key: 'kitchen-boss', won: 'hiring-boss' },
  },
  {
    id: 'sql', time: 165, css: 'css/hotel.css', rack: true, prize: ['key', 'keys'],      // rack: its course page is js/hotel/lobby.js
    name: 'SQL basics',
    line: 'Ask a database anything.',
    question: 'Who has the key to 312?',
    ask: 'The night of 17 November 1928',      // this case travels through the course
    intro: 'Suite 312 is empty tonight. Still, somebody took its key at 23:40, and it never came back. You’re new at the front desk. The hotel writes everything down, so the answer is in its books. You only have to learn how to ask them. The language for that is called SQL.',
    folder: 'hotel',
    sections: [['Ask one book', 4], ['Count and sort', 3], ['Connect the books', 4], ['Think in steps', 2], ['Work with care', 4]],
    stations: HOTEL,
    boss: { id: 'boss', name: 'The case of suite 312', teaches: 'One night, all the books, and only your own questions.', key: 'hotel-boss', won: 'frontdesk-boss' },
  },
  {
    id: 'apis', time: 125, css: 'css/rail.css', rail: true, prize: ['ticket', 'tickets'],      // rail: its course page is js/rail/line.js
    name: 'How APIs and MCP work',
    line: 'Give an AI tools it can use.',
    question: 'How do APIs and MCP work?',
    ask: 'Is the 21:40 train on time? If not, tell Mira.',      // this question travels through the course
    intro: 'An AI can’t do that alone. It has to ask one program and tell another one. Here you’ll build the line that connects them.',
    folder: 'rail',
    sections: [['APIs', 5], ['MCP', 5], ['Build it, keep it safe', 3]],
    stations: RAIL,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Connect the servers, hand out the keys, and stop the wrong calls.', owner: 'Ghanshyam', games: ['An AI wants to answer the train question, and you build everything it needs'], key: 'rail-boss', won: 'talk-boss' },
  },
  {
    id: 'agents', time: 175, css: 'css/agents.css', ice: true, prize: ['flag', 'flags'],      // ice: its course page is js/agents/route.js
    name: 'How AI agents work',
    line: 'An AI that decides its own next step.',
    question: 'How do AI agents work?',
    ask: 'Station 4 has been silent since Tuesday. Find out why, and get it talking again.',      // this order travels through the course
    intro: 'Nobody can write down every step of this trip beforehand. So you send an agent: an AI that decides its next step by itself, takes it, and looks at what happened. Here you’ll build one.',
    folder: 'agents',
    sections: [['Out on the ice', 4], ['Keeping its head', 4], ['On its own', 5]],
    stations: ICE,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Build the whole agent, and send it to Station 4 for one night.', owner: 'Ghanshyam', games: ['Station 4 is silent, and you set up the agent that goes there'], key: 'ice-boss', won: 'station-boss' },
  },
  {
    id: 'evals', time: 175, css: 'css/evals.css', ring: true, prize: ['cup', 'cups'],      // ring: its course page is js/evals/track.js
    name: 'Evals & error analysis',
    line: 'Find out if your AI got better.',
    question: 'How do you know it got better?',
    ask: 'A visitor of the race track writes, and an AI answers. Is the new version better than the old one?',
    intro: 'The club is made up, but a language model really wrote this answer. Everybody fixes something and says “It feels better now.” Here you’ll find out if it is.',
    folder: 'evals',
    sections: [['Watch the race', 4], ['Build the test track', 4], ['Every change, a new race', 4], ['Fast, cheap, good', 3], ['After the start', 3]],
    stations: RING,
    boss: { id: 'boss', name: 'Race night', teaches: 'A new helper, one hour, one tank, and messages nobody has seen.', key: 'evals-boss', won: 'paddock-boss' },
  },
  {
    id: 'langgraph', css: 'css/news.css', press: true, prize: ['stamp', 'stamps'],      // press: its course page is js/news/house.js
    name: 'LangChain & LangGraph',
    line: 'Build AI apps that don’t lose their way.',
    time: 240,
    question: 'Who cut out the sun?',
    ask: 'There’s a hole in the sky, and the sun is gone!',      // this phone call travels through the course
    intro: 'It’s 23:10, and a reader calls the smallest newspaper in town. Is it true? Who was it? The paper must be printed by five. An AI helps in the newsroom, and you build it, room by room, with LangChain and LangGraph.',
    folder: 'news',
    sections: [['The new helper', 6], ['The house with the tubes', 6], ['Don’t lose the night', 5], ['The front page', 5]],
    stations: NEWS,
    boss: { id: 'boss', name: 'Printed by five', teaches: 'Set up eight rooms in one night, then the whole newsroom runs by itself.', owner: 'Raunak', games: ['Every room, every tube, and a paper that has to be out by five'], key: 'news-boss', won: 'presscard-boss' },
  },
];
