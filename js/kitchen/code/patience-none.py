import asyncio

async def supplier():              # hangs today
    await asyncio.sleep(4)
    return "noodles"

async def main():
    print("Asking the supplier")
    print("Got", await supplier())

asyncio.run(main())
