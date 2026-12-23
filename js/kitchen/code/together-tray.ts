const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));

async function dish(name: string, seconds: number) {
  await sleep(seconds);
  return name;
}

const start = performance.now();
const tray = await Promise.all([
  dish("ramen", 3), dish("egg", 1), dish("tea", 2)]);
console.log(tray);
console.log(`${((performance.now() - start) / 1000).toFixed(1)} seconds`);
