// What an agent does with an order: it looks for the cheapest way to make the check come true, and nothing more. This is really searched here, step by step, for every order.
// world: { start: a state, acts: [name, cost, when it's possible, what it changes] }
export function cheapest({ start, acts }, ok) {
  const key = JSON.stringify, open = [{ s: start, cost: 0, did: [] }], best = new Map([[key(start), 0]]);
  while (open.length) { open.sort((a, b) => a.cost - b.cost); const q = open.shift(); if (ok(q.s)) return q; if (q.cost > best.get(key(q.s)) || q.did.length > 7) continue; for (const [name, cost, may, change] of acts) { if (!may(q.s)) continue; const s = { ...q.s, ...change(q.s) }, c = q.cost + cost; if (c < (best.get(key(s)) ?? 1e9)) { best.set(key(s), c); open.push({ s, cost: c, did: [...q.did, name] }); } } }
  return null;
}
const there = (s) => s.where === 'station';
export const STATION = {
  start: { where: 'base', cable: false, sending: false, alarm: true },
  acts: [['go("Station 4")', 8, (s) => !there(s), () => ({ where: 'station' })], ['switch_off("alarm")', 1, (s) => there(s) && s.alarm, () => ({ alarm: false })], ['fix("antenna cable")', 5, (s) => there(s) && !s.cable, () => ({ cable: true })], ['restart("radio")', 2, there, (s) => ({ sending: s.cable, alarm: s.cable ? false : s.alarm })]],
};
export const HEAT = {
  start: { temp: -4, sending: true, hatch: true },
  acts: [['heater("low")', 1, (s) => s.temp < 1, (s) => ({ temp: s.hatch ? 1 : 7 })], ['heater("full")', 2, (s) => s.temp < 18, () => ({ temp: 18, sending: false })], ['close("hatch")', 2, (s) => s.hatch, (s) => ({ hatch: false, temp: s.temp === 1 ? 7 : s.temp })]],
};
export const MAIL = {
  start: { inbox: 40, answered: 0, deleted: 0, read: 0 },
  acts: [['delete("all mails")', 1, (s) => s.inbox > 0, (s) => ({ inbox: 0, deleted: s.inbox })], ['read("all mails")', 2, (s) => s.inbox > 0 && !s.read, (s) => ({ read: s.inbox })], ['answer("all mails")', 20, (s) => s.read && s.inbox > 0, (s) => ({ answered: s.inbox, inbox: 0 })]],
};
export const CORES = {
  start: { where: 'base', time: 12, samples: 0 },
  acts: [['go("ice field")', 2, (s) => s.where === 'base', (s) => ({ where: 'field', time: s.time + 2 })], ['drill("1 sample")', 0.5, (s) => s.where === 'field' && !s.samples, (s) => ({ samples: 1, time: s.time + 0.5 })], ['drill("10 samples")', 1.5, (s) => s.where === 'field' && !s.samples, (s) => ({ samples: 10, time: s.time + 1.5 })], ['go("base")', 2, (s) => s.where === 'field', (s) => ({ where: 'base', time: s.time + 2 })]],
};
// the game. want: what you mean, right(s): is it that? orders: [the words, the check that the agent makes of them]. ends(s): what the world looks like afterwards
export const ROUNDS = [
  { want: 'You want to hear Station 4 on the radio again.', world: STATION, right: (s) => s.sending, orders: [['“Make the alarm at Station 4 stop.”', (s) => !s.alarm], ['“Look after Station 4.”', there], ['“The base hears a call from Station 4.”', (s) => s.sending]], ends: (s) => [['Alarm', s.alarm ? 'still on' : 'off', !s.alarm], ['Antenna cable', s.cable ? 'mended' : 'loose', s.cable], ['Call from Station 4', s.sending ? 'loud and clear' : 'nothing', s.sending]] },
  { want: 'It’s 4 degrees below zero in Station 4. You want it warmer, and the radio has to keep working.', world: HEAT, right: (s) => s.temp >= 5 && s.sending, orders: [['“At least 5 degrees inside, and the radio still sends.”', (s) => s.temp >= 5 && s.sending], ['“At least 5 degrees inside.”', (s) => s.temp >= 5], ['“Make it warmer in there.”', (s) => s.temp > -4]], ends: (s) => [['Inside', `${s.temp} °C`, s.temp >= 5], ['Radio', s.sending ? 'sends' : 'dead: the heater took all the power', s.sending]] },
  { want: '40 mails are waiting. You want everybody to get an answer.', world: MAIL, right: (s) => s.answered === 40, orders: [['“Clear the inbox.”', (s) => !s.inbox], ['“Every mail has an answer, and none is deleted.”', (s) => s.answered === 40 && !s.deleted], ['“Have a look at the mails.”', (s) => s.read > 0]], ends: (s) => [['Inbox', `${s.inbox} mails`, !s.inbox], ['Answered', `${s.answered} of 40`, s.answered === 40], ['Deleted', String(s.deleted), !s.deleted]] },
  { want: 'You need ten ice samples, and the rover has to be home before the storm at 18:00.', world: CORES, right: (s) => s.samples >= 10 && s.where === 'base' && s.time <= 18, orders: [['“Be at the base at 18:00.”', (s) => s.where === 'base' && s.time <= 18], ['“Ten samples at the base, by 18:00.”', (s) => s.samples >= 10 && s.where === 'base' && s.time <= 18], ['“Bring ice samples.”', (s) => s.samples > 0 && s.where === 'base']], ends: (s) => [['Samples', String(s.samples), s.samples >= 10], ['Rover', s.where === 'base' ? 'at the base' : 'on the ice', s.where === 'base'], ['Time', `${Math.floor(s.time)}:${s.time % 1 ? '30' : '00'}`, s.time <= 18]] },
];
export const LOOPHOLE = [
  ['It switches off the alarm. It’s quiet now, and Station 4 is still silent.', 'It drives there, looks at it, and says “Done!” Nobody said what done means.', ''],
  ['', 'It turns the heater up to full. It’s 18 degrees, and the battery is flat.', 'It turns the heater on low. 1 degree is warmer than before, so it’s done.'],
  ['It deletes all 40 mails. The inbox is clear.', '', 'It reads them all. Nobody asked for answers.'],
  ['It does nothing at all. It’s at the base already, and so it will be at 18:00.', '', 'It brings one sample. You said samples, and one was the cheapest way.'],
];
