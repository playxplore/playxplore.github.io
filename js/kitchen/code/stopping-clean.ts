import { setTimeout as sleep } from "node:timers/promises";

async function cook(name: string, signal: AbortSignal) {
  console.log(`${name}: gas on`);
  try {
    await sleep(2000, null, { signal });
    console.log(`${name}: served`);
  } finally {
    console.log(`${name}: gas off`);
  }
}

const stop = new AbortController();
const order = cook("Ramen", stop.signal);
await sleep(1000);
console.log("Guest: sorry, I have to go!");
stop.abort();
try {
  await order;
} catch {
  console.log("Order cancelled");
}
await sleep(2000);
console.log("Closing time");
