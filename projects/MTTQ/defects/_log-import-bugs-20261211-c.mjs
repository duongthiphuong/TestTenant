/**
 * Gắn TC_IMP_708 vào bug #9200 và log TC_IMP_655.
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
  title: '[Lắng nghe dân nói][Import Excel] Xã/phường thụ lý «HĐND Phường Thục Phán» bị từ chối',
  testId: 'TC_IMP_655',
});
const titles = (dup.matches || []).map((m) => ({ id: m.id, title: m.title }));

const evidence708 = path.join(repo, 'projects/MTTQ/results/import-excel/20261211-716-708-dung-case/TC_IMP_708-xem-truoc.png');
const attach708 = await attachFile(9200, evidence708);
await patchWorkItem(9200, [
  {
    op: 'add',
    path: '/fields/System.History',
    value: 'QA ngày 11/12/2026 yêu cầu gắn thêm case TC_IMP_708 vào bug này. Lượt chạy đúng một dòng: tình trạng «Đã giải quyết tại xã/phường», nội dung kết quả trống, số văn bản «QĐ số 12/2026», ngày nộp 2026-05-10, cột đơn vị xử lý chính trống. Xem trước báo tổng 1 dòng, hợp lệ 0, lỗi 1. Thông báo «Thiếu đơn vị xử lý chính; Tình trạng đã giải quyết bắt buộc có nội dung kết quả/trả lời». Không tạo hồ sơ.',
  },
]);

const screenshot = path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W6/TC_IMP_655-xem-truoc.png');
const created = await createBug({
  bundle: {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT https://ubmattran-caobang.ddns.net',
    feature: 'Import hồ sơ từ Excel',
    testId: 'TC_IMP_655',
    testName: 'Xã/phường HĐND Phường Thục Phán',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
    steps: [
      'Đăng nhập tài khoản quản trị.',
      'Mở màn Import từ Excel.',
      'Chọn file một dòng, cột xã/phường thụ lý ghi «HĐND Phường Thục Phán», tình trạng «Mới tiếp nhận».',
      'Bấm Kiểm tra xem trước.',
    ],
    actual: 'Xem trước báo tổng 1 dòng, hợp lệ 0, lỗi 1. Dòng bị từ chối với thông báo «Xã/Phường thụ lý phải là Ủy ban MTTQ (không dùng HĐND/UBND)» và «Chưa có quy trình đã xuất bản: —». Không tạo hồ sơ. Các cột còn lại dùng cùng giá trị với dòng «Mới tiếp nhận» đã lưu được, khác biệt nghiệp vụ là cột xã/phường thụ lý.',
    expected: 'QA yêu cầu log việc từ chối giá trị «HĐND Phường Thục Phán» ở cột xã/phường thụ lý.',
    source: 'run-tc',
    sourcePath: 'projects/MTTQ/results/import-excel/20261211-W6/TC_IMP_655-xem-truoc.png',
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
  title: '[Lắng nghe dân nói][Import Excel] Xã/phường thụ lý «HĐND Phường Thục Phán» bị từ chối',
  iterationPath: ITER,
});

const area = await patchWorkItem(created.workItemId, [
  { op: 'add', path: '/fields/System.AreaPath', value: AREA },
]);

const out = {
  duplicateTitles: titles,
  linked708: { workItemId: 9200, attachWarning: attach708 },
  bug655: {
    localId: 'L-88',
    id: created.workItemId,
    areaPath: area.fields?.['System.AreaPath'],
    iterationPath: area.fields?.['System.IterationPath'],
    taskboard: created.taskboardUrl,
    attachWarnings: created.attachWarnings || [],
  },
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(here, '_log-import-bugs-20261211-c.json'), JSON.stringify(out, null, 2));
