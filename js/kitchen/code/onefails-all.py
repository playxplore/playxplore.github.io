import asyncio

async def cook(name, seconds):
    await asyncio.sleep(seconds)
    if name == "Ben":
        raise ValueError("Ben's pot has burnt")
    print(f"{name} is ready")
    return f"{name}'s ramen"

async def main():
    print("Three bowls on the fire")
    try:
        bowls = await asyncio.gather(cook("Aiko", 0.5), cook("Ben", 1), cook("Chen", 1.5))
        print("Serve:", bowls)
    except ValueError as error:
        print("Nothing to serve:", error)
    await asyncio.sleep(1)

asyncio.run(main())
