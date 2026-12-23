const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));

async function ramen() {
  await sleep(1);
  return "a bowl of ramen";
}

const bowl = ramen();            // something is missing here
console.log("Here you are:", bowl);
