// Machine learning, part 2: Forecasts. Put a forecast together from its parts, and test it on days that it has never seen.
import '../words.js';
import { h, level, play, bench, checks, picks, facts, note, chart, legend, block, flow, notes, table, pic, slab, label, dot, path, C, NOTRUN } from '../kit.js';
import { sold, CUT, model, off, DAYS } from '../sales.js';
import { ahead } from './game.js';

const CODE = `import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import TimeSeriesSplit, cross_val_score

sales["day_number"] = range(len(sales))
sales["last_week"] = sales["orders"].shift(7)
sales = sales.join(pd.get_dummies(sales["date"].dt.day_name()))
sales = sales.dropna()

X = sales.drop(columns=["orders", "date"])
print(-cross_val_score(
    LinearRegression(), X, sales["orders"],
    cv=TimeSeriesSplit(n_splits=4, test_size=28),
    scoring="neg_mean_absolute_error"))`;
export const plot = (from = 84, hh = 300) => { const c = chart({ x: [from, 140], y: [100, 420], xt: Array.from({ length: Math.floor((140 - from) / 14) + 1 }, (_, i) => from + i * 14), yt: [100, 200, 300, 400], xs: (d) => `week ${d / 7 + 1}`, yn: 'orders a day', h: hh, label: 'Orders for each day, and the forecast' }); return c; };
function desk() {
  const c = plot(), f = facts(), n = note(), WAYS = [['The average', () => model({ week: false, trend: false }), 'One number for all days. It knows neither Saturdays nor growth.'], ['Like yesterday', () => (d) => sold[d - 1], 'Every Saturday, it guesses Friday, and every Sunday, it guesses Saturday. That’s even worse.'], ['Like last week', () => (d) => sold[d - 7], 'The naive forecast. Simple and surprisingly good. Everything else has to beat it.'], ['Trend and weekday', () => model(), 'A linear regression with the day number and the weekday. It knows both parts of the pattern.']];
  c.line('a', sold.slice(84, CUT).map((v, i) => [84 + i, v]), 'k3'); c.line('b', sold.slice(CUT).map((v, i) => [CUT + i, v]), 'k3 dash'); c.vline('v', CUT - 0.5, 'k2', 'from here: the test');
  const show = (i) => { const g = WAYS[i][1](); c.line('g', Array.from({ length: 28 }, (_, k) => [CUT + k, g(CUT + k)]), ''); f.set([['Off on average', `${off(g).toFixed(1)} orders a day`, off(g) < 15 ? 'good' : 'bad']]); n.say(WAYS[i][2]); }; show(0);
  return bench('Four weeks ahead', 'Grey: what was really ordered. Blue: the forecast for the last four weeks.', picks('Forecast', WAYS.map((w) => w[0]), show), f, c.box, n);
}
export function build(root) {
  const wave = (k) => `M34 ${130 - k * 0}` + Array.from({ length: 4 }, (_, i) => `C${50 + i * 62} ${128 - i * 14 * k} ${60 + i * 62} ${40 - i * 0} ${74 + i * 62} ${60 - i * 8 * k}S${88 + i * 62} ${134 - i * 14 * k} ${96 + i * 62} ${130 - i * 14 * k}`).join('');
  level(root, { id: 'forecast', title: 'Forecasts', lede: 'How many watches will be ordered next Saturday? You need the answer today, because somebody has to build them. The past knows a lot about it.', desk: desk(), words: ['series', 'season', 'naive'], film: ['What comes next?', 36],
    quick: [
      ['You mix the days and take a random quarter as the test. What’s wrong?', ['Nothing', 'The model learns from days after the test day', 'The test is too small'], 1, 'In real use, it never knows the future. Always test on the time after the training.', 'Days mixed at random', Array.from({ length: 10 }, (_, i) => slab(30 + i * 26, 76, 22, '', [2, 5, 6].includes(i) ? C.gold : C.blue, C.ink, 30)).join('')],
      ['What’s a good baseline for daily sales?', ['Always zero', 'The same weekday last week', 'The best day of the year'], 1, 'It already contains the weekly pattern. Many complicated models hardly beat it.', 'Two weeks with the same shape', path('M30 120L60 110L90 60L120 50L140 130', C.steel, 4) + path('M170 116L200 106L230 56L260 46L280 126', C.blue, 4)],
      ['Every December, sales double. What’s that called?', ['Trend', 'Seasonality', 'An anomaly'], 1, 'It comes back regularly. A trend goes in one direction for a long time.', 'Peaks that come back', path('M30 130H60L76 50L92 130H150L166 50L182 130H240L256 50L272 130H296', C.blue, 4)],
    ], source: `The forecast is a real linear regression on 112 days, tested on the 28 days after them. ${NOTRUN}` },
    block('What’s inside the curve?', 'A [[ml series|time series]] is often made of three parts. Find the first two, and you have a forecast.', flow('The parts of a time series', [['Trend: where is it going?', pic('A line that rises slowly', path('M34 130L290 60', C.gold, 5))], ['Seasonality: what comes back?', pic('The same shape three times', path('M30 120L60 110L84 50L104 130L134 120L164 110L188 50L208 130L238 120L262 110L284 50', C.blue, 4))], ['The rest: chance', pic('Small random steps', path('M30 92L50 80L70 100L90 88L110 96L130 78L150 98L170 90L190 104L210 84L230 92L250 80L270 98L290 90', C.steel, 4))]])),
    block('Test like in real life', 'Stand on a day, and look only back. Train on everything before it, and forecast the weeks after it. Then move the day forward, and do it again. So you get several honest scores.', flow('Testing step by step', [1, 2, 3].map((k) => [['Train to week 8, test 9 to 12', 'Train to week 12, test 13 to 16', 'Train to week 16, test 17 to 20'][k - 1], pic('Training grows, the test moves', slab(24, 70, 60 + k * 50, 'training', C.blue, '#fff') + slab(90 + k * 50, 70, 50, 'test', C.gold))]))),
    block('In a real project', null, notes(CODE, [[5, 'The trend: a number that grows every day.'], [6, 'What was sold a week ago? Careful: this only works up to seven days ahead. For later days, you don’t know it yet.'], [7, 'One column for each weekday: the [[ml season|seasonality]].'], [13, '`TimeSeriesSplit` always tests on the time after the training.']])),
    play(ahead()),
    block('Bigger tools', null, table('Methods for forecasts', ['Method', 'Good for'], [['Naive: same day last week', 'A baseline, always'], ['Exponential smoothing, ARIMA', 'One series with a trend and a season'], ['Regression or boosting with calendar features', 'Many series, holidays, prices, weather'], ['Neural networks for time series', 'Very many series with a lot of data']])));
}
