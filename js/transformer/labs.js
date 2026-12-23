import { h, P } from '../lib/ui.js';

export function vectors() {
  const chart=h('div',{class:'angle-chart','aria-hidden':'true'});
  chart.innerHTML=`<svg viewBox="0 0 320 230">
    <circle cx="160" cy="120" r="102" fill="#191846" stroke="#8282db" stroke-width="2"/>
    <path d="M40 120H280M160 5V228" stroke="#8586d9" stroke-dasharray="3 5"/>
    <path d="M160 120H262" stroke="#74edff" stroke-width="10"/>
    <path d="M265 120l-22 -13v26Z" fill="#74edff"/>
    <g fill="#ffca43"><path d="M160 120H258" stroke="#ffca43" stroke-width="6"/><path d="M264 120l-20 -10v20Z"/></g>
    <circle cx="160" cy="120" r="8" fill="white"/></svg>`;
  const read=h('output',{for:'angle'});
  const slide=h('input',{id:'angle',type:'range',min:0,max:180,value:60,'aria-label':'Angle between unit vectors'});
  function turn(){
    const a=Number(slide.value);
    chart.querySelector('g').setAttribute('transform',`rotate(${-a} 160 120)`);
    read.textContent=`${a}°   ·   Dot product   ${Math.cos(a*Math.PI/180).toFixed(2)}`;
  }
  slide.oninput=turn;
  turn();
  return h('section',{class:'first-guess'},h('div',{class:'lab'},h('div',{},
    h('h1',{},'Line up the arrows'),
    P('Both arrows have length one. Turn the gold arrow until the score reaches 1.'),
    read,slide),chart));
}

export function split(samples) {
  const result=h('div',{class:'pieces',role:'status'});
  const buttons=samples.map((s,i)=>h('button',{onclick:()=>show(i)},s.word));
  function show(index){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    const item=samples[index];
    result.replaceChildren(...item.pieces.map((word,j)=>h('span',{style:`animation-delay:${j*90}ms`},word,h('small',{},'ID '+item.ids[j]))));
  }
  show(2);
  return h('section',{class:'first-guess'},h('div',{class:'lab'},h('div',{},
    h('h1',{},'Split a word'),
    P('Pick a word. How many pieces does GPT-2 need to read it?'),
    h('div',{class:'samples'},buttons)),result));
}

export function neighbours(samples) {
  const plot=h('div',{class:'near-plot',role:'status'});
  const choices=samples.map(({word},i)=>h('button',{onclick:()=>select(i)},word));
  function select(index) {
    choices.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
    const {word,id,near}=samples[index];
    plot.replaceChildren(h('strong',{},word+'  ·  Token '+id),
      ...near.slice(0,4).map(([label,score],i)=>h('div',{},label,
        h('span',{},h('i',{style:`width:${100*score}%;animation-delay:${i*60}ms`})),score.toFixed(3))));
  }
  select(0);
  return h('section',{class:'first-guess'},h('div',{class:'lab'},h('div',{},
    h('h1',{},'Find a word’s neighbours'),
    P('Choose a word to see its four closest matches in GPT-2. A score of 1 means the vectors point in the same direction.'),
    h('div',{class:'samples'},choices)),plot));
}
