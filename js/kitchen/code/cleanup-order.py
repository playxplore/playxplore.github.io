from contextlib import contextmanager

@contextmanager
def opened(thing):
    print(f"{thing} on")
    try:
        yield
    finally:
        print(f"{thing} off")

with opened("light"):
    with opened("gas"):
        with opened("water"):
            print("cooking")
print("good night")
