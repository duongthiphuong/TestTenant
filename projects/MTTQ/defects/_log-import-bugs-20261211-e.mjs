/**
 * Log TC_IMP_669 và TC_IMP_799.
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

async function logOne(spec) {
  const dup = await searchDuplicates({
    projectKey: 'MTTQ',
    title: spec.title,
    testId: spec.testId,
  });
  const created = await createBug({
    bundle: {
      project: 'MTTQ',
      projectKey: 'MTTQ',
      env: 'UAT https://ubmattran-caobang.ddns.net',
      feature: 'Import hồ sơ từ Excel',
      testId: spec.testId,
      testName: spec.testName,
      url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
      steps: spec.steps,
      actual: spec.actual,
      expected: spec.expected,
      source: 'run-tc',
      sourcePath: spec.sourcePath,
      evidence: { screenshot: spec.screenshot },
      automationNote: 'QA yêu cầu log bug ngày 11/12/2026',
    },
    analysis: {
      classification: 'PRODUCT_BUG',
      evidenceStrength: 'strong',
      eligibleForAdo: true,
      reason: 'QA yêu cầu log bug.',
    },
    guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
    title: spec.title,
    iterationPath: ITER,
  });
  const area = await patchWorkItem(created.workItemId, [
    { op: 'add', path: '/fields/System.AreaPath', value: AREA },
  ]);
  const extra = [];
  for (const file of spec.extra || []) extra.push(await attachFile(created.workItemId, file));
  return {
    testId: spec.testId,
    id: created.workItemId,
    areaPath: area.fields?.['System.AreaPath'],
    iterationPath: area.fields?.['System.IterationPath'],
    taskboard: created.taskboardUrl,
    attachWarnings: created.attachWarnings || [],
    extra,
    duplicates: (dup.matches || []).map((m) => ({ id: m.id, title: m.title, state: m.state })),
  };
}

const bug669 = await logOne({
  testId: 'TC_IMP_669',
  testName: 'Ghi mã NEW tại cột S',
  title: '[Lắng nghe dân nói][Import Excel] Mã NEW ở cột tình trạng được nhận, khi lưu hiện lỗi tiếng Anh',
  steps: [
    'Đăng nhập tài khoản quản trị.',
    'Mở màn Import từ Excel.',
    'Chọn file một dòng, cột tình trạng ghi mã NEW.',
    'Bấm Kiểm tra xem trước, rồi Lưu vào hệ thống và Đồng ý.',
  ],
  actual: 'Xem trước báo tổng 1 dòng, hợp lệ 1, lỗi 0. Sau khi lưu, màn hình hiện thông báo tiếng Anh: The database operation was expected to affect 1 row(s), but actually affected 0 row(s); data may have been modified or deleted since entities were loaded. Không tạo hồ sơ.',
  expected: 'Nếu mã NEW không hợp lệ, dòng phải bị từ chối bằng thông báo tiếng Việt. Nếu mã được nhận, lưu phải tạo hồ sơ hoặc báo lỗi tiếng Việt.',
  sourcePath: 'projects/MTTQ/results/import-excel/20261211-W6/TC_IMP_669-luu.png',
  screenshot: path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W6/TC_IMP_669-luu.png'),
  extra: [path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W6/TC_IMP_669-xem-truoc.png')],
});

const bug799 = await logOne({
  testId: 'TC_IMP_799',
  testName: 'File 10000 dòng',
  title: '[Lắng nghe dân nói][Import Excel] File 10000 dòng bị từ chối vì vượt quá số dòng cho phép',
  steps: [
    'Đăng nhập tài khoản quản trị.',
    'Mở màn Import từ Excel.',
    'Chọn file 10000 dòng hợp lệ.',
    'Bấm Kiểm tra xem trước.',
  ],
  actual: 'Sau khi chạy lại đúng file 10000 dòng, hệ thống từ chối và hiện «Vượt quá số dòng cho phép.» Không tạo hồ sơ. Lượt trước dùng nhầm file 1000 dòng và hiện thông báo tiếng Anh về xung đột dữ liệu, trùng hiện tượng L-85.',
  expected: 'QA chốt giới hạn là 1000 dòng. Khi file vượt giới hạn, thông báo phải bằng tiếng Việt.',
  sourcePath: 'projects/MTTQ/results/import-excel/20261211-check-lai-dot-4/TC_IMP_799-xem-truoc.png',
  screenshot: path.join(repo, 'projects/MTTQ/results/import-excel/20261211-check-lai-dot-4/TC_IMP_799-xem-truoc.png'),
});

const out = { bug669, bug799 };
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(here, '_log-import-bugs-20261211-e.json'), JSON.stringify(out, null, 2));
