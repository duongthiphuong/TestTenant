/**
 * Log bug QA yêu cầu ngày 11/12/2026, đợt xác nhận thứ hai.
 * AreaPath: Portal\CitizenVoice. Iteration theo work item 9191.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const { createBug, uploadAttachment } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));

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

async function setAreaPath(workItemId) {
  const url = `https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems/${workItemId}?api-version=7.1`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { Authorization: authHeader(), 'Content-Type': 'application/json-patch+json' },
    body: JSON.stringify([{ op: 'add', path: '/fields/System.AreaPath', value: AREA }]),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`setAreaPath ${res.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

async function attachExtra(workItemId, files) {
  const warnings = [];
  for (const file of files) {
    if (!fs.existsSync(file)) {
      warnings.push('missing ' + path.basename(file));
      continue;
    }
    const attUrl = await uploadAttachment(file);
    if (!attUrl) {
      warnings.push('upload fail ' + path.basename(file));
      continue;
    }
    const relUrl = `https://dev.azure.com/bpn25106/Portal/_apis/wit/workItems/${workItemId}?api-version=7.1`;
    const res = await fetch(relUrl, {
      method: 'PATCH',
      headers: { Authorization: authHeader(), 'Content-Type': 'application/json-patch+json' },
      body: JSON.stringify([
        { op: 'add', path: '/relations/-', value: { rel: 'AttachedFile', url: attUrl, attributes: { comment: path.basename(file) } } },
      ]),
    });
    if (!res.ok) warnings.push(`attach ${path.basename(file)}: ${res.status}`);
  }
  return warnings;
}

const bugs = [
  {
    localId: 'L-85',
    title: '[Lắng nghe dân nói][Import Excel] File 1000 dòng hợp lệ không lưu được, hiện lỗi xung đột dữ liệu',
    feature: 'Import hồ sơ từ Excel',
    testId: 'TC_IMP_794',
    testName: 'File 1000 dòng hợp lệ',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
    steps: [
      'Đăng nhập tài khoản quản trị.',
      'Mở màn Import từ Excel.',
      'Chọn file 1000 dòng hợp lệ.',
      'Bấm Kiểm tra xem trước, rồi Lưu vào hệ thống và Đồng ý.',
    ],
    actual: 'Xem trước báo tổng 1000 dòng, hợp lệ 1000, lỗi 0. Sau khi lưu, màn hình hiện thông báo tiếng Anh về xung đột dữ liệu: thao tác được kỳ vọng cập nhật 1 dòng nhưng thực tế cập nhật 0 dòng. Không tạo hồ sơ nào.',
    expected: 'File 1000 dòng hợp lệ phải lưu được và tạo đủ hồ sơ từ các dòng hợp lệ.',
    screenshot: path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W1-794c/TC_IMP_794-luu.png'),
    extra: [path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W1-794c/TC_IMP_794-xem-truoc.png')],
    sourcePath: 'projects/MTTQ/results/import-excel/20261211-W1-794c/TC_IMP_794-luu.png',
  },
  {
    localId: 'L-86',
    title: '[Lắng nghe dân nói][Import Excel] Mẫu UAT còn lĩnh vực «a - a» và «aaa - aaa»',
    feature: 'Import hồ sơ từ Excel',
    testId: 'TC_IMP_004',
    testName: 'Danh mục lĩnh vực trên mẫu production và mẫu UAT',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
    steps: [
      'Đăng nhập tài khoản quản trị.',
      'Mở màn Import từ Excel.',
      'Tải mẫu Excel.',
      'Đọc danh mục lĩnh vực trên mẫu.',
    ],
    actual: 'Mẫu tải từ UAT có các lĩnh vực «a - a» và «aaa - aaa», cùng các lĩnh vực LV00 đến LV16.',
    expected: 'Mẫu phát hành không được chứa lĩnh vực «a - a». Hai giá trị «a - a» và «aaa - aaa» trên UAT cần được dọn.',
    screenshot: path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W0/mau-tai-w0.xlsx'),
    extra: [],
    sourcePath: 'projects/MTTQ/results/import-excel/20261211-W0/mau-tai-w0.xlsx',
  },
  {
    localId: 'L-87',
    title: '[Lắng nghe dân nói][Import Excel] Đơn vị «Sở Tài chính Cao Bằng» bị từ chối vì không tìm thấy đơn vị xử lý chính',
    feature: 'Import hồ sơ từ Excel',
    testId: 'TC_IMP_677',
    testName: 'Đơn vị có hậu tố: Sở Tài chính Cao Bằng',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
    steps: [
      'Đăng nhập tài khoản quản trị.',
      'Mở màn Import từ Excel.',
      'Chọn file một dòng, tình trạng «Đã giao sở/ngành», đơn vị xử lý chính «Sở Tài chính Cao Bằng».',
      'Bấm Kiểm tra xem trước.',
    ],
    actual: 'Xem trước báo tổng 1 dòng, hợp lệ 0, lỗi 1. Dòng bị từ chối với thông báo «Không tìm thấy đơn vị xử lý chính» và «Thiếu đơn vị xử lý chính». Không tạo hồ sơ. Cùng kiểu từ chối có ở «Sở Xây dựng Cao Bằng», «Sở Nội vụ Cao Bằng» và «Sở Tài nguyên và Môi trường Cao Bằng».',
    expected: 'Tên đơn vị có thêm hậu tố « Cao Bằng» cần được xử lý rõ: hoặc nhận đúng đơn vị, hoặc báo lỗi nêu đúng tên đơn vị không khớp danh mục.',
    screenshot: path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W6/TC_IMP_677-xem-truoc.png'),
    extra: [],
    sourcePath: 'projects/MTTQ/results/import-excel/20261211-W6/TC_IMP_677-xem-truoc.png',
  },
];

const out = [];
for (const bug of bugs) {
  const created = await createBug({
    bundle: {
      project: 'MTTQ',
      projectKey: 'MTTQ',
      env: 'UAT https://ubmattran-caobang.ddns.net',
      feature: bug.feature,
      testId: bug.testId,
      testName: bug.testName,
      url: bug.url,
      steps: bug.steps,
      actual: bug.actual,
      expected: bug.expected,
      source: 'run-tc',
      sourcePath: bug.sourcePath,
      evidence: { screenshot: bug.screenshot },
      automationNote: 'QA yêu cầu log bug ngày 11/12/2026',
    },
    analysis: {
      classification: 'PRODUCT_BUG',
      evidenceStrength: 'strong',
      eligibleForAdo: true,
      reason: 'QA yêu cầu log bug.',
    },
    guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
    title: bug.title,
    iterationPath: ITER,
  });
  const area = await setAreaPath(created.workItemId);
  const extraWarn = await attachExtra(created.workItemId, bug.extra);
  out.push({
    localId: bug.localId,
    id: created.workItemId,
    title: bug.title,
    areaPath: area.fields?.['System.AreaPath'],
    iterationPath: area.fields?.['System.IterationPath'],
    taskboard: created.taskboardUrl,
    attachWarnings: [...(created.attachWarnings || []), ...extraWarn],
  });
}

console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(here, '_log-import-bugs-20261211-b.json'), JSON.stringify(out, null, 2));
