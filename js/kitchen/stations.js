// The stations of the course "Python & TypeScript basics". Each one's page is js/kitchen/<id>.js, like in the other courses.
// Ids must not be used by another course: progress is saved by id.
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Raunak', teaches, games });
export const STATIONS = [
  s('cook', 'Async: use the waiting', 'Most programs aren’t slow. They stand around and wait. Here’s how to use that time.', 'Cook with full hands, then with free hands'),
  s('turns', 'The event loop', 'What “await” really does, and who decides what runs next.', 'Be the event loop: call the right order at the right moment'),
  s('together', 'Many things at once', 'Start several requests together and collect every answer.', 'Put lines of code in order and make the kitchen faster'),
  s('frozen', 'Don’t block the loop', 'One slow line can stop everything, even in async code.', 'Find the line that freezes the kitchen'),
  s('limits', 'Rate limits', 'Ask too often and the API turns you away. A limit keeps things flowing.', 'Choose how many burners may be on'),
  s('stream', 'Streaming', 'Show an answer while it’s still being written, piece by piece.', 'Catch the words as they come'),
  s('cleanup', 'Close what you open', 'Files and connections get closed again, also when an error happens.', 'Close the kitchen before the next shift'),
  s('typed', 'Types', 'Catch mistakes before the program runs. But real data isn’t checked.', 'Spot what the type checker sees, and what it can’t'),
  s('door', 'Validate your data', 'Pydantic and Zod check everything that comes in from outside.', 'Write the rules for the kitchen door'),
  s('nonsense', 'When the AI’s format is wrong', 'An AI doesn’t always send what you asked for. Say what’s wrong and ask again.', 'Repair answers that don’t fit'),
  s('silent', 'Handle errors', 'An error nobody hears about is the worst kind.', 'Follow the smoke to the hidden error'),
  s('patience', 'Timeouts and retries', 'How long to wait, when to try again, and when to stop.', 'Set the timer and the pauses for a moody supplier'),
  s('stopping', 'Cancel running work', 'Stop something in the middle, and still clean up properly.', 'Send orders back without a mess'),
  s('onefails', 'When one of many fails', 'Nine answers and one error: keep the nine, and report the one.', 'Save the evening when one dish burns'),
  s('toolloop', 'The tool loop', 'An AI asks for tools, your code runs them, and the loop always ends.', 'Build a loop that can’t get stuck'),
  s('hiring', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
];
