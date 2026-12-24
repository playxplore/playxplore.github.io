// Made by tools/run_rail_servers.py: the two small servers, and what they really answered. Don't change it by hand.
export const CODE = {
 "python": "from mcp.server import MCPServer\nfrom mcp.server.mcpserver.exceptions import ToolError\n\nmcp = MCPServer(\"railway\")\nlate = {2115: 0, 2140: 12, 2205: 0, 2230: 4}\n\n@mcp.tool()\ndef get_train(number: int) -> str:\n    \"\"\"How late one train is tonight.\"\"\"\n    if number not in late:\n        raise ToolError(f\"There is no train {number}.\")\n    return f\"Train {number} is {late[number]} minutes late.\"\n\nmcp.run(transport=\"stdio\")\n",
 "typescript": "import { McpServer } from '@modelcontextprotocol/server';\nimport { serveStdio } from '@modelcontextprotocol/server/stdio';\nimport { z } from 'zod';\n\nconst late: Record<number, number> = { 2115: 0, 2140: 12, 2205: 0, 2230: 4 };\nconst say = (text: string) => ({ content: [{ type: 'text' as const, text }] });\n\nserveStdio(() => {\n  const server = new McpServer({ name: 'railway', version: '1.0.0' });\n  server.registerTool('get_train', {\n    description: 'How late one train is tonight.',\n    inputSchema: z.object({ number: z.number().int() }),\n  }, async ({ number }) => {\n    if (!(number in late)) return { ...say(`There is no train ${number}.`), isError: true };\n    return say(`Train ${number} is ${late[number]} minutes late.`);\n  });\n  return server;\n});\n"
};
export const SAID = {
 "python": {
  "list": {
   "name": "get_train",
   "description": "How late one train is tonight.",
   "number": "integer"
  },
  "calls": {
   "2140": {
    "text": "Train 2140 is 12 minutes late.",
    "isError": false
   },
   "2230": {
    "text": "Train 2230 is 4 minutes late.",
    "isError": false
   },
   "9999": {
    "text": "Error executing tool get_train: There is no train 9999.",
    "isError": true
   },
   "late": {
    "text": "Error executing tool get_train: 1 validation error for get_trainArguments\nnumber\n  Input should be a valid integer, unable to parse string as an integer [type=int_parsing]\n    For further information visit https://errors.pydantic.dev/2.14/v/int_parsing",
    "isError": true
   }
  }
 },
 "typescript": {
  "list": {
   "name": "get_train",
   "description": "How late one train is tonight.",
   "number": "integer"
  },
  "calls": {
   "2140": {
    "text": "Train 2140 is 12 minutes late.",
    "isError": false
   },
   "2230": {
    "text": "Train 2230 is 4 minutes late.",
    "isError": false
   },
   "9999": {
    "text": "There is no train 9999.",
    "isError": true
   },
   "late": {
    "text": "Input validation error: Invalid arguments for tool get_train: number: Invalid input: expected number, received string",
    "isError": true
   }
  }
 }
};
export const MADE_WITH = {
 "python": "mcp 2.4.1",
 "typescript": "@modelcontextprotocol/server 2.6.0"
};
