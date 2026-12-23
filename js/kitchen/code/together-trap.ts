const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));

async function dish(name: string, seconds: number) {
  await sleep(seconds);
  return name;
}

const start = performance.now();
const tray: string[] = [];
for (const [name, s] of [["ramen", 3], ["egg", 1], ["tea", 2]] as const) {
  tray.push(await Promise.resolve(dish(name, s)));
}
console.log(tray);
console.log(`${((performance.now() - start) / 1000).toFixed(1)} seconds`);
