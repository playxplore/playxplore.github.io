import asyncio, time
busy = 0

async def supplier(n):             # a supplier who takes 3 orders at a time
    global busy
    if busy == 3:
        raise RuntimeError("429 Too Many Requests")
    busy += 1
    await asyncio.sleep(1)
    busy -= 1
    return "ok"

async def order(n, gate):
    async with gate:
        return await supplier(n)

async def main():
    gate = asyncio.Semaphore(3)
    orders = [order(n, gate) for n in range(9)]
    for r in await asyncio.gather(*orders, return_exceptions=True):
        print(r)

start = time.perf_counter()
asyncio.run(main())
print(f"{time.perf_counter() - start:.1f} seconds")
