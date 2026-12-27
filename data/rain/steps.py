"""The cleaning steps of the course, one function each. The levels of part 3 explain what's in them."""
import pandas as pd

CITIES = {"lisboa": "Lisbon", "lisbn": "Lisbon", "kraków": "Krakow", "cracow": "Krakow", "gent": "Ghent", "oporto": "Porto", "leipzg": "Leipzig", "torino": "Turin", "århus": "Aarhus"}
TYPES = {"city bike": "city", "citybike": "city", "trekking": "touring", "road bike": "race", "ebike": "e-bike"}

def number(text):
    """'1.550,00 €', '£1,290' and '605 €' become 1550.0, 1500.0 and 605.0. Whatever isn't a price becomes a gap"""
    text = str(text).strip()
    pounds = text.startswith("£")
    text = text.strip("£€ ")
    text = text.replace(",", "") if pounds else text.replace(".", "").replace(",", ".")
    value = pd.to_numeric(text, errors="coerce")
    return round(value / 0.86, 2) if pounds else value

def distance(text):
    """'8.230' is written by the app, '8,571 mi' by the shop. Both become kilometres"""
    if pd.isna(text):
        return None
    text = str(text)
    miles = text.endswith("mi")
    value = float(text.replace(" mi", "").replace(",", "").replace(".", ""))
    return round(value * 1.609) if miles else value

def read_prices(t):
    return t.assign(price_eur=t["price"].map(number))

def read_km(t):
    return t.assign(km=t["km"].map(distance).astype(float))

def one_spelling(t):
    city = t["city"].str.strip().str.lower()
    kind = t["type"].str.strip().str.lower()
    return t.assign(city=city.replace(CITIES).str.title(), type=kind.replace(TYPES))

def drop_strange_prices(t):
    return t[t["price_eur"].between(30, 9000)]

def drop_doubles(t):
    """Same type, city and year, and nearly the same price"""
    near = (t["price_eur"] / 10).round() if "price_eur" in t else t["price"]
    return t[~t.assign(near=near).duplicated(["type", "city", "year", "near"])]

def fill_km(t):
    usual = t.groupby("type")["km"].transform("median")
    return t.assign(km=t["km"].fillna(usual))
