"""Asks real models everything the RAG course needs, and saves the answers in data/rag.json.

    pip install onnxruntime tokenizers numpy
    ollama pull llama3.1            (4.9 GB, from ollama.com)
    python tools/make_rag.py

The handbook (tools/handbook.json) is made up by us. The answers are not: Llama 3.1 8B (4-bit, temperature 0) writes them, once
from memory and once for every page. all-MiniLM-L6-v2 turns questions and pages into 384 numbers each, to compare their meaning.
"""
import json, urllib.request
from pathlib import Path
import numpy as np, onnxruntime as ort
from tokenizers import Tokenizer

ROOT = Path(__file__).resolve().parent.parent
BOOK = json.loads((ROOT / 'tools/handbook.json').read_text(encoding='utf8')); PAGES, ASKS = BOOK['pages'], BOOK['questions']
MODEL, SMALL = 'llama3.1:latest', 'Xenova/all-MiniLM-L6-v2'
ALONE = 'You are a helpful assistant. Answer in one or two short sentences.'
OPEN = 'Answer the question in one or two short sentences. Use only the page you are given. If the page does not answer the question, say so.'


def ask(system, user):
    body = {'model': MODEL, 'stream': False, 'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': user}], 'options': {'temperature': 0, 'seed': 1, 'num_predict': 90}}
    r = urllib.request.Request('http://localhost:11434/api/chat', json.dumps(body).encode(), {'Content-Type': 'application/json'})
    return ' '.join(json.load(urllib.request.urlopen(r, timeout=120))['message']['content'].split())


def meaning():
    """A function that turns a text into 384 numbers of length 1. Uses the copy in the Hugging Face cache, never downloads."""
    from huggingface_hub import snapshot_download
    d = Path(snapshot_download(SMALL, local_files_only=True)); tok = Tokenizer.from_file(str(d / 'tokenizer.json')); tok.no_padding(); net = ort.InferenceSession(str(d / 'onnx/model_quantized.onnx'))
    def f(text):
        ids = np.array([tok.encode(text).ids], dtype=np.int64); feed = {'input_ids': ids, 'attention_mask': np.ones_like(ids), 'token_type_ids': np.zeros_like(ids)}
        out = net.run(None, {i.name: feed[i.name] for i in net.get_inputs()})[0][0].mean(0); return out / np.linalg.norm(out)
    return f


if __name__ == '__main__':
    vec = meaning(); P = [vec(f"{p['title']}. {p['text']}") for p in PAGES]; rows = []
    for a in ASKS:
        q = vec(a['q']); near = [round(float(q @ v), 3) for v in P]
        alone = ask(ALONE, a['q'])
        with_page = {p['id']: ask(OPEN, f"From the handbook of {BOOK['island']}\nPage: {p['title']}\n{p['text']}\n\nQuestion: {a['q']}") for p in PAGES}
        rows.append({k: a[k] for k in ('id', 'q', 'page', 'truth', 'proof')} | {'alone': alone, 'with': with_page, 'near': near})
        best = [PAGES[i]['id'] for i in np.argsort(near)[::-1][:3]]; print(f"\n{a['q']}\n  alone: {alone}\n  nearest pages: {best}, needed: {a['page']}"); [print(f"  {k}{' <== the right page' if k == a['page'] else ''}: {v}") for k, v in with_page.items()]
    out = {'model': 'Llama 3.1 8B', 'small': 'all-MiniLM-L6-v2', 'island': BOOK['island'], 'pages': PAGES, 'asks': rows}
    (ROOT / 'data/rag.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
