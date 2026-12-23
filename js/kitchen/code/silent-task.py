import asyncio

async def save(order):
    await asyncio.sleep(0.5)
    raise OSError("the disk is full")

async def main():
    asyncio.create_task(save("ramen"))
    print("Thank you! Your order is saved.")
    await asyncio.sleep(1)
    print("Good night.")

asyncio.run(main())
