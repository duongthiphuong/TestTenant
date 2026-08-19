'use strict';
// Xuất danh sách lỗi ra .xlsx để log lên hệ thống quản lý lỗi.
//
//   node xuat-buglist-excel.js
//
// NGUỒN DUY NHẤT LÀ `../ket-qua/BUG-LIST.md` — script này ĐỌC file đó, không chứa nội dung lỗi.
// Sửa lỗi thì sửa file .md rồi chạy lại; không có gì để cập nhật trong code này.
//
// Bản trước chép tay toàn bộ nội dung BUG-LIST.md vào mảng ROWS/HOI ngay trong script, và
// comment đầu file dặn "sửa .md xong nhớ cập nhật mảng bên dưới". Duy trì hai bản bằng tay thì
// sớm muộn khách nhận file Excel nói khác file .md — trong một kho mà bằng chứng là tài sản
// chính, đó là lỗi không được phép có.
//
// .xlsx là file nhị phân, git không diff được nên nó nằm trong .gitignore; chỉ sinh khi cần gửi.

const fs = require('fs');
const path = require('path');
const { sheet, workbook } = require('./lib/xlsx');

const NGUON = path.join(__dirname, '..', '..', 'reports', 'phanquyen', 'BUG-LIST.md');
const DICH = path.join(__dirname, '..', '..', 'reports', 'phanquyen', 'BUG-LIST.xlsx');

const md = fs.readFileSync(NGUON, 'utf8');
const dong = md.split(/\r?\n/);

/** Bỏ đánh dấu markdown để ô Excel đọc được bằng mắt thường. */
const tho = (s) => String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/~~(.+?)~~/g, '$1')
  .replace(/`/g, '').replace(/^\s*[-•]\s*/, '').trim();

/** Tách một hàng bảng markdown thành mảng ô. */
const oCuaHang = (line) => line.split('|').slice(1, -1).map(tho);

/** Hàng bảng có ô đầu khớp `mau` (vd /^L-\d+$/) — dùng để nhặt đúng bảng cần, bỏ hàng ngăn cách. */
function hangBang(mau) {
  return dong.filter((l) => l.trim().startsWith('|') && mau.test((oCuaHang(l)[0] || '')))
    .map(oCuaHang);
}

/**
 * Toàn văn phần mô tả của một mã lỗi: từ tiêu đề `### L-xx · …` tới tiêu đề kế tiếp.
 * Giữ nguyên chữ của file .md — không tóm tắt, không diễn giải lại.
 */
function moTa(ma) {
  const i = dong.findIndex((l) => new RegExp(`^#{2,4}\\s+${ma}\\b`).test(l.trim()));
  if (i < 0) return '';
  let j = i + 1;
  while (j < dong.length && !/^#{2,4}\s/.test(dong[j])) j++;
  return dong.slice(i + 1, j)
    .map(tho)
    .filter((x) => x && !/^\|?-{3,}/.test(x))          // bỏ dòng trống và đường kẻ bảng
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ---------- Sheet 1: lỗi còn lại ----------
// Bảng tra nhanh của BUG-LIST.md: | # | Lỗi | Mức | Sửa ở đâu | Case |
const HEAD = ['Mã', 'Tiêu đề', 'Mức', 'Nơi sửa', 'Case tự động', 'Chi tiết (nguyên văn BUG-LIST.md)'];
const loi = hangBang(/^L-\d+$/).map(([ma, tieuDe, muc, noiSua, caseTd]) =>
  [ma, tieuDe, muc, noiSua, caseTd === '—' ? '' : caseTd, moTa(ma)]);

// ---------- Sheet 2: câu hỏi chờ khách ----------
const HEAD_HOI = ['Mã', 'Câu hỏi', 'Vì sao cần trả lời'];
const hoi = hangBang(/^H-\d+$/).map((o) => o.slice(0, 3));

if (!loi.length) {
  console.error(`Không đọc được hàng lỗi nào từ ${path.relative(process.cwd(), NGUON)}.`);
  console.error('Kiểm lại bảng tra nhanh — script nhặt các hàng bảng có ô đầu dạng L-01, L-02…');
  process.exit(1);
}

const out = workbook([
  { ten: 'Loi con lai', xml: sheet([{ cells: HEAD }, ...loi.map((cells) => ({ cells }))], [8, 52, 12, 30, 14, 96], { canhGiua: [0, 2, 4], loc: true }) },
  { ten: 'Cho khach tra loi', xml: sheet([{ cells: HEAD_HOI }, ...hoi.map((cells) => ({ cells }))], [8, 60, 86], { canhGiua: [0], loc: true }) },
]);

fs.writeFileSync(DICH, out);
console.log(`Đã ghi ${path.relative(process.cwd(), DICH)} · ${(out.length / 1024).toFixed(1)} KB`);
console.log(`  đọc từ ${path.basename(NGUON)}: ${loi.length} lỗi · ${hoi.length} câu hỏi chờ khách`);
