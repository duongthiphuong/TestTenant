'use strict';

const fs = require('fs');
const path = require('path');
const { REPO_ROOT } = require('./load-routing');

/**
 * Append mục mới vào BUG-LIST.md sau khi QA confirm / ADO create.
 */
function appendBugList({ bugListFile, entry }) {
  const abs = path.isAbsolute(bugListFile) ? bugListFile : path.join(REPO_ROOT, bugListFile);
  fs.mkdirSync(path.dirname(abs), { recursive: true });

  const existing = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : '';
  const nextNum = nextEntryNumber(existing);
  const block = formatEntry(nextNum, entry);

  if (!existing) {
    const header = `# Lỗi còn tồn tại — ${entry.projectName || entry.project}\n\nMôi trường: \`${entry.url || '—'}\` (${entry.env || 'unknown'})\nKiểm lần cuối: **${entry.date || new Date().toISOString().slice(0, 10)}**\n\n---\n\n`;
    fs.writeFileSync(abs, header + block, 'utf8');
  } else {
    fs.appendFileSync(abs, '\n' + block, 'utf8');
  }

  return { path: abs, entryId: `L-${String(nextNum).padStart(2, '0')}` };
}

function nextEntryNumber(text) {
  const matches = [...text.matchAll(/### L-(\d+)/g)];
  if (!matches.length) return 1;
  return Math.max(...matches.map((m) => parseInt(m[1], 10))) + 1;
}

function formatEntry(num, e) {
  const id = `L-${String(num).padStart(2, '0')}`;
  return `### ${id} · ${e.title} — **${e.severity || 'Trung bình'}**

**Luật:** ${e.ruleRef || '—'}

**Tái hiện:** ${e.repro || '—'}

**Mong đợi:** ${e.expected || '—'}

**Thực tế:** ${e.actual || '—'}

**Case:** \`${e.testId || '—'}\` · **Chạy lại:** \`${e.rerunCommand || '—'}\`

**ADO:** ${e.workItemUrl ? e.workItemUrl : 'chưa log'}

---
`;
}

module.exports = { appendBugList, formatEntry };
