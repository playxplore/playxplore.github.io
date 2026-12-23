import asyncio

async def cook(name, seconds):
    await asyncio.sleep(seconds)
    if name == "Ben":
        raise ValueError("Ben's pot has burnt")
    print(f"{name} is ready")
    return f"{name}'s ramen"

async def main():
    print("Three bowls on the fire")
    results = await asyncio.gather(
        cook("Aiko", 0.5), cook("Ben", 1), cook("Chen", 1.5), return_exceptions=True)
    for r in results:
        print("Problem:" if isinstance(r, Exception) else "Serve:", r)

asyncio.run(main())
