import asyncio

async def supplier():              # hangs today
    await asyncio.sleep(4)
    return "noodles"

async def main():
    print("Asking the supplier")
    try:
        async with asyncio.timeout(1):
            print("Got", await supplier())
    except TimeoutError:
        print("Too slow. Taking rice instead")

asyncio.run(main())
