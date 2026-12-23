// Sounds for the 3D games: effects and, if you want them, a voice from a folder and a quiet hum, made with Tone.js.
// Nothing loads or plays until sound is on. sfx() gives { play(name, strength), say(name), hush(), free() }.
import { sound } from './sound.js';

// wood: marimba, wood blocks and an accordion instead of bells and metal (the RAG course)
export function sfx({ voices = '', hum = false, wood = false } = {}) {
  let T = null, kit = null, building = null, gone = false, voice = null, last = 0; const kept = {};
  const build = async () => {
    T = await sound.tone(); if (!T || gone) return;
    const out = new T.Limiter(-4).toDestination(), room = new T.Reverb({ decay: 2.4, wet: 0.28 }).connect(out), bus = new T.Gain(1).connect(room), sweep = new T.Filter(800, 'bandpass').connect(bus), low = new T.Filter(320, 'lowpass').connect(bus), bed = new T.Gain(0).connect(room), wah = new T.Filter(260, 'lowpass').connect(bed);
    kit = { out, room, bus, bed, sweep, low, wah,
      click: new T.MembraneSynth({ pitchDecay: 0.008, octaves: 3, envelope: { attack: 0.001, decay: 0.07, sustain: 0, release: 0.03 }, volume: -15 }).connect(bus),
      thud: new T.MembraneSynth({ pitchDecay: 0.06, octaves: 5, envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.4 }, volume: -7 }).connect(bus),
      clank: new T.MetalSynth({ envelope: { attack: 0.001, decay: 0.22, release: 0.1 }, harmonicity: 5.1, modulationIndex: 18, resonance: 2600, octaves: 1.1, volume: -27 }).connect(bus),
      air: new T.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.12, decay: 0.35, sustain: 0, release: 0.2 }, volume: -13 }).connect(sweep),
      spark: new T.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.035, sustain: 0, release: 0.02 }, volume: -25 }).connect(new T.Filter(3800, 'highpass').connect(bus)),
      buzz: new T.Synth({ oscillator: { type: 'sawtooth' }, envelope: { attack: 0.004, decay: 0.28, sustain: 0, release: 0.1 }, volume: -15 }).connect(low),
      bell: new T.PolySynth(T.FMSynth, { harmonicity: 3, modulationIndex: 5, envelope: { attack: 0.002, decay: 0.5, sustain: 0, release: 0.6 }, modulationEnvelope: { attack: 0.002, decay: 0.2, sustain: 0, release: 0.1 }, volume: -16 }).connect(bus),
      pad: new T.PolySynth(T.Synth, { oscillator: { type: 'fatsawtooth', count: 3, spread: 18 }, envelope: { attack: 0.5, decay: 0.4, sustain: 0.6, release: 2 }, volume: -24 }).connect(new T.Filter(1400, 'lowpass').connect(bus)),
      hums: [55, 82.4, 110.3].map((f, i) => new T.Oscillator({ frequency: f, type: i ? 'triangle' : 'sawtooth', volume: [-24, -27, -33][i] }).connect(wah).start()), slow: new T.LFO(0.07, 180, 420) };
    if (wood) { [kit.clank, kit.bell, kit.buzz, kit.pad].forEach((x) => x.dispose()); const ring = new T.PolySynth(T.Synth, { oscillator: { type: 'sine' }, envelope: { attack: 0.001, decay: 0.42, sustain: 0, release: 0.35 }, volume: -11 }).connect(bus), knock = new T.PolySynth(T.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.03 }, volume: -17 }).connect(bus);
      kit.ring = ring; kit.knock = knock; kit.bell = { triggerAttackRelease(n, d, t, v = 1) { const list = [].concat(n); ring.triggerAttackRelease(list, d, t, v); knock.triggerAttackRelease(list.map((x) => T.Frequency(x).transpose(19).toNote()), 0.03, t, v * 0.6); }, dispose() {} };
      kit.clank = new T.MembraneSynth({ pitchDecay: 0.004, octaves: 1.4, oscillator: { type: 'triangle' }, envelope: { attack: 0.001, decay: 0.09, sustain: 0, release: 0.04 }, volume: -13 }).connect(bus); kit.buzz = new T.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: 0.004, decay: 0.3, sustain: 0, release: 0.12 }, volume: -8 }).connect(bus); kit.pad = new T.PolySynth(T.Synth, { oscillator: { type: 'fatsquare', count: 2, spread: 9 }, envelope: { attack: 0.12, decay: 0.3, sustain: 0.55, release: 0.9 }, volume: -29 }).connect(new T.Filter(1900, 'lowpass').connect(bus)); }
    kit.slow.connect(wah.frequency).start(); if (hum) bed.gain.rampTo(1, 3);
  };
  const ready = async () => { if (!sound.on || gone) return false; try { await (building ||= build()); } catch (e) { building = null; console.warn('game sounds', e); } return !!kit && !gone && sound.on; };
  const NOTES = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6'], FX = {
    tap: (t) => kit.click.triggerAttackRelease('A4', 0.04, t),
    place: (t) => { kit.click.triggerAttackRelease('D3', 0.06, t); kit.clank.triggerAttackRelease('G5', 0.05, t + 0.01, 0.4); },
    hit: (t) => { kit.clank.triggerAttackRelease('C5', 0.08, t, 0.7); kit.bell.triggerAttackRelease(['E5', 'B5'], 0.2, t + 0.04, 0.8); },
    bad: (t) => { kit.buzz.triggerAttackRelease('E2', 0.16, t); kit.buzz.triggerAttackRelease('C2', 0.3, t + 0.19); },
    drop: (t) => { kit.thud.triggerAttackRelease('C1', 0.5, t); kit.clank.triggerAttackRelease('C4', 0.1, t + 0.01, 1); },
    whoosh: (t) => { kit.sweep.frequency.cancelScheduledValues(t); kit.sweep.frequency.setValueAtTime(300, t); kit.sweep.frequency.exponentialRampToValueAtTime(3400, t + 0.4); kit.air.triggerAttackRelease(0.35, t); },
    weld: (t) => { for (let i = 0; i < 26; i++) kit.spark.triggerAttackRelease(0.02, t + i * 0.062 + Math.random() * 0.03, 0.4 + Math.random() * 0.6); },
    done: (t) => { kit.thud.triggerAttackRelease('G1', 0.5, t); ['C4', 'E4', 'G4', 'C5'].forEach((n, i) => kit.bell.triggerAttackRelease(n, 0.4, t + i * 0.07)); },
    floor: (t, k = 0) => { kit.click.triggerAttackRelease('C3', 0.05, t); kit.bell.triggerAttackRelease(NOTES[Math.max(0, Math.min(11, Math.round(k) - 1))], 0.2, t + 0.01, 0.6); },
    power: (t) => { NOTES.forEach((n, i) => kit.bell.triggerAttackRelease(n, 0.3, t + i * 0.13, 0.7)); kit.pad.triggerAttackRelease(['C3', 'G3', 'E4'], 2.6, t); kit.thud.triggerAttackRelease('C1', 0.8, t + 1.75); },
    finale: (t) => { kit.thud.triggerAttackRelease('C1', 1, t); [['C3', 'G3', 'E4', 'C5'], ['F3', 'A3', 'F4', 'C5'], ['C3', 'G3', 'G4', 'E5']].forEach((c, i) => kit.pad.triggerAttackRelease(c, 1.5, t + i * 1.05)); ['E5', 'G5', 'C6', 'E6'].forEach((n, i) => kit.bell.triggerAttackRelease(n, 0.6, t + 2.2 + i * 0.12)); },
  };
  const hush = () => { if (!voice) return; voice.pause(); voice = null; if (kit) kit.bus.gain.rampTo(1, 0.4); };
  // the effects step back a little while the voice speaks
  const say = (name) => { hush(); if (!sound.on || gone) return; const v = voice = kept[name] ||= new Audio(new URL(`${voices}/${name}.mp3`, document.baseURI).href); v.currentTime = 0; v.onended = () => { if (voice === v) hush(); }; if (kit) kit.bus.gain.rampTo(0.45, 0.3); v.play().catch((e) => { if (e.name !== 'AbortError') console.warn('voice', name, e.message); }); };
  const off = sound.onChange((on) => { if (on) ready().then((ok) => { if (ok && hum) kit.bed.gain.rampTo(1, 1); }); else { hush(); if (kit) kit.bed.gain.rampTo(0, 0.2); } }); ready();
  return { hush, say, get talking() { return !!voice; }, async play(name, k) { if (!(await ready())) return; const t = Math.max(T.now(), last + 0.015); last = t; try { FX[name]?.(t, k); } catch (e) { console.warn('sound', name, e.message); } },
    free() { gone = true; off(); hush(); if (kit) { const all = kit; kit = null; all.bed.gain.rampTo(0, 0.3); all.bus.gain.rampTo(0, 0.4); setTimeout(() => Object.values(all).flat().forEach((x) => x.dispose()), 700); } } };
}
