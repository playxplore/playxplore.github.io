import asyncio

async def ramen():
    await asyncio.sleep(1)
    return "a bowl of ramen"

async def main():
    bowl = ramen()               # something is missing here
    print("Here you are:", bowl)

asyncio.run(main())
