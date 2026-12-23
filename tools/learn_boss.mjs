// Draws film/learn-boss.svg, the picture on the gate of the final boss in "How machines learn": a glasshouse with six rooms.
// Run it from the project folder: node tools/learn_boss.mjs
import { writeFileSync, readFileSync } from 'node:fs';
const { flower } = await import('../js/learn/flower.js'), { flowers } = JSON.parse(readFileSync('data/iris.json', 'utf8'));
const at = (x, y, s, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`, W = 170, H = 176, X = (i) => 60 + (i % 3) * (W + 12), Y = (i) => 236 + Math.floor(i / 3) * (H + 12), grey = (s) => `<g class="plain">${s}</g>`;
const bee = '<ellipse cx="-3" cy="-13" rx="8" ry="11" fill="#fff" stroke="#14272e" transform="rotate(-24 -3 -13)"/><ellipse cx="8" cy="-12" rx="7" ry="10" fill="#fff" stroke="#14272e" transform="rotate(18 8 -12)"/><ellipse rx="18" ry="12" fill="#ffc53d"/><path d="M-5 -11V11M4 -11V11" stroke="#14272e" stroke-width="4"/>';
const flag = '<path d="M0 0V-44" stroke="#14272e" stroke-width="4"/><path d="M0 -46H36L28 -33L36 -20H0Z" fill="#ffc53d" stroke="#14272e" stroke-width="2"/>';
const rooms = [
  at(85, 84, flower(flowers[120], 9)) + '<rect x="49" y="142" width="72" height="24" rx="4" fill="#fff" stroke="#47625c"/>',
  '<path d="M24 150L148 34" stroke="#12302d" stroke-width="5"/>' + [[40, 122], [62, 124], [78, 88], [104, 84], [122, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#c8328a"/>`).join(''),
  grey(at(46, 62, flower(flowers[7], 5)) + at(122, 66, flower(flowers[120], 5)) + at(84, 124, flower(flowers[60], 5))) + at(46, 66, flag, 0.7) + at(122, 70, flag, 0.7) + at(84, 128, flag, 0.7),
  '<path d="M34 126C60 50 96 150 126 70" fill="none" stroke="#12302d" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round"/>' + at(36, 130, bee, 1.3) + at(128, 56, flower(flowers[108], 5)),
  '<rect x="34" y="24" width="102" height="130" rx="5" fill="#fff" stroke="#47625c" stroke-width="2"/><path d="M48 50H122M48 74H92M48 98H122M48 122H108" stroke="#47625c" stroke-width="4"/><rect x="98" y="62" width="30" height="22" rx="3" fill="#12302d"/>',
  '<circle cx="76" cy="78" r="40" fill="#ffffff88" stroke="#12302d" stroke-width="7"/><path d="M106 108L142 146" stroke="#12302d" stroke-width="13" stroke-linecap="round"/>' + at(76, 80, flower(flowers[60], 5)),
];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><style>.k0{--k:#d99a00}.k1{--k:#2473c8}.k2{--k:#c8328a}.gh-sepal{fill:var(--k)}.gh-petal{fill:var(--k);opacity:.55}.gh-eye{fill:#14272e}.plain .gh-flower{--k:#86a89b}</style>
<rect width="1280" height="720" fill="#12302d"/><path d="M34 226L327 70L620 226Z" fill="#dfeee6" stroke="#f3f9f4" stroke-width="10" stroke-linejoin="round"/><path d="M180 226V150M327 226V74M474 226V150" stroke="#f3f9f4" stroke-width="8"/>
<rect x="44" y="222" width="566" height="396" fill="#f3f9f4"/>${rooms.map((r, i) => at(X(i), Y(i), `<rect width="${W}" height="${H}" rx="4" fill="${i % 2 ? '#e4f0e8' : '#fff7e0'}"/>${r}`)).join('')}<rect x="20" y="616" width="614" height="18" rx="6" fill="#2f8f63"/></svg>`;
writeFileSync('film/learn-boss.svg', svg.replace(/\n/g, '')); console.log('film/learn-boss.svg', svg.length, 'bytes');
