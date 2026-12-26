"""A small price model for used bikes. It learns from your table, and then it's tested on 400 bikes that it has never seen."""
import numpy as np
import pandas as pd

unseen = pd.read_csv("unseen.csv")

def numbers(bikes):
    """The columns that the model calculates with: age, kilometres, and one column for each type"""
    kinds = [(bikes["type"] == kind).astype(float) for kind in ("touring", "race", "e-bike")]
    return np.column_stack([np.ones(len(bikes)), 2026 - bikes["year"], bikes["km"] / 1000, *kinds])

def average_error(bikes):
    """How many euros the model is off, on average"""
    if bikes["km"].isna().any():
        raise ValueError("Input contains NaN. This model can't calculate with missing values.")
    weights, *_ = np.linalg.lstsq(numbers(bikes), np.log(bikes["price_eur"].to_numpy(float)), rcond=None)
    guess = np.exp(numbers(unseen) @ weights)
    return round(float((guess - unseen["price_eur"]).abs().mean()), 1)
