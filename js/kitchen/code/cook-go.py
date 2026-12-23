import asyncio, time

async def ramen(name):
    print(f"{name}: noodles in")
    await asyncio.sleep(3)  # let others work
    print(f"{name}: served")

async def main():
    await asyncio.gather(ramen("Aiko"), ramen("Ben"), ramen("Chen"))

start = time.perf_counter()
asyncio.run(main())
print(f"{time.perf_counter() - start:.1f} seconds")
