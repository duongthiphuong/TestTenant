// Log L-48 (QA xác nhận 07/10 ~14:48, D-21) lên ADO. Iteration: Sprint 34 (QA xác nhận cho L-47 cùng ngày).
// node log-bug-l48.mjs [--tim-trung]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { loadEnv } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

loadEnv();
const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const { createBug, searchDuplicates } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
const RUN = path.join(repo, 'projects/MTTQ/results/tongquan/202610071455-d21');
const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';

const title = '[Lắng nghe dân nói][Admin][Tổng quan] Chọn Từ ngày lớn hơn Đến ngày ở ô Khoảng thời gian Lỗi: không báo lỗi, danh sách rỗng';

if (process.argv.includes('--tim-trung')) {
  for (const t of ['Tổng quan Từ ngày lớn hơn Đến ngày', 'Khoảng thời gian', 'Tổng quan ngày']) {
    const r = await searchDuplicates({ projectKey: 'MTTQ', title: t, testId: 'TQ01_120' });
    console.log(t, '\n' + r.matches.map((x) => `  #${x.id} [${x.state}] ${x.title}`).join('\n'));
  }
  process.exit(0);
}

const r = await createBug({
  bundle: {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT',
    testId: 'TQ01_120',
    testName: 'Từ ngày sau đến ngày',
    url: 'https://ubmattran-caobang.ddns.net/admin/Home',
    expected: 'Chặn lọc và báo «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu» (QC-CHUNG-01), không tải danh sách sai.',
    actual:
      'Bước: đăng nhập quản trị → Tổng quan /admin/Home → ô Khoảng thời gian chọn ngày bắt đầu 05/10/2026, ngày kết thúc 01/10/2026 (tương đương /admin/Home?FromDate=2026-10-05&ToDate=2026-10-01) → Lọc. ' +
      'Kết quả: không có thông báo lỗi, danh sách hồ sơ rỗng (0 dòng). Cùng dạng bug #8222 ở trang công khai.',
    source: 'run-tc',
    sourcePath: 'projects/MTTQ/results/tongquan/202610071455-d21/BATCH-REPORT.md · BUG-LIST.md L-48',
    evidence: { screenshot: path.join(RUN, 'evidence/TQ01_120_tu-lon-hon-den.png') },
  },
  analysis: { classification: 'PRODUCT_BUG', evidenceStrength: 'strong', eligibleForAdo: true, reason: 'QA xác nhận bug 07/10/2026 ~14:48 (decisions.md D-21). Sổ gốc: BUG-LIST.md L-48.' },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});
console.log(JSON.stringify({ l: 'L-48', id: r.workItemId, taskboard: r.taskboardUrl, attachWarnings: r.attachWarnings }));
