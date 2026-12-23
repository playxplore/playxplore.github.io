import { z } from "zod";
import { ai, cook, Busy } from "./stand_ins.ts";      // a made-up AI and kitchen, full of trouble

const Order = z.object({                  // 21:00 check what comes in
  dish: z.string(),
  bowls: z.number().int().min(1).max(20),
});
const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));
let free = 3, taps = 0;                   // 20:00 at most three at once
const queue: (() => void)[] = [];

async function throughGate<T>(job: () => Promise<T>) {
  if (free === 0) await new Promise<void>((go) => queue.push(go));
  else free--;
  taps++;
  try {
    return await job();
  } finally {                             // 22:00 close it, whatever happens
    taps--;
    const next = queue.shift();
    if (next) next();
    else free++;
  }
}

async function getOrder(guest: string) {
  const messages = [`What would ${guest} like?`];
  for (let step = 0; step < 4; step++) {  // 23:30 only so many rounds
    const answer = await ai(guest, messages);      // 19:00 never block the cook
    const result = Order.safeParse(JSON.parse(answer));
    if (result.success) return result.data;
    messages.push(result.error.issues[0].message); // 21:00 say what was wrong
  }
  throw new Error("no usable order after 4 rounds");
}

async function serve(guest: string) {
  const order = await getOrder(guest);
  for (const pause of [0.3, 0.6, 1.2]) {
    try {                                 // 23:30 only so long
      return await throughGate(() => cook(guest, order, AbortSignal.timeout(1000)));
    } catch (error) {
      if (!(error instanceof Busy)) throw error;
      await sleep(pause);                 // 20:00 wait longer each time
    }
  }
  throw new Error("the kitchen stays busy");
}

const guests = ["Aiko", "Ben", "Chen", "Dana", "Emil", "Fay"];
const results = await Promise.allSettled(guests.map(serve));       // 18:00 all together
results.forEach((result, i) => {
  if (result.status === "rejected") console.log(`${guests[i]}: sorry! ${result.reason}`);    // 23:00 never hide an error
  else console.log(`${guests[i]}: ${result.value}`);
});
console.log("Taps still open:", taps);
