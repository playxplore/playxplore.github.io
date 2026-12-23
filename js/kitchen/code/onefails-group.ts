import { setTimeout as sleep } from "node:timers/promises";

async function cook(name: string, seconds: number, signal?: AbortSignal) {
  await sleep(seconds * 1000, null, { signal });
  if (name === "Ben") throw new Error("Ben's pot has burnt");
  console.log(`${name} is ready`);
  return `${name}'s ramen`;
}

console.log("Three bowls on the fire");
const stop = new AbortController();
try {
  await Promise.all([cook("Aiko", 0.5, stop.signal), cook("Ben", 1, stop.signal), cook("Chen", 1.5, stop.signal)]);
} catch (error) {
  stop.abort();
  console.log("All stopped:", (error as Error).message);
}
await sleep(1000);
