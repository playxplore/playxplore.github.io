import asyncio, json

class Busy(Exception):
    pass

calls = {}

async def ai(guest, messages):             # Ben's order needs a hint, Emil's never gets better
    await asyncio.sleep(0.2)
    bowls = 2
    if guest == "Emil" or guest == "Ben" and "valid integer" not in " ".join(messages):
        bowls = "two"
    return json.dumps({"dish": "ramen", "bowls": bowls})

async def cook(guest, order):              # Chen comes at a bad moment, Dana's pot never boils
    calls[guest] = calls.get(guest, 0) + 1
    if guest == "Chen" and calls[guest] == 1:
        raise Busy
    await asyncio.sleep(60 if guest == "Dana" else 0.4)
    return f"{order.bowls} x {order.dish}"
