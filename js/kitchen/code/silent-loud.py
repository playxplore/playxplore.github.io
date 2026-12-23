menu = {"ramen": 9, "udon": 8}

def price(dish):
    return menu[dish]

total, missing = 0, []
for dish in ["ramen", "gyoza", "udon"]:
    try:
        total += price(dish)
    except KeyError as error:
        print("No price for", error)
        missing.append(dish)
print("To pay:", total)
if missing:
    print("Not on the bill yet:", missing)
