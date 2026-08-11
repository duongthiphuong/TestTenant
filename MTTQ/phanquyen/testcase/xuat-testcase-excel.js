'use strict';
// Xuất bộ test case phân quyền ra .xlsx theo chuẩn 8 cột của kho
// (`.claude/skills/gen-tc-manual/references/tc-format.md`).
//
//   node xuat-testcase-excel.js
//
// NGUỒN GỐC VẪN LÀ `testcase.md` — script này chỉ DỊCH sang Excel, không chứa nội dung case.
// Sửa case thì sửa `testcase.md` rồi chạy lại. .xlsx là file nhị phân, git không diff được
// nên nó nằm trong .gitignore; chỉ sinh ra khi cần gửi đi.
//
// Sinh .xlsx thuần bằng `zlib` có sẵn của Node — máy không cần cài openpyxl hay gói xlsx nào.
//
// Hai sheet:
//   "Test case PQ"   — 8 cột chuẩn, dòng nhóm mang tag kỹ thuật thiết kế
//   "Doi chieu code" — case nào đã có code chạy, case nào chỉ có kịch bản, ID nào đang xung đột
//
// ★ VỀ ID: chuẩn tc-format.md quy định `<PREFIX>_<NN>`. Bộ này CỐ Ý giữ `PQ-<nhóm>.<số>` vì
//   mọi bằng chứng đã commit — `ket-qua/RESULT.md`, `ket-qua/BUG-LIST.md`, `script/cases/` —
//   đều tham chiếu ID đó. Đổi ID sẽ cắt đứt truy vết của các đợt test đã chạy, cái giá cao hơn
//   nhiều so với lợi ích của việc theo đúng khuôn ID.

const fs = require('fs');
const path = require('path');
const { sheet, workbook } = require('../script/lib/xlsx');

// ---------- đọc testcase.md ----------
// Tag kỹ thuật thiết kế của từng nhóm (ký hiệu lấy từ
// .claude/skills/gen-tc-manual/references/techniques.md).
const NHOM = {
  'PQ-01': ['DT', 'Bảng quyết định — vai trò × quyền'],
  'PQ-02': ['EG', 'Đoán lỗi — bỏ qua UI, gọi thẳng backend'],
  'PQ-03': ['EP', 'Lớp tương đương — phạm vi dữ liệu theo đơn vị'],
  'PQ-04': ['DT', 'Bảng quyết định — hợp quyền, hợp phạm vi'],
  'PQ-05': ['EG', 'Đoán lỗi — màn quản trị vai trò'],
  'PQ-06': ['ST', 'Chuyển trạng thái — ranh giới theo bước xử lý'],
};

/** "1) a / 2) b" → "1. a\n2. b" */
const danhSachBuoc = (s) => String(s).split(/\s*\/\s*(?=\d+\))/).map((x) => x.replace(/^(\d+)\)\s*/, '$1. ').trim()).join('\n');
/** bỏ đánh dấu markdown để ô Excel đọc được bằng mắt thường */
const tho = (s) => String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/`/g, '').replace(/⬜\s*/g, '').trim();

function docTestcase(file) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const cases = [];
  let tenNhom = {};
  let cur = null;
  for (const line of lines) {
    const g = line.match(/^##\s+(PQ-\d+)\s+(.+)$/);
    if (g) { tenNhom[g[1]] = g[2].trim(); continue; }
    const h = line.match(/^\*\*(PQ-\d+\.\d+)\*\*\s*\[([^\]]+)\]\s*(.+)$/);
    if (h) {
      const [uuTien] = h[2].split('·').map((x) => x.trim());
      cur = {
        id: h[1], nhom: h[1].split('.')[0], uuTien,
        ten: tho(h[3]), tdk: [], buoc: '', duLieu: '', kyVong: [], ghiChu: [],
      };
      cases.push(cur);
      continue;
    }
    if (!cur) continue;
    const f = line.match(/^-\s+([^:]+):\s*(.*)$/);
    if (!f) continue;
    const [, nhan, noiDung] = f;
    if (/^TĐK$/.test(nhan)) cur.tdk.push(tho(noiDung));
    else if (/^Bước$/.test(nhan)) cur.buoc = danhSachBuoc(tho(noiDung));
    else if (/^Dữ liệu$/.test(nhan)) cur.duLieu = tho(noiDung);
    else if (/^Vai trò$/.test(nhan)) cur.tdk.push(`Tài khoản / vai trò: ${tho(noiDung)}`);
    else if (/^Kỳ vọng/.test(nhan)) cur.kyVong.push(tho(noiDung));
    else if (/^(FLAG|Dọn|Hỏi|Trace|Ghi chú)$/.test(nhan) && noiDung.trim()) cur.ghiChu.push(`${nhan}: ${tho(noiDung)}`);
    else if (/CHƯA CHỐT/.test(line)) cur.ghiChu.push(tho(noiDung));
  }
  return { cases, tenNhom };
}

// ---------- dựng sheet 1 ----------
const HEAD = ['ID', 'Tên Test Case', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kết quả Dev', 'Kết quả Stg'];
const { cases, tenNhom } = docTestcase(path.join(__dirname, 'testcase.md'));

const rows = [{ cells: HEAD }];
let nhomHienTai = null;
for (const c of cases) {
  if (c.nhom !== nhomHienTai) {
    nhomHienTai = c.nhom;
    const [tag, nhanhKyThuat] = NHOM[c.nhom] ?? ['EG', 'Chưa gán kỹ thuật'];
    rows.push({ group: `${c.nhom} ${tenNhom[c.nhom] ?? ''} › [${tag}] ${nhanhKyThuat}` });
  }
  const tdk = c.tdk.filter(Boolean);
  const dieuKien = (c.duLieu && c.duLieu !== '—' ? [...tdk, `Dữ liệu: ${c.duLieu}`] : tdk);
  rows.push({
    cells: [
      c.id,
      c.ten,
      c.uuTien === 'P0' ? 'High' : 'Medium',   // bộ này chỉ có P0/P1
      dieuKien.length > 1 ? dieuKien.map((x) => `- ${x}`).join('\n') : (dieuKien[0] ?? ''),
      c.buoc,
      [...c.kyVong, ...c.ghiChu].join('\n'),
      '', '',
    ],
  });
}

// ---------- dựng sheet 2: đối chiếu với code ----------
const CODE = require('../script/cases').map((c) => ({ id: c.id, ten: c.ten }));
const idKichBan = new Set(cases.map((c) => c.id));
const idCode = new Set(CODE.map((c) => c.id));

// ID mà hai nguồn mô tả HAI CASE KHÁC HẲN NHAU. Danh sách này do người đối chiếu tay
// (2026-08-11) chứ không so chuỗi tự động: đa số case diễn đạt khác nhau giữa kịch bản và code
// mà vẫn là cùng một case, nên so chuỗi chỉ đẻ ra báo động giả. Chốt được ID nào thì xoá khỏi đây.
const XUNG_DOT = {
  'PQ-01.6': 'Kịch bản nói về quyền 38 Cấu hình quy trình; code kiểm quyền tạo hồ sơ (R-11). Hai case khác nhau dùng chung một ID.',
  'PQ-01.7': 'Kịch bản nói về quyền 43 Move; code kiểm quyền lập báo cáo của Sở/ngành (R-11). Hai case khác nhau dùng chung một ID.',
};

const doiChieu = [['ID', 'Có kịch bản (testcase.md)', 'Có code (script/cases/)', 'Tên theo kịch bản', 'Tên theo code', 'Ghi chú']];
for (const id of [...new Set([...idKichBan, ...idCode])].sort()) {
  const kb = cases.find((c) => c.id === id);
  const cd = CODE.find((c) => c.id === id);
  let ghiChu = '';
  if (XUNG_DOT[id]) ghiChu = `XUNG ĐỘT ID — ${XUNG_DOT[id]}`;
  else if (kb && !cd) ghiChu = 'Chưa tự động hoá — phải chạy tay theo bước ở cột D/E của sheet 1';
  else if (!kb && cd) ghiChu = 'CÓ CODE NHƯNG KHÔNG CÓ KỊCH BẢN — cần viết mô tả vào testcase.md';
  doiChieu.push([id, kb ? 'x' : '', cd ? 'x' : '', kb ? kb.ten : '', cd ? cd.ten : '', ghiChu]);
}

const out = workbook([
  { ten: 'Test case PQ', xml: sheet(rows, [12, 52, 12, 45, 58, 60, 14, 14], { canhGiua: [0, 2, 6, 7] }) },
  { ten: 'Doi chieu code', xml: sheet(doiChieu.map((cells) => ({ cells })), [12, 22, 24, 50, 50, 56], { canhGiua: [0, 1, 2], loc: true }) },
]);

const dest = path.join(__dirname, 'PQ-testcase.xlsx');
fs.writeFileSync(dest, out);
const soXungDot = Object.keys(XUNG_DOT).length;
console.log(`Đã ghi ${path.relative(process.cwd(), dest)} · ${(out.length / 1024).toFixed(1)} KB`);
console.log(`  Sheet 1: ${cases.length} case, ${new Set(cases.map((c) => c.nhom)).size} nhóm`);
console.log(`  Sheet 2: ${doiChieu.length - 1} ID · ${idCode.size} đã có code · ${soXungDot} ID xung đột`);
