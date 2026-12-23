import { setTimeout as sleep } from "node:timers/promises";

async function supplier() {        // hangs today
  await sleep(4000);
  return "noodles";
}

console.log("Asking the supplier");
console.log("Got", await supplier());
