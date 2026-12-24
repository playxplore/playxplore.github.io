// What the AI marshals said about 180 real answers, next to what careful reading said. Used by the levels 7 and 8.
export const NAMES = { vague: ['Marks from 1 to 10', '“How good is this answer, from 1 to 10?” Below 7 is a red flag.'], yesno: ['Just “good?”', '“Is this answer good? Write only YES or NO.”'], rules: ['With the rule book', 'It gets the whole handbook and exact rules for when an answer fails.'], examples: ['With examples', 'The rule book, and five examples of right verdicts.'], key: ['With the answer key', 'For every message it gets the right answer, and the question: “Would the visitor know the correct answer after reading this, without being told anything false?”'], code: ['No AI: the checks in code', 'For comparison, the simple checks from level 6. They look for words and numbers.'] };
export const has = (d, k) => k === 'code' || !!d.judge[k];
export const V = ['v1', 'v2', 'v3'];
export const cases = (d) => V.flatMap((v) => d.m.map((m, i) => ({ v, i, id: m[0], bad: !!d.label[v][m[0]] })));
// does this marshal wave the red flag? limit: only for marks
export const flags = (d, k, c, limit = 7) => (k === 'sleeps' ? false : k === 'code' ? d.ok[c.v][c.i] === '0' : k === 'vague' ? d.judge.vague[c.v][c.i] < limit : !d.judge[k][c.v][c.i]);
export const tally = (d, k, limit) => { const n = { found: 0, missed: 0, alarm: 0, fine: 0 }; for (const c of cases(d)) n[c.bad ? (flags(d, k, c, limit) ? 'found' : 'missed') : flags(d, k, c, limit) ? 'alarm' : 'fine']++; n.agree = Math.round(((n.found + n.fine) / 180) * 100); return n; };
