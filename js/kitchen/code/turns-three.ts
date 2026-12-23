const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));

async function guest(name: string, seconds: number) {
  console.log(`${name}: noodles in`);
  await sleep(seconds);
  console.log(`${name}: served`);
}

async function main() {
  await Promise.all([guest("Aiko", 3), guest("Ben", 1), guest("Chen", 2)]);
  console.log("closing time");
}

main();
