const menu: Record<string, number> = { ramen: 9, udon: 8 };

function price(dish: string) {
  if (!(dish in menu)) throw new Error(`no price for ${dish}`);
  return menu[dish];
}

let total = 0;
const missing: string[] = [];
for (const dish of ["ramen", "gyoza", "udon"]) {
  try {
    total += price(dish);
  } catch (error) {
    console.log("Problem:", (error as Error).message);
    missing.push(dish);
  }
}
console.log("To pay:", total);
if (missing.length) console.log("Not on the bill yet:", missing);
