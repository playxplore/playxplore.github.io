// The stations of the course "SQL basics". Each one's page is js/hotel/<id>/page.js.
// Ids must not be used by another course: progress is saved by id.
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Raunak', teaches, games });
export const STATIONS = [
  s('keyrack', 'The key rack', 'What a table is: rows, columns, and a key that is there only once.', 'Hang the keys back in their places'),
  s('showme', 'Show me', 'SELECT: choose the columns you want to see, and in which order.', 'Send the lift for the right columns'),
  s('only', 'Only these', 'WHERE: keep the rows that fit, and leave out the rest.', 'Light the right windows of the hotel'),
  s('emptyhook', 'The empty hook', 'NULL means that nobody wrote anything down. It isn’t zero, and it’s never equal to anything.', 'Find the key that never came back'),
  s('howmany', 'How many?', 'COUNT, SUM and AVG turn many rows into one number.', 'Close the till without a mistake'),
  s('piles', 'Into piles', 'GROUP BY: one answer for every pile, instead of one for everything.', 'Sort the luggage into piles'),
  s('sieve', 'Which piles?', 'HAVING chooses piles. And SQL doesn’t work in the order you write it.', 'Send a question through the tubes in the right order'),
  s('registers', 'Why many books?', 'Write every fact down once, and connect the books with keys.', 'Take a messy book apart'),
  s('match', 'The match', 'JOIN: bring rows from two books together when their keys fit.', 'Lead the partners together on the dance floor'),
  s('noshow', 'Who never came?', 'LEFT JOIN keeps everybody, even those without a partner.', 'Find the empty chairs'),
  s('double', 'Counted twice', 'A join can copy rows. Then a total is wrong, and nothing warns you.', 'Find the bill that’s too high'),
  s('stepwise', 'One step at a time', 'WITH: build a big question out of small ones.', 'Build a staircase of questions'),
  s('ranking', 'Ranking', 'Window functions compare a row with its neighbours, and keep every row.', 'Put the best on the podium, floor by floor'),
  s('change', 'Changing things', 'INSERT, UPDATE and DELETE, and how to take a mistake back.', 'Turn back the clock before the manager comes'),
  s('fast', 'Fast', 'An index finds a row without reading the whole book.', 'Race the card index against the ledger'),
  s('wary', 'SQL and AI', 'Check what a machine writes, and never let a guest finish your sentence.', 'Seven answers from an automaton. Which ones can you trust?'),
  s('frontdesk', 'The interview', 'A practice job interview about everything above.', 'New questions every time, answered in real SQL'),
];
