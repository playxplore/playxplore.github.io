// "How APIs and MCP work" in plain words and for an interview, without the railway. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['train', 'railway', 'station', 'signal', 'Mira', 'Norrholm', 'platform'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true, into: '.rw-intro',
  titles: ['What is it?', 'Why do we need it?', 'How does it work?'],
  api: {
    what: 'An **API** is an agreement: it says what one program may ask another one, and what comes back. The letters stand for **application programming interface**.',
    why: 'Programs can’t look at each other’s screens like people do. With an API, a weather app gets its data from a weather service, without knowing how that service works inside.',
    how: 'Your program (the **client**) sends a **request**. The other one (the **server**) sends back a **response**. The documentation of the API lists all requests that are allowed.',
    asked: [{ q: 'What is an API?', a: ['An API, an application programming interface, defines how one piece of software can use another: which operations exist, which inputs they need, and what they return. The caller doesn’t have to know the implementation.', 'On the web, this usually means HTTP requests with JSON data, for example a REST API. Because the interface stays stable, both sides can change their code independently.'], words: ['interface', 'client and server', 'HTTP', 'REST', 'contract'] }],
  },
  request: {
    what: 'An HTTP **request** has up to four parts: the **method** (what to do), the **URL** (where), the **headers** (extra information) and the **body** (the data).',
    why: 'Every web service works with these parts. If you can read a request, you can find most mistakes in a few minutes.',
    how: 'For example: `POST /messages` with the header `Content-Type: application/json` and a body such as `{"to": "Ana"}`. `GET` reads, `POST` creates, `PUT` replaces, `DELETE` removes.',
    asked: [{ q: 'What does an HTTP request consist of?', a: ['A method such as `GET` or `POST`, a URL with a path and optional query parameters, headers with metadata such as content type and authorization, and an optional body with the data. `GET` requests normally have no body. The parameters are in the URL.'], words: ['method', 'path', 'query parameter', 'header', 'body'] }],
  },
  response: {
    what: 'A **response** has a **status code**, headers, and usually a body with the data, mostly as **JSON**.',
    why: 'The status code tells your program at once whether it worked, and whose turn it is to do something: yours or the server’s.',
    how: '**2xx** means it worked. **4xx** means that something’s wrong with your request, for example 404: not found. **5xx** means that the server has a problem. JSON is text with names and values.',
    asked: [{ q: 'What do the status codes 200, 401, 403, 404, 429 and 500 mean?', a: ['200: success. 401: not authenticated, the key is missing or wrong. 403: authenticated, but not allowed. 404: this resource doesn’t exist. 429: too many requests, so wait and try again. 500: an error inside the server.', 'As a rule, 4xx errors are fixed by the client, 5xx errors by the server. Retrying makes sense for 429 and most 5xx, but not for other 4xx.'], words: ['status code', 'client error', 'server error', 'retry'] }],
  },
  keys: {
    what: 'An **API key** is a secret text that says who’s asking. **Permissions** say what this key is allowed to do.',
    why: 'Without a key, anybody could read your data or cause costs in your name. And whoever finds your key can do everything that the key allows.',
    how: 'The key travels in a header, for example `Authorization: Bearer …`. Keep it on the server, never in the code of a web page or in Git. Give each key only the rights it needs, and replace it if it gets out.',
    asked: [{ q: 'What’s the difference between authentication and authorization?', a: ['Authentication answers who you are, for example with an API key or a login. Authorization answers what you’re allowed to do. If authentication fails, the server returns 401. If I’m known but lack the permission, it returns 403. I follow the principle of least privilege: every key gets only the rights it really needs.'], words: ['401 vs 403', 'bearer token', 'least privilege', 'secret management'] }],
  },
  repeat: {
    what: 'A request is **idempotent** if sending it twice has the same effect as sending it once. Reading is harmless. Creating something usually isn’t.',
    why: 'Connections break. If no answer comes back, you don’t know whether the order went through. If you send it again, it may be there twice.',
    how: '`GET`, `PUT` and `DELETE` are meant to be idempotent, `POST` isn’t. For `POST`, many services accept an **idempotency key**: your own number for the order. If the same number comes again, it counts only once.',
    asked: [{ q: 'What does idempotent mean, and which HTTP methods are idempotent?', a: ['An operation is idempotent if repeating it doesn’t change the result any further. By definition, `GET`, `PUT` and `DELETE` are idempotent, and `POST` isn’t. That matters for retries: after a timeout I can safely repeat a `PUT`, but a repeated `POST` could create a second order. So I use an idempotency key there.'], words: ['retry', 'side effect', 'idempotency key'] }],
  },
  aitool: {
    what: 'An AI **tool** is a function that an AI may ask for. The AI writes a **tool call**, and your app runs it.',
    why: 'A language model only writes text. It doesn’t know tonight’s timetable, and it can’t send a message. With tools it can use real data and do real things.',
    how: 'You describe each tool with a name, a description and its inputs. The model chooses one and fills in the inputs. Your app calls the API and gives the result back to the model, which then answers.',
    asked: [{ q: 'How does a language model use an external API?', a: ['Not directly. The application describes the available functions to the model. The model returns a structured tool call with the name and the arguments. The application checks it, calls the API, and sends the result back as a message. The model uses it for the answer or calls another tool. This is called tool calling or function calling.'], words: ['tool calling', 'function calling', 'arguments', 'tool result'] }],
  },
  standard: {
    what: '**MCP**, the **Model Context Protocol**, is an open standard for connecting AI apps with tools and data.',
    why: 'Without a standard, every app needs its own connection to every tool: three apps and four tools make twelve. With MCP, each app and each tool is built once, and everything fits together.',
    how: 'Somebody builds an MCP **server** for a service, for example a calendar. Every AI app that speaks MCP can use it, without new code.',
    asked: [{ q: 'What is MCP, and which problem does it solve?', a: ['The Model Context Protocol is an open standard, introduced by Anthropic in 2024, for how AI applications connect to external tools and data. It turns an N times M integration problem into N plus M: every application implements the client once, and every service offers one server.', 'It doesn’t replace APIs. An MCP server usually calls an existing API inside and describes it in a way that a model can use.'], words: ['open standard', 'integration', 'N × M problem', 'MCP server'] }],
  },
  roles: {
    what: 'The **host** is the AI app that you use. A **client** is one connection inside it. A **server** is the program that offers the tools.',
    why: 'These three words appear in every documentation. If you mix them up, you won’t know where a problem is, or who’s allowed to see what.',
    how: 'The host starts one client for each server. A server can run on your own computer (**stdio**) or on the internet (**Streamable HTTP**). Only the host sees the whole conversation.',
    asked: [{ q: 'Explain host, client and server in MCP.', a: ['The host is the AI application, for example a chat app or an IDE. It manages the conversation, the model and the user’s consent. For every connected server, it creates one client that handles the protocol. The server exposes tools, resources and prompts.', 'Local servers usually communicate over stdio, remote ones over Streamable HTTP. A server doesn’t see the whole conversation, only what the client sends to it.'], words: ['host', 'client', 'server', 'stdio', 'Streamable HTTP'] }],
  },
  wire: {
    what: 'MCP messages are **JSON-RPC**: small JSON texts with a `method`, such as `tools/list` or `tools/call`, and parameters.',
    why: 'If something doesn’t work, you look at these messages. They show whether the request was wrong or the tool had a problem.',
    how: 'The client asks `tools/list`: which tools do you have? Then it sends `tools/call` with a name and arguments. The server returns a result with the same `id`.',
    asked: [{ q: 'What happens in MCP when a tool is called?', a: ['The client first gets the list of tools with `tools/list`, including names, descriptions and input schemas, and the host passes them to the model. When the model wants a tool, the client sends `tools/call` with the arguments. The server runs it and returns the content.', 'There are two kinds of errors: a protocol error, for example an unknown tool, and a tool result with `isError`, which the model can read and react to.'], words: ['JSON-RPC', 'tools/list', 'tools/call', 'input schema', 'isError'] }],
  },
  offers: {
    what: 'An MCP server can offer three kinds of things: **tools** (do something), **resources** (read something) and **prompts** (ready-made instructions).',
    why: 'They differ in who decides. That’s important for safety: a model shouldn’t start everything by itself.',
    how: '**Tools** are chosen by the model. **Resources** are chosen by the app, for example a file. **Prompts** are chosen by the user, for example from a menu.',
    asked: [{ q: 'What’s the difference between tools, resources and prompts in MCP?', a: ['Tools are functions that the model can decide to call. They may have side effects. Resources are data that the application can read and add to the context, such as files or records. Prompts are templates that the user picks on purpose. In short: tools are model-controlled, resources application-controlled, prompts user-controlled.'], words: ['model-controlled', 'application-controlled', 'user-controlled'] }],
  },
  server: {
    what: 'An MCP server is a small program that offers your functions to AI apps. With an **SDK**, a ready-made kit, it takes about ten lines.',
    why: 'You make your own data or service usable for every AI app that speaks MCP, and you decide exactly what’s allowed.',
    how: 'Write a normal function with types and a good description, and register it as a tool. The SDK does the messages. Always check the inputs, because the AI can send anything.',
    asked: [{ q: 'What do you pay attention to when you build an MCP server?', a: ['Clear names and descriptions, because the model chooses tools by them. Few, focused tools instead of one for every API endpoint. Strict validation of the arguments, helpful error messages, and minimal permissions. With stdio, nothing may be printed to standard output except protocol messages, so logs go to stderr.'], words: ['SDK', 'tool description', 'validation', 'stderr'] }],
  },
  consent: {
    what: '**Prompt injection** means that a text contains hidden orders for the AI. **Human in the loop** means that a person sees an action and has to agree to it.',
    why: 'An AI reads instructions and data as the same kind of text. So a web page or an email can tell it to send your data somewhere. With tools, that becomes a real danger.',
    how: 'Let the app ask you before it does something that costs money, deletes something or sends data out. Connect only servers that you trust. Never give one AI private data, unknown texts and a way out at the same time.',
    asked: [{ q: 'What is prompt injection, and how do you protect an application?', a: ['Prompt injection is an attack where untrusted content, such as a web page or an email, contains instructions that the model follows. There’s no complete protection inside the model. So I limit the damage: minimal permissions, a separation of trusted and untrusted content, human approval for sensitive actions, and no combination of private data, untrusted input and external communication in one agent.'], words: ['untrusted content', 'least privilege', 'human in the loop', 'data exfiltration'] }],
  },
};
