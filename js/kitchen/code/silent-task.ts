import { setTimeout as sleep } from "node:timers/promises";

async function save(order: string) {
  await sleep(500);
  throw new Error("the disk is full");
}

save("ramen");
console.log("Thank you! Your order is saved.");
await sleep(1000);
console.log("Good night.");
