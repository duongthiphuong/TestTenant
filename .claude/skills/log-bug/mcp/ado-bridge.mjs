#!/usr/bin/env node
/**
 * MCP stdio bridge — Azure DevOps log-bug tools.
 * Không bypass Manual Review: createBug yêu cầu CONFIRMED_BY_QA + CREATE_NEW_BUG.
 */

import { createInterface } from 'readline';
import { pathToFileURL } from 'url';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const adoPath = path.join(__dirname, '..', 'scripts', 'ado-client.js');
const { searchDuplicates, createBug, uploadAttachment, assertCreateAllowed } = await import(pathToFileURL(adoPath).href);

const TOOLS = [
  {
    name: 'ado_search_duplicates',
    description: 'Tìm Bug trùng trên Azure DevOps theo project/testId/title. Không tạo Bug.',
    inputSchema: {
      type: 'object',
      properties: {
        projectKey: { type: 'string' },
        title: { type: 'string' },
        testId: { type: 'string' },
      },
      required: ['projectKey'],
    },
  },
  {
    name: 'ado_create_bug',
    description: 'Tạo Bug ADO — BẮT BUỘC CONFIRMED_BY_QA và CREATE_NEW_BUG true.',
    inputSchema: {
      type: 'object',
      properties: {
        bundle: { type: 'object' },
        analysis: { type: 'object' },
        CONFIRMED_BY_QA: { type: 'boolean' },
        CREATE_NEW_BUG: { type: 'boolean' },
        eligibleForAdo: { type: 'boolean' },
        title: { type: 'string' },
      },
      required: ['bundle', 'CONFIRMED_BY_QA', 'CREATE_NEW_BUG'],
    },
  },
  {
    name: 'ado_upload_attachment',
    description: 'Upload file attachment lên ADO (không tạo work item).',
    inputSchema: {
      type: 'object',
      properties: { filePath: { type: 'string' } },
      required: ['filePath'],
    },
  },
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

async function handleToolCall(name, args) {
  if (name === 'ado_search_duplicates') {
    const r = await searchDuplicates(args);
    return { content: [{ type: 'text', text: JSON.stringify(r, null, 2) }] };
  }
  if (name === 'ado_create_bug') {
    assertCreateAllowed({
      CONFIRMED_BY_QA: args.CONFIRMED_BY_QA,
      CREATE_NEW_BUG: args.CREATE_NEW_BUG,
      eligibleForAdo: args.eligibleForAdo ?? args.analysis?.eligibleForAdo,
      project: args.bundle?.project,
      adoProject: args.adoProject,
    });
    const r = await createBug({
      bundle: args.bundle,
      analysis: args.analysis || {},
      guards: {
        CONFIRMED_BY_QA: args.CONFIRMED_BY_QA,
        CREATE_NEW_BUG: args.CREATE_NEW_BUG,
        eligibleForAdo: args.eligibleForAdo ?? args.analysis?.eligibleForAdo ?? true,
      },
      title: args.title,
    });
    return { content: [{ type: 'text', text: JSON.stringify(r, null, 2) }] };
  }
  if (name === 'ado_upload_attachment') {
    const url = await uploadAttachment(args.filePath);
    return { content: [{ type: 'text', text: JSON.stringify({ url }) }] };
  }
  throw new Error(`Unknown tool: ${name}`);
}

async function handleMessage(msg) {
  const { id, method, params } = msg;

  if (method === 'initialize') {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'azure-devops-log-bug', version: '1.0.0' },
      },
    });
    return;
  }

  if (method === 'tools/list') {
    send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    return;
  }

  if (method === 'tools/call') {
    try {
      const result = await handleToolCall(params.name, params.arguments || {});
      send({ jsonrpc: '2.0', id, result });
    } catch (e) {
      send({
        jsonrpc: '2.0',
        id,
        result: { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true },
      });
    }
    return;
  }

  if (method === 'notifications/initialized') return;

  if (id !== undefined) {
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
}

const rl = createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => {
  if (!line.trim()) return;
  try {
    const msg = JSON.parse(line);
    handleMessage(msg).catch((e) => {
      if (msg.id !== undefined) {
        send({ jsonrpc: '2.0', id: msg.id, error: { code: -32603, message: String(e) } });
      }
    });
  } catch (e) {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
  }
});
