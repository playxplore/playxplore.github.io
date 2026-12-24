// What the course "LangChain & LangGraph" uses of LangGraph, in one file. Packed with build.mjs
import { AsyncLocalStorageProviderSingleton } from '@langchain/core/singletons';
export { StateGraph, Annotation, START, END, MemorySaver, InMemoryStore, interrupt, Command, Send, GraphRecursionError } from '@langchain/langgraph/web';
// interrupt() asks which step is running. Node knows that by itself, browsers don't. Here it's remembered while a step starts, which is enough as long as interrupt() comes before the first await
let now; AsyncLocalStorageProviderSingleton.initializeGlobalInstance({ getStore: () => now, run(store, f, ...a) { const before = now; now = store; try { return f(...a); } finally { now = before; } }, enterWith(store) { now = store; } });
