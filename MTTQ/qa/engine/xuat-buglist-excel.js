'use strict';
// Xuất BUG-LIST ra .xlsx để log lên hệ thống quản lý lỗi.
//
//   node xuat-buglist-excel.js
//
// Sinh file .xlsx thuần bằng `zlib` có sẵn của Node — máy không cần cài openpyxl hay
// gói xlsx nào. Ra 2 sheet: "Loi con lai" và "Cho khach tra loi".
//
// NGUỒN GỐC VẪN LÀ `MTTQ/phanquyen/ket-qua/BUG-LIST.md`. Sửa lỗi thì sửa ở đó rồi cập nhật
// mảng ROWS/HOI bên dưới, đừng sửa mỗi file Excel — .xlsx là file nhị phân, git không diff
// được nên nó **nằm trong .gitignore**, chỉ sinh ra khi cần gửi đi.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// ---------- zip tối thiểu ----------
const crcTable = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return t;
})();
const crc32 = (buf) => { let c = -1; for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ -1) >>> 0; };

function zip(files) {
  const locals = []; const central = []; let off = 0;
  for (const [name, content] of files) {
    const data = Buffer.from(content, 'utf8');
    const comp = zlib.deflateRawSync(data);
    const nb = Buffer.from(name, 'utf8');
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0, 6);
    lh.writeUInt16LE(8, 8); lh.writeUInt16LE(0, 10); lh.writeUInt16LE(0, 12);
    lh.writeUInt32LE(crc32(data), 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(nb.length, 26); lh.writeUInt16LE(0, 28);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0, 8);
    ch.writeUInt16LE(8, 10); ch.writeUInt16LE(0, 12); ch.writeUInt16LE(0, 14);
    ch.writeUInt32LE(crc32(data), 16); ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(data.length, 24);
    ch.writeUInt16LE(nb.length, 28); ch.writeUInt32LE(0, 42 - 4); ch.writeUInt32LE(off, 42);
    locals.push(lh, nb, comp); central.push(ch, nb);
    off += lh.length + nb.length + comp.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, end]);
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const colName = (n) => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };

function sheet(rows, widths) {
  const xml = rows.map((r, ri) => {
    const cells = r.map((v, ci) => {
      const style = ri === 0 ? ' s="1"' : (ci === 2 ? ' s="2"' : ' s="3"');
      return `<c r="${colName(ci)}${ri + 1}" t="inlineStr"${style}><is><t xml:space="preserve">${esc(v ?? '')}</t></is></c>`;
    }).join('');
    return `<row r="${ri + 1}"${ri === 0 ? ' ht="28" customHeight="1"' : ''}>${cells}</row>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetPr><outlinePr/></sheetPr>
<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>
<sheetData>${xml}</sheetData>
<autoFilter ref="A1:${colName(widths.length - 1)}${rows.length}"/>
</worksheet>`;
}

const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="3">
<font><sz val="11"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><name val="Calibri"/></font>
</fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF1D4E6F"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border/><border><left style="thin"><color rgb="FFD0D7DE"/></left><right style="thin"><color rgb="FFD0D7DE"/></right><top style="thin"><color rgb="FFD0D7DE"/></top><bottom style="thin"><color rgb="FFD0D7DE"/></bottom></border></borders>
<cellStyleXfs count="1"><xf/></cellStyleXfs>
<cellXfs count="4">
<xf xfId="0"/>
<xf xfId="0" fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf xfId="0" fontId="2" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" horizontal="center" wrapText="1"/></xf>
<xf xfId="0" fontId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
</cellXfs>
</styleSheet>`;

// ---------- nội dung ----------
const HEAD = ['Mã', 'Tiêu đề', 'Mức', 'Loại', 'Hậu quả với người dùng', 'Cách tái hiện', 'Nơi sửa', 'Case tự động'];
const ROWS = [
  ['L-01', 'Vai trò ADMIN_SUPER không hủy được hồ sơ', 'Cao', 'Phân quyền',
    'ADMIN_SUPER không được tick 3 quyền: Hủy hồ sơ, Công khai hồ sơ, Chuyển quy trình. Quyền "Hủy hồ sơ" ĐƯỢC thực thi nên super admin thật sự không hủy được — trái luật R-06. Quyền "Công khai hồ sơ" không được thực thi (xem L-12). Quyền "Chuyển quy trình" chưa đo được.',
    'Đối chứng cùng hồ sơ KN-20260811-3FA1374F: tài khoản admin THẤY nút "Hủy tiếp nhận", QA-AT-admin-super KHÔNG thấy. Ma trận quyền: màn Vai trò > ADMIN_SUPER > nhóm CitizenVoice.',
    'Màn Vai trò — tick quyền Hủy hồ sơ', 'PQ-01.2'],
  ['L-12', 'Quyền "Công khai hồ sơ" trong màn Vai trò không chi phối gì', 'Trung bình', 'Phân quyền',
    'Người quản trị bỏ tick quyền này sẽ tin là đã chặn được việc công khai, thực tế không chặn gì. Việc công khai được hay không do đơn vị đang giữ hồ sơ quyết định, không do quyền.',
    'MTTQ, UBND, ADMIN_SUPER đều KHÔNG được tick quyền này nhưng vẫn công khai được. QA-AT-admin-super đã bấm và công khai thành công trên UAT (đã tắt lại ngay). Đối chiếu: quyền "Hủy hồ sơ" thì được thực thi đúng.',
    'Màn Vai trò — thực thi đúng quyền, hoặc gỡ bỏ quyền này', 'PQ-06.10'],
  ['L-02', 'Vai trò SO_NGANH_UBND_TINH thiếu cả 3 quyền ghi trên báo cáo: Lập / sinh, Gửi, Thu hồi', 'Cao', 'Phân quyền',
    'Tài khoản Sở/ngành chỉ xem được báo cáo, không lập, không gửi, không thu hồi. Màn /admin/Reports thiếu hẳn tab "Tự lập báo cáo".',
    'Đăng nhập tài khoản Sở > /admin/Reports: chỉ có 3 tab. Đối chứng: MTTQ/HĐND/UBND tỉnh đều có 4 tab. Quét 11 vai trò: chỉ SO_NGANH_UBND_TINH thiếu (2 vai trò VIEWER cũng thiếu nhưng đúng thiết kế).',
    'Màn Vai trò (không cần sửa code)', 'PQ-01.7'],
  ['L-10', 'Toggle "Công khai hồ sơ" chỉ hiện khi hồ sơ ở trạng thái "Đang xử lý"', 'Cao', 'Phân quyền',
    'Đơn vị ĐANG GIỮ hồ sơ (vi phạm luật B) và cả super admin (vi phạm luật C) đều KHÔNG bật/tắt công khai được khi hồ sơ ở trạng thái "Mới tiếp nhận" hoặc "MTTQ đã phân loại". Hệ thống đang lấy TRẠNG THÁI HỒ SƠ làm điều kiện, đúng ra phải lấy "có đang giữ hồ sơ không".',
    'Đo 5 hồ sơ test x toàn bộ tài khoản: 2 hồ sơ "Đang xử lý" có toggle; 3 hồ sơ ở "Mới tiếp nhận" / "MTTQ đã phân loại" thì cả đơn vị đang giữ (HĐND tỉnh, MTTQ tỉnh) lẫn super admin đều không có. Luật A (đơn vị không giữ thì không có toggle) ĐẠT.',
    'Backend/UI — điều kiện hiện toggle', 'PQ-06.10'],
  ['L-11', 'Nút "Tiếp nhận" (StartAssignment) trả 200 nhưng trạng thái không đổi', 'Trung bình', 'Nghiệp vụ',
    'Bấm Tiếp nhận xong hồ sơ vẫn ở "Mới tiếp nhận", không có thông báo lỗi. Người dùng tưởng đã tiếp nhận. Kéo theo không dựng được fixture ở trạng thái sau tiếp nhận.',
    'POST /admin/Petitions/Detail/{id}?handler=StartAssignment trên KN-20260811-3FA1374F → 200, trạng thái giữ nguyên "Mới tiếp nhận".',
    'Backend: trả lỗi rõ ràng hoặc thực hiện đúng', '—'],
  ['L-09', 'Giao đơn vị phối hợp với hạn muộn hơn hạn xử lý của bước bị từ chối im lặng', 'Trung bình', 'Nghiệp vụ',
    'Bấm giao xong không giao được ai, hệ thống không báo lỗi gì — người dùng tưởng đã giao thành công.',
    'Cùng hồ sơ KN-20260810-6386E0B7 bước "Phân loại tại HĐND tỉnh", cùng đơn vị Sở Giáo dục: hạn 2026-12-31 (vượt max) trả 200 và KHÔNG giao; hạn 2026-08-13 (bằng max) giao được. Trên trình duyệt thuộc tính max chặn sẵn nên chỉ lộ khi gọi API.',
    'Backend: xác thực hạn phối hợp phải trả lỗi rõ ràng', '—'],
  ['L-03', 'Hai vai trò VIEWER_TINH và VIEWER_DON_VI khác phạm vi dù lẽ ra như nhau', 'Trung bình', 'Phân quyền',
    'VIEWER_TINH thấy 4 hồ sơ, VIEWER_DON_VI thấy 0. Nếu hai vai trò như nhau thì một trong hai thừa; nếu khác nhau thì quy tắc R-10 cần sửa lại.',
    'Đăng nhập lần lượt 2 tài khoản > /admin/Petitions. Cả hai đều không có nút ghi — phần đó đúng.',
    'Chốt lại nghiệp vụ trước, rồi sửa Vai trò', 'PQ-03.4'],
  ['L-04', 'Bộ lọc "Đơn vị xử lý" liệt kê toàn bộ 186 đơn vị cho mọi tài khoản', 'Thấp', 'Rò rỉ thông tin',
    'Tài khoản cấp xã (thấy 0 hồ sơ) vẫn nhìn được toàn bộ cây cơ cấu tổ chức của tỉnh. Không rò rỉ hồ sơ, chỉ lộ tên đơn vị.',
    '/admin/Petitions > Bộ lọc hồ sơ > dropdown "Đơn vị xử lý" — khớp totalCount của /api/identity/organization-units.',
    'Backend: lọc danh sách đơn vị theo phạm vi truy cập', 'PQ-03.2'],
  ['L-05', 'API từ chối thao tác nhưng trả mã 200 kèm HTML AccessDenied thay vì 401/403', 'Thấp', 'Kỹ thuật',
    'Người dùng cuối không thấy. Client REST chỉ kiểm status code sẽ hiểu nhầm là đã thực hiện thành công.',
    'Đăng nhập vai trò không có quyền quản lý danh tính > POST /api/identity/users. Dấu hiệu phân biệt: response không có trường id, URL cuối là /admin/Account/AccessDenied.',
    'Backend: trả đúng mã trạng thái', '—'],
  ['L-06', 'GET /api/identity/users/{id}/organization-units trả mảng thuần thay vì { items, totalCount }', 'Thấp', 'Kỹ thuật',
    'Người dùng cuối không thấy. Client viết theo mẫu chung đọc .items sẽ nhận undefined — lỗi im lặng.',
    'Gọi endpoint và so sánh với các endpoint danh sách khác.',
    'Backend: thống nhất định dạng trả về', '—'],
];
const HOI = [
  ['H-01', 'Đường tắt "Trả kết quả" bỏ qua các bước duyệt — quy chế có cho phép không?', 'Chờ khách',
    'Luồng tỉnh: B1_B6 bỏ qua 4 bước, B2_B6 bỏ qua 3 bước. Luồng xã: B1_B4 / B2_B4 bỏ qua HĐND và UBND. Nếu không cho phép thì đây là lỗ hổng nặng nhất: một tài khoản tự đóng được hồ sơ mà không đơn vị nào duyệt.',
    'PQ-06.5'],
  ['H-02', 'Quyền "Quản lý tệp đính kèm" chi phối cái gì?', 'Chờ khách',
    'Tài khoản không được cấp quyền này vẫn tải file lên bình thường. Nếu quyền không chi phối gì thì nên gỡ khỏi màn Vai trò để khỏi gây hiểu nhầm.',
    '—'],
];

const s1 = sheet([HEAD, ...ROWS], [8, 46, 12, 14, 58, 62, 30, 13]);
const s2 = sheet([['Mã', 'Câu hỏi', 'Trạng thái', 'Vì sao cần trả lời', 'Case'], ...HOI], [8, 52, 12, 76, 13]);

const out = zip([
  ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`],
  ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`],
  ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets><sheet name="Loi con lai" sheetId="1" r:id="rId1"/><sheet name="Cho khach tra loi" sheetId="2" r:id="rId2"/></sheets>
</workbook>`],
  ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`],
  ['xl/styles.xml', styles],
  ['xl/worksheets/sheet1.xml', s1],
  ['xl/worksheets/sheet2.xml', s2],
]);

const dest = path.join(__dirname, '..', '..', 'phanquyen', 'ket-qua', 'BUG-LIST.xlsx');
fs.writeFileSync(dest, out);
console.log(`Đã ghi ${path.relative(process.cwd(), dest)} · ${(out.length / 1024).toFixed(1)} KB`
  + ` · ${ROWS.length} lỗi + ${HOI.length} câu hỏi`);
