// Log L-50, L-51 (QA xác nhận 07/10, D-23) lên ADO. Iteration: Sprint 34.
// node log-bug-d23.mjs --tim-trung
// node log-bug-d23.mjs L-50|L-51
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { loadEnv } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

loadEnv();
const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const { createBug, searchDuplicates } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));
const RUN = path.join(repo, 'projects/MTTQ/results/hoso/202610071544-d23');
const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const SRC = 'projects/MTTQ/results/hoso/202610071544-d23/BATCH-REPORT.md';

const BUGS = {
  'L-50': {
    title: '[Lắng nghe dân nói][Admin][Hồ sơ kiến nghị] Tên dài trong ô lọc Lĩnh vực, Đơn vị xử lý Lỗi: bị cắt «…» và không có tooltip',
    tim: ['tooltip', 'Lĩnh vực tên dài', 'Đơn vị xử lý tên dài'],
    bundle: {
      testId: 'INT03_077, INT03_111',
      testName: 'Lĩnh vực / Đơn vị xử lý — mục tên dài',
      url: 'https://ubmattran-caobang.ddns.net/admin/Petitions',
      expected: 'Tên dài bị cắt bằng dấu ba chấm thì rê chuột hiện tooltip đủ tên.',
      actual:
        'Bước: đăng nhập quản trị → /admin/Petitions → Bộ lọc hồ sơ → mở ô Lĩnh vực, rê chuột lên «Cải cách hành chính; cải thiện, nâng cao năng lực cạnh tranh và khuyến khích phát triển kinh tế tư nhân, kinh tế tập thể»; mở ô Đơn vị xử lý, rê chuột lên «Ủy ban MTTQ Việt Nam Phường Nùng Trí Cao». ' +
        'Kết quả: tên bị cắt «…» (Lĩnh vực 8/18 mục, Đơn vị xử lý 55/188 mục). Không có thuộc tính title, rê chuột 1,5 giây không hiện tooltip; không đọc được tên đầy đủ, khó phân biệt các đơn vị cùng tiền tố.',
      evidence: { screenshot: path.join(RUN, 'evidence/INT03_077_ten-dai.png') },
    },
  },
  'L-51': {
    title: '[Lắng nghe dân nói][Admin][Chi tiết hồ sơ] Bước Phân loại tại MTTQ tỉnh / HĐND tỉnh Lỗi: vẫn hiện nút «Hủy tiếp nhận» dù cấu hình tắt cờ hủy',
    tim: ['Hủy tiếp nhận', 'nút hủy', 'Cho phép hủy'],
    bundle: {
      testId: 'INT04_016',
      testName: 'Bước không có nút hủy thì hồ sơ không bị hủy',
      url: 'https://ubmattran-caobang.ddns.net/admin/Petitions/Detail/3a23d513-2275-7a83-ec98-9504ea038426',
      expected: 'Nút «Hủy tiếp nhận» chỉ hiện ở bước bật cờ «Cho phép hủy hồ sơ tại bước này». Bước tắt cờ không có nút và không hủy được.',
      actual:
        'Cấu hình QT_TINH (Hành động đặc biệt → Hủy tiếp nhận): chỉ B1 Ban dân chủ MTTQ tỉnh bật; B2 Phân loại tại MTTQ tỉnh và B3 Phân loại tại HĐND tỉnh tắt; bản nháp v1.1 so với bản đã xuất bản v1: 0 khác biệt. ' +
        'Bước: đăng nhập quản trị → mở chi tiết KN-20260924-133C208E (bước B2 Phân loại tại MTTQ tỉnh) và KN-20260921-962F0BA8 (bước B3 Phân loại tại HĐND tỉnh). ' +
        'Kết quả: cả hai hồ sơ đều có nút «Hủy tiếp nhận» ở thanh nút cuối trang.',
      evidence: { screenshot: path.join(RUN, 'evidence/INT04_016_B3.png') },
    },
  },
};

if (process.argv.includes('--tim-trung')) {
  for (const [l, b] of Object.entries(BUGS)) {
    for (const t of b.tim) {
      const r = await searchDuplicates({ projectKey: 'MTTQ', title: t, testId: b.bundle.testId.split(',')[0] });
      console.log(l, '«' + t + '»\n' + (r.matches.map((x) => `  #${x.id} [${x.state}] ${x.title}`).join('\n') || '  (không có)'));
    }
  }
  process.exit(0);
}

const l = process.argv[2];
const b = BUGS[l];
if (!b) throw new Error('Chọn L-50 hoặc L-51');
const r = await createBug({
  bundle: { project: 'MTTQ', projectKey: 'MTTQ', env: 'UAT', source: 'run-tc', sourcePath: `${SRC} · BUG-LIST.md ${l}`, ...b.bundle },
  analysis: { classification: 'PRODUCT_BUG', evidenceStrength: 'strong', eligibleForAdo: true, reason: `QA xác nhận bug 07/10/2026 (decisions.md D-23). Sổ gốc: BUG-LIST.md ${l}.` },
  guards: { CONFIRMED_BY_QA: true, CREATE_NEW_BUG: true, eligibleForAdo: true },
  title: b.title,
  iterationPath: ITER,
});
console.log(JSON.stringify({ l, id: r.workItemId, taskboard: r.taskboardUrl, attachWarnings: r.attachWarnings }));
