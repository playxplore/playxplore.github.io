const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));

async function boil(name: string, seconds: number) {
  console.log(`${name} in`);
  await sleep(seconds);
  console.log(`${name} out`);
}

const soup = boil("soup", 2);
console.log("cut onions");
await boil("egg", 1);
await soup;
console.log("serve");
