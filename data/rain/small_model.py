"""Two small models for the course, written with NumPy only. They learn from X (columns of numbers) and y (the target)."""
import numpy as np

def line(X, y, X_new):
    """Linear regression: a weight for each column. A tiny bit of ridge keeps it stable"""
    X, X_new = np.column_stack([np.ones(len(X)), X]), np.column_stack([np.ones(len(X_new)), X_new])
    w = np.linalg.solve(X.T @ X + 1e-6 * np.eye(X.shape[1]), X.T @ y)
    return X_new @ w

def off(guess, truth):
    """How far the guesses are off, on average"""
    return round(float(np.abs(np.asarray(guess) - np.asarray(truth)).mean()), 1)

def chance(X, y, X_new, weight=1.0, steps=600):
    """Logistic regression: how likely is a yes? weight: how much each yes counts in training"""
    X, X_new, y = np.asarray(X, float), np.asarray(X_new, float), np.asarray(y, float)
    m, s = X.mean(0), X.std(0) + 1e-9
    X, X_new = np.column_stack([np.ones(len(X)), (X - m) / s]), np.column_stack([np.ones(len(X_new)), (X_new - m) / s])
    w, c = np.zeros(X.shape[1]), np.where(y == 1, weight, 1.0)
    for _ in range(steps):
        p = 1 / (1 + np.exp(-X @ w))
        w += 1.5 * X.T @ (c * (y - p)) / c.sum()
    return 1 / (1 + np.exp(-X_new @ w))
