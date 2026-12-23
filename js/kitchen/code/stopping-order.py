import asyncio

async def cook(name, seconds):
    print(f"{name}: on")
    try:
        await asyncio.sleep(seconds)
        print(f"{name}: served")
    finally:
        print(f"{name}: off")

async def main():
    udon = asyncio.create_task(cook("Udon", 1))
    ramen = asyncio.create_task(cook("Ramen", 3))
    await udon
    ramen.cancel()
    try:
        await ramen
    except asyncio.CancelledError:
        print("Ramen: cancelled")

asyncio.run(main())
