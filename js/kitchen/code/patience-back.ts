import { setTimeout as sleep } from "node:timers/promises";

const start = performance.now();

async function supplier() {        // the shop opens after 2 seconds
  if (performance.now() - start < 2000) throw new Error("nobody there");
  return "noodles";
}

async function main() {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      console.log("Got", await supplier());
      return;
    } catch (error) {
      console.log(`Try ${attempt}: ${(error as Error).message}`);
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
  console.log("Giving up");
}

await main();
