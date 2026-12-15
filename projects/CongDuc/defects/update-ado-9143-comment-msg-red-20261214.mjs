/**
 * Mở rộng L-55 / ADO #9143: msg lỗi bình luận (thiếu email / mã xác nhận) màu đen → cần đỏ.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../..');
const { uploadAttachment } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
const { loadRouting } = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js'));

function auth() {
  let noiDung = fs.readFileSync(path.join(repo, '.env'), 'utf8');
  let pat = '';
  for (const dong of noiDung.split(/\r?\n/)) {
    const m = dong.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (!m) continue;
    pat = m[1].trim();
    if ((pat.startsWith('"') && pat.endsWith('"')) || (pat.startsWith("'") && pat.endsWith("'"))) pat = pat.slice(1, -1);
  }
  return { org: loadRouting().org, header: `Basic ${Buffer.from(':' + pat).toString('base64')}` };
}

const { org, header } = auth();
const id = 9143;
const get = await fetch(`https://dev.azure.com/${org}/Portal/_apis/wit/workitems/${id}?api-version=7.1`, {
  headers: { Authorization: header },
});
const wi = await get.json();
if (!get.ok) throw new Error(JSON.stringify(wi).slice(0, 300));

const newTitle =
  '[Tin tức / Bình luận] Thông báo lỗi validation (CAPTCHA sai / thiếu Email / thiếu mã xác nhận) màu đen — cần màu đỏ';

let desc = wi.fields['System.Description'] || '';
const note = `
<hr/>
<p><strong>Cập nhật QA 2026-12-14 (UAT):</strong> Khi gửi bình luận <b>không nhập Email</b> và/hoặc <b>Mã xác nhận</b>, message «Vui lòng nhập email.» / «Vui lòng nhập.» đang màu đen (<code>rgb(36,30,26)</code>) dù có class <code>field-validation-error text-danger</code>. Expect: màu đỏ dễ nhận.</p>
<p>Gom chung cùng ticket với lỗi màu khi nhập sai CAPTCHA (root cause CSS <code>.text-danger</code> không ra đỏ trên form bình luận).</p>
<p>Evidence: <code>defects/_shot_comment_form_msg_20261214.png</code> · <code>_probe-comment-msg-color-20261214.json</code></p>`;

if (!desc.includes('Cập nhật QA 2026-12-14')) desc += note;

const patch = [
  { op: 'replace', path: '/fields/System.Title', value: newTitle },
  { op: 'replace', path: '/fields/System.Description', value: desc },
];

const shot = path.join(dir, '_shot_comment_form_msg_20261214.png');
const shot2 = path.join(dir, '_shot_comment_msg_color_20261214.png');
for (const s of [shot, shot2]) {
  if (!fs.existsSync(s)) continue;
  const attUrl = await uploadAttachment(s);
  if (attUrl) {
    patch.push({
      op: 'add',
      path: '/relations/-',
      value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(s) } },
    });
  }
}

const res = await fetch(`https://dev.azure.com/${org}/Portal/_apis/wit/workitems/${id}?api-version=7.1`, {
  method: 'PATCH',
  headers: { Authorization: header, 'Content-Type': 'application/json-patch+json' },
  body: JSON.stringify(patch),
});
const j = await res.json();
if (!res.ok) throw new Error(JSON.stringify(j).slice(0, 400));
console.log('updated #9143 ok');
