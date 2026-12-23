const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));

async function boil(name: string, seconds: number) {
  console.log(`${name} in`);
  await sleep(seconds);
  console.log(`${name} out`);
}

console.log("open");
await Promise.all([boil("egg", 2), boil("noodles", 1)]);
console.log("closed");
