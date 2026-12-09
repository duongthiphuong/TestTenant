/**
 * Log 12 bug manual test CongDuc (Product) → ADO Portal / Portal Merit
 * QA xác nhận 2026-12-08: 12 ticket riêng · area Portal\Portal Merit · env product
 * Iteration: Sprint 34 (đang dùng trên board Portal Merit)
 *
 * node projects/CongDuc/defects/log-bugs-manual-20261208.mjs
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../..');
const { createBug, buildAdoUrls } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));

const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const ENV = 'Product';
const URL = 'https://congduc-qc.qchub.vn/';
const SOURCE = 'manual-app · 2026-12-08 · QA Phuong';

const bugs = [
  {
    key: 'L-01',
    title: '[Đăng nhập] Thiếu dấu * cho trường bắt buộc',
    feature: 'Đăng nhập',
    steps: [
      'Mở màn Đăng nhập trên Product',
      'Quan sát nhãn các trường bắt buộc (tên đăng nhập / mật khẩu)',
    ],
    actual: 'Các trường bắt buộc không có dấu * (*) trên nhãn.',
    expected: 'Trường bắt buộc phải có dấu * (*) rõ ràng trên nhãn.',
  },
  {
    key: 'L-02',
    title: '[Đăng nhập] Validation message hiển thị tiếng Anh trên giao diện tiếng Việt',
    feature: 'Đăng nhập',
    steps: [
      'Mở màn Đăng nhập (locale/UI tiếng Việt)',
      'Bỏ trống trường bắt buộc hoặc nhập không hợp lệ rồi submit',
    ],
    actual: 'Thông báo validation hiển thị bằng tiếng Anh.',
    expected: 'Thông báo validation phải tiếng Việt, đồng bộ với giao diện VN.',
  },
  {
    key: 'L-03',
    title: '[Đăng nhập] Đăng nhập sai username/password — thông báo lỗi bị che và nội dung sai',
    feature: 'Đăng nhập',
    steps: [
      'Mở màn Đăng nhập',
      'Nhập sai tên đăng nhập hoặc mật khẩu',
      'Bấm đăng nhập',
    ],
    actual: 'Thông báo lỗi bị che khuất; nội dung hiện «Cố gắng đăng nhập không hợp lệ.»',
    expected: 'Thông báo lỗi hiển thị đầy đủ, không bị che; nội dung phù hợp nghiệp vụ (sai tên đăng nhập/mật khẩu).',
  },
  {
    key: 'L-04',
    title: '[Đăng nhập] Label và placeholder trường đăng nhập không thống nhất',
    feature: 'Đăng nhập',
    steps: ['Mở màn Đăng nhập', 'Đối chiếu nhãn và placeholder của trường đăng nhập'],
    actual: 'Label «Tên người dùng hoặc địa chỉ email» nhưng placeholder «Tên đăng nhập hoặc email».',
    expected: 'Label và placeholder dùng cùng thuật ngữ (thống nhất wording).',
  },
  {
    key: 'L-05',
    title: '[Đăng nhập] Username có khoảng trắng đầu/cuối không được trim trước khi đăng nhập',
    feature: 'Đăng nhập',
    steps: [
      'Mở màn Đăng nhập',
      'Nhập username đúng nhưng có khoảng trắng đầu và/hoặc cuối',
      'Nhập mật khẩu đúng và đăng nhập',
    ],
    actual: 'Hệ thống không trim space — đăng nhập thất bại dù username đúng (chỉ thừa khoảng trắng).',
    expected: 'Trim khoảng trắng đầu/cuối username trước khi xác thực.',
  },
  {
    key: 'L-06',
    title: '[Chung] Đơn vị tiền tệ hiển thị «đ» thay vì «VNĐ»',
    feature: 'Chung / hiển thị tiền tệ',
    steps: ['Mở các màn có số tiền trên Product', 'Quan sát đơn vị tiền tệ'],
    actual: 'Đơn vị tiền tệ đang hiển thị «đ».',
    expected: 'Đơn vị tiền tệ phải là «VNĐ».',
  },
  {
    key: 'L-07',
    title: '[Trang chủ] Artifact ghi «Đơn vị quản lý» trong khi product ghi «Địa chỉ»',
    feature: 'Trang chủ',
    steps: ['Mở Trang chủ Product', 'Đối chiếu nhãn artifact với bản product đang dùng'],
    actual: 'Artifact / UI ghi «Đơn vị quản lý».',
    expected: 'Nhãn phải là «Địa chỉ» (đúng như product).',
  },
  {
    key: 'L-08',
    title: '[Trang chủ] Ảnh thiếu nguồn',
    feature: 'Trang chủ',
    steps: ['Mở Trang chủ', 'Cuộn xuống các ảnh hiển thị'],
    actual: 'Dưới các ảnh không có thông tin nguồn.',
    expected: 'Mỗi ảnh phải có nguồn (credit / attribution) bên dưới.',
  },
  {
    key: 'L-09',
    title: '[Phát tâm công đức] Placeholder «Tên tổ chức / doanh nghiệp» chưa đúng copy',
    feature: 'Phát tâm công đức',
    steps: [
      'Mở form Phát tâm công đức',
      'Quan sát placeholder trường «Tên tổ chức / doanh nghiệp»',
    ],
    actual: 'Placeholder hiện «VD: Công ty / tổ chức ABC».',
    expected: 'Placeholder phải là «VD: Công ty TNHH...».',
  },
  {
    key: 'L-10',
    title: '[Phát tâm công đức] Chọn Ẩn danh thiếu alert về bảng vàng',
    feature: 'Phát tâm công đức',
    steps: ['Mở form Phát tâm công đức', 'Chọn tùy chọn Ẩn danh'],
    actual: 'Không có alert giải thích.',
    expected: 'Hiện alert: «Bảng vàng sẽ hiển thị “Phát tâm ẩn danh”. Không cần ghi họ tên.»',
  },
  {
    key: 'L-11',
    title: '[Bia lưu danh công đức] Filter theo kỳ/quý — cần filter theo Tháng',
    feature: 'Bia lưu danh công đức',
    steps: ['Mở Bia lưu danh công đức', 'Mở bộ lọc thời gian'],
    actual: 'Filter theo kỳ / quý.',
    expected: 'Filter theo Tháng, ví dụ T12/2026.',
  },
  {
    key: 'L-12',
    title: '[Công khai thu – chi] Thiếu filter theo Kỳ',
    feature: 'Công khai thu – chi',
    steps: ['Mở màn Công khai thu – chi', 'Quan sát vùng bộ lọc'],
    actual: 'Không có filter theo Kỳ.',
    expected: 'Có filter theo Kỳ.',
  },
];

const outPath = path.join(dir, '_created-20261208.json');
const results = [];

for (const b of bugs) {
  const r = await createBug({
    bundle: {
      project: 'CongDuc',
      projectKey: 'CongDuc',
      env: ENV,
      feature: b.feature,
      testId: `MANUAL-${b.key}`,
      testName: b.title,
      url: URL,
      steps: b.steps,
      expected: b.expected,
      actual: b.actual,
      source: SOURCE,
      sourcePath: 'projects/CongDuc/defects/BUG-LIST.md',
      automationNote: 'Manual – test trên app Product',
      evidenceNote: 'QA manual 2026-12-08 (không có screenshot đính kèm lúc log)',
    },
    analysis: {
      classification: 'PRODUCT_BUG',
      evidenceStrength: 'strong',
      eligibleForAdo: true,
      proposedTitle: b.title,
      reason: 'QA xác nhận bug manual trên Product; tạo 12 ticket riêng.',
    },
    guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
    title: b.title,
    iterationPath: ITER,
  });

  const row = {
    key: b.key,
    title: b.title,
    workItemId: r.workItemId,
    taskboardUrl: r.taskboardUrl,
    editUrl: r.editUrl,
    areaPath: r.areaPath,
    iterationPath: r.iterationPath,
    attachWarnings: r.attachWarnings,
  };
  results.push(row);
  console.log(`${b.key} → #${r.workItemId}`);
}

fs.writeFileSync(outPath, JSON.stringify({ createdAt: new Date().toISOString(), iteration: ITER, results }, null, 2), 'utf8');
console.log('Wrote', outPath);
console.log(JSON.stringify(results.map((x) => ({ key: x.key, id: x.workItemId, url: x.taskboardUrl })), null, 2));
