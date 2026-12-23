const sleep = (s: number) => new Promise((done) => setTimeout(done, s * 1000));

async function* ai() {                 // stands in for a real AI
  for (const word of "Put the noodles in, wait three minutes, serve hot.".split(" ")) {
    await sleep(0.4);
    yield word;
  }
}

console.log("(thinking)");
const answer: string[] = [];
for await (const word of ai()) answer.push(word);
console.log(answer.join(" "));
