const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));

async function dish(name: string, seconds: number) {
  await sleep(seconds);
  return name;
}

const start = performance.now();
const ramen = await dish("ramen", 3);
const egg = await dish("egg", 1);
const tea = await dish("tea", 2);
console.log([ramen, egg, tea]);
console.log(`${((performance.now() - start) / 1000).toFixed(1)} seconds`);
