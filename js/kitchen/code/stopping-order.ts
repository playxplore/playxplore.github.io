import { setTimeout as sleep } from "node:timers/promises";

async function cook(name: string, seconds: number, signal?: AbortSignal) {
  console.log(`${name}: on`);
  try {
    await sleep(seconds * 1000, null, { signal });
    console.log(`${name}: served`);
  } finally {
    console.log(`${name}: off`);
  }
}

const stop = new AbortController();
const udon = cook("Udon", 1);
const ramen = cook("Ramen", 3, stop.signal);
await udon;
stop.abort();
try {
  await ramen;
} catch {
  console.log("Ramen: cancelled");
}
