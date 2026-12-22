// The home page's picture: our sentence, drawn. The hedgehog waits at the crossing, and won't cross. All our own shapes.
import { hedgehog } from './hedgehog.js';

const bead = (x, y, w, t, turn, face = '#3a4046', low = '#23282c', ink = '#fff') => `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="${-w / 2}" y="-19" width="${w}" height="46" rx="23" fill="${low}"/><rect x="${-w / 2}" y="-25" width="${w}" height="46" rx="23" fill="${face}"/><text y="6" text-anchor="middle" fill="${ink}" font-family="Nunito, sans-serif" font-weight="900" font-size="24">${t}</text></g>`;
const stripes = [0, 1, 2, 3, 4].map((i) => `<path d="M${250 + i * 52} 372h32l${18 + i * 7} 92h-${40}z" fill="#fff"/>`).join('');
const inner = (mood) => hedgehog(mood).replace(/^<svg[^>]*>/, '').replace('</svg>', '');

export const scene = `<svg viewBox="0 0 560 480" role="img" aria-label="A scared hedgehog in a red scarf waits at a zebra crossing. Above it, word beads on a red thread read: it was too, and then a question mark.">
  <defs><clipPath id="sc"><rect width="560" height="480" rx="40"/></clipPath></defs>
  <g clip-path="url(#sc)">
    <rect width="560" height="480" fill="#cfeafc"/>
    <circle cx="468" cy="150" r="38" fill="#ffd84d"/>
    <path d="M0 262h46v-58h62v34h44v-74h70v98h40v-46h64v46h34v-88h62v60h48v-34h90v100H0z" fill="#a9d6f3"/>
    <path d="M20 300a44 44 0 0 1 84-20 36 36 0 0 1 58 20zM380 300a40 40 0 0 1 76-16 34 34 0 0 1 60 16z" fill="#7cc48a"/>
    <path d="M0 298h560v80H0z" fill="#e9edf0"/><path d="M0 352h560v26H0z" fill="#c3ccd3"/>
    <path d="M0 372h560v108H0z" fill="#59636c"/>${stripes}
    <path d="M430 186v186" stroke="#3a4046" stroke-width="11"/><rect x="403" y="128" width="54" height="104" rx="16" fill="#3a4046"/><circle cx="430" cy="155" r="17" fill="#ff5468"/><circle cx="430" cy="203" r="17" fill="#23282c"/>
    <path d="M-10 26C120 120 400 128 570 34" fill="none" stroke="#dd2440" stroke-width="9"/>
    ${bead(96, 78, 62, 'it', 17)}${bead(196, 99, 88, 'was', 7)}${bead(306, 103, 84, 'too', -3)}${bead(414, 88, 78, '?', -13, '#ffc526', '#d99400', '#3a4046')}
    <g transform="translate(92 134) scale(1.2)">${inner('scared')}</g>
  </g></svg>`;
export const cheer = hedgehog('proud');
