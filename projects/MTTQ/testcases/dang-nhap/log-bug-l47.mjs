// Log L-47 (QA xác nhận 07/10 ~13:50, D-20) lên ADO. Iteration theo lần log D-19: Sprint 34.
// node log-bug-l47.mjs [--tim-trung]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { loadEnv } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

loadEnv();
const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const { createBug, searchDuplicates } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
const RUN = path.join(repo, 'projects/MTTQ/results/dang-nhap/2026-10-04');
const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';

const title = '[Lắng nghe dân nói][Đăng nhập] Nhập số điện thoại sai định dạng (thêm -, dấu cách, #, ++84) hoặc dạng +84 Lỗi: vẫn đăng nhập được';
const testId = 'DN_54, DN_56, DN_59, DN_62, DN_63';

if (process.argv.includes('--tim-trung')) {
  for (const t of [title, 'Đăng nhập số điện thoại', 'Đăng nhập SĐT']) {
    console.log(t, JSON.stringify(await searchDuplicates({ projectKey: 'MTTQ', title: t, testId: 'DN_56' }), null, 1));
  }
  process.exit(0);
}

const bundle = {
  project: 'MTTQ',
  projectKey: 'MTTQ',
  env: 'UAT',
  testId,
  testName: 'Đăng nhập bằng SĐT sai định dạng / dạng +84',
  url: 'https://ubmattran-caobang.ddns.net/admin/Account/Login',
  expected:
    'Định danh không khớp đúng số điện thoại đã lưu thì không đăng nhập được, báo «Tên đăng nhập hoặc mật khẩu không đúng!». Màn đăng nhập không cần câu báo riêng «sai định dạng» (QA chốt 07/10, D-20).',
  actual:
    'Bước: mở /admin/Account/Login → ô «Tên đăng nhập, email hoặc số điện thoại» nhập SĐT của tài khoản nhưng thêm ký tự thừa hoặc viết dạng +84 → nhập đúng mật khẩu → Đăng nhập. ' +
    'Kết quả: đăng nhập thành công vào tài khoản có SĐT tương ứng, không thông báo gì (có vẻ hệ thống bỏ ký tự không phải số rồi so khớp). ' +
    'DN_56 thêm «-» ở đầu · DN_59 chèn dấu cách ở giữa · DN_62 thêm «++84» ở đầu · DN_63 chèn «#» ở giữa → vào /admin/Home (tài khoản quản trị). DN_54 dạng «+84…» → vào được (tài khoản người dùng).',
  source: 'run-tc',
  sourcePath: 'projects/MTTQ/results/dang-nhap/2026-10-04/BATCH-REPORT.md · tab «Đăng nhập» cột Kết quả thực tế · BUG-LIST.md L-47',
  evidence: { screenshot: path.join(RUN, 'evidence/DN_56.png') },
};
const analysis = {
  classification: 'PRODUCT_BUG',
  evidenceStrength: 'strong',
  eligibleForAdo: true,
  reason: 'QA xác nhận bug 07/10/2026 ~13:50 (decisions.md D-20). Sổ gốc: BUG-LIST.md L-47.',
};
const r = await createBug({
  bundle,
  analysis,
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title,
  iterationPath: ITER,
});
console.log(JSON.stringify({ l: 'L-47', id: r.workItemId, taskboard: r.taskboardUrl, attachWarnings: r.attachWarnings }));
