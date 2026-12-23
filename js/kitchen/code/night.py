import asyncio
from contextlib import asynccontextmanager
from pydantic import BaseModel, Field, ValidationError
from stand_ins import ai, cook, Busy       # a made-up AI and kitchen, full of trouble

class Order(BaseModel):                    # 21:00 check what comes in
    dish: str
    bowls: int = Field(ge=1, le=20)

gate = asyncio.Semaphore(3)                # 20:00 at most three at once
taps = 0

@asynccontextmanager
async def tap():
    global taps
    taps += 1
    try:
        yield
    finally:                               # 22:00 close it, whatever happens
        taps -= 1

async def serve(guest):
    messages = [f"What would {guest} like?"]
    for step in range(4):                  # 23:30 only so many rounds
        answer = await ai(guest, messages)         # 19:00 never block the cook
        try:
            order = Order.model_validate_json(answer)
            break
        except ValidationError as error:   # 21:00 say what was wrong
            messages.append(error.errors()[0]["msg"])
    else:
        raise RuntimeError("no usable order after 4 rounds")
    for pause in (0.3, 0.6, 1.2):
        try:
            async with gate, tap(), asyncio.timeout(1):    # 23:30 only so long
                return await cook(guest, order)
        except Busy:
            await asyncio.sleep(pause)     # 20:00 wait longer each time
    raise RuntimeError("the kitchen stays busy")

async def main():
    guests = ["Aiko", "Ben", "Chen", "Dana", "Emil", "Fay"]
    results = await asyncio.gather(*map(serve, guests), return_exceptions=True)    # 18:00 all together
    for guest, result in zip(guests, results):
        if isinstance(result, Exception):  # 23:00 never hide an error
            print(f"{guest}: sorry! {result!r}")
        else:
            print(f"{guest}: {result}")
    print("Taps still open:", taps)

asyncio.run(main())
