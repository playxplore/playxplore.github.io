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
        async with asyncio.TaskGroup() as group:
            for name, seconds in [("Aiko", 0.5), ("Ben", 1), ("Chen", 1.5)]:
                group.create_task(cook(name, seconds))
    except* ValueError as problems:
        print("All stopped:", problems.exceptions[0])
    await asyncio.sleep(1)

asyncio.run(main())
