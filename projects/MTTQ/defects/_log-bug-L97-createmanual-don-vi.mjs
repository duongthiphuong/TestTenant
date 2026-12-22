/**
 * Log L-97: CreateManual cấp Tỉnh — droplist Đơn vị xử lý chính thiếu đơn vị.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const { createBug, uploadAttachment, searchDuplicates } = require(
  path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'),
);

const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const AREA = 'Portal\\CitizenVoice';
const EVID = path.join(here, 'evidence-L97-createmanual-don-vi-xu-ly-chinh-20261216.png');

function authHeader() {
  const envTxt = fs.readFileSync(path.join(repo, '.env'), 'utf8');
  let pat = '';
  for (const line of envTxt.split(/\r?\n/)) {
    const m = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (m) pat = m[1].trim().replace(/^['"]|['"]$/g, '');
  }
  return `Basic ${Buffer.from(':' + pat).toString('base64')}`;
}

async function patchWorkItem(workItemId, ops) {
  const url = `https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems/${workItemId}?api-version=7.1`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { Authorization: authHeader(), 'Content-Type': 'application/json-patch+json' },
    body: JSON.stringify(ops),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`patch ${workItemId} ${res.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

const title =
  '[Lắng nghe dân nói][CreateManual] Cấp Tỉnh — droplist Đơn vị xử lý chính thiếu đơn vị';
const dup = await searchDuplicates({
  projectKey: 'MTTQ',
  title,
  testId: 'CreateManual-primary-unit-tinh',
});

const created = await createBug({
  bundle: {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT https://ubmattran-caobang.ddns.net',
    feature: 'Tạo hồ sơ thủ công',
    testId: 'CreateManual-primary-unit-tinh',
    testName: 'Cấp Tỉnh — Đơn vị xử lý chính thiếu đơn vị',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual',
    steps: [
      'Đăng nhập tài khoản có quyền CreateManual.',
      'Mở /admin/Petitions/CreateManual (Thêm hồ sơ thủ công).',
      'Chọn Cấp xử lý = Tỉnh.',
      'Mở droplist Đơn vị xử lý chính (ô tìm «Tìm…»).',
    ],
    actual:
      'Droplist mở nhưng thiếu đơn vị khi cấp Tỉnh. Ảnh đo: danh sách hiện chủ yếu Ủy ban MTTQ Việt Nam cấp xã/phường (Phường Thục Phán, Phường Sông Hiến, …) — không đủ tập đơn vị cấp tỉnh. QA ghi chú «thiếu đơn vị».',
    expected:
      'Khi Cấp xử lý = Tỉnh, droplist Đơn vị xử lý chính liệt kê đủ đơn vị hợp lệ theo cấp tỉnh (lọc đúng cấp), không thiếu đơn vị nghiệp vụ cần chọn.',
    source: 'manual',
    sourcePath: 'projects/MTTQ/defects/evidence-L97-createmanual-don-vi-xu-ly-chinh-20261216.png',
    evidence: { screenshot: EVID },
    automationNote: 'QA Phuong yêu cầu log từ screenshot 2026-12-16. BUG-LIST L-97.',
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    reason: 'QA xác nhận log bug từ ảnh CreateManual — droplist thiếu đơn vị khi cấp Tỉnh.',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

const area = await patchWorkItem(created.workItemId, [
  { op: 'add', path: '/fields/System.AreaPath', value: AREA },
]);

let attachNote = '';
if (fs.existsSync(EVID)) {
  const attUrl = await uploadAttachment(EVID);
  if (attUrl) {
    await patchWorkItem(created.workItemId, [
      {
        op: 'add',
        path: '/relations/-',
        value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(EVID) } },
      },
    ]);
  } else attachNote = 'upload fail';
} else attachNote = 'missing evidence';

const out = {
  localId: 'L-97',
  id: created.workItemId,
  areaPath: area.fields?.['System.AreaPath'],
  iterationPath: area.fields?.['System.IterationPath'],
  title: area.fields?.['System.Title'],
  taskboard: created.taskboardUrl,
  attachNote,
  duplicates: (dup.matches || []).slice(0, 5).map((m) => ({ id: m.id, title: m.title, state: m.state })),
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(here, '_log-bug-L97-createmanual-don-vi.json'), JSON.stringify(out, null, 2));
