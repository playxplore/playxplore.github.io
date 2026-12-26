// embeddings.py: recorded embeddings of the model mxbai-embed-large, for the documents and questions of this course (data/ship-vectors.json)
const got = fetch(new URL('../../../data/ship-vectors.json', import.meta.url)).then((r) => r.json());
export const vectors = got;
export const embeddings = got.then((d) => `"""Turns texts into vectors. In here, it plays back recorded ones."""
import json
_D = json.loads(${JSON.stringify(JSON.stringify(d))})
DOCUMENTS = _D["docs"]

def embed(text):
    v = _D["questions"].get(text) or _D["texts"].get(text) or _D["same"].get(text)
    if v is None: raise ValueError("Here, only the questions below the address bar have an embedding")
    return json.dumps(v)

def near(a, b): return round(sum(x * y for x, y in zip(json.loads(a), json.loads(b))) / 1e6, 2)
`);
