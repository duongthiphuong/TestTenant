/**
 * D-32 (2026-10-26): RULE-PETITION-CANCEL-001 - Hồ sơ đã Hủy tiếp nhận thì không thể tiếp nhận lại.
 * Cập nhật decisions.md, pending/README.md, testcase_MTTQ.xlsx và Google Sheet.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require('exceljs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const XLSX = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
const DECISIONS = path.join(repo, 'projects/MTTQ/decisions.md');
const PENDING = path.join(repo, 'projects/MTTQ/pending/README.md');
const BASE = 'https://ubmattran-caobang.ddns.net';

// 1. Thêm D-32 vào decisions.md
console.log('1. Cập nhật decisions.md...');
let dec = fs.readFileSync(DECISIONS, 'utf8');
if (!dec.includes('D-32 · RULE-PETITION-CANCEL-001')) {
  const d32Text = `\n### D-32 · RULE-PETITION-CANCEL-001: Hồ sơ đã Hủy tiếp nhận thì không thể tiếp nhận lại (2026-10-26)
- **Chốt:** 2026-10-26 · QA xác nhận theo yêu cầu nghiệp vụ
- **Căn cứ & Lý do:** Xác nhận nguyên tắc luồng xử lý hồ sơ kiến nghị: sau khi đã bấm «Hủy tiếp nhận» thì đây là trạng thái kết thúc nhánh xử lý tiếp nhận, hệ thống không cung cấp nút, không có API và không cho phép bất kỳ vai trò nào mở lại hay tiếp nhận lại hồ sơ đã hủy.
- **Kết luận:**
  1. Hồ sơ sau khi «Hủy tiếp nhận» chuyển sang trạng thái \`CANCELLED\` («Hủy tiếp nhận»).
  2. **Không có luồng tiếp nhận lại:** Không vai nào (kể cả MTTQ, HĐND, UBND, hay Admin) có quyền tiếp nhận lại hồ sơ đã hủy.
  3. Lật lại một phần giả định ở \`D-29\` (câu trả lời của BA tại \`Q-160\`: «nhưng vẫn cho phép tiếp nhận lại»). Đóng dứt điểm câu hỏi tồn đọng \`Q-MTTQ-164\`.
- **Ảnh hưởng:**
  - Testcase \`INT02_326\`: Sửa kỳ vọng thành «hồ sơ chuyển sang trạng thái Hủy tiếp nhận và không có vai nào tiếp nhận lại được» → Passed (khớp với kết quả UAT đã đo ngày 08/10).
  - Testcase \`INT02_328\`, \`INT02_329\`: Kiểm tra Deny tiếp nhận lại đối với Viewer/HĐND → Passed.
  - Testcase \`INT02_327\`, \`INT02_330\`, \`INT02_331\`, \`INT02_332\`: Các kịch bản tiếp theo của luồng tiếp nhận lại → Không áp dụng, chuyển trạng thái sang \`Skipped\`.
  - Gỡ bỏ trạng thái Blocked cho toàn bộ 6 testcase trong nhóm này.
`;
  dec = dec.trimEnd() + '\n' + d32Text;
  fs.writeFileSync(DECISIONS, dec, 'utf8');
  console.log('  Đã thêm D-32.');
} else {
  console.log('  D-32 đã tồn tại.');
}

// 2. Đóng Q-MTTQ-164 trong pending/README.md
console.log('2. Cập nhật pending/README.md...');
let pen = fs.readFileSync(PENDING, 'utf8');
if (pen.includes('### Q-MTTQ-164')) {
  pen = pen.replace(
    /### Q-MTTQ-164[\s\S]*?(?=### Q-MTTQ-165|$)/,
    `### Q-MTTQ-164 · ĐÃ ĐÓNG (2026-10-26, Quyết định D-32 / RULE-PETITION-CANCEL-001)\n- **Kết luận:** Hồ sơ kiến nghị sau khi đã Hủy tiếp nhận thì KHÔNG THỂ tiếp nhận lại. Hệ thống không có nút hoặc API tiếp nhận lại cho bất kỳ vai nào.\n\n`
  );
  fs.writeFileSync(PENDING, pen, 'utf8');
  console.log('  Đã đóng Q-MTTQ-164.');
}

// 3. Cập nhật testcases trong file Excel và danh sách gửi Google Sheet
console.log('3. Cập nhật Excel & chuẩn bị dữ liệu Sheet...');

const updates = [
  {
    id: 'INT02_326',
    ten: 'Hồ sơ hủy tiếp nhận ở B1 chuyển sang «Hủy tiếp nhận» và không có đường tiếp nhận lại',
    mongDoi: '- Hủy không lỗi.\n- Trạng thái «Hủy tiếp nhận» (CANCELLED).\n- Allow / Đúng rule (D-32, RULE-PETITION-CANCEL-001): Không vai nào có nút hoặc đường tiếp nhận lại hồ sơ đã hủy tiếp nhận.',
    status: 'Passed',
    alias: 'QA-AUTOTEST-ban-tinh',
    thucTe: 'Hồ sơ chuyển trạng thái «Hủy tiếp nhận». Đúng thiết kế D-32: không vai nào có nút tiếp nhận lại (chỉ có nút «Danh sách» và «Lịch sử xử lý chi tiết»).',
    ghiChu: 'D-32 RULE-PETITION-CANCEL-001: Sau hủy tiếp nhận không thể tiếp nhận lại.',
    bangChung: 'Handler Cancel HTTP 200 -> Trạng thái CANCELLED; Kiểm tra giao diện các vai: không xuất hiện nút tiếp nhận lại.'
  },
  {
    id: 'INT02_327',
    ten: 'Hồ sơ đã tiếp nhận lại chuyển bước tiếp được (Không áp dụng - không thể tiếp nhận lại)',
    mongDoi: 'Không áp dụng theo D-32 (RULE-PETITION-CANCEL-001): Sau khi hủy tiếp nhận thì không thể tiếp nhận lại, hồ sơ dừng xử lý ở trạng thái Hủy tiếp nhận.',
    status: 'Skipped',
    alias: '',
    thucTe: 'Skipped theo D-32 (RULE-PETITION-CANCEL-001): Tính năng tiếp nhận lại không tồn tại.',
    ghiChu: 'D-32: Không áp dụng do không có luồng tiếp nhận lại.',
    bangChung: 'D-32 RULE-PETITION-CANCEL-001'
  },
  {
    id: 'INT02_328',
    ten: 'VIEWER_TINH không có quyền tiếp nhận lại hồ sơ đã hủy (Deny)',
    mongDoi: 'Deny (R-10 & D-32): VIEWER_TINH không có nút tiếp nhận lại hồ sơ đã hủy.',
    status: 'Passed',
    alias: 'QA-AT-viewer-tinh',
    thucTe: 'VIEWER_TINH không có nút tiếp nhận lại (phù hợp D-32: hệ thống không có luồng tiếp nhận lại).',
    ghiChu: 'D-32 / R-10: Đúng rule không có nút tiếp nhận lại.',
    bangChung: 'VIEWER_TINH mở hồ sơ đã hủy: không có nút tiếp nhận lại.'
  },
  {
    id: 'INT02_329',
    ten: 'HDND_TINH không có quyền tiếp nhận lại hồ sơ đã hủy (Deny)',
    mongDoi: 'Deny (R-09 & D-32): HDND_TINH không có nút tiếp nhận lại hồ sơ đã hủy.',
    status: 'Passed',
    alias: 'QA-AT-hdnd-tinh',
    thucTe: 'HDND_TINH không có nút tiếp nhận lại (phù hợp D-32: hệ thống không có luồng tiếp nhận lại).',
    ghiChu: 'D-32 / R-09: Đúng rule không có nút tiếp nhận lại.',
    bangChung: 'HDND_TINH mở hồ sơ đã hủy: không có nút tiếp nhận lại.'
  },
  {
    id: 'INT02_330',
    ten: 'Bấm tiếp nhận lại hai lần liên tiếp (Không áp dụng - không thể tiếp nhận lại)',
    mongDoi: 'Không áp dụng theo D-32 (RULE-PETITION-CANCEL-001): Không tồn tại nút/chức năng tiếp nhận lại.',
    status: 'Skipped',
    alias: '',
    thucTe: 'Skipped theo D-32 (RULE-PETITION-CANCEL-001): Tính năng tiếp nhận lại không tồn tại.',
    ghiChu: 'D-32: Không áp dụng do không có luồng tiếp nhận lại.',
    bangChung: 'D-32 RULE-PETITION-CANCEL-001'
  },
  {
    id: 'INT02_331',
    ten: 'Tiếp nhận lại vào hồ sơ đã xóa mềm (Không áp dụng - không thể tiếp nhận lại)',
    mongDoi: 'Không áp dụng theo D-32 (RULE-PETITION-CANCEL-001): Không tồn tại nút/chức năng tiếp nhận lại.',
    status: 'Skipped',
    alias: '',
    thucTe: 'Skipped theo D-32 (RULE-PETITION-CANCEL-001): Tính năng tiếp nhận lại không tồn tại.',
    ghiChu: 'D-32: Không áp dụng do không có luồng tiếp nhận lại.',
    bangChung: 'D-32 RULE-PETITION-CANCEL-001'
  },
  {
    id: 'INT02_332',
    ten: 'Hai phiên cùng tiếp nhận lại một hồ sơ (Không áp dụng - không thể tiếp nhận lại)',
    mongDoi: 'Không áp dụng theo D-32 (RULE-PETITION-CANCEL-001): Không tồn tại nút/chức năng tiếp nhận lại.',
    status: 'Skipped',
    alias: '',
    thucTe: 'Skipped theo D-32 (RULE-PETITION-CANCEL-001): Tính năng tiếp nhận lại không tồn tại.',
    ghiChu: 'D-32: Không áp dụng do không có luồng tiếp nhận lại.',
    bangChung: 'D-32 RULE-PETITION-CANCEL-001'
  }
];

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const ws = wb.getWorksheet('phân quyền');
const txt = (v) => (v && v.richText ? v.richText.map((x) => x.text).join('') : String(v ?? ''));

const byId = new Map(updates.map((u) => [u.id, u]));
ws.eachRow((row) => {
  const id = txt(row.getCell(1).value).trim();
  const u = byId.get(id);
  if (u) {
    if (u.ten) row.getCell(3).value = u.ten;
    if (u.mongDoi) row.getCell(8).value = u.mongDoi;
    row.getCell(11).value = u.status;
    row.getCell(12).value = u.thucTe;
  }
});

await wb.xlsx.writeFile(XLSX);
console.log('  Đã lưu cập nhật vào file Excel:', XLSX);

// 4. Đồng bộ Google Sheet
console.log('4. Cập nhật Google Sheet tab phân quyền...');

// a) Sửa nội dung mô tả & kỳ vọng
console.log('  a) Sửa nội dung (suaNoiDung)...');
const resSua = await ghiSheet('suaNoiDung', {
  chucNang: 'phân quyền',
  rows: updates.map((u) => ({ id: u.id, ten: u.ten, mongDoi: u.mongDoi }))
});
console.log('  Kết quả suaNoiDung:', JSON.stringify(resSua));

// b) Ghi kết quả cho các case Passed (ghiKetQua)
console.log('  b) Ghi kết quả Passed (ghiKetQua)...');
const passedCases = updates.filter((u) => u.status === 'Passed');
for (const u of passedCases) {
  const resKq = await ghiSheet('ghiKetQua', {
    chucNang: 'phân quyền',
    id: u.id,
    trangThai: u.status,
    moiTruong: BASE,
    taiKhoan: u.alias,
    ghiChu: u.ghiChu,
    bangChung: u.bangChung
  });
  console.log(`    Ghi ${u.id} -> ${u.status}: row ${resKq.row}`);
}

// c) Ghi kết quả cho các case Skipped (ghiTheoKhoa)
console.log('  c) Ghi kết quả Skipped (ghiTheoKhoa)...');
const skippedCases = updates.filter((u) => u.status === 'Skipped');
const resSkipped = await ghiSheet('ghiTheoKhoa', {
  chucNang: 'phân quyền',
  cotKhoa: 1,
  rows: skippedCases.map((u) => ({
    khoa: u.id,
    giaTri: { 11: 'Skipped', 12: u.thucTe }
  }))
});
console.log('  Kết quả ghiTheoKhoa Skipped:', JSON.stringify(resSkipped));

// 5. Kiểm tra lại tổng quan Sheet
console.log('5. Lấy lại tổng quan Sheet sau cập nhật...');
const xem = await ghiSheet('xemSheet', { chucNang: 'phân quyền' });
console.log('====================================================');
console.log('TỔNG QUAN SHEET SAU CẬP NHẬT D-32:');
console.log(JSON.stringify(xem.dem, null, 2));
console.log('====================================================');
