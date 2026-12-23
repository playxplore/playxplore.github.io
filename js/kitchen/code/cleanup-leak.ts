function cook() {
  console.log("cooking");
  throw new Error("burnt!");
}

console.log("gas on");
cook();
console.log("gas off");
