import asyncio

async def boil(name, seconds):
    print(f"{name} in")
    await asyncio.sleep(seconds)
    print(f"{name} out")

async def main():
    soup = asyncio.create_task(boil("soup", 2))
    print("cut onions")
    await boil("egg", 1)
    await soup
    print("serve")

asyncio.run(main())
