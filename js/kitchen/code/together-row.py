import asyncio, time

async def dish(name, seconds):
    await asyncio.sleep(seconds)
    return name

async def main():
    ramen = await dish("ramen", 3)
    egg = await dish("egg", 1)
    tea = await dish("tea", 2)
    print([ramen, egg, tea])

start = time.perf_counter()
asyncio.run(main())
print(f"{time.perf_counter() - start:.1f} seconds")
