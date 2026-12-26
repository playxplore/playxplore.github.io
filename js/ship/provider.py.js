// provider.py: stands in for the package of a company that offers a model. The answers are recorded (data/ship-model.json), and they come back as fast as the real ones did.
// mood: what happens to the next calls: "ok", "slow", "gone", "breaks" (in the middle of a stream), or a status such as 429. The last one stays. { large: [...], small: [...] }: one list for each model
export const PROVIDER = String.raw`
"""Talks to a language model. In here, it plays back recorded answers."""
import asyncio, time

RECORDED, MOOD, CALLS = {}, {}, []

class ProviderError(Exception):
    def __init__(self, status, text): super().__init__(text); self.status = status

class Answer:
    def __init__(self, text, model, input_tokens, output_tokens): self.text, self.model, self.input_tokens, self.output_tokens = text, model, input_tokens, output_tokens

SAYS = {400: "The request isn't right", 401: "This API key isn't valid", 429: "Too many requests", 500: "Internal error", 503: "Overloaded, try again later"}
OTHER = "I only have recorded answers here. Please ask one of the questions below the address bar."

def _find(messages):
    asked = next((m["content"] for m in reversed(messages) if m["role"] == "user"), ""); r = RECORDED.get(asked.strip())
    knows = (r or {}).get("knows", []); more = next((k for k in (knows if isinstance(knows, list) else [knows]) if any(k["word"] in m["content"] for m in messages[:-1])), None)
    if more: r = more      # with the history or another passage, the model knows more
    elif r and "from" in r and messages[0]["role"] == "system" and not any(r["from"] in m["content"] for m in messages[:-1]): r = RECORDED["What's the capital of France?"]      # the passage is about something else
    if r: return r["parts"], r["in"], r["out"]
    words = OTHER.split(" "); return [[400 + 60 * i, w + " "] for i, w in enumerate(words)], sum(len(m["content"]) for m in messages) // 4 + 8, len(words)

class Client:
    def __init__(self, api_key="test-key", base_url=None): self.api_key = api_key
    async def _begin(self, model):
        call = {"model": model, "at": time.perf_counter(), "is": "open"}; CALLS.append(call); moods = MOOD.get(model, MOOD.get("all", [])); mood = moods.pop(0) if len(moods) > 1 else moods[0] if moods else "ok"
        try:
            if mood == "slow": await asyncio.sleep(60); raise ProviderError(504, "504 No answer from the model")
            if mood == "gone": await asyncio.sleep(0.1); raise ConnectionError("The provider can't be reached")
            if isinstance(mood, int): await asyncio.sleep(0.2); raise ProviderError(mood, f"{mood} {SAYS.get(mood, 'Error')}")
        except BaseException as e: call["is"] = getattr(e, "status", None) or type(e).__name__; call["ms"] = round((time.perf_counter() - call["at"]) * 1000); raise
        return call
    async def stream(self, messages, model="large", max_tokens=1000):
        breaks = "breaks" in (MOOD.get(model) or MOOD.get("all") or [])[:1]; call = await self._begin(model); parts, _, out = _find(messages); began = time.perf_counter(); n = 0
        try:
            for ms, text in parts[:max_tokens]:
                await asyncio.sleep(max(0, ms / 1000 * (0.5 if model == "small" else 1) - (time.perf_counter() - began))); n += 1; yield text
                if breaks and n == 6: raise ProviderError(500, "500 The connection broke in the middle")
            call["is"] = "done"
        finally:
            call["tokens"] = n; call["ms"] = round((time.perf_counter() - call["at"]) * 1000)
            if call["is"] != "done": call["is"] = "stopped"
            print(f"provider: {n} of {len(parts)} tokens written" + ("" if call["is"] == "done" else ", then stopped"))
    async def chat(self, messages, model="large", max_tokens=1000):
        call = await self._begin(model); parts, inn, out = _find(messages); parts = parts[:max_tokens]
        try: await asyncio.sleep(parts[-1][0] / 1000 * (0.5 if model == "small" else 1)); call["is"] = "done"
        finally:
            if call["is"] != "done": call["is"] = "stopped"
            call["ms"] = round((time.perf_counter() - call["at"]) * 1000)
        call["tokens"] = len(parts); return Answer("".join(t for _, t in parts), model, inn, len(parts))
`;
