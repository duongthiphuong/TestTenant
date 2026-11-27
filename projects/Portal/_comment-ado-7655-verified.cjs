'use strict';
/**
 * Comment ADO #7655 — recheck VERIFIED (chưa đóng; chờ QA duyệt regression).
 * Chạy: node projects/Portal/_comment-ado-7655-verified.cjs
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../..');
let pat = '';
for (const l of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
  const m = l.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (!m) continue;
  pat = m[1].trim().replace(/^["']|["']$/g, '');
}
if (!pat) {
  console.error('Thiếu AZURE_DEVOPS_PAT');
  process.exit(1);
}
const auth = 'Basic ' + Buffer.from(':' + pat).toString('base64');
const id = 7655;

const text = [
  '<p><b>QA recheck 2026-11-27 — VERIFIED (case gốc PASS 3/3)</b></p>',
  '<ul>',
  '<li>Case gốc: widget Chuyên mục (PROMPT-9-link / PORTAL-BUGREG_05) trên <code>https://ththcsquocvietph2.langson.edu.vn/</code></li>',
  '<li>Lượt gốc 2026-08-04: 9/9 STILL_BROKEN (path lặp <code>tin-tuc-su-kien/tin-tuc-su-kien/…</code>)</li>',
  '<li>Chứng nhân STT32 <code>thcsvule.langson.edu.vn</code> (từng PASS 2026-08-04): PASS — 9 link, 0 broken, 0 dup path</li>',
  '<li>Case gốc ×3: cả 3 PASS — 9/9 HTTP 200, không còn pattern lặp path</li>',
  '<li>Bằng chứng: <code>projects/Portal/reports/verify-7655/VERIFY-7655-2026-11-27T08-10-08-346Z.md</code></li>',
  '</ul>',
  '<p>Chưa đóng work item — đang chờ QA duyệt scope regression (H-03).</p>',
].join('');

(async () => {
  const res = await fetch(
    `https://dev.azure.com/bpn25106/Portal/_apis/wit/workItems/${id}/comments?api-version=7.1-preview.4`,
    {
      method: 'POST',
      headers: {
        Authorization: auth,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ text }),
    },
  );
  const body = await res.text();
  if (!res.ok) {
    console.error('Comment fail', res.status, body.slice(0, 500));
    process.exit(1);
  }
  console.log('Commented ADO #7655 OK');
})();
