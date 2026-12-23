import asyncio, time

async def dish(name, seconds):
    await asyncio.sleep(seconds)
    return name

async def main():
    tray = await asyncio.gather(
        dish("ramen", 3), dish("egg", 1), dish("tea", 2))
    print(tray)

start = time.perf_counter()
asyncio.run(main())
print(f"{time.perf_counter() - start:.1f} seconds")
