from pydantic import BaseModel, Field, ValidationError

class Order(BaseModel):
    dish: str
    bowls: int = Field(ge=1, le=20)

for text in ['{"dish": "ramen", "bowls": 2}',
             '{"dish": "ramen", "bowls": "2"}',
             '{"dish": "ramen", "bowls": "two"}',
             '{"bowls": 500}']:
    try:
        print("in: ", Order.model_validate_json(text))
    except ValidationError as error:
        for e in error.errors():
            print("out:", e["loc"][0], "-", e["msg"])
