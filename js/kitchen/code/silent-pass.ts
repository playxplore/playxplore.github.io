const menu: Record<string, number> = { ramen: 9, udon: 8 };

function price(dish: string) {
  if (!(dish in menu)) throw new Error(`no price for ${dish}`);
  return menu[dish];
}

let total = 0;
for (const dish of ["ramen", "gyoza", "udon"]) {
  try {
    total += price(dish);
  } catch {
  }
}
console.log("To pay:", total);
