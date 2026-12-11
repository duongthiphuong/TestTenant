/**
 * Gắn TC_IMP_363 vào bug #9200 và log TC_IMP_793.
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

const dup = await searchDuplicates({
  projectKey: 'MTTQ',
  title: '[Lắng nghe dân nói][Import Excel] File 999 dòng hợp lệ không lưu được',
  testId: 'TC_IMP_793',
});
const titles = (dup.matches || []).map((m) => ({ id: m.id, title: m.title, state: m.state }));

const evidence363 = path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W6/TC_IMP_363-xem-truoc.png');
const attach363 = await attachFile(9200, evidence363);
await patchWorkItem(9200, [
  {
    op: 'add',
    path: '/fields/System.History',
    value: 'QA ngày 11/12/2026 yêu cầu log thêm case TC_IMP_363. Case này cùng hiện tượng với bug đã log: dòng tình trạng «Đã giải quyết tại xã/phường» bị từ chối với thông báo «Thiếu đơn vị xử lý chính». Một dòng có nội dung kết quả «HĐND xã đã xem xét.», số văn bản «QĐ số 12/2026», ngày nộp 2026-05-10, công khai Dashboard «Có», đơn vị xử lý chính trống. Xem trước báo tổng 1 dòng, hợp lệ 0, lỗi 1. Không tạo hồ sơ.',
  },
]);

const screenshot = path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W10/TC_IMP_793-luu.png');
const created = await createBug({
  bundle: {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT https://ubmattran-caobang.ddns.net',
    feature: 'Import hồ sơ từ Excel',
    testId: 'TC_IMP_793',
    testName: 'File 999 dòng hợp lệ',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
    steps: [
      'Đăng nhập tài khoản quản trị.',
      'Mở màn Import từ Excel.',
      'Chọn file HoSo_Import_999rows.xlsx gồm 999 dòng hợp lệ.',
      'Bấm Kiểm tra xem trước, rồi Lưu vào hệ thống và Đồng ý.',
    ],
    actual: 'Xem trước báo tổng 999 dòng, hợp lệ 999, lỗi 0. Sau khi lưu, màn hình hiện thông báo tiếng Anh: The database operation was expected to affect 1 row(s), but actually affected 0 row(s); data may have been modified or deleted since entities were loaded. Không tạo hồ sơ.',
    expected: 'File 999 dòng hợp lệ lưu được và tạo hồ sơ từ các dòng hợp lệ. Thông báo lỗi, nếu có, phải bằng tiếng Việt.',
    source: 'run-tc',
    sourcePath: 'projects/MTTQ/results/import-excel/20261211-W10/TC_IMP_793-luu.png',
    evidence: { screenshot },
    automationNote: 'QA yêu cầu log bug ngày 11/12/2026',
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    reason: 'QA yêu cầu log bug.',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title: '[Lắng nghe dân nói][Import Excel] File 999 dòng hợp lệ không lưu được',
  iterationPath: ITER,
});

const area = await patchWorkItem(created.workItemId, [
  { op: 'add', path: '/fields/System.AreaPath', value: AREA },
]);
const previewAttach = await attachFile(created.workItemId, path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W10/TC_IMP_793-xem-truoc.png'));

const out = {
  duplicateTitles: titles,
  linked363: { workItemId: 9200, attachWarning: attach363 },
  bug793: {
    localId: 'L-90',
    id: created.workItemId,
    areaPath: area.fields?.['System.AreaPath'],
    iterationPath: area.fields?.['System.IterationPath'],
    taskboard: created.taskboardUrl,
    attachWarnings: created.attachWarnings || [],
    previewAttach,
  },
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(here, '_log-import-bugs-20261211-d.json'), JSON.stringify(out, null, 2));
