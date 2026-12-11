/**
 * Log các bug import / hoàn thành phối hợp đã được QA yêu cầu ngày 11/12/2026.
 * AreaPath: Portal\CitizenVoice. Iteration lấy theo work item 9191.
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
    localId: 'L-80',
    title: '[Lắng nghe dân nói][Import Excel] File vượt mốc 200 MB hiện trang 400 chung, không nói rõ file quá dung lượng',
    feature: 'Import hồ sơ từ Excel',
    testId: 'TC_IMP_094',
    testName: 'Dung lượng lớn hơn 1 byte so với mốc 200 MB theo MiB',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
    steps: [
      'Đăng nhập tài khoản quản trị.',
      'Mở màn Import từ Excel.',
      'Chọn file dung lượng 209715201 byte, lớn hơn 1 byte so với mốc 200 MB theo MiB.',
      'Bấm Kiểm tra xem trước.',
    ],
    actual: 'Hệ thống chuyển sang trang lỗi 400 với câu «Không thể hoàn tất yêu cầu lúc này.» Không tạo hồ sơ.',
    expected: 'Khi từ chối file quá dung lượng, thông báo phải rõ lý do file vượt giới hạn, bằng tiếng Việt trên màn import. Không đưa người dùng sang trang lỗi 400 chung.',
    screenshot: path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W2-lan2/TC_IMP_094-xem-truoc.png'),
    extra: [],
    sourcePath: 'projects/MTTQ/results/import-excel/20261211-W2-lan2/TC_IMP_094-xem-truoc.png',
  },
  {
    localId: 'L-81',
    title: '[Lắng nghe dân nói][Import Excel] Dòng «Đã giải quyết tại xã/phường» không tạo được hồ sơ, báo thiếu đơn vị xử lý chính',
    feature: 'Import hồ sơ từ Excel',
    testId: 'TC_IMP_702',
    testName: 'Luồng thành công tình trạng Đã giải quyết tại xã/phường',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
    steps: [
      'Đăng nhập tài khoản quản trị.',
      'Mở màn Import từ Excel.',
      'Chọn file một dòng, tình trạng «Đã giải quyết tại xã/phường», có nội dung kết quả, số văn bản «QĐ số 12/2026» và ngày nộp. Cột đơn vị xử lý chính để trống.',
      'Bấm Kiểm tra xem trước.',
    ],
    actual: 'Xem trước báo tổng 1 dòng, hợp lệ 0, lỗi 1. Dòng bị đánh lỗi «Thiếu đơn vị xử lý chính». Không tạo hồ sơ.',
    expected: 'Dòng hợp lệ với tình trạng «Đã giải quyết tại xã/phường» phải tạo được 1 hồ sơ.',
    screenshot: path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W1-lan3/TC_IMP_702-xem-truoc.png'),
    extra: [],
    sourcePath: 'projects/MTTQ/results/import-excel/20261211-W1-lan3/TC_IMP_702-xem-truoc.png',
  },
  {
    localId: 'L-82',
    title: '[Lắng nghe dân nói][Import Excel] Đơn vị xã Nguyên Bình hiện hộp thoại lỗi chung, không nêu lý do',
    feature: 'Import hồ sơ từ Excel',
    testId: 'TC_IMP_557',
    testName: 'Đơn vị xử lý chính hợp lệ: Ủy ban MTTQ Việt Nam Xã Nguyên Bình',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
    steps: [
      'Đăng nhập tài khoản quản trị.',
      'Mở màn Import từ Excel.',
      'Chọn file một dòng, tình trạng «Đã giao sở/ngành», đơn vị xử lý chính «Ủy ban MTTQ Việt Nam Xã Nguyên Bình».',
      'Bấm Kiểm tra xem trước.',
    ],
    actual: 'Màn hình hiện hộp thoại «Một lỗi đã xảy ra» và «Chi tiết lỗi không được gửi bởi máy chủ». Không tạo hồ sơ.',
    expected: 'Nếu đơn vị không được nhận ở bước này, hệ thống phải báo lý do cụ thể bằng tiếng Việt trên màn xem trước, giống các đơn vị xã lân cận. Không hiện hộp thoại lỗi chung không có chi tiết.',
    screenshot: path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W6/TC_IMP_557-xem-truoc.png'),
    extra: [],
    sourcePath: 'projects/MTTQ/results/import-excel/20261211-W6/TC_IMP_557-xem-truoc.png',
  },
  {
    localId: 'L-83',
    title: '[Lắng nghe dân nói][Import Excel] File bị từ chối hiện thông báo tiếng Anh «File contains corrupted data.»',
    feature: 'Import hồ sơ từ Excel',
    testId: 'TC_IMP_090',
    testName: 'File khoảng 1 MB',
    url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Import',
    steps: [
      'Đăng nhập tài khoản quản trị.',
      'Mở màn Import từ Excel.',
      'Chọn file Excel bị hệ thống từ chối, ví dụ file khoảng 1 MB của case đo dung lượng.',
      'Bấm Kiểm tra xem trước.',
    ],
    actual: 'Màn import hiện thông báo tiếng Anh «File contains corrupted data.» Không tạo hồ sơ. Cùng câu này xuất hiện khi từ chối file .exe đổi đuôi .xlsx, file xlsx bị cắt cụt, file zip đổi đuôi xlsx, và các file đo dung lượng khoảng 1 MB, khoảng 100 MB, quanh mốc 200 MB.',
    expected: 'Thông báo từ chối file phải bằng tiếng Việt, nói rõ file không đọc được hoặc không đúng định dạng.',
    screenshot: path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W2-lan2/TC_IMP_090-xem-truoc.png'),
    extra: [
      path.join(repo, 'projects/MTTQ/results/import-excel/20261211-W7/TC_IMP_690-xem-truoc.png'),
    ],
    sourcePath: 'projects/MTTQ/results/import-excel/20261211-W2-lan2/TC_IMP_090-xem-truoc.png',
  },
  {
    localId: 'L-84',
    title: '[Lắng nghe dân nói][Hồ sơ kiến nghị] Hoàn thành phối hợp mức 25% bị lỗi 409, thẻ không chuyển sang Hoàn thành',
    feature: 'Hoàn thành đơn vị phối hợp',
    testId: 'INT04_0000035',
    testName: 'Ban dân chủ MTTQ tỉnh Cao Bằng hoàn thành mức 25',
    url: 'https://ubmattran-caobang.ddns.net/Petitions/Detail',
    steps: [
      'Đăng nhập tài khoản đơn vị phối hợp Ban dân chủ MTTQ tỉnh Cao Bằng.',
      'Mở hồ sơ đang được giao phối hợp.',
      'Mở cập nhật tiến độ, chọn mức 25%, nhập kết quả, bấm Hoàn thành rồi Đồng ý.',
    ],
    actual: 'Máy chủ trả HTTP 409 cho thao tác hoàn thành. Trang hiện «Không thực hiện được thao tác. Vui lòng thử lại.» và «409 Không thể hoàn tất yêu cầu lúc này.» Thẻ phối hợp không chuyển sang Hoàn thành. Hồ sơ đo đã được dọn sau case.',
    expected: 'Sau khi chọn mức 25% và xác nhận Hoàn thành, thẻ phối hợp phải hiện Hoàn thành và lưu tiến độ 25%.',
    screenshot: path.join(repo, 'projects/MTTQ/results/hoso/202612111201-hoan-thanh-phoi-hop/shots/list-_ang_x_l_-KN-20261211-46156620-thuong.png'),
    extra: [
      path.join(repo, 'projects/MTTQ/results/hoso/202612111201-hoan-thanh-phoi-hop/shots/list-Theo_d_i-KN-20261211-46156620-thuong.png'),
    ],
    sourcePath: 'projects/MTTQ/results/hoso/202612111201-hoan-thanh-phoi-hop/results.jsonl',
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
fs.writeFileSync(path.join(here, '_log-import-bugs-20261211.json'), JSON.stringify(out, null, 2));
