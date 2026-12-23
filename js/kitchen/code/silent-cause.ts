function readMenu(text: string) {
  return JSON.parse(text);
}

function openShop() {
  try {
    return readMenu('{"ramen": 9, "udon"');
  } catch (error) {
    throw new Error("the shop can't open", { cause: error });
  }
}

openShop();
