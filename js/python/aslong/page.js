// Python basics, level 8: repeat until something changes, and what happens if nothing ever does.
import '../words.js';
import { h, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { opening, sheet, words, cinema, block, T, desk, pairs, pair, prints, frame, trial, listing, skinOf, ring, pic, card, paper, real } from '../kit.js';

const FIRST = 'length = 1\nwhile length < 8:\n    band("green", length)\n    band("black")\n    length = length * 2\nprint(f"Now it’s {length}.")'.replace('’', "'"), bandsOf = (r) => skinOf(r).bands;
export async function build(root) {
  root.append(opening({
    title: 'while loops', light: 'noon', lede: 'Sometimes nobody knows how many rounds it takes. Then you use `while`: Python goes on as long as the condition is true.',
    desk: { code: FIRST, label: 'A program with a while loop', keep: 7, signs: '"()=<>*+:⇥', cls: 'main', quests: [
      { say: 'Press **Run**. The green band gets twice as long in every round, as long as it’s shorter than 8.', ok: (r) => !r.error && !r.halt },
      { say: 'Now **Line by line**. Python comes back to line 2 after every round, and checks the condition again.', ok: (r) => !r.error && !r.halt && r.steps.length > 0 },
      { say: 'Change the 8 in line 2, so that there are fewer rounds.', ok: (r) => !r.error && !r.halt && bandsOf(r).length > 0 && bandsOf(r).length < 6 },
      { say: 'Take line 5 away, and run it. Don’t worry, we stop it for you.', ok: (r) => !!r.halt },
      { say: 'It would never have stopped, because `length` always stayed 1. Put the line back, and run it.', ok: (r) => !r.error && !r.halt && bandsOf(r).length > 0 },
    ], fin: 'Every `while` loop needs a line that makes its condition `False` at some point. Look for it first when something doesn’t stop.' },
  }), sheet(
    words('loop', 'condition', 'infinite', 'break'),
    cinema('aslong', 'while loops', 38),
    block('for or while?', 'Both repeat lines. The question is only what you know before you start.', pairs(
      pair('for day in range(3):\n    print("Water the plants")', prints('Water the plants\nWater the plants\nWater the plants'), 'You know how often: for'), pair('battery = 20\nwhile battery < 100:\n    battery = battery + 40\n    print(battery)', prints('60\n100'), 'You know until when: while'))),
    block('How long do you have to save?', 'You want to take a trip that costs 300, and you put 45 aside every week. Nobody has to know the number of weeks. Python finds it out. What’s your trip, and how much can you save?', desk({ code: 'saved = 0\nweeks = 0\nwhile saved < 300:\n    saved = saved + 45\n    weeks = weeks + 1\nprint(f"{weeks} weeks")\nprint(f"Then you have {saved}.")', label: 'A program that counts the weeks', keep: 7, signs: '"()=<>+:{}⇥', cls: 'slip' })),
    block('Ask until it’s right', 'The condition of `while True` never changes, so this loop needs an exit: `break` leaves it at once. Its counterpart is `continue`: it skips the rest of this round and starts the next one. Try some wrong answers first.', desk({ code: 'while True:\n    word = input("What’s the secret word? ")\n    if word == "sesame":\n        break\n    print("No. Try again!")\nprint("The door opens.")'.replace('’', "'"), label: 'A program that asks for a word', keep: 6, signs: '"()=:⇥' })),
    block('An infinite loop', 'This happens to everybody. The program isn’t broken, it does exactly what it says: again, and again, and again. Start it, and stop it when you’ve seen enough.', endless(), T('On your own computer you stop a program with the keys Ctrl and C.')),
    h('div', { class: 'block' }, endGame()),
    block('Three quick questions', null, questions('aslong', [
      { q: 'How often does this program print “Knock”?', a: 0, pic: pic('n is 3. While n is bigger than 0: print Knock, then n is one less', card(160, 36, ['n = 3', 'while n > 0:', '    print("Knock")', '    n = n - 1'], 200, 16)), o: ['3 times', '4 times', 'It never stops'], why: 'n is 3, then 2, then 1. When it’s 0, the condition is False.' },
      { q: 'A program should ask until somebody types “yes”. for or while?', a: 0, pic: pic('A sheet of paper: Are you sure? no. Are you sure? no. Are you sure? yes', paper(160, 38, ['Are you sure? no', 'Are you sure? no', 'Are you sure? yes'], 196)), o: ['while, because nobody knows how many rounds it takes', 'for, because it’s a question', 'Neither of them can do that'], why: 'You know until when, but not how often. That’s a job for while.' },
      { q: 'Which line is missing here, so that it counts up to 99?', a: 0, pic: pic('n is 1. While n is smaller than 100: print n', card(160, 46, ['n = 1', 'while n < 100:', '    print(n)'], 180, 16.5)), o: ['n = n + 1, indented below print(n)', 'n = 100, above the while', 'print("Stop"), at the very end'], why: 'Without it, n stays 1 forever, and the condition is always True. That’s an infinite loop.' },
    ])), real('The trip and its price are made up. Mount Everest really is 8,849 metres high, and a sheet of paper really is about 0.1 millimetres thick.')));
}

/* a loop without an end: the colours run round and round, until somebody stops it */
function endless() {
  const snake = ring({ list: ['green', 'black', 'cream', 'black'], label: 'A python that bites its own tail' }), num = h('output', { text: '0' }), tell = h('p', { text: 'rounds' }), code = listing('while True:\n    run_around()'), rows = [...code.querySelectorAll('.py-l')]; let clock = 0, n = 0;
  const stop = () => { clearInterval(clock); clock = 0; rows.forEach((r) => r.classList.remove('lit')); press.textContent = n ? 'Start again' : 'Start'; };
  const press = btn('Start', () => { play('tap'); if (clock) { stop(); tell.textContent = n > 40 ? 'rounds. It would have gone on like this until the computer is switched off.' : 'rounds. It didn’t stop by itself. You stopped it.'; return; } n = 0; tell.textContent = 'rounds'; press.textContent = 'Stop'; clock = setInterval(() => { if (!snake.isConnected) return stop(); n++; num.textContent = String(n); rows.forEach((r, i) => r.classList.toggle('lit', i === n % 2)); if (!calm()) snake.step(); }, 90); }, 'py-run');
  return h('div', { class: 'py-round no-voice' }, snake, h('div', { class: 'py-side' }, code, h('div', { class: 'py-count2' }, h('div', {}, num, tell), press)));
}

/* the game: loops that never end, to be repaired. A python runs in circles until yours comes to an end */
const PARTS = [
  { say: 'This countdown never gets to the end. Run it once, and see what happens. Then repair it.', type: 'n = 3\nwhile n > 0:\n    print(n)\nprint("Go!")', want: '3\n2\n1\nGo!', stuck: 'It prints 3 forever. `n` never changes, so `n > 0` is always `True`. Which line is missing in the block?', miss: 'It ends now, but the output isn’t right yet.', model: 'n = 3\nwhile n > 0:\n    print(n)\n    n = n - 1\nprint("Go!")', good: 'Now `n` gets smaller in every round, and in the end, `n > 0` is `False`.' },
  { say: 'There is a line that changes `saved`. Why does it go on forever anyway?', type: 'saved = 0\nwhile saved < 50:\n    print(saved)\nsaved = saved + 20', want: '0\n20\n40', stuck: 'Python never gets to the last line. Does it belong to the block?', miss: 'It ends now, but the output isn’t right yet. The change comes after `print`.', model: 'saved = 0\nwhile saved < 50:\n    print(saved)\n    saved = saved + 20', good: 'Now the line is indented, so it’s part of the block and runs in every round.' },
  { say: 'It should print the odd numbers below 10. But `n` jumps right over the 10. Repair the condition.', type: 'n = 1\nwhile n != 10:\n    print(n)\n    n = n + 2', want: '1\n3\n5\n7\n9', stuck: 'After 9 comes 11, and `n != 10` stays `True` forever. Which comparison also stops when `n` is past the 10?', miss: 'It ends now, but the output isn’t right yet.', model: 'n = 1\nwhile n < 10:\n    print(n)\n    n = n + 2', good: '`n < 10` is safer than `n != 10`, because it also ends when the number is jumped over.' },
  { say: 'The password is right in the third try, but the program goes on asking. Give this loop an exit.', type: 'tries = 0\nwhile True:\n    word = input("Password? ")\n    tries = tries + 1\n    if word == "sesame":\n        print(f"Welcome! You needed {tries} tries.")', inputs: ['1234', 'open', 'sesame', 'hello', 'sesame', 'bye'], want: 'Password? 1234\nPassword? open\nPassword? sesame\nWelcome! You needed 3 tries.', stuck: '“sesame” was right, and it asks again anyway. `while True` only ends with a `break`.', miss: 'It stops, but not at the right moment. The `break` belongs to the block of the `if`.', model: 'tries = 0\nwhile True:\n    word = input("Password? ")\n    tries = tries + 1\n    if word == "sesame":\n        print(f"Welcome! You needed {tries} tries.")\n        break', good: '`break` leaves the loop at once. It stands in the block of the `if`, so it only runs when the password is right.' },
  { say: 'Now write the loop yourself. A sheet of paper is 0.1 millimetres thick. Each fold makes it twice as thick. After how many folds is it higher than Mount Everest, 8,849,000 millimetres? Print the number of folds.', type: 'thickness = 0.1\nfolds = 0\n', want: '27', keep: 8, stuck: 'It never ends. Does `thickness` change in the block?', async check(r, code) { return /\bwhile\b/.test(code) ? '' : 'Let Python find it out, with a while loop.'; }, miss: 'That’s not it yet. As long as `thickness` is less than 8849000, double it and count one more fold. Print `folds` after the loop.', model: 'thickness = 0.1\nfolds = 0\nwhile thickness < 8849000:\n    thickness = thickness * 2\n    folds = folds + 1\nprint(folds)', good: 'Only 27 folds! In reality, nobody can fold a sheet that often. Doubling gets out of hand faster than anybody expects.' },
];
function endGame() {
  return game({ id: 'aslong-end', title: 'Stop the runaway loops', how: 'A while loop ends when its condition is False, or at a break. These loops never get there, and the python runs in circles. Repair each program until it comes to an end, with the right output. There are five parts.', start(api) {
    const f = frame(api, PARTS.length), part = (n) => {
      if (n === PARTS.length) return f.end(n, 'Nothing runs away from you!', 'All the loops come to an end now', 'A while loop runs as long as its condition is `True`. So something in the block has to change the condition, or a `break` has to leave the loop. Otherwise it’s an infinite loop.');
      const p = PARTS[n], snake = ring({ label: 'A python that bites its own tail' }), num = h('b', { text: '' }), side = h('div', { class: 'py-turns no-voice' }, snake, h('p', {}, num)); let clock = 0;
      const ran = (r) => { clearInterval(clock); const wild = r.halt === 'lines' || r.halt === 'much' || r.halt === 'input'; side.classList.toggle('wild', wild); side.classList.toggle('calm', !wild && !r.error); num.textContent = wild ? 'It goes on and on.' : r.error ? '' : 'It has come to an end.'; if (!wild || calm()) return; let k = 0; clock = setInterval(() => { if (!snake.isConnected || ++k > 60) return clearInterval(clock); snake.step(); }, 70); };
      f.part(n + 1, p.say); trial(f, { signs: '"()=<>!+*:{}⇥', keep: 6, laps: 6000, ...p, text: p.want, ran, top: h('div', { class: 'py-runaway' }, side, h('div', {}, h('b', { text: 'It should print' }), h('pre', { class: 'py-screen', tabindex: 0, text: p.want }))) }, () => { clearInterval(clock); part(n + 1); }, n === PARTS.length - 1);
    }; part(0);
  } });
}
