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
const waiting = [...Array(9).keys()];
async function runner() {              // takes one order after the other
  while (waiting.length) console.log(await supplier(waiting.shift()!));
}
await Promise.all([runner(), runner(), runner()]);
console.log(`${((performance.now() - start) / 1000).toFixed(1)} seconds`);
