/**
 * Log L-98: Cấp tỉnh — cổng tiếp nhận đầu vẫn Ban DC, lệch D-39 (phải MTTQ xã).
 * Assign: Huy Hoàng Phạm (QA yêu cầu).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const { createBug, searchDuplicates } = require(
  path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'),
);

const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const AREA = 'Portal\\CitizenVoice';
const ASSIGNEE = 'huyhoang030898@gmail.com'; // Huy Hoàng Phạm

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
  if (!res.ok) throw new Error(`patch ${workItemId} ${res.status}: ${text.slice(0, 400)}`);
  return JSON.parse(text);
}

const title =
  '[Lắng nghe dân nói][Quy trình tỉnh] Cấp tỉnh tạo hồ sơ vẫn vào Ban dân chủ trước — phải xuống MTTQ xã trước';

const dup = await searchDuplicates({
  projectKey: 'MTTQ',
  title,
  testId: 'FLOW26_08',
});

const created = await createBug({
  bundle: {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT https://ubmattran-caobang.ddns.net',
    feature: 'Quy trình hồ sơ cấp tỉnh / cổng tiếp nhận',
    testId: 'FLOW26_08 / Q-188',
    testName: 'Cấp tỉnh — cổng đầu phải MTTQ xã (D-39)',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual',
    steps: [
      'Đăng nhập admin (hoặc tài khoản có CreateManual).',
      'Mở Thêm hồ sơ thủ công.',
      'Chọn Cấp xử lý = Tỉnh.',
      'Để trống Đơn vị xử lý chính (để hệ tự gán theo quy trình).',
      'Lưu / tạo hồ sơ.',
      'Xem đơn vị đang giữ và bước hiện tại ngay sau khi tạo.',
    ],
    actual:
      'Hồ sơ cấp tỉnh vừa tạo được gán cho Ban dân chủ MTTQ tỉnh Cao Bằng, bước B1. QT_TINH draft cũng còn B1 Ban → B2 MTTQ tỉnh. Không vào MTTQ xã/phường trước.',
    expected:
      'Theo luồng mới (D-39, QA Phuong xác nhận): cấp tỉnh phải xuống MTTQ xã trước, rồi mới Ban dân chủ → HĐND → UBND → sở. Cổng tiếp nhận đầu cấp tỉnh = MTTQ xã (giống hướng đã áp dụng cấp xã).',
    source: 'run-tc / manual probe',
    sourcePath: 'projects/MTTQ/results/luong-moi/20261216-tai-hien-q188/ · 20261216-buoc-tiep-nhan/',
    evidenceNote:
      'results/luong-moi/20261216-tai-hien-q188/evidence.json · 20261216-buoc-tiep-nhan/evidence.json · discover-qt-20261216.json QT_TINH',
    automationNote:
      'QA Phuong 2026-12-16: xác nhận kỳ vọng tỉnh→MTTQ xã trước; yêu cầu log bug + assign Huy Hoàng. Phân loại APPLICATION BUG / cấu hình QT_TINH lệch D-39.',
    errorMessage:
      'holder=Ban dân chủ MTTQ tỉnh Cao Bằng step=B1 (kỳ vọng MTTQ xã). Petition id mẫu đã soft-delete sau đo.',
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    reason: 'UAT CreateManual cấp Tỉnh + QT_TINH draft lệch D-39; QA xác nhận log.',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
  assignedTo: ASSIGNEE,
});

const patched = await patchWorkItem(created.workItemId, [
  { op: 'add', path: '/fields/System.AreaPath', value: AREA },
  { op: 'add', path: '/fields/System.AssignedTo', value: ASSIGNEE },
]);

const out = {
  localId: 'L-98',
  id: created.workItemId,
  title: patched.fields?.['System.Title'],
  areaPath: patched.fields?.['System.AreaPath'],
  iterationPath: patched.fields?.['System.IterationPath'],
  assignedTo: patched.fields?.['System.AssignedTo']?.displayName || patched.fields?.['System.AssignedTo'],
  taskboard: created.taskboardUrl,
  duplicates: (dup.matches || []).slice(0, 5).map((m) => ({ id: m.id, title: m.title, state: m.state })),
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(here, '_log-bug-L98-qt-tinh-mttq-xa.json'), JSON.stringify(out, null, 2));
