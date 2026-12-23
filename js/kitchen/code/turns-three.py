import asyncio

async def guest(name, seconds):
    print(f"{name}: noodles in")
    await asyncio.sleep(seconds)
    print(f"{name}: served")

async def main():
    await asyncio.gather(guest("Aiko", 3), guest("Ben", 1), guest("Chen", 2))
    print("closing time")

asyncio.run(main())
