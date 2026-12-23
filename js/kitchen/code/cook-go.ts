const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

async function ramen(name: string) {
  console.log(`${name}: noodles in`);
  await sleep(3000);
  console.log(`${name}: served`);
}

const start = performance.now();
await Promise.all([ramen("Aiko"), ramen("Ben"), ramen("Chen")]);
console.log(`${((performance.now() - start) / 1000).toFixed(1)} seconds`);
