// The courses on Edulater. A course is a list of stations, visited in order.
// Shared file: tell the other person in Slack before you change it.
import { STATIONS } from './stations.js';
import { STATIONS as RAG } from './rag/stations.js';

// boss: stop 13, after the interview. key opens it (lib/progress.js), won is where its beads are saved. Its page is boss.js in the course's folder.
export const COURSES = [
  {
    id: 'transformer', css: 'css/transformer.css',                       // its address: #transformer, and #transformer/<station> for a station
    name: 'How a Transformer works',
    about: 'The AI behind chatbots, taken apart. Follow one unfinished sentence through every step, until the machine picks its next word.',
    cover: { src: 'film/attention.jpg', alt: 'Words pinned to a board. A thick red thread runs from “it” to “animal”.' },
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
    id: 'rag', css: 'css/rag.css', chart: true, prize: ['shell', 'shells'],
    name: 'How RAG works',
    about: 'How a chatbot answers from documents it has never read. Give it the handbook of a small island, and build the search behind it, step by step.',
    cover: { src: 'film/rag.jpg', alt: 'A page glows on a desk, and threads of light carry it to a machine that reads.' },
    question: 'How can an AI know what it never read?',
    ask: 'It’s a Sunday in July. When does the last boat leave Tindle Island?',      // this question travels through the course
    intro: 'A chatbot can’t know that. We made up the island and its handbook, so no AI has read about it. RAG is how it can answer anyway: it looks up the right page first. Here you’ll follow this one question from the pier to the answer.',
    folder: 'rag',
    sections: [['An open book', 4], ['Finding the right page', 4], ['A good answer', 4]],
    stations: RAG,
    boss: { id: 'boss', name: 'The final boss', teaches: 'Build the answering machine for the whole island in one night.', key: 'rag-boss', won: 'exam-boss' },
  },
];
