// Machine learning, part 2: Put a model to work. A service that answers requests: good ones, and wrong ones.
import '../words.js';
import { h, level, play, bench, picks, note, block, flow, notes, table, pic, slab, label, dot, path, arrow, C, btn, listing } from '../kit.js';
import { ask } from '../service.js';
import { launch } from './game.js';

const SAVE = `import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

model = make_pipeline(StandardScaler(), RandomForestRegressor())
model.fit(X_train, y_train)
joblib.dump(model, "hours-v2.joblib")`, SERVE = `import joblib
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()
model = joblib.load("hours-v2.joblib")

class Watch(BaseModel):
    spring: float = Field(ge=280, le=500)
    oil: float = Field(ge=1, le=3.6)
    play: float = Field(ge=8, le=55)
    friction: float = Field(ge=2.5, le=8)

@app.post("/hours")
def hours(watch: Watch):
    row = [[watch.spring, watch.oil, watch.play, watch.friction]]
    return {"hours": round(float(model.predict(row)[0]), 1), "model": "v2"}`;
export const json = (o) => JSON.stringify(o, null, 2);
function desk() {
  const Q = [['A normal watch', { spring: 410, oil: 2, play: 30, friction: 4.8 }], ['Oil is missing', { spring: 410, play: 30, friction: 4.8 }], ['Text, not a number', { spring: '41 cm', oil: 2, play: 30, friction: 4.8 }], ['Wrong unit', { spring: 41, oil: 2, play: 30, friction: 4.8 }]], SAY = ['Everything is there, and the model answers. The code 200 means: all right.', 'The service says exactly what’s missing. The model isn’t even asked.', 'A text can’t be calculated with. Better a clear error than a strange number.', '41 centimetres instead of 410 millimetres. Without a limit, the model would have answered anyway, with a number that makes no sense.'];
  const left = h('pre', { class: 'wm-json' }), right = h('pre', { class: 'wm-json' }), code = h('b', { class: 'wm-code' }), n = note(); const show = (i) => { left.textContent = json(Q[i][1]); const r = ask(Q[i][1]); right.textContent = json(r.answer); code.textContent = String(r.status); code.className = `wm-code ${r.status === 200 ? 'ok' : 'bad'}`; n.say(SAY[i]); }; show(0);
  return bench('A service on the internet', 'Somebody sends a watch, and gets back the hours. What if the request is wrong?', picks('Request', Q.map((q) => q[0]), show), h('div', { class: 'wm-talk' }, h('div', {}, h('small', { text: 'POST /hours' }), left), h('div', {}, h('small', {}, 'Answer ', code), right)), n);
}
export function build(root) {
  level(root, { id: 'serve', title: 'Put a model to work', lede: 'On your laptop, the model is finished. For the workshop, it doesn’t exist yet. Now it has to answer, all day long, also when somebody sends nonsense.', desk: desk(), words: ['endpoint', 'batch', 'rollback'], film: ['Out of the laptop', 40],
    quick: [
      ['What do you save?', ['Only the model', 'The complete pipeline, with a version number', 'Only the training data'], 1, 'Without the same preparation, the model gets numbers that it doesn’t understand.', 'Preparation and model in one box', `<rect x="34" y="46" width="252" height="88" rx="10" fill="none" stroke="${C.blue}" stroke-width="4"/>` + slab(50, 70, 104, 'prepare') + slab(170, 70, 100, 'model', C.blue, '#fff')],
      ['Every night, the shop needs a list of 5,000 forecasts. What do you build?', ['A batch job', 'A service that answers in 20 milliseconds', 'A neural network'], 0, 'Nobody is waiting for a single answer. A batch job is simpler and cheaper.', 'A moon and a list', dot(80, 80, C.gold, 34) + dot(94, 70, '#eef1f4', 30) + [0, 1, 2, 3].map((i) => slab(160, 34 + i * 30, 120, '', C.white, C.ink, 22)).join('')],
      ['The new version makes strange predictions. What do you do first?', ['Go back to the old version', 'Train again for a day', 'Wait'], 0, 'That’s a rollback. First everything has to work again, then you look for the cause.', 'An arrow from v2 back to v1', slab(40, 70, 90, 'v1', C.blue, '#fff') + slab(190, 70, 90, 'v2', C.ruby, '#fff') + arrow(184, 90, 138, 90)],
    ], source: 'The service on this page runs in your browser, with a real model behind it. The Python code is the usual way with joblib and FastAPI. It doesn’t run here. Only load joblib files that you trust: they can contain code.' },
    block('From the file to the answer', 'The address where the service answers is called an [[ml endpoint|endpoint]].', flow('How a model gets to work', [['Save the whole pipeline', pic('Pipeline and file', slab(30, 70, 120, 'pipeline', C.blue, '#fff') + arrow(156, 90, 192, 90) + slab(198, 70, 92, 'file v2', C.gold))], ['Load it once at the start', pic('A file goes into a service', slab(30, 70, 92, 'file v2', C.gold) + arrow(128, 90, 164, 90) + slab(170, 60, 120, 'service', C.ink, '#fff', 60))], ['Check, prepare, answer', pic('A request comes in, an answer goes out', slab(110, 60, 100, 'service', C.ink, '#fff', 60) + arrow(34, 76, 104, 76, C.blue) + arrow(104, 106, 34, 106, C.green) + label(66, 60, 'request', 15) + label(66, 132, 'answer', 15))]])),
    block('In a real project', 'First, the training saves everything in one file.', notes(SAVE, [[6, 'Preparation and model as one piece.'], [8, 'A version in the name. Also write down the version of scikit-learn: an old file may not work with a new one.']])),
    block('Then the service', null, notes(SERVE, [[6, 'Load once at the start, not for each request.'], [9, 'Limits for each value. FastAPI then refuses wrong requests by itself, with the code 422.'], [14, 'The endpoint.'], [16, 'The same order of columns as in the training. That’s a very common mistake.'], [17, 'Always say which version answered.']])),
    play(launch()),
    block('Right now, or tonight?', 'Many predictions at once, or one by one? The first is called [[ml batch|batch prediction]].', table('Batch or real-time predictions', ['', 'Batch', 'Real-time'], [['When?', 'Many at once, for example every night', 'One by one, right away'], ['Example', 'Forecasts for all shops', 'Is this payment a fraud?'], ['Effort', 'Small', 'It must always run, and be fast'], ['If it fails', 'Start it again', 'People notice at once']])),
    block('Before you switch', 'Send some old requests to the new service, and compare with the results from the training. They have to be the same. Then give it a small part of the real requests first. Keep the old version ready for a [[ml rollback|rollback]].'));
}
