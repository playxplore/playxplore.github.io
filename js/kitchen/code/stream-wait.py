import asyncio

async def ai():                    # stands in for a real AI
    for word in "Put the noodles in, wait three minutes, serve hot.".split():
        await asyncio.sleep(0.4)
        yield word

async def main():
    print("(thinking)")
    answer = [word async for word in ai()]
    print(" ".join(answer))

asyncio.run(main())
