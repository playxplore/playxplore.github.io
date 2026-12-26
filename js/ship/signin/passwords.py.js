// passwords.py: a slow hash with a salt (PBKDF2, written out in plain Python, because the fast version isn't part of Python in the browser)
export const PASSWORDS = String.raw`"""Turns passwords into slow hashes."""
import hashlib, hmac, secrets

def _pbkdf2(password, salt, rounds):
    key = password.encode().ljust(64, b"\0") if len(password.encode()) <= 64 else hashlib.sha256(password.encode()).digest().ljust(64, b"\0")
    inner, outer = hashlib.sha256(bytes(b ^ 0x36 for b in key)), hashlib.sha256(bytes(b ^ 0x5C for b in key))
    def step(m):
        a = inner.copy(); a.update(m); b = outer.copy(); b.update(a.digest()); return b.digest()
    u = step(salt + b"\0\0\0\1"); t = int.from_bytes(u)
    for _ in range(rounds - 1): u = step(u); t ^= int.from_bytes(u)
    return t.to_bytes(32)

def hash_password(password, rounds=20000):
    salt = secrets.token_bytes(8)
    return f"pbkdf2\${rounds}\${salt.hex()}\${_pbkdf2(password, salt, rounds).hex()}"

def verify(password, saved):
    try: _, rounds, salt, digest = saved.split("$")
    except ValueError: return False
    return hmac.compare_digest(_pbkdf2(password, bytes.fromhex(salt), int(rounds)).hex(), digest)
`.replace(/\\\$/g, '$');
