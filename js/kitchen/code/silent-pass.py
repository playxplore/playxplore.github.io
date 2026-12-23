menu = {"ramen": 9, "udon": 8}

def price(dish):
    return menu[dish]

total = 0
for dish in ["ramen", "gyoza", "udon"]:
    try:
        total += price(dish)
    except Exception:
        pass
print("To pay:", total)
