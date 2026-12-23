import asyncio

async def boil(name, seconds):
    print(f"{name} in")
    await asyncio.sleep(seconds)
    print(f"{name} out")

async def main():
    print("open")
    await asyncio.gather(boil("egg", 2), boil("noodles", 1))
    print("closed")

asyncio.run(main())
