// The problem: an island no AI has read about, an invented boat time, and the page that changes everything.
import { P } from './rag-pages.js';
import { ORANGE, BRICK, GREEN, YELLOW, PAPER } from './rag-pages.js';
export default {
  titles: (T) => [['Tindle Island', T.L(0) + 0.2, T.E(0) - 0.6], ['A question nobody taught it', T.W(1, 'ask'), T.E(1)], ['Sounds right, but invented', T.W(2, 'sounds'), T.W(2, 'called') - 0.2], ['A hallucination', T.W(2, 'called') - 0.1, T.E(2) + 0.5], ['The same model, with a page', T.W(3, 'hand'), T.E(3)], ['15:30', T.W(4, 'half'), T.W(4, 'model') - 0.2], ['It just had something to read', T.W(4, 'just'), T.W(4, 'idea') - 0.7], ['That’s the idea of RAG', T.W(4, 'idea') - 0.6, T.total - 0.3]],
  sfx: (T) => [['whoosh', T.L(1) - 0.3, 0.2], ['pop', T.W(1, 'when'), 0.3], ['typing', T.L(2), 0.25], ['error', T.W(2, 'invented'), 0.25], ['whoosh-short', T.W(3, 'right'), 0.3], ['typing', T.L(4) - 0.3, 0.2], ['chime', T.W(4, 'half') + 0.5, 0.25]],
  scene(S) {
    const { L, W, E } = S, A = S.place(0), B = S.place(1), isle = S.home(1.05); S.put(isle, 0, -1.3, 3.4, A); S.cam(0, { h: 15, y: 0.4 }, 0, 0); S.cam(0, { h: 12, y: 0.1 }, 0.2, E(0) - 0.2);
    S.route([[7, -2], [12, -4.2], [19, 1.5]], A, L(1) - 0.5, 1.2); S.cam(1, { y: 0.3, h: 11.5 }, L(1) - 0.35, 1.3);
    const w = S.put(S.writer(1.7), -4.2, -1.3, 0, B), ask = S.put(S.card('It’s a Sunday in July. When does the last boat leave Tindle Island?', { wide: 6.6, high: 1.7, size: 0.5, side: '#f4b63a', tone: '#fff3cf' }), 3.6, 2.3, 0, B); S.pop(ask, W(1, 'when') - 0.2);
    S.work(w, L(2) - 0.1, W(2, 'sounds')); const no = S.put(S.sign('5:00 PM', { c: 0x4a6a92, s: 1.5 }), 3.4, -0.6, 0, B); S.pop(no, W(2, 'five') - 0.1); S.flagAt(w, 0xff2f50, W(2, 'invented')); const st = S.put(S.sign('made up', { c: BRICK, s: 1.05 }), 5.9, -1.7, 0.6, B); st.rotation.z = 0.16; S.drop(st, W(2, 'invented') - 0.45, 2);
    S.gone(no, L(3) - 0.2); S.gone(st, L(3) - 0.2); S.flagAt(w, 0x4f9cff, L(3)); const page = S.put(S.paper(...P.boats, 1.75), 12, -1.7, 0.2, B); S.go(page, { x: 3.6, y: -1.5 }, W(3, 'hand'), 1); S.route([[-1.2, -1.2], [0.2, -0.9], [1.1, -1.4]], B, W(3, 'ask') - 0.4, 0.6); S.work(w, W(3, 'ask'), W(4, 'half') + 0.4);
    S.go(page, { y: -3, s: 1.4 }, W(4, 'half') - 0.5, 0.5); const yes = S.put(S.sign('15:30', { c: GREEN, s: 2 }), 3.6, 0.1, 0.2, B); S.pop(yes, W(4, 'half') - 0.05); S.flagAt(w, 0x35e0b8, W(4, 'half')); S.cam(1, { x: -0.3, y: 0, h: 10.6 }, W(4, 'model') - 0.2, 2); void ORANGE; void YELLOW; void PAPER;
  } };
