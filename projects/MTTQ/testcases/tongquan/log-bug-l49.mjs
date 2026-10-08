// Log L-49 (QA xác nhận 07/10 ~15:00, D-21) lên ADO. Iteration: Sprint 34.
// node log-bug-l49.mjs [--tim-trung]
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

const title = '[Lắng nghe dân nói][Admin][Tổng quan] Ô tìm kiếm gõ nội dung không dấu Lỗi: không ra hồ sơ có nội dung có dấu';

if (process.argv.includes('--tim-trung')) {
  for (const t of ['Tổng quan tìm kiếm không dấu', 'tìm kiếm không dấu', 'không dấu']) {
    const r = await searchDuplicates({ projectKey: 'MTTQ', title: t, testId: 'TQ01_020' });
    console.log(t, '\n' + r.matches.map((x) => `  #${x.id} [${x.state}] ${x.title}`).join('\n'));
  }
  process.exit(0);
}

const r = await createBug({
  bundle: {
    project: 'MTTQ',
    projectKey: 'MTTQ',
    env: 'UAT',
    testId: 'TQ01_020',
    testName: 'Filter tiếng Việt có dấu và không dấu',
    url: 'https://ubmattran-caobang.ddns.net/admin/Home',
    expected: 'Gõ không dấu vẫn ra các hồ sơ có nội dung tương ứng có dấu (QC-CHUNG-13: tìm gần đúng không phân biệt dấu).',
    actual:
      'Bước: đăng nhập quản trị → Tổng quan /admin/Home → ô «Tìm theo mã hồ sơ, nội dung...» gõ «kiến nghị» (lấy từ cột Nội dung kiến nghị của dòng đầu) → Lọc: 10 dòng. Xóa, gõ «kien nghi» → Lọc. ' +
      'Kết quả: 0 dòng, không ra hồ sơ nào dù nội dung có «kiến nghị».',
    source: 'run-tc',
    sourcePath: 'projects/MTTQ/results/tongquan/202610071455-d21/BATCH-REPORT.md · BUG-LIST.md L-49',
    evidence: { screenshot: path.join(RUN, 'evidence/TQ01_020_khong-dau.png') },
  },
  analysis: { classification: 'PRODUCT_BUG', evidenceStrength: 'strong', eligibleForAdo: true, reason: 'QA xác nhận bug 07/10/2026 ~15:00 (decisions.md D-21). Sổ gốc: BUG-LIST.md L-49.' },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});
console.log(JSON.stringify({ l: 'L-49', id: r.workItemId, taskboard: r.taskboardUrl, attachWarnings: r.attachWarnings }));
