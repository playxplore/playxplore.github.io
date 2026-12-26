// Level 16: missing values. Why is a value missing, and what do you do about it?
import '../words.js';
import { h } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { questions } from '../../lib/questions.js';
import { opening, desk, sheet, words, cinema, block, notes, T, real, pic, label, mini, listing, when, run, files, file, shown, arriving, lab, km } from '../kit.js';
import { wall } from '../wall.js';
import { make, mean, KEYS } from './rules.js';
import { reasons } from './game.js';

const READ = 'import pandas as pd\n\nbikes = pd.read_csv("bikes.csv")\n', row = (r, name) => { for (const t of r.shown) if (t.k === 'table' && t.one) { const i = t.index.indexOf(name); if (i >= 0) return t.rows[i][0]; } return null; };
const TRUE_MEAN = 7283;      // tools/make_bikes.py: data/rain/bikes.csv together with truth.json

/* ---------- three reasons ---------- */
const WHY = [
  ['chance', 'By chance', 'missing completely at random (MCAR)', 'The gaps hit all kinds of bikes, with many and with few kilometres. The average of the bikes that are left stays about right. You only have fewer bikes.'],
  ['column', 'Because of another column', 'missing at random (MAR)', 'City bikes mostly have no counter, so their kilometres are missing. They’re ridden less than the others. Without them, the average is too high. But you can **see** the pattern: the column `type` gives it away.'],
  ['itself', 'Because of the value itself', 'missing not at random (MNAR)', 'People with many kilometres left the field empty. Now the average is too low, and nothing in the table tells you so. You have to know where the data comes from, or ask.'],
];
function three() {
  const base = { ...make('chance', 5) }, list = base.list.map((b) => ({ ...b, gap: false })); list.order = KEYS; const truth = mean(list.map((b) => b.km)), w = wall(list, { height: 280, label: 'Bikes and their kilometres' }), says = h('div', { class: 'rn-says', 'aria-live': 'polite' }); 
  const lost = { chance: (l) => l.filter((_, i) => (i * 29) % 96 < 24), column: (l) => l.filter((b) => b.type === 'city' && b.id % 7), itself: (l) => [...l].sort((a, b) => b.km - a.km).slice(0, 24) };
  const show = (i) => { const [id, , term, t] = WHY[i], gone = new Set(lost[id](list)); list.forEach((b) => (gone.has(b) ? w.hide(b) : w.back(b))); w.sort(id === 'column' ? 'type' : null); const left = mean(list.filter((b) => !gone.has(b)).map((b) => b.km)); w.lines([{ km: truth, color: '#ffffff', dash: [7, 6], text: `true average ${km(truth)}`, below: left > truth }, { km: left, color: '#ffb13d', text: `without the gaps ${km(left)}`, right: true, below: left < truth }]); picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); says.replaceChildren(T(`This is called **${term}**. ${t}`)); };
  const picks = WHY.map(([, name], i) => h('button', { type: 'button', class: 'rn-pick', 'aria-pressed': 'false', text: name, onclick: () => { play('tap'); show(i); } })), el = h('div', {}, h('div', { class: 'rn-picks', role: 'group', 'aria-label': 'Why are the values missing?' }, picks), w.el, says); says.append(T('Every column is one bike. The higher it is, the more kilometres it has. Choose a reason, and watch which values disappear.')); w.lines([{ km: truth, color: '#ffffff', dash: [7, 6], text: `true average ${km(truth)}` }]); return el;
}

/* ---------- five ways to deal with a gap, with real pandas ---------- */
const WAYS = [
  ['Leave the gaps', '# nothing changes: NaN stays NaN', 'This is honest, and often right: nobody has guessed anything. pandas skips the gaps when it calculates an average. But this price model, like many others, **refuses** a table with `NaN`.'],
  ['Drop the rows', 'bikes = bikes.dropna(subset=["km"])', 'Simple, and fine if only a few rows are missing by chance. Here, a third of the bikes disappears, and nearly all of them are city bikes. So the average is far too high.'],
  ['Fill with the average', 'average = bikes["km"].mean()\nbikes["km"] = bikes["km"].fillna(average)', 'The table looks complete. But now 79 bikes have exactly the same number, and a city bike suddenly has as many kilometres as a touring bike. The model learns from these invented numbers, and gets **worse** than with dropping.'],
  ['Fill for each type', 'usual = bikes.groupby("type")["km"].transform("median")\nbikes["km"] = bikes["km"].fillna(usual)', 'Every gap gets the median of its own type. That fits the reason: the gaps depend on the type. The average is nearly right, and the model is almost as good as with complete data. The values are still guesses, though.'],
  ['Fill, and mark it', 'bikes["km_missing"] = bikes["km"].isna()\nusual = bikes.groupby("type")["km"].transform("median")\nbikes["km"] = bikes["km"].fillna(usual)', 'The same, but a new column remembers which values are guessed. So everybody can see it later, and a model can use it, too. It costs one line. Mark the gaps **before** you fill them.'],
];
const START = `${READ}from fairprice import average_error\n`, WANT = ['len(bikes)', 'bikes["km"].mean()', '[None if x != x else x for x in bikes["km"]]', 'bikes["id"].tolist()'];
function ways() {
  const left = h('div', { class: 'rn-code' }), right = h('div', { class: 'rn-result', 'aria-live': 'polite' }), says = h('div', { class: 'rn-says', 'aria-live': 'polite' }), race = h('div', { class: 'rn-race' }), got = WAYS.map(() => null); let all = null, at = -1, full = null;
  const work = async () => { const f = await files('bikes.csv', 'unseen.csv', 'fairprice.py'), truth = JSON.parse(await file('truth.json')), lines = f['bikes.csv'].trimEnd().split('\n'); f['complete.csv'] = `${lines.map((l) => { const c = l.split(','); if (c[4] === '') c[4] = truth[c[0]]; return c.join(','); }).join('\n')}\n`;
    for (const [i, [, code]] of WAYS.entries()) { const src = `${START}${code}\n`, r = await run(src, { files: f, want: WANT }), e = i ? await run(`${src}average_error(bikes)`, { files: f, want: ['average_error(bikes)'] }) : null; if (r.halt) throw new Error(r.halt); got[i] = { rows: r.want[0], mean: r.want[1], list: r.want[2], ids: r.want[3], euro: e?.want[0] ?? null }; }
    const c = await run('import pandas as pd\nfrom fairprice import average_error\nbikes = pd.read_csv("complete.csv")', { files: f, want: [...WANT, 'average_error(bikes)'] }); full = { mean: c.want[1], euro: c.want[4], gaps: new Set(Object.keys(truth).map(Number)) }; };
  const TOP = 30000, N = 15; function bars(g) { const bin = (v) => Math.min(N - 1, Math.floor(v / (TOP / N))), known = Array(N).fill(0), guess = Array(N).fill(0); g.list.forEach((v, i) => { if (v !== null) (full.gaps.has(g.ids[i]) ? guess : known)[bin(v)]++; }); const most = 88; return h('figure', { class: 'rn-hist' }, h('div', { role: 'img', 'aria-label': `How the kilometres are spread. ${guess.some(Boolean) ? 'Guessed values stand out as white bars' : ''}` }, known.map((k, i) => h('span', {}, guess[i] ? h('u', { style: `height:${Math.min(100, guess[i] / most * 100).toFixed(1)}%` }) : null, h('i', { style: `height:${(k / most * 100).toFixed(1)}%` })))), h('figcaption', {}, h('span', { text: '0 km' }), h('span', { text: '15,000' }), h('span', { text: '30,000 km' }))); }
  function show(i) {
    at = i; picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); left.replaceChildren(listing(WAYS[i][1], { label: WAYS[i][0] })); says.replaceChildren(T(WAYS[i][2])); if (!full) return; const g = got[i];
    right.replaceChildren(bars(g), h('dl', {}, h('div', {}, h('dt', { text: 'Bikes in the table' }), h('dd', { text: String(g.rows) })), h('div', {}, h('dt', { text: 'Average' }), h('dd', { text: km(g.mean) }), h('small', { text: `the truth: ${km(full.mean)}` })), h('div', { class: g.euro ? '' : 'none' }, h('dt', { text: 'Price model' }), h('dd', { text: g.euro ? `${g.euro} €` : 'refuses it' }), h('small', { text: g.euro ? `off on average. With complete data: ${full.euro} €` : 'Input contains NaN' }))));
    const list = [...WAYS.map(([name], k) => [name, got[k].euro, k]).filter((x) => x[1] && x[2] < 4), ['Complete data', full.euro, -1]], most = Math.max(...list.map((x) => x[1])); race.replaceChildren(h('p', {}, h('b', { text: 'How far is the price model off?' }), ' Tested on 400 bikes it has never seen.'), ...list.map(([name, v, k]) => h('div', { class: k === i || (i === 4 && k === 3) ? 'on' : k < 0 ? 'full' : '' }, h('span', { text: name }), h('i', {}, h('u', { style: `width:${(v / most * 100).toFixed(1)}%` })), h('b', { text: `${v} €` }))));
  }
  const picks = WAYS.map(([name], i) => h('button', { type: 'button', class: 'rn-pick', 'aria-pressed': String(!i), text: name, onclick: () => { play('tap'); show(i); } })), el = h('div', {}, h('div', { class: 'rn-picks', role: 'group', 'aria-label': 'What to do with the gaps' }, picks), h('div', { class: 'rn-two big' }, left, right), says, race); show(0);
  when(el, async () => { right.replaceChildren(lab.ready ? h('p', { class: 'soft', text: 'pandas is calculating …' }) : arriving()); try { all ||= work(); await all; if (el.isConnected) show(at); } catch (e) { console.error(e); right.replaceChildren(h('p', { class: 'soft', text: 'This didn’t load. Please reload the page.' })); } }); return el;
}

/* ---------- small surprises, each one really calculated ---------- */
const ODD = [
  ['NaN isn’t equal to itself', 'gap = float("nan")\nprint(gap == gap)\nprint(pd.isna(gap))', 'So `== NaN` never finds a gap. Ask with `isna()`.'],
  ['Averages skip it', 'pd.Series([10, None, 20]).mean()', 'pandas leaves the gap out and divides by 2, not by 3. It doesn’t warn you.'],
  ['Whole numbers get a point', 'pd.Series([2019, None, 2021])', '`NaN` is a decimal number, so the whole column becomes `float64`. With `dtype="Int64"`, whole numbers can have gaps, too.'],
  ['Gaps in disguise', 'from io import StringIO\n\nfile = StringIO("id,km\\n1,5200\\n2,-\\n3,0\\n4,999999")\npd.read_csv(file, na_values=["-", "999999"])', 'People write `-`, `0` or `999999` when they don’t know something. Tell pandas which signs mean “missing”. And is the 0 real, or a gap, too? pandas can’t know that.'],
];
function surprises() {
  const place = h('div', { class: 'rn-result', 'aria-live': 'polite' }), left = h('div', { class: 'rn-code' }), says = h('div', { class: 'rn-says' }); let turn = 0;
  const show = async (i, wait) => { const mine = ++turn; picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); left.replaceChildren(listing(ODD[i][1], { label: ODD[i][0] })); says.replaceChildren(T(ODD[i][2])); if (wait) return; if (!lab.ready) place.replaceChildren(arriving()); const r = await run(`import pandas as pd\n${ODD[i][1]}`); if (mine === turn) place.replaceChildren(...shown(r)); };
  const picks = ODD.map(([name], i) => h('button', { type: 'button', class: 'rn-pick', text: name, onclick: () => { play('tap'); show(i); } })), el = h('div', {}, h('div', { class: 'rn-picks', role: 'group', 'aria-label': 'Four surprises' }, picks), h('div', { class: 'rn-two' }, left, place), says); show(0, true); when(el, () => show(0)); return el;
}

export async function build(root) {
  root.append(opening({
    title: 'Missing values', lede: '240 used bikes are for sale. In this table, some kilometres are missing. Is that bad?',
    desk: desk({ code: `${READ}bikes.head(8)`, from: ['bikes.csv'], keep: 5, quests: [
      { say: 'Press **Run**. pandas reads the file and shows the first eight bikes. Where the file is empty, you see `NaN`.', ok: (r) => r.shown.some((t) => t.k === 'table' && !t.one && t.rows.some((x) => x.includes(null))) },
      { say: 'How many are missing? Put `bikes.isna().sum()` into the last line. It counts the gaps in every column.', put: `${READ}bikes.isna().sum()`, ok: (r) => row(r, 'km') === '79' },
      { say: '79 gaps, all in `km`. Do these bikes have something in common? This shows the share of gaps for each type.', put: `${READ}bikes["km"].isna().groupby(bikes["type"]).mean()`, ok: (r) => +row(r, 'city') > 0.7 && +row(r, 'city') < 0.8 },
      { say: 'Three out of four city bikes! What happens if you drop all bikes with a gap, and then take the average?', put: `${READ}bikes.dropna()["km"].mean()`, ok: (r) => r.shown.some((x) => x.k === 'text' && Math.abs(parseFloat(x.t) - 9075.59) < 1) },
    ], fin: `9,076 km is **wrong**. We made these bikes, so we know the truth: ${TRUE_MEAN.toLocaleString('en')} km. Most of the bikes you dropped were city bikes, and people ride those the least. So first ask **why** something is missing.` }),
  }), sheet(
    words('missing value', 'nan', 'mcar', 'mar', 'mnar', 'imputation', 'median', 'indicator'),
    cinema('missing', 'Missing values', 38),
    block('Why is the value missing?', 'There are three possible reasons. They decide what you may do. Here you can compare them, because we know every true value.', three()),
    block('What can you do with a gap?', 'Five ways, for the same 240 bikes. Real pandas runs each of them, and then a small model learns the prices from your table.', ways()),
    h('div', { class: 'block' }, reasons()),
    block('Learn the fill value only from the training data', 'If you train a model, split the data first. The median is something that’s learned, too. If the test data helps to calculate it, information leaks into the training. In scikit-learn, a pipeline takes care of that.', notes('from sklearn.impute import SimpleImputer\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.pipeline import make_pipeline\n\nmodel = make_pipeline(\n    SimpleImputer(strategy="median", add_indicator=True),\n    LinearRegression(),\n)\nmodel.fit(X_train, y_train)\nmodel.score(X_test, y_test)', [
      [5, 'A **pipeline** keeps the steps together, so none of them can be forgotten or done in the wrong order.'],
      [6, '`SimpleImputer` fills the gaps with the median of each column. `add_indicator=True` adds a column that says what was missing.'],
      [9, '`fit` learns the medians **only** from the training data, and then trains the model.'],
      [10, 'The gaps in the test data get the medians of the training data. Later, new data is treated in the same way.'],
    ])),
    block('Four surprises with NaN', 'Everybody who works with pandas meets these sooner or later.', surprises()),
    block('Now for real, on your own computer', 'You need Python 3.11 or newer. The file with the bikes is ours, and you may use it as you like.', h('ol', { class: 'rn-steps' },
      h('li', {}, T('Install pandas and scikit-learn.'), h('pre', { tabindex: 0 }, 'pip install pandas scikit-learn')),
      h('li', {}, h('p', {}, 'Put this file into your folder: ', h('a', { href: 'data/rain/bikes.csv', download: 'bikes.csv', text: 'bikes.csv' }), ' (7 KB).')),
      h('li', {}, T('Begin with these lines. They show the gaps of every column in percent. Do that first with every new file.'), h('pre', { tabindex: 0 }, 'import pandas as pd\n\nbikes = pd.read_csv("bikes.csv")\nprint(bikes.isna().mean().mul(100).round(1))')))),
    block('Three quick questions', null, questions('missing', [
      { q: 'Out of 10,000 rows, 20 have no value, spread by pure chance. What’s the simplest good way?', a: 1, pic: pic('A long column of values with a single gap', mini(60, 20, [200], [['price'], ['450'], ['1200'], [null], ['80'], ['640']])), o: ['Fill them all with 0', 'Drop these 20 rows', 'Throw the whole column away'], why: 'You lose 0.2% of the rows, and nothing gets distorted. A 0 would be a real value for the computer, and make the average too low.' },
      { q: 'The income is missing more often the higher it is. Which case is that?', a: 2, pic: pic('Bars that get higher. The highest ones are missing', [30, 46, 62, 82, 100].map((v, i) => `<rect x="${26 + i * 40}" y="${150 - v}" width="28" height="${v}" fill="#2fd873"/>`).join('') + [118, 132].map((v, i) => `<rect x="${226 + i * 40}" y="${150 - v}" width="28" height="${v}" fill="none" stroke="#ffb13d" stroke-width="2" stroke-dasharray="5 4"/>`).join('')), o: ['Missing completely at random', 'Missing at random', 'Missing not at random'], why: 'It depends on the missing value itself. You can’t repair that from the table alone.' },
      { q: 'You fill the gaps with a median. Which rows do you use to calculate it?', a: 0, pic: pic('A table, cut into training data and test data', `<rect x="24" y="40" width="190" height="96" fill="#0d5230"/><rect x="222" y="40" width="74" height="96" fill="none" stroke="#ffb13d" stroke-width="2" stroke-dasharray="5 4"/>${label(119, 94, 'training', 20)}${label(259, 94, 'test', 20, '#ffc870')}`), o: ['Only the training data', 'All data, more is better', 'Only the test data'], why: 'Whatever is learned comes from the training data. Otherwise the test isn’t a fair test any more. That mistake is called data leakage.' },
    ])), real('pandas 3.0.2 and NumPy are real, and run in your browser. The bikes are made up by a small program, with rules that we know (tools/make_bikes.py). That’s the only reason why we can say what the true values are. In a real project, nobody tells you. The price model is a simple linear regression that we wrote for this page. scikit-learn doesn’t run here, only its code is shown.')));
}
