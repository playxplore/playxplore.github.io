async function opened(thing: string, work: () => Promise<void>) {
  console.log(`${thing} on`);
  try {
    await work();
  } finally {
    console.log(`${thing} off`);
  }
}

await opened("light", () =>
  opened("gas", () =>
    opened("water", async () => {
      console.log("cooking");
    })));
console.log("good night");
