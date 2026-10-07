// Log L-43, L-44, L-45 (QA xác nhận 06/10 17:39, D-19) lên ADO. Iteration QA xác nhận: Sprint 34.
// node log-bug-d19.mjs [--chi=L-45]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { loadEnv } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

loadEnv();
const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const { createBug } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
const RUN = path.join(repo, 'projects/MTTQ/results/dashboard-cong-khai/202610061747-nhom-c');
const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const URL = 'https://ubmattran-caobang.ddns.net/';
const chi = (process.argv.find((a) => a.startsWith('--chi=')) || '').slice(6).split(',').filter(Boolean);

const BUGS = [
  {
    l: 'L-43',
    title: '[Lắng nghe dân nói][Trang công khai] Bộ lọc hồ sơ: Từ ngày lớn hơn Đến ngày không báo lỗi, danh sách rỗng',
    testId: 'PUB01_195, PUB01_212',
    testName: 'Từ ngày 31/01/2026, Đến ngày 01/01/2026 → bấm Lọc',
    expected: 'Chặn lọc và báo «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu» tại ô Đến ngày (QC-CHUNG-01).',
    actual: 'Bước: mở trang chủ (không đăng nhập) → Bộ lọc hồ sơ: Từ ngày 31/01/2026, Đến ngày 01/01/2026 → Lọc. Kết quả: không có thông báo lỗi; trang vẫn gọi GET /api/public/dashboard/petitions?...&FromDate=2026-01-31&ToDate=2026-01-01 → 200, 0 hồ sơ; danh sách hiện «Chưa có hồ sơ công khai phù hợp bộ lọc».',
    shot: 'evidence/PUB01_195/PUB01_195__tu-lon-hon-den.png',
  },
  {
    l: 'L-44',
    title: '[Lắng nghe dân nói][Trang công khai] Bộ lọc Trạng thái thiếu «Tiếp nhận» dù danh sách có hồ sơ trạng thái này',
    testId: 'PUB01_121, PUB01_259',
    testName: 'Combobox Trạng thái đủ theo danh mục · Cột trạng thái đúng nhãn',
    expected: 'Mọi nhãn trạng thái xuất hiện trong cột Trạng thái của danh sách đều chọn được ở combobox Trạng thái (thêm «Tiếp nhận»), hoặc hồ sơ «Tiếp nhận» không hiện trên danh sách công khai — BA chốt hướng.',
    actual: 'Bước: mở trang chủ (không đăng nhập) → xem danh sách: KN-20261002-5297548D nhãn «Tiếp nhận» → mở combobox Trạng thái. Kết quả: combobox có Tất cả · Phân loại / chuyển xử lý · Đang xử lý · Chờ gửi đánh giá · Đang đánh giá · Đã xử lý, chờ công khai · Đã công khai kết quả — không có «Tiếp nhận»; /api/public/petitions/form-options → statuses không có mã NEW, trong khi API danh sách có hồ sơ status=NEW (1/655, đo 06/10). Không lọc được hồ sơ ở trạng thái này.',
    shot: 'evidence/PUB01_121/PUB01_121__droplist-trang-thai-va-luoi.png',
  },
  {
    l: 'L-45',
    title: '[Lắng nghe dân nói][Trang công khai] Danh sách hồ sơ: nội dung dài bị cắt «…», không có tooltip xem đủ',
    testId: 'PUB01_270',
    testName: 'Lưới danh sách — Chữ dài cắt ... và xem đủ khi hover',
    expected: 'Xem được đủ nội dung ngay trên danh sách, vd tooltip/title khi rê chuột lên đoạn bị cắt.',
    actual: 'Bước: mở trang chủ (không đăng nhập) → danh sách hồ sơ → rê chuột lên nội dung dài dưới mã hồ sơ (vd KN-20260929-3DCA6F35). Kết quả: nội dung cắt sau 2 dòng kèm «…» (div.cv-table__sub, -webkit-line-clamp: 2), không có title, không có tooltip, bảng không cuộn ngang. Trang 1 có 3 dòng bị cắt.',
    shot: 'evidence/PUB01_270/PUB01_270__chu-bi-cat.png',
    priority: 4,
  },
];

for (const b of BUGS.filter((x) => !chi.length || chi.includes(x.l))) {
  const bundle = {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT',
    testId: b.testId,
    testName: b.testName,
    url: URL,
    expected: b.expected,
    actual: b.actual,
    source: 'run-tc',
    sourcePath: `projects/MTTQ/results/dashboard-cong-khai/202610061747-nhom-c/BATCH-REPORT.md · BUG-LIST.md ${b.l}`,
    evidence: { screenshot: path.join(RUN, b.shot) },
  };
  const analysis = {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    reason: `QA xác nhận bug 06/10/2026 17:39 (decisions.md D-19). Sổ gốc: BUG-LIST.md ${b.l}.`,
  };
  const r = await createBug({
    bundle,
    analysis,
    guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
    title: b.title,
    iterationPath: ITER,
    priority: b.priority,
  });
  console.log(JSON.stringify({ l: b.l, id: r.workItemId, taskboard: r.taskboardUrl, attachWarnings: r.attachWarnings }));
}
