import asyncio

async def cook(name):
    print(f"{name}: gas on")
    try:
        await asyncio.sleep(2)
        print(f"{name}: served")
    finally:
        print(f"{name}: gas off")

async def main():
    task = asyncio.create_task(cook("Ramen"))
    await asyncio.sleep(1)
    print("Guest: sorry, I have to go!")
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        print("Order cancelled")
    await asyncio.sleep(2)
    print("Closing time")

asyncio.run(main())
