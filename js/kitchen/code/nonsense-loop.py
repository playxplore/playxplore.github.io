from pydantic import BaseModel, Field, ValidationError

class Order(BaseModel):
    dish: str
    bowls: int = Field(ge=1, le=20)

def ai(messages):                  # stands in for a real AI
    said = " ".join(messages)
    if "Invalid JSON" not in said:
        return 'Sure! {"dish": "ramen", "bowls": "two"}'
    if "valid integer" not in said:
        return '{"dish": "ramen", "bowls": "two"}'
    return '{"dish": "ramen", "bowls": 2}'

messages = ["Two bowls of ramen, please. Answer as JSON."]
for attempt in range(1, 4):
    answer = ai(messages)
    print(f"{attempt}. {answer}")
    try:
        print("Got it:", Order.model_validate_json(answer))
        break
    except ValidationError as error:
        problem = error.errors()[0]["msg"]
        print("  ", problem)
        messages += [answer, f"That didn't fit: {problem}. Try again."]
else:
    raise RuntimeError("no usable answer after 3 tries")
