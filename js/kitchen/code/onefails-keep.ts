import { setTimeout as sleep } from "node:timers/promises";

async function cook(name: string, seconds: number, signal?: AbortSignal) {
  await sleep(seconds * 1000, null, { signal });
  if (name === "Ben") throw new Error("Ben's pot has burnt");
  console.log(`${name} is ready`);
  return `${name}'s ramen`;
}

console.log("Three bowls on the fire");
const results = await Promise.allSettled([cook("Aiko", 0.5), cook("Ben", 1), cook("Chen", 1.5)]);
for (const r of results) {
  if (r.status === "fulfilled") console.log("Serve:", r.value);
  else console.log("Problem:", r.reason.message);
}
