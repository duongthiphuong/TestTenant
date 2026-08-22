/** Chạy folder 01 — đọc token từ .env.local (gitignore). Không commit. */
import { readFileSync, existsSync } from 'fs';
import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(dir, '.env.local');
if (!existsSync(envPath)) {
  console.error('BLOCKED: thiếu .env.local (ACCESS_TOKEN=...)');
  process.exit(2);
}
const line = readFileSync(envPath, 'utf8')
  .split(/\r?\n/)
  .find((l) => l.startsWith('ACCESS_TOKEN='));
const token = line?.slice('ACCESS_TOKEN='.length).trim();
if (!token) {
  console.error('BLOCKED: ACCESS_TOKEN rỗng trong .env.local');
  process.exit(2);
}

const folder = '01 · Chạy tự động được — bấm Run cả thư mục';
const out = 'ketqua-20260822.json';
const cmd = [
  'npx newman run toan-bo-api-v2.postman_collection.json',
  `--folder "${folder.replace(/"/g, '\\"')}"`,
  `--env-var accessToken=${token}`,
  '--reporters cli,json',
  `--reporter-json-export ${out}`,
].join(' ');

const r = spawnSync(cmd, { cwd: dir, stdio: 'inherit', shell: true, env: process.env });
process.exit(typeof r.status === 'number' ? r.status : 1);
