/**
 * Cập nhật ADO #9105 (L-06): xác nhận còn «đ» trên danh sách Bảng vàng công khai UAT.
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../..');
const { uploadAttachment, loadRouting } = (() => {
  const client = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
  const { loadRouting } = require(path.join(repo, '.claude/skills/log-bug/scripts/load-routing.js'));
  return { uploadAttachment: client.uploadAttachment, loadRouting };
})();

function auth() {
  let noiDung = fs.readFileSync(path.join(repo, '.env'), 'utf8');
  let pat = '';
  for (const dong of noiDung.split(/\r?\n/)) {
    const m = dong.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (!m) continue;
    pat = m[1].trim();
    if ((pat.startsWith('"') && pat.endsWith('"')) || (pat.startsWith("'") && pat.endsWith("'"))) pat = pat.slice(1, -1);
  }
  const org = loadRouting().org;
  return { org, header: `Basic ${Buffer.from(':' + pat).toString('base64')}` };
}

const { org, header } = auth();
const id = 9105;
const get = await fetch(`https://dev.azure.com/${org}/Portal/_apis/wit/workitems/${id}?api-version=7.1`, {
  headers: { Authorization: header },
});
const wi = await get.json();
if (!get.ok) throw new Error(JSON.stringify(wi).slice(0, 300));

let desc = wi.fields['System.Description'] || '';
const note = `
<hr/>
<p><strong>Cập nhật QA 2026-12-14 (UAT denkycung):</strong></p>
<ul>
<li><b>FAIL còn lại:</b> Trang công khai <code>/bang-vang</code> — cột «Số tiền / Giá trị» trong danh sách vẫn hiển thị đơn vị <b>đ</b> (vd <code>2.000.000 đ</code>, <code>200.000 đ</code>). Expect: <b>VNĐ</b>.</li>
<li><b>PASS (đã đúng VNĐ):</b> Quản trị Bảng vàng <code>/Admin/Merit/CongDuc/BangVang</code> (vd <code>15 tr VNĐ</code>).</li>
<li>Evidence: <code>defects/_shot_currency_public_bang_vang.png</code> · probe <code>_probe-bangvang-currency-20261214.json</code></li>
</ul>`;

if (!desc.includes('Cập nhật QA 2026-12-14')) {
  desc = desc + note;
}

const patch = [{ op: 'replace', path: '/fields/System.Description', value: desc }];

const shot = path.join(dir, '_shot_currency_public_bang_vang.png');
if (fs.existsSync(shot)) {
  const attUrl = await uploadAttachment(shot);
  if (attUrl) {
    patch.push({
      op: 'add',
      path: '/relations/-',
      value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: 'bang-vang public còn đ — 2026-12-14' } },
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
console.log('updated #9105 ok');
