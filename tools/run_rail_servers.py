#!/usr/bin/env python3
"""Runs the two MCP servers of course 5, level 11 (js/rail/server/server.py and server.ts), sends them real messages
over stdio, and writes what they answer to js/rail/server/recorded.js. Needs the official packages, for example:

  python3 -m venv env && env/bin/pip install mcp            (Python)
  npm install @modelcontextprotocol/server zod              (in a folder of its own)

  python3 tools/run_rail_servers.py env/bin/python path/to/that/folder
"""
import json, pathlib, shutil, subprocess, sys, tempfile

HERE = pathlib.Path(__file__).parent.parent / 'js/rail/server'
META = {'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientInfo': {'name': 'your-app', 'version': '1.0.0'}, 'io.modelcontextprotocol/clientCapabilities': {}}
CALLS = {'2140': 2140, '2230': 2230, '9999': 9999, 'late': 'late'}


def talk(cmd, cwd, messages):
    lines = [json.dumps({'jsonrpc': '2.0', 'id': i, 'method': m, 'params': {**p, '_meta': META}}) for i, (m, p) in enumerate(messages, 1)]
    p = subprocess.Popen(cmd, cwd=cwd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
    out = []
    for line in lines:
        p.stdin.write(line + '\n'); p.stdin.flush(); out.append(p.stdout.readline().strip())
    p.kill()
    return out


def record(cmd, cwd):
    got = [json.loads(x) for x in talk(cmd, cwd, [('tools/list', {})] + [('tools/call', {'name': 'get_train', 'arguments': {'number': n}}) for n in CALLS.values()])]
    tool = got[0]['result']['tools'][0]
    return {'list': {'name': tool['name'], 'description': tool['description'], 'number': tool['inputSchema']['properties']['number']['type']},
            'calls': {k: {'text': r['result']['content'][0]['text'], 'isError': r['result'].get('isError', False)} for k, r in zip(CALLS, got[1:])}}


def main(python, node_folder):
    folder = pathlib.Path(node_folder).resolve(); shutil.copy(HERE / 'server.ts', folder / 'server.ts')
    said = {'python': record([str(pathlib.Path(python).absolute()), 'server.py'], HERE), 'typescript': record(['node', 'server.ts'], folder)}
    made = {'python': 'mcp ' + subprocess.check_output([python, '-c', "from importlib.metadata import version as v; print(v('mcp'))"], text=True).strip(),
            'typescript': '@modelcontextprotocol/server ' + json.loads((folder / 'node_modules/@modelcontextprotocol/server/package.json').read_text())['version']}
    text = '// Made by tools/run_rail_servers.py: the two small servers, and what they really answered. Don\'t change it by hand.\n'
    for name, value in (('CODE', {'python': (HERE / 'server.py').read_text(), 'typescript': (HERE / 'server.ts').read_text()}), ('SAID', said), ('MADE_WITH', made)):
        text += f'export const {name} = {json.dumps(value, ensure_ascii=False, indent=1)};\n'
    (HERE / 'recorded.js').write_text(text)
    print(json.dumps(said, indent=1, ensure_ascii=False)[:1500], made)


if __name__ == '__main__':
    main(*sys.argv[1:3])
