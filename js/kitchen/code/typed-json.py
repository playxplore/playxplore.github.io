import json
from typing import TypedDict

class Order(TypedDict):
    dish: str
    bowls: int

order: Order = json.loads('{"dish": "ramen", "bowls": "2"}')
print(order["bowls"] * 9)
