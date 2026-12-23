function shift() {
  console.log("1 open");
  try {
    console.log("2 cook");
    throw new Error("burnt!");
    console.log("3 serve");
  } catch {
    console.log("4 say sorry");
  } finally {
    console.log("5 close");
  }
  console.log("6 go home");
}

shift();
