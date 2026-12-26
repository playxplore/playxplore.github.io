// Level 21: the CI/CD pipeline
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, T, real, pic, plate, label, arrow } from '../kit.js';
import { table } from '../tables.js';
import { bench } from './bench.js';
import { ten } from './game.js';

const A = `name: ship
on: [pull_request, push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: pip install -r requirements.txt
      - run: pytest
`, B = A.replace('      - run: pip', '      - uses: actions/checkout@v5\n      - run: pip'), C = `${B}  deploy:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - run: ./deploy.sh
`, D = C.replace('  deploy:\n', '  deploy:\n    needs: test\n'), job = (r, n) => r.jobs?.find((j) => j.name === n);

export async function build(root) {
  root.append(opening({ title: 'The CI/CD pipeline', lede: 'You have tests, and you have an image. But who runs the tests each time? And who puts the image online, even on a Friday evening?', photo: 'part-5', desk: bench({ code: A, quests: [
    { say: 'This file tells GitHub what to do with each change. Open a **pull request**, and see what happens.', ok: (s) => s.type === 'pull_request' && s.red },
    { say: 'Every job begins on a new, **empty** computer. Your code isn’t there yet! The first step has to fetch it: `actions/checkout`.', put: B, with: ['pull_request', false], ok: (s) => s.type === 'pull_request' && !s.red && s.r.jobs.length > 0 },
    { say: 'Green! Now open a pull request **with a mistake** in it.', ok: (s) => s.bug && s.type === 'pull_request' && s.red },
    { say: 'The tests have caught it. Next, the app should go online by itself. Add a job `deploy`, and **merge** the change with the mistake anyway.', put: C, with: ['push', true], ok: (s) => s.type === 'push' && s.online.bug },
    { say: 'The tests were red, and still everybody has the mistake now! Two jobs start at the same time. `deploy` has to wait: `needs: test`. Then merge the same change again.', put: D, with: ['push', true], ok: (s) => s.type === 'push' && s.bug && !s.r.shipped && job(s.r, 'deploy')?.state === 'skipped' },
    { say: 'This time, `deploy` was skipped. Now repair the app: open a **pull request** without a mistake, and **merge it**.', ok: (s) => s.type === 'push' && s.r.shipped && !s.online.bug },
  ], fin: 'Each change is checked, and only what’s green goes online. Nobody has to remember anything, not even on a Friday evening.' }) }), sheet(
    words('ci', 'cd', 'pipeline', 'workflow', 'runner', 'job', 'branch protection', 'smoke test'),
    cinema('shipline', 'The CI/CD pipeline', 34),
    block('Two halves', null, h('div', { class: 'sh-three two' }, [['CI: continuous integration', 'Every change is checked at once: does the code look clean, do the tests pass, can the image be built? This happens on each **pull request**, before it gets into `main`.'], ['CD: continuous delivery', 'What’s in `main` can go online at any time. A machine does it, always in the same way. If nobody has to press a button for it, it’s called continuous **deployment**.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x))))),
    block('A whole workflow', 'It’s in your repository, next to the code. So a change to the pipeline goes through a pull request, too.', notes("on:\n  pull_request:\n  push:\n    branches: [main]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v5\n      - uses: actions/setup-python@v6\n        with: { python-version: '3.14', cache: pip }\n      - run: pip install -r requirements.txt\n      - run: ruff check .\n      - run: pytest\n  deploy:\n    needs: test\n    if: github.ref == 'refs/heads/main'\n    environment: production\n    concurrency: production\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v5\n      - run: docker build -t $IMAGE:$GITHUB_SHA .\n      - run: docker push $IMAGE:$GITHUB_SHA\n      - run: ./deploy.sh $GITHUB_SHA\n        env:\n          KEY: ${{ secrets.DEPLOY_KEY }}", [[2, 'For each pull request, and for everything that arrives in `main`.'], [11, 'The same version of Python as in the Dockerfile. And pip’s downloads are kept for the next run.'], [13, 'First what’s fast. `ruff` only takes a second, and finds typing errors and forgotten imports.'], [16, 'Only if the tests are green, and only for `main`.'], [18, 'Secrets of this environment are only given to this job. You can also ask for an approval by a person here.'], [19, 'Never two releases at the same moment.'], [23, 'The name of the image is the number of the commit. So you always know what’s running.']])),
    h('div', { class: 'block' }, ten()),
    block('One image, all the way', 'Build the image **once**. Test this one, and put exactly this one online. If you build it again for the last step, you get a different one: somewhere, a package has a new version since this morning.', pairs(['Good: always the same package', 'docker build -t chat:c93d .\ndocker push chat:c93d\n\n./deploy.sh staging    chat:c93d\n./deploy.sh production chat:c93d'], ['Risky', 'docker build -t chat:latest .\n\n./deploy.sh production chat:latest\n\n# Which version is “latest”?\n# And which one was it yesterday?'])),
    block('What’s special about an AI app?', 'A model costs money, and doesn’t always answer in the same way. So not every check runs at each change.', table('', ['check', 'when', 'time'], [['ruff, unit tests with a fake model', 'on every pull request', 'under a minute'], ['build the image, start it, ask /health', 'on every pull request', '2 minutes'], ['eval with 50 real questions', 'when a prompt or the model changes', '5 minutes, costs cents'], ['the large eval, all questions', 'every night', 'an hour'], ['a look for known security holes', 'every night', '2 minutes']])),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['Put the file into your repository. GitHub starts it by itself as soon as you push.', 'mkdir -p .github/workflows\ngit add .github/workflows/ship.yml\ngit commit -m "Run the tests on every change"\ngit push'], ['Look at the last runs, and read the log of the one that failed.', 'gh run list\ngh run view --log-failed'], ['In the settings of the repository, protect the branch `main`: only by pull request, and only if the check “test” is green. Without that, anybody can still merge red changes.', null], ['Store the key for the server as a secret. It asks for the value, and nobody can read it afterwards.', 'gh secret set DEPLOY_KEY --env production']].map(([t, c]) => h('li', {}, T(t), c && h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('shipline', [
      { q: 'A test fails about once in ten runs, although nobody has changed anything. What do you do?', a: 1, pic: pic('Ten runs, one of them red', Array.from({ length: 10 }, (_, i) => `<rect x="${20 + i * 28}" y="64" width="22" height="44" rx="2" fill="${i === 6 ? '#ff8a6d' : '#7fe0a0'}"/>`).join('')), o: ['Press “run again” until it’s green', 'Find out why, and take it out until it’s repaired', 'Ignore it'], why: 'It’s called a flaky test. The dangerous thing is what it does to people: they get used to red, and miss the day when it’s serious.' },
      { q: 'What’s the first thing to do if the new version is broken?', a: 0, pic: pic('Three versions, and the last one is broken', plate(16, 62, 86, ['b07e'], { size: 16 }) + arrow(106, 80, 14) + plate(124, 62, 86, ['c93d'], { size: 16 }) + arrow(214, 80, 14) + plate(232, 62, 80, ['d5f2'], { size: 16, fill: '#5c2416' })), o: ['Put the last good image online again', 'Look for the mistake', 'Write to all users'], why: 'First the users, then the search. The old image is still in the registry, so going back only takes a minute.' },
      { q: 'A stranger opens a pull request in your public repository. Does their code get your secrets?', a: 2, pic: pic('A pull request from a stranger, and a key', plate(16, 62, 160, ['pull request', 'from a fork'], { size: 15 }) + label(214, 90, '?', 30) + plate(238, 66, 66, ['key'], { size: 16, fill: '#8a5a16' })), o: ['Yes, always', 'Yes, if the tests are green', 'No, and it should stay like that'], why: 'By default, GitHub doesn’t give secrets to pull requests from forks. Be careful with `pull_request_target`: there, it does.' },
    ])), real('What runs here is a small copy of GitHub Actions. It really reads your file, and follows the same rules for events, jobs and steps. It only knows a few commands. The times are examples, and the changes in the game are made up.')));
}
