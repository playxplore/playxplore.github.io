def cook():
    print("cooking")
    raise ValueError("burnt!")

print("gas on")
cook()
print("gas off")
