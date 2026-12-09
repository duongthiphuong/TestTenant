/**
 * L-19: Trường bắt buộc thiếu dấu * trên Quản trị CongDuc (gộp)
 * node projects/CongDuc/defects/log-bug-asterisk-20261208.mjs
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../..');
const { createBug, uploadAttachment } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));

const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const shotDir = path.join(dir, 'probe-asterisk-shots');

const title =
  '[Quản trị] Trường bắt buộc thiếu dấu * (Đối soát két, Loại hiện vật — quét toàn module)';

const steps = [
  'Đăng nhập Admin Product https://congduc-qc.qchub.vn/Admin',
  'Vào THU – CHI & QUỸ → Đối soát két → form «Lập biên bản đối soát» → quan sát nhãn «Số tiền đếm trong két»',
  'Vào HIỆN VẬT → Loại hiện vật → Thêm loại hiện vật → quan sát nhãn «Tên loại hiện vật» (và các trường bắt buộc khác trên form)',
  'Rà toàn bộ form Thêm/Lập/Tạo trong module Công đức Quản trị: trường nào bắt buộc (validate khi bỏ trống) phải có dấu * trên nhãn',
];

const actual = [
  'Đã xác nhận trên Product:',
  '1) Lập biên bản đối soát: «Số tiền đếm trong két» là bắt buộc nhưng nhãn không có dấu * (HTML label không có span.cd-req).',
  '2) Thêm loại hiện vật: «Tên loại hiện vật» là bắt buộc nhưng nhãn không có dấu * — form modal cũng không đánh * các trường bắt buộc khác (vd Mã loại, Đơn vị tính).',
  '3) Cùng pattern có thể còn ở form Quản trị khác trong module — cần Dev/QA quét bổ sung và vá đồng bộ.',
  'Liên quan đã log riêng: #9100 (L-01) màn Đăng nhập thiếu * — không gộp vào ticket này.',
].join('<br/>');

const expected =
  'Mọi trường bắt buộc trên Quản trị phải có dấu * rõ trên nhãn. Không bắt buộc thì không có * (hoặc ghi «tùy chọn»). Áp dụng thống nhất toàn module CongDuc Admin.';

const r = await createBug({
  bundle: {
    project: 'CongDuc',
    projectKey: 'CongDuc',
    env: 'Product',
    feature: 'Quản trị — chỉ báo trường bắt buộc (*)',
    testId: 'MANUAL-L-19',
    testName: title,
    url: 'https://congduc-qc.qchub.vn/Admin',
    steps,
    expected,
    actual,
    source: 'manual-app + UI probe 2026-12-08 · QA Phuong',
    sourcePath: 'projects/CongDuc/defects/BUG-LIST.md · probe-asterisk-shots/',
    automationNote: 'Manual + Playwright UI probe (Product)',
    evidenceNote:
      'Screenshots: doi-soat-ket-form.png · loai-hien-vat-form.png · probe-asterisk-targeted.json',
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    proposedTitle: title,
    reason: 'QA xác nhận + screenshot Product; gộp thiếu * các màn Quản trị vào 1 ticket.',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

console.log('created', r.workItemId, r.taskboardUrl);

// attach screenshots
const shots = ['doi-soat-ket-form.png', 'loai-hien-vat-form.png', 'loai-hien-vat-after-submit.png'];
const warnings = [];
for (const name of shots) {
  const p = path.join(shotDir, name);
  if (!fs.existsSync(p)) continue;
  try {
    const url = await uploadAttachment(p);
    if (!url) continue;
    const fs2 = require('fs');
    const raw = fs2.readFileSync(path.join(repo, '.env'), 'utf8');
    let pat = '';
    for (const line of raw.split(/\r?\n/)) {
      const m = line.trim().match(/^AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
      if (!m) continue;
      pat = m[1].trim();
      if ((pat.startsWith('"') && pat.endsWith('"')) || (pat.startsWith("'") && pat.endsWith("'"))) pat = pat.slice(1, -1);
    }
    const header = 'Basic ' + Buffer.from(':' + pat).toString('base64');
    const patchUrl = `https://dev.azure.com/bpn25106/Portal/_apis/wit/workItems/${r.workItemId}?api-version=7.1`;
    const res = await fetch(patchUrl, {
      method: 'PATCH',
      headers: { Authorization: header, 'Content-Type': 'application/json-patch+json' },
      body: JSON.stringify([
        { op: 'add', path: '/relations/-', value: { rel: 'AttachedFile', url, attributes: { comment: name } } },
      ]),
    });
    if (!res.ok) warnings.push(`${name}: ${res.status} ${await res.text()}`);
    else console.log('attached', name);
  } catch (e) {
    warnings.push(`${name}: ${e.message || e}`);
  }
}

fs.writeFileSync(
  path.join(dir, '_created-asterisk-20261208.json'),
  JSON.stringify({ workItemId: r.workItemId, taskboardUrl: r.taskboardUrl, warnings }, null, 2),
);
console.log(JSON.stringify({ id: r.workItemId, url: r.taskboardUrl, warnings }, null, 2));
