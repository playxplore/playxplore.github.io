// The game of Gradient descent: choose the size of the steps, find the bottom in the fog, and get into the deeper of two valleys.
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { valley, step, slope } from '../valley.js';
import { frame, dial, wait } from '../kit.js';

const NAMES = ['one number of the machine', 'error'], rnd = (a, b) => a + Math.random() * (b - a);
export const hills = () => game({
  id: 'descent-hills', title: 'Down into the valley', how: 'Choose the learning rate so that gradient descent reaches the bottom in a few steps. Then find the bottom in thick fog, where you only feel the slope. At last, there are two valleys, and only one is deep.',
  start(api) {
    const f = frame(api, 3);
    const one = (n) => {
      const wide = [0.35, 1.6, 6][n], mid = rnd(-0.6, 0.6), g = (x) => wide * (x - mid) ** 2 / 2 + 0.05, best = 1 / wide; if (!n) f.part(1, ''); f.say(`Valley ${n + 1} of 3. Choose the learning rate, then let it take 10 steps. It should end in the green part.`);
      const v = valley({ f: g, x0: -3, x1: 3, top: g(3 * Math.sign(mid || 1) * -1) * 0.9, label: 'A valley with a ball on its side', names: NAMES, wide: true }), from = mid > 0 ? -2.6 : 2.6; v.start(from); goal(v, mid, 0.22); let r = 0.3;
      const d = dial('Learning rate', -5, 1.6, 0.1, Math.log2(r), (e) => (2 ** e).toFixed(2), (e) => { r = 2 ** e; }); f.show(h('div', { class: 'gh-dials' }, d), v.box);
      const go = btn('10 steps', async () => { go.disabled = true; v.start(from); for (let i = 0; i < 10 && v.inside(); i++) { v.go(step(g, v.x, r)); play('tap'); await wait(130); if (!v.box.isConnected) return; } go.disabled = false; const off = Math.abs(v.x - mid); if (off > 0.22) return f.lose(!v.inside() || r > 1.95 * best ? 'It flew out of the valley. The steps are far too big for a slope this steep.' : r > best ? 'It’s still jumping from side to side. Take smaller steps.' : 'Ten steps weren’t enough. In a flat valley, you need a bigger learning rate.'); f.win([`It’s at the bottom. In a flat valley like this one, the slope is small, so the learning rate can be big.`, 'Down in ten steps.', 'This valley is steep, so the steps had to be small. There’s no learning rate that’s right for everything. You have to try.'][n]); if (n < 2) f.add(-1); f.next(n < 2 ? 'Next valley' : 'Into the fog', () => (n < 2 ? one(n + 1) : two())); }, 'go'); f.row(go);
    };
    const two = () => {
      const mid = rnd(-1.4, 1.4), g = (x) => 0.55 * (x - mid) ** 2 + 0.05 * Math.sin(3 * (x - mid)) ** 2 + 0.04; let left = 10; f.part(2, 'Thick fog. You only feel the slope under your feet. Steer the ball to the lowest place in 10 steps or fewer, then press “This is the bottom”.');
      const v = valley({ f: g, x0: -4, x1: 4, top: g(-4 * Math.sign(mid || 1)) * 0.95, label: 'A valley in the fog. Only the ball and the slope under it can be seen', names: NAMES, fog: true, wide: true }); v.start(mid > 0 ? -3.4 : 3.4); let size = 0.6;
      const feel = h('p', { class: 'gh-note', role: 'status' }), tell = () => { const s = slope(g, v.x); f.tell(left, left === 1 ? 'step left' : 'steps left'); feel.textContent = Math.abs(s) < 0.09 ? 'It’s flat here.' : `It goes down to the ${s > 0 ? 'left' : 'right'}, ${Math.abs(s) > 1.6 ? 'very steeply' : Math.abs(s) > 0.6 ? 'steeply' : 'gently'}. Slope: ${Math.abs(s).toFixed(2)}`; };
      const move = (k) => () => { if (!left) return; left--; v.go(v.x + k * size); play('tap'); tell(); if (!left) all.forEach((b) => { b.disabled = true; }); }, all = [btn('← Left', move(-1)), btn('Right →', move(1))];
      f.show(h('div', { class: 'gh-dials' }, dial('Size of the step', 0.1, 2.5, 0.1, size, (x) => x.toFixed(1), (x) => { size = x; })), v.box, feel); tell();
      f.row(...all, btn('This is the bottom', () => { v.clear(true); const off = Math.abs(v.x - mid); if (off > 0.3) { f.lose(`Not quite. The bottom is ${off.toFixed(1)} further ${v.x > mid ? 'left' : 'right'}. When the slope is steep, take big steps, and small ones when it gets flat.`); return f.row(btn('Try another valley', () => { two(); }, 'go')); } f.win(`Found it with ${v.steps} steps. You did what the machine does: big steps where it’s steep, small ones where it’s flat. That’s why a step is the learning rate times the slope.`); f.next('Two valleys', three); }, 'go'));
    };
    const three = () => {
      const g = (x) => 0.02 * (x + 2.4) ** 2 * (x - 2.2) ** 2 + 0.11 * (x + 2.4) + 0.12; f.part(3, 'Two valleys. Gradient descent only goes down, never up. Drag the slider to choose where it starts, so that it ends in the deeper one.');
      const v = valley({ f: g, x0: -4.2, x1: 4.2, top: 2.6, label: 'Two valleys, the left one is deeper', names: NAMES, wide: true }); let at = 3.4, tried = 0; v.start(at); const d = dial('Start', -3.8, 3.8, 0.1, at, (x) => x.toFixed(1), (x) => { at = x; v.start(x); }); f.show(h('div', { class: 'gh-dials' }, d), v.box);
      const go = btn('Let it roll', async () => { go.disabled = true; tried++; v.start(at); for (let i = 0; i < 26; i++) { v.go(step(g, v.x, 0.32)); if (i % 3 === 0) play('tap'); await wait(80); if (!v.box.isConnected) return; } go.disabled = false; if (v.x > 0) return f.lose('It lies in the higher valley. The slope is zero there, so it stays. That’s called a local minimum.'); f.win(`${tried > 1 ? 'Now it’s' : 'It’s'} in the deeper valley. The start decided everything. In practice, people start several times from random places. And big models have so many directions that there’s nearly always a way further down.`); f.next('See the result', () => f.end(3, 'You always came down', 'You found the way down', 'Gradient descent measures the slope of the error and takes a step downhill, again and again. The learning rate says how big the steps are: too small is slow, too big jumps past the bottom.')); }, 'go'); f.row(go);
    };
    one(0);
  },
});
function goal(v, mid, half) { const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'), y = v.svg.viewBox.baseVal.height; r.setAttribute('class', 'gh-goal'); r.setAttribute('x', v.X(mid - half)); r.setAttribute('width', v.X(mid + half) - v.X(mid - half)); r.setAttribute('y', 18); r.setAttribute('height', y - 58); v.svg.querySelector('.gone').before(r); }
