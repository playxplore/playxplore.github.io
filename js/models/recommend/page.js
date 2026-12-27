// Machine learning, part 2: Recommendations. Choose a customer, look at the five most similar ones, and fill in the empty stars.
import '../words.js';
import { h, level, play, bench, picks, facts, note, block, flow, notes, table, grid, pic, slab, label, dot, path, C, btn } from '../kit.js';
import { people, nearest, guess, popular, stars, WATCHES } from '../shelf.js';
import { mean } from '../ml.js';
import { shelf } from './game.js';

const CODE = `import numpy as np

def predict(ratings, user, item, k=5):
    known = ~np.isnan(ratings)
    both = known & known[user]
    gap = np.where(both, abs(ratings - ratings[user]), 0)
    distance = gap.sum(axis=1) / np.maximum(both.sum(axis=1), 1)
    distance[(both.sum(axis=1) < 2) | ~known[:, item]] = np.inf
    distance[user] = np.inf
    near = [u for u in np.argsort(distance)[:k] if distance[u] < np.inf]
    return ratings[near, item].mean()`;
const errs = (() => { const a = [], b = []; people.forEach((p, i) => p.seen.forEach((v, j) => { if (v == null) { a.push(Math.abs(guess(p.seen, j, i) - p.all[j])); b.push(Math.abs(popular(j) - p.all[j])); } })); return [mean(a), mean(b)]; })();
function desk() {
  const who = [0, 3, 5, 6], box = h('div'), n = note(), show = (k) => { const i = who[k], p = people[i], near = nearest(p.seen, 5, i), full = p.seen.map((v, j) => (v == null ? guess(p.seen, j, i) : null)), best = full.reduce((m, v, j) => (v != null && (m < 0 || v > full[m]) ? j : m), -1);
    box.replaceChildren(grid(['', ...WATCHES], [['This customer', ...p.seen.map((v, j) => (v == null ? full[j].toFixed(1) : v))], ...near.map(([s, q]) => [`${Math.round(s * 100)}% alike`, ...people[q].seen.map((v) => v ?? '·')])], (r, c) => (!r && c && p.seen[c - 1] == null ? (c - 1 === best ? 'ok' : 'sel') : null))); n.say(`Blue and green are guesses: the average of the most similar people who know this watch. Suggest the ${WATCHES[best]}.`); }; show(0);
  return bench('Who has a similar taste?', 'The stars of one customer, and of the five most similar ones. The empty places are guessed from them.', picks('Customer', ['A', 'B', 'C', 'D'], show), box, n);
}
export function build(root) {
  const face = (x, y, col) => `<circle cx="${x}" cy="${y - 14}" r="11" fill="${col}"/><path d="M${x - 18} ${y + 20}C${x - 18} ${y - 2} ${x + 18} ${y - 2} ${x + 18} ${y + 20}Z" fill="${col}"/>`;
  level(root, { id: 'recommend', title: 'Recommendations', lede: 'Somebody loves diving watches and finds the elegant ones boring. What do you show them next? Ask the customers who like the same things.', desk: desk(), words: ['collab', 'cold'], film: ['People like you', 30],
    quick: [
      ['What does collaborative filtering look at?', ['The colour and price of the products', 'Who rated or bought what', 'Only what’s new'], 1, 'It doesn’t need to know anything about the products themselves.', 'Two people who like the same thing', face(70, 90, C.blue) + face(250, 90, C.blue) + path('M96 90L140 90M224 90L180 90', C.steel, 3) + dot(160, 90, C.gold, 14)],
      ['A new customer opens your shop. What do you show?', ['Nothing', 'Popular products, and you ask one or two questions', 'A random page'], 1, 'There are no stars yet, so there’s nobody to compare with. That’s the cold start.', 'A person with a question mark', face(120, 90, C.steel) + label(210, 108, '?', 54, C.gold)],
      ['Your system only shows what people like already. What’s the risk?', ['Nobody ever discovers anything new', 'It gets too accurate', 'The stars disappear'], 0, 'Mix in a few unusual things. The system learns from them, too.', 'The same dot again and again', [0, 1, 2, 3, 4].map((i) => dot(60 + i * 50, 90, i === 4 ? C.gold : C.blue, 16)).join('')],
    ], source: `The guesses are really calculated from the made-up stars of ${people.length} customers. The code is plain NumPy. It doesn’t run in this page.` },
    block('Your neighbours in taste', 'Compare the stars of two people on everything that both have rated. A small difference means a similar taste. This is [[ml collab|collaborative filtering]].', flow('How collaborative filtering works', [['Find people with a similar taste', pic('One person and two similar ones', face(160, 60, C.gold) + face(90, 130, C.blue) + face(230, 130, C.blue) + path('M142 80L108 102M178 80L212 102', C.steel, 3))], ['See what they gave the unknown one', pic('Two ratings', slab(60, 44, 200, 'alike 95%: ★★★★★') + slab(60, 100, 200, 'alike 90%: ★★★★'))], ['The average is your guess', pic('A guess of four and a half stars', slab(80, 66, 160, '4.5 stars', C.blue, '#fff', 48))]])),
    block('Is it any good?', `We know what the customers would really say, because the data is made up. The guess from similar people is off by ${errs[0].toFixed(1)} stars on average. If everybody gets the same popular watch, it’s ${errs[1].toFixed(1)}.`),
    block('In a real project', null, notes(CODE, [[5, 'Only products that both have rated can be compared.'], [7, 'The average difference in stars.'], [8, 'Leave out everybody with fewer than two shared products, and those who don’t know this one.'], [10, 'The most similar users, five at most.'], [11, 'Their average is the guess.']])),
    play(shelf()),
    block('Three ways to recommend', null, table('Kinds of recommendations', ['Way', 'It uses', 'Weak when'], [['Popular things', 'Sales of everybody', 'Tastes are very different'], ['Content-based', 'Features of the products', 'It only finds more of the same'], ['Collaborative filtering', 'Stars or clicks of similar people', 'Users or products are new'], ['Matrix factorization', 'Short learned vectors for users and products', 'There’s little data']])));
}
