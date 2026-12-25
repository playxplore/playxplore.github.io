// The sound effects of the films are quiet: about 18 dB below the voice, and there is no music. Used by films/paper.mjs, films/hotel.mjs and films/anime.mjs.
// LOUD: how loud each effect is by itself (LUFS)
const LOUD = { chime: -23.9, click: -25.8, 'click-soft': -25.8, error: -27.5, 'glitch-1': -8.6, 'glitch-2': -2, 'glitch-3': -19, 'impact-bass-1': -4, 'impact-bass-2': -1.7, 'key-press': -34, notification: -15.6, ping: -23.6, pop: -21.2, riser: -4, sparkle: -6.3, typing: -28.3, whoosh: -15.2, 'whoosh-short': -15.2, 'whoosh-cinematic': -9.5 };
// v: how loud the scene wants it, 0.3 is normal
export const quiet = (n, v = 0.3) => { if (LOUD[n] === undefined) throw new Error(`measure the effect ${n} first`); return +Math.min(1, 10 ** ((Math.min(-30, -34 + 20 * Math.log10(v / 0.3)) - LOUD[n]) / 20)).toFixed(3); };
