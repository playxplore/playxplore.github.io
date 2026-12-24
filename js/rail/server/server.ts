import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';

const late: Record<number, number> = { 2115: 0, 2140: 12, 2205: 0, 2230: 4 };
const say = (text: string) => ({ content: [{ type: 'text' as const, text }] });

serveStdio(() => {
  const server = new McpServer({ name: 'railway', version: '1.0.0' });
  server.registerTool('get_train', {
    description: 'How late one train is tonight.',
    inputSchema: z.object({ number: z.number().int() }),
  }, async ({ number }) => {
    if (!(number in late)) return { ...say(`There is no train ${number}.`), isError: true };
    return say(`Train ${number} is ${late[number]} minutes late.`);
  });
  return server;
});
