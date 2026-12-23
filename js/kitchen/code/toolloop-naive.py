def ai(messages):                  # stands in for a real AI
    said = messages[-1]
    if said == "What does Ben pay?":
        return {"tool": "find_order", "name": "Ben"}
    if said == "2 x ramen":
        return {"tool": "price", "name": "Ramen"}
    if "not on the menu" in said:
        return {"tool": "price", "name": "ramen"}
    if said == "9":
        return {"answer": "Ben pays 18."}

menu = {"ramen": 9, "udon": 8}

def find_order(name):
    return "2 x ramen"

def price(name):
    if name not in menu:
        raise ValueError(f"{name} is not on the menu. There is: {', '.join(menu)}")
    return str(menu[name])

tools = {"find_order": find_order, "price": price}
messages = ["What does Ben pay?"]
while True:
    reply = ai(messages)
    if "answer" in reply:
        print(reply["answer"])
        break
    print("AI wants:", reply)
    messages.append(tools[reply["tool"]](reply["name"]))
