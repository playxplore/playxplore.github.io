import { h } from '../lib/ui.js';
import { play } from '../lib/sound.js';
import { defs, world, rocket } from './art.js';

function art(markup, cls) {
  const node = h('span', { class: cls, 'aria-hidden': true });
  node.innerHTML = markup;
  return node;
}
const jump = (target, block = 'center') => {
  target.scrollIntoView({ block, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  target.focus({ preventScroll: true });
};
const trail = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0C54 0 46 100 100 100" vector-effect="non-scaling-stroke"/></svg>`;
const planet = `<svg viewBox="0 0 200 140"><g transform="rotate(-23 100 70)">
<ellipse cx="100" cy="70" rx="91" ry="18" fill="none" stroke="#aa86ff" stroke-width="9"/>
<circle cx="100" cy="70" r="56" fill="url(#tf-violet)"/>
<path d="M49 47Q87 65 154 53Q123 79 45 66M61 30Q90 43 139 30Q117 4 77 19" fill="#ffcef4" opacity=".45"/>
<path d="M9 70a91 18 0 0 0 182 0" fill="none" stroke="#ffcda5" stroke-width="9"/>
<path d="M1 69a99 26 0 0 0 198 0" fill="none" stroke="#ffd1ff" stroke-width="2"/></g></svg>`;
const lock = '<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M7 12V8a5 5 0 0 1 10 0v4" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
const back = (href, label) => h('a', {class:'tf-back', href, 'aria-label':label, title:label}, '←');
const number = i => String(i+1).padStart(2,'0');

export function chart({ c, seen, next, opened, beadsOf, total, boss, days }) {
  const n = opened(c.stations);
  const info = h('dialog', {class:'tf-info', 'aria-label':'About this course'},
    h('button', {'aria-label':'Close', onclick: e=>e.target.closest('dialog').close()}, '×'),
    h('h2', {}, c.question), h('p', {}, c.sentence+' ___'), h('p', {}, c.intro),
    h('b', {}, 'Each game awards up to three beads.'), days>1 && h('p', {}, days+' days in a row.'));
  const levels = [...c.stations,boss];
  const here = next || (boss.open ? boss : c.stations.at(-1));
  const links = levels.map((s,i)=>{
    const current = s===here && !boss.won, locked = s===boss && !boss.open;
    const visited = s===boss ? boss.won : seen(s);
    const beads = s===boss ? boss.won : beadsOf(s.id);
    const note = locked ? 'Locked' : current ? (n ? 'Continue' : 'Start here') : beads ? beads+' '+(beads===1?'bead':'beads') : visited ? 'Visited' : '';
    return h('a', {class:'tf-stop', id:'node-'+s.id, href:'#transformer/'+s.id,
      'aria-current':current?'step':null, 'aria-description':s===boss?boss.says:s.teaches, onclick:()=>play('tap')},
      art(world(i),'tf-world'), current && art(rocket,'tf-rocket'),
      h('span',{class:'tf-pad'},locked ? art(lock,'tf-lock') : String(i+1)),
      h('span',{class:'tf-sign'},h('b',{},s.name),note && h('em',{},note, current && ' →')),
      h('span',{class:'tf-hint'},s===boss?boss.says:s.teaches));
  });
  let at=0;
  const chapters = c.sections.map(([name,count],k)=>{
    const first=at;
    at+=count;
    const list=c.stations.slice(first,at);
    return h('section',{class:'tf-sector no-voice'},
      art(planet,'tf-planet'),
      h('h2',{},h('small',{},'Chapter '+(k+1)),name,
        h('span',{class:'tf-meter', role:'img','aria-label':opened(list)+' of '+count+' visited'},list.map(s=>h('i',{class:seen(s)?'on':''})))),
      h('ol',{start:first+1},links.slice(first,k===c.sections.length-1?levels.length:at).map((link,j)=>
        h('li',{}, first+j<levels.length-1 && art(trail,'tf-trail'),link))));
  });
  const menu = h('details',{class:'tf-menu'},h('summary',{},'Chapters'),
    h('div',{},chapters.map((chapter,k)=>h('button',{onclick:()=>{
      menu.open=false;
      chapter.scrollIntoView();
      chapter.querySelector('a').focus({preventScroll:true});
    }}, number(k)+'  '+c.sections[k][0])),h('button',{onclick:()=>{menu.open=false; jump(links.at(-1));}},'★  Final boss')));
  menu.addEventListener('toggle',()=>{
    if (!menu.open) return;
    document.addEventListener('pointerdown',e=>{
      if (!menu.contains(e.target)) menu.open=false;
    },{once:true});
  });
  menu.addEventListener('focusout',e=>{if(e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open=false;});
  menu.addEventListener('keydown',e=>{if(e.key==='Escape') menu.open=false;});
  // Keep the player’s place on the way back from a level, including browser Back.
  const previous = document.querySelector('.tf-level')?.dataset.station;
  const returning = links.find(link=>link.id==='node-'+previous);
  if (returning) requestAnimationFrame(()=>{
    if (!returning.isConnected) return;
    returning.scrollIntoView({block:'center'});
    returning.focus({preventScroll:true});
  });
  return [art(defs,'tf-defs'),info,
    h('header',{class:'tf-bar'},back('#home','All courses'),h('h1',{},c.name),
      h('button',{class:'tf-about','aria-label':'About this course',onclick:()=>info.showModal()},'i'),
      h('button',{class:'tf-progress',onclick:()=>jump(links[levels.indexOf(here)]),title:'Find my level'},n+' / '+c.stations.length+' visited'),
      h('span',{class:'tf-score',title:'Beads earned'},total+' '+(total===1?'bead':'beads')),menu),
    h('div',{class:'tf-map'},chapters)];
}

export function levelHeader(c,i,body) {
  const station = c.stations[i] || c.boss;
  const title = body.querySelector('h1')?.textContent || station.name;
  const banner = title === station.name
    ? (station === c.boss ? 'Bonus level' : 'Level '+number(i)+' of '+c.stations.length)
    : 'Level '+number(i)+'  ·  '+station.name;
  const shortcuts = [...body.querySelectorAll('.film,.game,.qcards')];
  let game=0;
  body.classList.add('first-level');      // the look that began on level 1
  return h('header',{class:'tf-level','data-station':station.id},art(defs,'tf-defs'),
    h('a',{href:'#transformer'},'← Level map'),
    h('strong',{},banner),
    shortcuts.length>0 && h('nav',{'aria-label':'Jump to activity'},shortcuts.map(el=>{
      const label=el.matches('.film')?'▶ Film':el.matches('.game')?'Game '+(++game):'Quiz';
      return h('button',{onclick:()=>{el.tabIndex=-1; jump(el,'start');}},label);
    })));
}
