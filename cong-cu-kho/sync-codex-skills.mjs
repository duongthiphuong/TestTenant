#!/usr/bin/env node
// Sinh `.agents/skills/<tên>/SKILL.md` cho OpenAI Codex từ `.claude/skills/` (nguồn gốc).
// Codex tự nạp skill từ `.agents/skills/` của repo. File sinh ra chỉ là CON TRỎ: giữ nguyên
// `name` + `description` (để Codex biết khi nào gọi) rồi bảo đọc file gốc — nội dung quy trình
// chỉ nằm ở một chỗ, đúng như `.cursor/commands/`.
//
//   node cong-cu-kho/sync-codex-skills.mjs           ghi lại
//   node cong-cu-kho/sync-codex-skills.mjs --check   chỉ kiểm tra, lệch thì exit 1
//
// Bỏ qua gen-tc-auto / gen-tc-manual: đó là phase con, chỉ gọi qua gen-testcase.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const SKIP = new Set(['gen-tc-auto', 'gen-tc-manual']);
const norm = (t) => (t === null ? null : t.replace(/\r\n/g, '\n'));

let drift = false, count = 0;
for (const name of readdirSync(resolve(root, '.claude/skills'))) {
  const src = resolve(root, '.claude/skills', name, 'SKILL.md');
  if (SKIP.has(name) || !existsSync(src)) continue;
  const fm = norm(readFileSync(src, 'utf8')).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  let desc = fm.match(/^description:\s*(.*)$/m)?.[1]?.trim();
  if (/^[>|][-+]?$/.test(desc ?? '')) {
    // Khối YAML nhiều dòng (`>-`, `|`): gom các dòng thụt vào ngay sau khoá.
    const after = fm.split('\n').slice(fm.split('\n').findIndex((l) => l.startsWith('description:')) + 1);
    const body = [];
    for (const l of after) { if (/^\s+\S/.test(l)) body.push(l.trim()); else break; }
    desc = body.join(' ');
  }
  if (!desc) { console.error(`  ✗ ${name}: không có description`); drift = true; continue; }

  const text = `---\nname: ${name}\ndescription: ${JSON.stringify(desc.replace(/^["']|["']$/g, ''))}\n---\n\n` +
    `<!-- SINH RA từ .claude/skills/${name}/SKILL.md — đừng sửa tay. Chạy: node cong-cu-kho/sync-codex-skills.mjs -->\n\n` +
    `**Đọc nguyên file \`.claude/skills/${name}/SKILL.md\` rồi làm theo đúng từng phase.** ` +
    `Luật chung của kho nằm ở \`AGENTS.md\`; khi lệch thì \`huong-dan-kho/quy-trinh-qa-workflow-v1.1.md\` đúng.\n`;
  const out = resolve(root, '.agents/skills', name, 'SKILL.md');
  let cur = null; try { cur = readFileSync(out, 'utf8'); } catch {}
  count++;
  if (norm(cur) === text) continue;
  drift = true;
  if (check) { console.error(`  ✗ .agents/skills/${name} LỆCH`); continue; }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, text, 'utf8');
  console.log(`  ✔ .agents/skills/${name}/SKILL.md`);
}
if (check && drift) { console.error('\nLệch. Chạy `node cong-cu-kho/sync-codex-skills.mjs`.'); process.exit(1); }
console.log(`\n${count} skill`);
