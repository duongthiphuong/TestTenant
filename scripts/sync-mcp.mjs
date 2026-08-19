#!/usr/bin/env node
// Đồng bộ khai báo MCP server từ `.mcp.json` (nguồn gốc) sang file cấu hình của
// các công cụ AI khác. Mỗi công cụ đọc một đường dẫn + một schema riêng, nên
// không có file dùng chung cho tất cả — chỉ có một nguồn gốc rồi sinh ra phần còn lại.
//
//   .mcp.json          ← NGUỒN GỐC, sửa ở đây (Claude Code đọc trực tiếp)
//     ├─► .cursor/mcp.json    (Cursor)
//     └─► .vscode/mcp.json    (VS Code / GitHub Copilot — khoá "servers", không phải "mcpServers")
//
// Dùng:
//   node scripts/sync-mcp.mjs           ghi lại các file dẫn xuất
//   node scripts/sync-mcp.mjs --check   chỉ kiểm tra, lệch thì exit 1 (không ghi)
//
// Vì sao cần script: figma đã từng được thêm vào `.mcp.json` (commit 42e8507)
// nhưng không ai mirror sang `.cursor/mcp.json` — bên Cursor thiếu server suốt
// từ đó mà không ai biết. Sinh tự động thì không lệch được nữa.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');

const source = JSON.parse(readFileSync(resolve(root, '.mcp.json'), 'utf8'));
const servers = source.mcpServers ?? {};

const isRemote = (s) => s.type === 'http' || s.type === 'sse' || Boolean(s.url);

// Cursor: khoá `mcpServers`. Server từ xa khai bằng `url`, server cục bộ bằng
// `command`/`args`/`env`. Cursor không cần trường `type`.
const toCursor = (s) =>
  isRemote(s)
    ? { url: s.url, ...(s.headers ? { headers: s.headers } : {}) }
    : { command: s.command, args: s.args, ...(Object.keys(s.env ?? {}).length ? { env: s.env } : {}) };

// VS Code: khoá `servers`, và `type` là bắt buộc.
const toVscode = (s) =>
  isRemote(s)
    ? { type: s.type === 'sse' ? 'sse' : 'http', url: s.url, ...(s.headers ? { headers: s.headers } : {}) }
    : { type: 'stdio', command: s.command, args: s.args, ...(Object.keys(s.env ?? {}).length ? { env: s.env } : {}) };

const mapAll = (fn) => Object.fromEntries(Object.entries(servers).map(([name, s]) => [name, fn(s)]));

const banner = '// File này được SINH RA từ .mcp.json — đừng sửa tay.\n' +
               '// Sửa .mcp.json rồi chạy: node scripts/sync-mcp.mjs\n';

const targets = [
  { path: '.cursor/mcp.json', body: { mcpServers: mapAll(toCursor) }, comment: false },
  { path: '.vscode/mcp.json', body: { servers: mapAll(toVscode) }, comment: true },
];

// So khớp bỏ qua CRLF: trên Windows `core.autocrlf=true` khiến git ghi CRLF vào
// working tree, còn script này sinh ra LF — so từng byte sẽ báo lệch giả sau mỗi
// lượt checkout dù nội dung y nguyên.
const norm = (t) => (t === null ? null : t.replace(/\r\n/g, '\n'));

let drift = false;
for (const { path, body, comment } of targets) {
  const full = resolve(root, path);
  // JSON thuần không có chú thích; .vscode/mcp.json là JSONC nên chèn được banner.
  const text = (comment ? banner : '') + JSON.stringify(body, null, 2) + '\n';
  let current = null;
  try { current = readFileSync(full, 'utf8'); } catch { /* chưa có file */ }

  if (norm(current) === text) { console.log(`  = ${path} (đã khớp)`); continue; }
  drift = true;
  if (check) { console.error(`  ✗ ${path} LỆCH so với .mcp.json`); continue; }
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, text, 'utf8');
  console.log(`  ✔ ${path} (đã ghi lại)`);
}

if (check && drift) {
  console.error('\nLệch. Chạy `node scripts/sync-mcp.mjs` rồi commit lại.');
  process.exit(1);
}
console.log(`\n${Object.keys(servers).length} server: ${Object.keys(servers).join(', ')}`);
