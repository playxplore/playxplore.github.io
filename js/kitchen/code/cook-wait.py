import time

def ramen(name):
    print(f"{name}: noodles in")
    time.sleep(3)  # stand and wait
    print(f"{name}: served")

start = time.perf_counter()
for name in "Aiko", "Ben", "Chen":
    ramen(name)
print(f"{time.perf_counter() - start:.1f} seconds")
