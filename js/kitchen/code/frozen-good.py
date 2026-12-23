import asyncio, time

async def clock():
    for _ in range(7):
        print("tick")
        await asyncio.sleep(0.5)

async def soup():
    await asyncio.sleep(0.7)
    print("soup: on")
    await asyncio.to_thread(time.sleep, 2)
    print("soup: done")

async def main():
    await asyncio.gather(clock(), soup())

asyncio.run(main())
