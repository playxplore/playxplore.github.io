from contextlib import contextmanager

@contextmanager
def gas():
    print("gas on")
    try:
        yield                      # here the cook does the work
    finally:
        print("gas off")

def cook():
    print("cooking")
    raise ValueError("burnt!")

with gas():
    cook()
