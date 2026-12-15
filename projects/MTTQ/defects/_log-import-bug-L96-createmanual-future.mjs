/**
 * Log CreateManual: hồ sơ đã giải quyết với ngày tiếp nhận / submittedAt tương lai → L-96.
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
const EVID = path.join(repo, 'projects/MTTQ/results/import-excel/20261215-createmanual-ngay-nop-tuong-lai');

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

const title = '[Lắng nghe dân nói][CreateManual] Hồ sơ đã giải quyết chấp nhận ngày tiếp nhận ở tương lai';
const dup = await searchDuplicates({ projectKey: 'MTTQ', title, testId: 'CreateManual-future-receivedAt' });

const created = await createBug({
  bundle: {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT https://ubmattran-caobang.ddns.net',
    feature: 'Tạo hồ sơ thủ công',
    testId: 'CreateManual-future-receivedAt',
    testName: 'Đã giải quyết + ngày tiếp nhận tương lai',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/CreateManual',
    steps: [
      'Đăng nhập tài khoản quản trị.',
      'Mở /admin/Petitions/CreateManual.',
      'Chọn cấp xã/phường, địa bàn Phường Thục Phán, tình trạng «Đã giải quyết tại xã/phường», đơn vị xử lý chính Ủy ban MTTQ Việt Nam Phường Thục Phán.',
      'Đặt Ngày tiếp nhận = 31/12/2026, nhập nội dung kết quả, bấm Lưu.',
    ],
    actual: 'Hệ thống lưu hồ sơ KN-20261215-D933CF5C trạng thái «Đã xử lý, chờ công khai» (PUBLIC_DONE), bước B5M. API receivedAt=2026-12-31, processingResults.submittedAt=2026-12-31. Form CreateManual không có ô «Ngày nộp kết quả» riêng; submittedAt theo ngày tiếp nhận. Không có thông báo từ chối ngày tương lai. Hồ sơ đã soft-delete, remain marker = 0.',
    expected: 'Không cho tạo hồ sơ đã giải quyết / đã xử lý với ngày tiếp nhận (và ngày kết quả gắn theo) ở tương lai so với ngày hiện tại. Phải báo lỗi rõ trên form.',
    source: 'run-tc',
    sourcePath: 'projects/MTTQ/results/import-excel/20261215-createmanual-ngay-nop-tuong-lai/REPORT-FUTURE-HTTP.md',
    evidence: { screenshot: path.join(EVID, '07-chi-tiet-future-http.png') },
    automationNote: 'QA yêu cầu đo và log trước khi đóng dự án 15/12/2026. Liên quan L-95 (import ngày nộp tương lai). BUG-LIST L-96.',
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    reason: 'QA yêu cầu đo CreateManual và log bug.',
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});

const area = await patchWorkItem(created.workItemId, [
  { op: 'add', path: '/fields/System.AreaPath', value: AREA },
]);
const extra = await attachFile(created.workItemId, path.join(EVID, 'petition-api-future-http.json'));

const out = {
  localId: 'L-96',
  id: created.workItemId,
  areaPath: area.fields?.['System.AreaPath'],
  iterationPath: area.fields?.['System.IterationPath'],
  title: area.fields?.['System.Title'],
  taskboard: created.taskboardUrl,
  extra,
  duplicates: (dup.matches || []).slice(0, 5).map((m) => ({ id: m.id, title: m.title, state: m.state })),
};
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(here, '_log-import-bug-L96-createmanual-future.json'), JSON.stringify(out, null, 2));
