/**
 * Log TC_IMP_345: ngày nộp kết quả sớm hơn ngày tiếp nhận vẫn được lưu.
 * AreaPath: Portal\CitizenVoice. Iteration theo work item 9191.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const { createBug, uploadAttachment, searchDuplicates } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));

const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const AREA = 'Portal\\CitizenVoice';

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

async function attachFile(workItemId, file) {
  if (!fs.existsSync(file)) return 'missing ' + path.basename(file);
  const attUrl = await uploadAttachment(file);
  if (!attUrl) return 'upload fail ' + path.basename(file);
  await patchWorkItem(workItemId, [
    { op: 'add', path: '/relations/-', value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(file) } } },
  ]);
  return '';
}

const title = '[Lắng nghe dân nói][Import Excel] Ngày nộp kết quả sớm hơn ngày tiếp nhận vẫn được lưu';
const dup = await searchDuplicates({ projectKey: 'MTTQ', title, testId: 'TC_IMP_345' });

const created = await createBug({
  bundle: {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT https://ubmattran-caobang.ddns.net',
    feature: 'Import hồ sơ từ Excel',
    testId: 'TC_IMP_345',
    testName: 'Ngày nộp nhỏ hơn ngày tiếp nhận',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
    steps: [
      'Đăng nhập tài khoản quản trị.',
      'Mở màn Import từ Excel.',
      'Chọn file một dòng, tình trạng «Đã giải quyết tại xã/phường», ngày tiếp nhận 10/05/2026, ngày nộp kết quả 10/04/2026, đơn vị xử lý chính «Ủy ban MTTQ Việt Nam Phường Thục Phán».',
      'Bấm Kiểm tra xem trước, rồi Lưu vào hệ thống và Đồng ý.',
    ],
    actual: 'Xem trước báo tổng 1 dòng, hợp lệ 1, lỗi 0. Hệ thống lưu 1 hồ sơ KN-20261211-137D83C8. Ngày tiếp nhận lưu 2026-05-10, ngày nộp kết quả lưu 2026-04-10. Không có thông báo từ chối vì ngày nộp kết quả sớm hơn ngày tiếp nhận.',
    expected: 'Theo đề xuất câu 9 của case, dòng bị từ chối vì ngày nộp kết quả nhỏ hơn ngày tiếp nhận. Không tạo hồ sơ với ngày nộp kết quả sớm hơn ngày tiếp nhận.',
    source: 'run-tc',
    sourcePath: 'projects/MTTQ/results/import-excel/20261211-345-co-don-vi/BATCH-REPORT.md',
    evidence: { screenshot: path.join(repo, 'projects/MTTQ/results/import-excel/20261211-345-co-don-vi/TC_IMP_345-xem-truoc.png') },
    automationNote: 'QA yêu cầu log bug ngày 11/12/2026. Lượt chạy 2026-12-11T10:52:01.016Z đến 2026-12-11T10:52:15.970Z, tài khoản admin.',
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    reason: 'QA yêu cầu log bug.',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

const area = await patchWorkItem(created.workItemId, [
  { op: 'add', path: '/fields/System.AreaPath', value: AREA },
]);
const extra = await attachFile(
  created.workItemId,
  path.join(repo, 'projects/MTTQ/results/import-excel/20261211-345-co-don-vi/TC_IMP_345-luu.png'),
);

const out = {
  testId: 'TC_IMP_345',
  id: created.workItemId,
  areaPath: area.fields?.['System.AreaPath'],
  iterationPath: area.fields?.['System.IterationPath'],
  workItemType: area.fields?.['System.WorkItemType'],
  title: area.fields?.['System.Title'],
  taskboard: created.taskboardUrl,
  attachWarnings: created.attachWarnings || [],
  extra,
  duplicates: (dup.matches || []).map((m) => ({ id: m.id, title: m.title, state: m.state })),
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(here, '_log-import-bugs-20261211-f.json'), JSON.stringify(out, null, 2));
