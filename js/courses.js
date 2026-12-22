// The courses on Edulater. A course is a list of stations, visited in order.
// Shared file: tell the other person in Slack before you change it.
import { STATIONS } from './stations.js';

export const COURSES = [
  {
    id: 'transformer',                       // its address: #transformer, and #transformer/<station> for a station
    name: 'How a Transformer works',
    about: 'The AI behind chatbots, taken apart. Follow one unfinished sentence through every step, until the machine picks its next word.',
    cover: { src: 'film/attention.jpg', alt: 'Words pinned to a board. A thick red thread runs from “it” to “animal”.' },
    question: 'How does a machine guess the next word?',
    intro: 'You probably filled that gap without thinking. Chatbots do it too, with an invention from 2017 called the Transformer. Here you’ll follow this one sentence through every step, and play your way to understanding it.',
    sentence: 'The animal didn’t cross the street because it was too',
    answer: 'scared',                        // GPT-2’s first guess: it fills the gap once every station is opened
    folder: 'stations',                      // where its station files are, inside js/
    // the course page shows the stations as a path in sections: [name, how many stations]
    sections: [['Words become numbers', 4], ['Inside the machine', 4], ['The answer, and how it was learned', 4]],
    stations: STATIONS,
  },
];
