// The stations of the course "SQL basics". Each one's page is js/hotel/<id>/page.js.
// Ids must not be used by another course: progress is saved by id.
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Raunak', teaches, games });
export const STATIONS = [
  s('keyrack', 'Tables, rows and keys', 'What a table is: rows, columns, and a key that is there only once.', 'Hang the keys back in their places'),
  s('showme', 'SELECT', 'Choose the columns you want to see, and in which order.', 'Send the lift for the right columns'),
  s('only', 'WHERE', 'Keep the rows that fit, and leave out the rest.', 'Light the right windows of the hotel'),
  s('emptyhook', 'NULL', 'The value for “unknown”. It isn’t zero, and it’s never equal to anything.', 'Find the key that never came back'),
  s('howmany', 'COUNT, SUM and AVG', 'Turn many rows into one number.', 'Close the till without a mistake'),
  s('piles', 'GROUP BY', 'One answer for every group, instead of one for everything.', 'Sort the luggage into piles'),
  s('sieve', 'HAVING', 'Choose groups, and learn in which order SQL really works.', 'Send a question through the tubes in the right order'),
  s('registers', 'Several tables', 'Store every fact only once, and connect the tables with keys.', 'Take a messy book apart'),
  s('match', 'JOIN', 'Bring rows from two tables together when their keys fit.', 'Lead the partners together on the dance floor'),
  s('noshow', 'LEFT JOIN', 'Keep all rows of the first table, even those without a partner.', 'Find the empty chairs'),
  s('double', 'When a join counts twice', 'A join can copy rows. Then a total is wrong, and nothing warns you.', 'Find the bill that’s too high'),
  s('stepwise', 'WITH: step by step', 'Build a big query out of small ones, each with a name.', 'Build a staircase of questions'),
  s('ranking', 'Window functions', 'Compare a row with its neighbours, and keep every row.', 'Put the best on the podium, floor by floor'),
  s('change', 'INSERT, UPDATE, DELETE', 'Change data, and take a mistake back with a transaction.', 'Turn back the clock before the manager comes'),
  s('fast', 'Indexes', 'Find a row without reading the whole table.', 'Race the card index against the ledger'),
  s('wary', 'SQL and AI', 'Check what an AI writes, and protect yourself from SQL injection.', 'Seven answers from an automaton. Which ones can you trust?'),
  s('frontdesk', 'The interview', 'A practice job interview about everything above.', 'New questions every time, answered in real SQL'),
];
