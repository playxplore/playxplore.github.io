const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));
let busy = 0;

async function supplier(n: number) {   // takes 3 orders at a time
  if (busy === 3) throw new Error("429 Too Many Requests");
  busy++;
  await sleep(1);
  busy--;
  return "ok";
}

const start = performance.now();
const orders = [...Array(9).keys()].map((n) => supplier(n));
for (const r of await Promise.allSettled(orders))
  console.log(r.status === "fulfilled" ? r.value : r.reason.message);
console.log(`${((performance.now() - start) / 1000).toFixed(1)} seconds`);
