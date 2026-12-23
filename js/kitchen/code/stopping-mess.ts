import { setTimeout as sleep } from "node:timers/promises";

async function cook(name: string, signal: AbortSignal) {
  console.log(`${name}: gas on`);
  await sleep(2000);
  console.log(`${name}: served`);
  console.log(`${name}: gas off`);
}

const stop = new AbortController();
const order = cook("Ramen", stop.signal);
await sleep(1000);
console.log("Guest: sorry, I have to go!");
stop.abort();
await sleep(2000);
console.log("Closing time");
