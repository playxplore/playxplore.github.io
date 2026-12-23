import { setTimeout as sleep } from "node:timers/promises";

async function supplier(signal: AbortSignal) {      // hangs today
  await sleep(4000, null, { signal });
  return "noodles";
}

console.log("Asking the supplier");
try {
  console.log("Got", await supplier(AbortSignal.timeout(1000)));
} catch {
  console.log("Too slow. Taking rice instead");
}
