import json

def read_menu(text):
    return json.loads(text)

def open_shop():
    try:
        return read_menu('{"ramen": 9, "udon"')
    except ValueError as error:
        raise RuntimeError("the shop can't open") from error

open_shop()
