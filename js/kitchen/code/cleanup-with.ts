function withGas(work: () => void) {
  console.log("gas on");
  try {
    work();                        // here the cook does the work
  } finally {
    console.log("gas off");
  }
}

function cook() {
  console.log("cooking");
  throw new Error("burnt!");
}

withGas(cook);
