const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));

async function clock() {
  for (let i = 0; i < 7; i++) {
    console.log("tick");
    await sleep(0.5);
  }
}

async function soup() {
  await sleep(0.7);
  console.log("soup: on");
  const end = Date.now() + 2000;
  while (Date.now() < end) {}
  console.log("soup: done");
}

await Promise.all([clock(), soup()]);
