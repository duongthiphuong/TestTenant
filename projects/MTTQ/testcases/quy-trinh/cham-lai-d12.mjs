// Chấm lại case PENDING theo decisions.md D-12 (QA duyệt 06/10/2026). Không chạy lại hệ thống:
// dùng quan sát + bằng chứng của lượt 202610051757 (đè bởi 202610051849 cho QT74, QT75, QT169).
// node projects/MTTQ/testcases/quy-trinh/cham-lai-d12.mjs   → results/quy-trinh/202610061030-cham-lai/
// Ghi sheet: node projects/MTTQ/testcases/quy-trinh/chay-wfcfg.mjs --ghi-sheet projects/MTTQ/results/quy-trinh/202610061030-cham-lai
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const RES = path.resolve(DIR, '../../results/quy-trinh');
const RUN_ID = '202610061030-cham-lai';
const NGUON = ['202610051757', '202610051849'];

const P = 'Passed', F = 'Failed', B = 'Blocked';
const KY_VONG = {
  QT62: [P, 'Nhãn nút trống bị popup chặn, câu «Nhập tên hiển thị.»'],
  QT74: [P, 'Nhãn nút trống bị popup chặn, câu «Nhập tên hiển thị.»'],
  QT75: [P, 'Nhãn nút toàn khoảng trắng bị chặn như nhãn trống'],
  QT81: [P, 'Bước đích không có lựa chọn trống'],
  QT18: [P, 'Tên bước cắt khoảng trắng đầu/cuối'],
  QT110: [P, 'Số ngày SLA tối thiểu 1 (nhập 0 → 1)'],
  QT123: [P, 'Cảnh báo trước 0 = không cảnh báo, được lưu'],
  QT127: [P, 'Cảnh báo trước để trống → 0 (không cảnh báo)'],
  QT128: [P, 'Cảnh báo trước được bằng Số ngày SLA'],
  QT129: [P, 'Cảnh báo trước lớn hơn Số ngày SLA bị hạ về bằng Số ngày SLA'],
  QT102: [P, 'Đích chuyển quy trình không có chính quy trình đang sửa'],
  QT35: [P, 'Thứ tự: Bước trước → Ban dân chủ → MTTQ → HĐND → UBND → Sở/ngành'],
  QT70: [P, 'Xoá nút chuyển bước không cần hỏi xác nhận (chưa Lưu nháp vẫn huỷ được)'],
  QT84: [P, '«Yêu cầu nhập lý do» mặc định chưa tích'],
  QT130: [P, 'Bỏ tích «Áp dụng SLA» xoá cả hai số'],
  QT138: [P, 'Người lưu sau bị chặn, báo «Dữ liệu đã thay đổi. Tải lại trang rồi thử lại.» (ghi chú: HTTP 403 thay vì 409)'],
  QT13: [P, 'Màn sửa cho biết «Đã XB vN · Nháp vN.M»'],
  QT146: [P, 'Lịch sử thay đổi có phiên bản, thời điểm, người xuất bản'],
  QT114: [F, 'Số thập phân ở Số ngày SLA phải bị chặn hoặc báo, không lặng lẽ cắt'],
  QT126: [F, 'Số thập phân ở Cảnh báo trước phải bị chặn hoặc báo, không lặng lẽ cắt'],
  QT117: [F, '«1e5» không được lưu thành 1'],
  QT116: [F, 'Đang tích SLA mà để trống Số ngày phải báo bắt buộc, không tự lưu 1'],
  QT101: [F, 'Bật «Cho phép chuyển quy trình» phải có ít nhất một đích'],
  QT43: [F, 'Bước đầu không được chọn «Xử lý chính của bước trước»'],
  QT71: [F, 'Không cho hai nút cùng nhãn và cùng đích trong một bước'],
  QT25: [F, 'Tên bước chỉ gồm ký tự vô hình (zero-width, NBSP) coi như rỗng'],
  QT137: [F, 'Rời màn khi có thay đổi chưa Lưu nháp phải cảnh báo'],
  QT131: [F, 'Đổi SLA phải ghi nhật ký có người, trước/sau, thời gian, lý do (khách trả lời STT 2)'],
  QT98: [B, 'Testcase Issue: ràng buộc «mỗi quy trình một bước Kết quả/hoàn thành» đã bỏ (seed bật 3 bước, chú thích trên màn đã bỏ) — sửa case cùng đợt Q-MTTQ-120'],
};

const goc = new Map();
let fingerprint = null;
for (const id of NGUON) {
  const d = JSON.parse(fs.readFileSync(path.join(RES, id, 'results.json'), 'utf8'));
  if (d.invalidated) throw new Error(`Lượt ${id} INVALIDATED — không được dùng (E-04)`);
  fingerprint = fingerprint || d.fingerprint;
  for (const r of d.results) goc.set(r.id, { ...r, run: id });
}

const results = [];
for (const [id, [status, kyVong]] of Object.entries(KY_VONG)) {
  const r = goc.get(id);
  if (!r) throw new Error(`Không có quan sát cho ${id}`);
  if (status === P && !r.bangChung) throw new Error(`${id}: Passed thiếu bằng chứng (E-03)`);
  const obs = r.ghiChu.replace(/^\[PENDING [^\]]+\]\s*(Đã quan sát:\s*)?/, '').replace(/\s*Chờ đáp án, không chấm\.?\s*$/, '');
  results.push({
    id, idCu: r.idCu, ten: r.ten, taiKhoan: r.taiKhoan, status,
    cause: status === B ? 'TESTCASE' : '',
    ghiChu: `Chấm lại theo D-12 (06/10, không chạy lại). Kỳ vọng: ${kyVong}. Quan sát lượt ${r.run}: ${obs}`,
    bangChung: r.bangChung || '',
  });
}

const OUT = path.join(RES, RUN_ID);
fs.mkdirSync(OUT, { recursive: true });
const fp = { ...fingerprint, ghiChu: `Chấm lại ${new Date().toISOString()} theo D-12, dùng bằng chứng lượt ${NGUON.join(' + ')}` };
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ runId: RUN_ID, fingerprint: fp, mode: 'cham-lai', nguon: NGUON, invalidated: false, results }, null, 2));

const dem = (s) => results.filter((r) => r.status === s).length;
const dong = (r) => `| ${r.id} | ${r.status} | ${r.ghiChu.match(/Kỳ vọng: (.*?)\. Quan sát/)?.[1] || ''} | \`${(r.bangChung || '').split(' · ')[0]}\` |`;
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), `# Chấm lại theo D-12 — MTTQ · Cấu hình quy trình (WFCFG)

## Dấu vân tay môi trường
- URL đã bắn vào: ${fp.url}
- Không chạy lại hệ thống. Quan sát và bằng chứng lấy từ lượt \`${NGUON.join('` + `')}\` (dấu vân tay gốc ở báo cáo các lượt đó)
- Thời điểm chấm lại: ${new Date().toISOString()} · Căn cứ: \`decisions.md\` D-12 (QA duyệt 06/10/2026)

## Kết quả
- ${results.length} case: PASS ${dem(P)} · FAIL ${dem(F)} · BLOCKED ${dem(B)}
- FAIL là Potential Failure, **chưa phải bug**: chờ QA xác nhận (\`H-02\`) rồi mới ghi \`BUG-LIST.md\`
- Kỳ vọng do QA chốt theo chuẩn kiểm thử chung, khách chưa trả lời; khách trả lời khác thì chấm lại theo khách

| Case | Kết quả | Kỳ vọng D-12 | Bằng chứng |
|---|---|---|---|
${results.map(dong).join('\n')}
`);
console.log(`PASS ${dem(P)} · FAIL ${dem(F)} · BLOCKED ${dem(B)} → ${path.relative(path.resolve(DIR, '../../../..'), OUT)}`);
