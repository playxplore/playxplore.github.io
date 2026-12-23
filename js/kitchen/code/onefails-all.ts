import { setTimeout as sleep } from "node:timers/promises";

async function cook(name: string, seconds: number, signal?: AbortSignal) {
  await sleep(seconds * 1000, null, { signal });
  if (name === "Ben") throw new Error("Ben's pot has burnt");
  console.log(`${name} is ready`);
  return `${name}'s ramen`;
}

console.log("Three bowls on the fire");
try {
  const bowls = await Promise.all([cook("Aiko", 0.5), cook("Ben", 1), cook("Chen", 1.5)]);
  console.log("Serve:", bowls);
} catch (error) {
  console.log("Nothing to serve:", (error as Error).message);
}
await sleep(1000);
