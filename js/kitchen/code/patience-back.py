import asyncio, time

start = time.monotonic()

async def supplier():              # the shop opens after 2 seconds
    if time.monotonic() - start < 2:
        raise ConnectionError("nobody there")
    return "noodles"

async def main():
    for attempt in range(1, 5):
        try:
            print("Got", await supplier())
            return
        except ConnectionError as error:
            print(f"Try {attempt}: {error}")
            await asyncio.sleep(0.5 * 2 ** (attempt - 1))
    print("Giving up")

asyncio.run(main())
