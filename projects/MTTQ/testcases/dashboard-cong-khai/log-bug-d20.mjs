// Log L-62 (QA xác nhận 07/10 09:59, D-25) lên ADO. Iteration QA xác nhận: Sprint 34.
// node log-bug-d20.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { loadEnv } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

loadEnv();
const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const { createBug } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
const RUN = path.join(repo, 'projects/MTTQ/results/dashboard-cong-khai/202610071003-d20');
const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';

const b = {
  l: 'L-62',
  title: '[Lắng nghe dân nói][Trang công khai] Danh sách hồ sơ không hiện tổng số hồ sơ',
  testId: 'PUB01_285',
  testName: 'Phân trang — Tổng số bản ghi hiện đúng',
  expected: 'Danh sách hiện tổng số hồ sơ đúng theo bộ lọc đang áp (khớp totalCount của API danh sách).',
  actual: 'Bước: mở trang chủ (không đăng nhập) → kéo xuống Danh sách hồ sơ kiến nghị, không chọn bộ lọc. Kết quả: vùng danh sách chỉ có tiêu đề, nút sắp xếp «Ngày tiếp nhận» và nút trang 1 2 3 4 5; không có tổng số hồ sơ ở đâu, trong khi GET /api/public/dashboard/petitions?SkipCount=0&MaxResultCount=10&Sorting=ReceivedAt%20DESC trả totalCount=655 (đo 07/10/2026).',
  shot: 'evidence/PUB01_285/PUB01_285__phan-trang-khong-tong.png',
};

const r = await createBug({
  bundle: {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT',
    testId: b.testId,
    testName: b.testName,
    url: 'https://ubmattran-caobang.ddns.net/',
    expected: b.expected,
    actual: b.actual,
    source: 'run-tc',
    sourcePath: `projects/MTTQ/results/dashboard-cong-khai/202610071003-d20/BATCH-REPORT.md · BUG-LIST.md ${b.l}`,
    evidence: { screenshot: path.join(RUN, b.shot) },
  },
  analysis: {
    classification: 'PRODUCT_BUG',
    evidenceStrength: 'strong',
    eligibleForAdo: true,
    reason: `QA xác nhận bug 07/10/2026 09:59 (decisions.md D-25). Sổ gốc: BUG-LIST.md ${b.l}.`,
  },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title: b.title,
  iterationPath: ITER,
});
console.log(JSON.stringify({ l: b.l, id: r.workItemId, taskboard: r.taskboardUrl, attachWarnings: r.attachWarnings }));
