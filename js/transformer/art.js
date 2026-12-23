// A small set of reusable parts for the floating worlds. Coordinates are in a 320 × 280 view.
const group = (x,y,k,art) => `<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`;
const repeat = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path = (d,c) => `<path d="${d}" fill="${c}"/>`;
const wire = (d,c,w=5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const rect = (x,y,w,h,r,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const oval = (rx,ry,c,y=0) => `<ellipse cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const gold='url(#tf-gold)', ice='url(#tf-ice)', teal='url(#tf-teal)', pink='url(#tf-pink)', violet='url(#tf-violet)', ink='#191c54', glow='#67ffff';
const colors = [gold,teal,pink,violet];
export const defs = `<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>
${Object.entries({gold:['#fff690','#ffac20','#f25b0b'],ice:['white','#d6f1ff','#8095e5'],teal:['#a4fffb','#21dfed','#2472d8'],pink:['#ffb1db','#fc5896','#a0198d'],violet:['#e6cdff','#a479ff','#5133c0']}).map(([id,c])=>`<linearGradient id="tf-${id}" x2=".35" y2="1"><stop stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`).join('')}
</defs></svg>`;
const pine = `<path fill="#623761" d="M-4 0v-30h8V0z"/>`+
  repeat(3,i=>group(0,-9-i*15,1-i*.16,path('M-18 -4L0 -42 18 -4 0 2','#188983')+path('M-18 -4L0 -42 0 2','#41db9c')+path('M-18 -4L0 -42 -8 -6','#a1fc92')));
const crystal = (c) => path('M0 0L-11 -11 -12 -47 0 -65 12 -46 10 -12Z',c)+path('M0 -65L-12 -47 0 -42 12 -46Z','#ffffff88')+path('M0 -42L12 -46 10 -12 0 0Z','#301b8855')+wire('M-8 -42v18','white',2);
function terrain(i) {
  const zone=Math.floor(i/4);
  const [light,mid,dark] = [['#bcf877','#64dc88','#1ab099'],['#9bf6ff','#51cfee','#4377e6'],['#ffc0ee','#cb84fa','#8757da'],['#ffb966','#ff6568','#c03e76']][zone];
  const ore=colors[(i+1)%4];
  const rim=[[17,168],[46,197],[96,216],[165,224],[225,215],[277,196],[304,161]];
  const base=[[30,205],[65,238],[104,248],[157,274],[222,246],[262,234],[291,206]];
  const rocks=rim.slice(1).map((p,j)=>{
    const a=rim[j], b=base[j], d=base[j+1];
    return path(`M${a}L${p} ${d} ${b}Z`,['#6252a7','#413889','#5746a0','#352c78','#292464','#493585'][j])+path(`M${a}L${d} ${b}Z`,'#18194755');
  }).join('');
  const top='M17 168L39 136 92 117 168 109 238 119 283 132 304 161 277 196 225 215 165 224 96 216 46 197Z';
  const debris = path('M-12 -6L-3 -13 11 -7 9 6 0 12 -10 5Z','#7360ca')+
    path('M-12 -6L-3 -13 11 -7 1 -1Z','#bca5fa')+path('M1 -1L11 -7 9 6 0 12Z','#463598');
  return group(48,240,.7,debris)+group(65,253,.33,debris)+group(277,236,.46,debris)+
    rocks + group(0,12,1,path(top,dark))+group(0,5,1,path(top,light))+path(top,mid)+
    path('M17 168L39 136 92 117 168 109 238 119 105 153Z',light)+
    path('M165 224L210 184 304 161 277 196 225 215Z','#15174d1c')+
    path('M46 197L90 175 152 201 96 216Z','#ffffff23')+
    `<g transform="${i%2?'translate(320) scale(-1 1)':''}">`+
    group(62,160,1.13,zone===1?crystal(ice):pine)+group(39,168,.66,pine)+group(254,151,.84,zone===2?crystal(gold):pine)+
    group(270,172,1.04,crystal(ore))+group(251,181,.58,crystal(ore))+group(282,181,.39,crystal(ice))+
    group(75,194,.47,crystal(ore))+group(62,191,.28,crystal(ice))+
    [[95,174],[229,193],[111,202],[45,180],[201,210],[261,191],[83,160]].map(([x,y])=>group(x,y,.75,path('M0 0L-7 -7 1 -3 4 -12 6 -3 13 -6 9 0Z',light))).join('')+'</g>'+
    wire('M67 216l35 13 23 3m69 0 30 -5 32 -13',glow,3)+dot(125,232,4,glow)+dot(194,232,4,glow)+
    group(160,166,1,oval(82,32,'#27265655',8)+oval(74,29,ink,6)+oval(73,28,glow,2)+oval(73,28,'#5857ab',-3)+oval(73,27,ice,-9)+oval(60,21,'#666dd1',-10)+oval(55,19,'#333174',-10)+oval(42,13,'#1b1b55',-9));
}
const bot = rect(-37,-49,74,52,22,ice)+rect(-23,-33,46,23,10,ink)+dot(0,-22,7,glow)+
  [-1,1].map(s=>group(s*52,-25,1,oval(12,17,ice))).join('')+
  wire('M0 -98v-26',ice,6)+dot(0,-126,10,gold)+rect(-68,-91,136,35,12,gold)+rect(-57,-114,114,76,29,ice)+
  rect(-46,-103,92,53,21,'#626eb0')+rect(-46,-100,92,50,21,'#151a4c')+
  [-20,20].map(x=>group(x,-77,1,oval(6,11,glow))).join('')+wire('M-7 -67q7 7 14 0',glow,3);
const question = rect(27,-149,57,51,17,'#ca500e')+path('M40 -108l-4 22 24 -19','#ffa127')+rect(27,-153,57,51,17,gold)+wire('M47 -134c0 -11 18 -12 18 -2 0 8 -10 6 -10 13',ink,6)+dot(55,-114,3.5,ink);
const cube = (c,label='') => path('M-32 -49L0 -63 32 -49V-12L0 2 -32 -12Z',c)+path('M-32 -49L0 -63 32 -49 0 -34Z','#fff7')+path('M0 -34L32 -49V-12L0 2Z','#24175255')+
  `<text transform="translate(-16 -15) skewY(23)" text-anchor="middle" font-size="24" font-family="Barlow" font-weight="800" fill="${ink}">${label}</text>`;
const pair = group(-35,-16,1,cube(teal,'A'))+group(34,-16,1,cube(pink,'B'));
const tokens = pair+group(0,-65,1,cube(gold,'C'));
const graph = (pts) => wire('M'+pts.join('L'),ice,6)+pts.map(([x,y],j)=>dot(x,y,14,colors[j%4])).join('');
const screen = (art) => rect(-10,-48,20,47,5,ice)+oval(40,10,ice)+rect(-76,-120,152,99,15,violet)+rect(-70,-116,140,86,12,ink)+art;
const bars = repeat(5,j=>rect(-54+j*23,-51-[18,39,10,52,28][j],16,12+[18,39,10,52,28][j],4,colors[j%4]));
const eye = dot(0,-70,56,ice)+dot(0,-70,46,violet)+dot(0,-70,36,ink)+dot(0,-70,25,teal)+dot(0,-70,15,ink)+dot(-10,-82,8,'white');
const landmarks = [
  bot+question,
  screen(bars)+wire('M-59 -38h118',glow,3)+group(55,-83,.67,cube(gold,'+')),
  tokens,
  graph([[-60,-65],[-13,-121],[50,-88],[28,-24],[-38,-25],[-60,-65],[50,-88],[-38,-25],[-13,-121],[28,-24]]),
  wire('M-68 -36H68M-68 -80H68M-68 -124H68',ice)+repeat(3,j=>group(-44+j*44,-14-j*44,.7,cube(colors[j],j+1))),
  wire('M-70 -13L0 -70 70 -13M0 -70V-6',glow)+eye+repeat(3,j=>dot(-70+j*70,-10,11,colors[j])),
  group(0,-65,.59,bot)+group(-43,0,.57,bot)+group(43,0,.57,bot),
  repeat(3,j=>group(0,-j*41,1.7,`<g transform="scale(1 .55)">${cube(colors[j])}</g>`)),
  screen(wire('M-48 -71h8m16 0h8m16 0h8',glow,11)+group(-16,61,1,question)),
  screen(graph([[-48,-94],[-23,-56],[10,-71],[46,-49]])),
  group(0,-59,.65,bot)+pair,
  group(-33,0,.85,bot)+group(19,-36,.81,question)+rect(15,-90,69,49,14,teal)+wire('M31 -65l12 11 23 -25',ink,7),
  bot+path('M-41 -110L-53 -149 -22 -133 0 -161 22 -133 53 -149 41 -110Z',gold)+dot(0,-130,8,pink)
];
export function world(i) {
  return `<svg viewBox="0 0 320 280" aria-hidden="true">${terrain(i)}<g class="tf-object">${group(160,151,.96,landmarks[i])}</g></svg>`;
}
export const rocket = `<svg viewBox="-40 -62 80 134" aria-hidden="true">
${path('M-14 29Q-21 55 0 72Q21 55 14 29',gold)+path('M-8 33L0 59 8 33','white')+path('M-17 -5Q-39 8 -34 39L0 20 34 39Q39 8 17 -5',pink)+rect(-16,21,32,15,4,violet)+path('M0 -60Q-31 -38 -19 25H19Q31 -38 0 -60',ice)+path('M0 -60Q-12 -51 -17 -33H17Q12 -51 0 -60',pink)+dot(0,-10,15,ink)+dot(0,-10,11,teal)+dot(-4,-14,4,'white')}
</svg>`;

// The guide from the first island, waiting for the player's next word.
export const guide = `<svg viewBox="0 0 320 300" aria-hidden="true">
<g transform="rotate(-20 160 162)" stroke="#a5baff" fill="none">
<ellipse cx="160" cy="162" rx="154" ry="76" opacity=".42"/>
<ellipse cx="160" cy="162" rx="142" ry="98" opacity=".3" stroke-dasharray="4 7"/>
${dot(16,135,7,teal)+dot(299,195,10,gold)}
</g>
${group(160,257,1,oval(69,12,'#b5afff33')+oval(43,6,'#8ceeff77'))}
<g class="guide-float"><g transform="translate(155 221) rotate(-9) scale(1.24)">${bot+question}</g></g>
</svg>`;
