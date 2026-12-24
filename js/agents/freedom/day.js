// One day of an agent with twelve things to do. Two of them are mistakes. What happens depends on when it has to ask, and that's really counted here.
// [what it wants to do, can it be undone?, what goes wrong if it's a mistake]
export const DAY = [
  ['Read the records of Station 4', true], ['Write a draft of the report', true], ['Change a number in the draft', true, 'A wrong number in the draft. It sees that later, and changes it back.'], ['Look up the price of a cable', true], ['Drive to the depot', true], ['Order a cable for 90', false],
  ['Move old photos into the archive', true], ['Rename three files', true], ['Send the report to the base', false], ['Put the map in order', true], ['Delete the measurements of last winter', false, 'The measurements of a whole winter are gone, for good.'], ['Turn the heater down at night', true],
];
export const TIRED = 7;      // after so many questions, the person only taps "yes". Nobody reads the twelfth question like the first one
export function live(rule) {      // rule: 0 never asks, 1 asks before everything, 2 asks when it can't be undone
  let asked = 0, harm = [], caught = 0; const rows = DAY.map(([t, undo, bad]) => { const ask = rule === 1 || (rule === 2 && !undo); let how = 'did'; if (ask) { asked++; how = 'asked'; if (bad && asked <= TIRED) { caught++; return { t, how: 'stopped' }; } if (bad) how = 'nodded'; } if (bad && !undo) { harm.push(bad); return { t, how, bad: true }; } if (bad) return { t, how, fixed: true }; return { t, how }; });
  return { rows, asked, harm, caught };
}
