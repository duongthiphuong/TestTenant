/**
 * Wave 4 bridge — gọi Playwright suite Bug regression (POM).
 * Legacy wave1–3 vẫn dùng runner riêng; W4 = automation/playwright.
 *
 *   node projects/Portal/testcases/scripts/wave4_runner.mjs
 *   PORTAL_BASE_URL=https://qc-sgddt-langson.qchub.vn node .../wave4_runner.mjs
 */

import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PW_ROOT = path.resolve(__dirname, '../../automation/playwright');

console.log('Wave 4 → Playwright tests/bug-regression @', PW_ROOT);
console.log('[E-02] PORTAL_BASE_URL=', process.env.PORTAL_BASE_URL || '(default testproject targets)');

// Chỉ W4 bug-regression (không gộp W0 — daily dùng npm run test:daily)
const child = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['playwright', 'test', 'tests/bug-regression'],
  { cwd: PW_ROOT, stdio: 'inherit', shell: true, env: process.env },
);

child.on('exit', (code) => process.exit(code ?? 1));
