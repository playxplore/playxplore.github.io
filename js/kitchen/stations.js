// The stations of the course "Python & TypeScript basics". Each one's page is js/kitchen/<id>.js, like in the other courses.
// Ids must not be used by another course: progress is saved by id.
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Raunak', teaches, games });
export const STATIONS = [
  s('cook', 'One cook, many pots', 'Most programs aren’t slow. They stand around and wait. Here’s how to use that time.', 'Cook with full hands, then with free hands'),
  s('turns', 'Who’s next?', 'What “await” really does, and who decides what runs next.', 'Be the event loop: call the right order at the right moment'),
  s('together', 'All at once', 'Start many things together and collect every answer.', 'Put lines of code in order and make the kitchen faster'),
  s('frozen', 'The frozen kitchen', 'One slow line can stop everything, even in async code.', 'Find the line that freezes the kitchen'),
  s('limits', 'Not too much at once', 'Ask too often and the API turns you away. A limit keeps things flowing.', 'Choose how many burners may be on'),
  s('stream', 'Bowl by bowl', 'Show an answer while it’s still being written, piece by piece.', 'Catch the words as they come'),
  s('cleanup', 'Always clean up', 'What you open gets closed again, even when something burns.', 'Close the kitchen before the next shift'),
  s('typed', 'What types can do', 'Types catch mistakes before the program runs. But they don’t check real data.', 'Spot what the type checker sees, and what it can’t'),
  s('door', 'Check it at the door', 'Pydantic and Zod look at every delivery before it goes into the soup.', 'Write the rules for the kitchen door'),
  s('nonsense', 'The AI sends nonsense', 'An AI doesn’t always send what you asked for. Say what’s wrong and ask again.', 'Repair answers that don’t fit'),
  s('silent', 'No silent errors', 'An error nobody hears about is the worst kind.', 'Follow the smoke to the hidden error'),
  s('patience', 'Wait, retry, give up', 'How long to wait, when to try again, and when to stop.', 'Set the timer and the pauses for a moody supplier'),
  s('stopping', 'Stop!', 'Cancel something in the middle, and still leave a clean kitchen.', 'Send orders back without a mess'),
  s('onefails', 'One of many fails', 'Nine answers and one error: keep the nine, and report the one.', 'Save the evening when one dish burns'),
  s('toolloop', 'The tool loop', 'An AI asks for tools, your code runs them, and the loop always ends.', 'Build a loop that can’t get stuck'),
  s('hiring', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
];
