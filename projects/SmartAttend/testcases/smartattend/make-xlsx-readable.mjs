/**
 * Làm Excel dễ đọc: mục lục màn↔sheet, tô màu Pass/Fail, sheet «Ket-qua-de-doc».
 * Ghi đè testcase_SmartAttend.xlsx (một file).
 */
import ExcelJS from 'exceljs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');

const FILL = {
  PASS: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } },
  FAIL: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC7CE' } },
  BLOCKED: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEB9C' } },
  'NOT TEST': { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDDEBF7' } },
  'ON-HOLD': { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF4B183' } },
  HEADER: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } },
  TITLE: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF203864' } },
};
const FONT_W = { color: { argb: 'FFFFFFFF' }, bold: true };
const FONT_PASS = { color: { argb: 'FF006100' }, bold: true };
const FONT_FAIL = { color: { argb: 'FF9C0006' }, bold: true };
const FONT_BLK = { color: { argb: 'FF9C5700' }, bold: true };

/** Sheet → màn hình tiếng Việt + path (để người đọc biết mở đâu) */
const SHEET_CATALOG = [
  { sheet: '00-DOC-DAU-TIEN', man: '⭐ ĐỌC ĐẦU TIÊN — mục lục', path: '—', nhom: 'Hướng dẫn', khi: 'Mở file là vào sheet này' },
  { sheet: 'Ket-qua-de-doc', man: '⭐ Kết quả đã chạy (Pass/Fail)', path: '—', nhom: 'Kết quả', khi: 'Xem nhanh case nào Pass/Fail' },
  { sheet: 'Ket-qua-run', man: 'Kết quả thô từ automation', path: '—', nhom: 'Kết quả', khi: 'Chi tiết evidence / run id' },
  { sheet: 'Hop-nhat-Wave1-2', man: 'Bộ hợp nhất Wave1+SATUI (chạy chính)', path: 'nhiều màn', nhom: 'Hợp nhất', khi: 'Bộ TC đã gộp trùng, có cột Trạng thái' },
  { sheet: 'Thời gian điểm danh', man: 'Thời gian điểm danh (ca)', path: '/thiet-lap/ca', nhom: 'Đã chạy SATCA', khi: 'Form ca — đã ghi kết quả run 2026-12-17' },
  { sheet: 'Chấm công E2E', man: 'Chấm công E2E (web + giả lập)', path: '/thiet-lap/ca + Terminals', nhom: 'SATCK', khi: 'Chưa chạy batch — NOT TEST' },
  { sheet: 'Cau-hoi-BA', man: 'Câu hỏi chờ BA', path: '—', nhom: 'Treo', khi: 'Case ON-HOLD / PENDING' },
  { sheet: 'Setup-Meta', man: 'Case meta / lab', path: '—', nhom: 'Meta', khi: 'Không phải case nghiệp vụ thường' },
  { sheet: 'Case-bo-sung', man: 'Case bổ sung (gap)', path: '—', nhom: 'Gap', khi: 'Chưa chạy — NOT TEST' },
  { sheet: 'Changelog', man: 'Nhật ký đổi file', path: '—', nhom: 'Hệ thống', khi: 'Xem đã sửa gì' },
  { sheet: 'Tổng quan', man: 'Thống kê số case', path: '—', nhom: 'Hướng dẫn', khi: 'Đếm số TC theo sheet' },
  { sheet: 'Hướng dẫn', man: 'Hướng dẫn dùng file', path: '—', nhom: 'Hướng dẫn', khi: 'Quy ước đọc file' },

  { sheet: 'SAT-Wave1', man: 'Wave 1 nghiệp vụ (gốc)', path: 'nhiều màn', nhom: 'Gốc SAT', khi: 'Bản gốc — ưu tiên xem Hop-nhat' },
  { sheet: 'Tat-ca', man: 'Gộp cũ (deprecated)', path: '—', nhom: 'Gốc SAT', khi: 'Không dùng để chạy đợt mới' },

  { sheet: 'SATUI-M01-Auth', man: 'Đăng nhập / Landing SSO', path: '/ + authserver', nhom: 'SATUI theo màn', khi: 'Màn Auth' },
  { sheet: 'SATUI-M02-Dashboard', man: 'Tổng quan / Dashboard', path: '/dashboard', nhom: 'SATUI theo màn', khi: 'Màn thống kê' },
  { sheet: 'SATUI-M03-Truong', man: 'Trường học', path: '/thiet-lap/truong', nhom: 'SATUI theo màn', khi: 'Danh mục trường' },
  { sheet: 'SATUI-M04-Thiet-bi', man: 'Thiết bị', path: '/thiet-lap/thiet-bi', nhom: 'SATUI theo màn', khi: 'Thiết bị điểm danh' },
  { sheet: 'SATUI-M05-Khu-vuc', man: 'Khu vực điểm danh', path: '/thiet-lap/khu-vuc', nhom: 'SATUI theo màn', khi: 'Khu vực' },
  { sheet: 'SATUI-M06-Lich-BC', man: 'Lập lịch báo cáo', path: '/thiet-lap/lich-bao-cao', nhom: 'SATUI theo màn', khi: 'Lịch BC' },
  { sheet: 'SATUI-M07-Hoc-sinh', man: 'Học sinh', path: '/khai-bao/khuon-mat', nhom: 'SATUI theo màn', khi: 'HS / khuôn mặt' },
  { sheet: 'SATUI-M08-Chua-anh-xa', man: 'Định danh chưa ánh xạ', path: '/khai-bao/chua-anh-xa', nhom: 'SATUI theo màn', khi: 'Map định danh' },
  { sheet: 'SATUI-M09-Nghi-phep', man: 'Nghỉ phép, bỏ tiết', path: '/khai-bao/nghi-phep', nhom: 'SATUI theo màn', khi: 'Nghỉ phép' },
  { sheet: 'SATUI-M10-The-RFID', man: 'Thẻ RFID', path: '/khai-bao/hoc-sinh-the', nhom: 'SATUI theo màn', khi: 'Thẻ' },
  { sheet: 'SATUI-M11-Giam-sat-TB', man: 'Giám sát thiết bị', path: '/giam-sat', nhom: 'SATUI theo màn', khi: 'Giám sát TB' },
  { sheet: 'SATUI-M12-Si-so', man: 'Sĩ số / trực tiếp', path: '/giam-sat/truc-tiep', nhom: 'SATUI theo màn', khi: 'Sĩ số' },
  { sheet: 'SATUI-M13-Webhook', man: 'Webhook', path: '/ket-noi (webhook)', nhom: 'SATUI theo màn', khi: 'Webhook' },
  { sheet: 'SATUI-M14-LS-diem-danh', man: 'Lịch sử điểm danh', path: '/bao-cao/diem-danh', nhom: 'SATUI theo màn', khi: 'Báo cáo LS' },
  { sheet: 'SATUI-M15-Theo-buoi', man: 'Điểm danh theo buổi', path: '/bao-cao/theo-buoi', nhom: 'SATUI theo màn', khi: 'BC theo buổi' },
  { sheet: 'SATUI-M16-HD-thiet-bi', man: 'Hoạt động thiết bị', path: '/bao-cao/hoat-dong-thiet-bi', nhom: 'SATUI theo màn', khi: 'BC HĐ TB' },
  { sheet: 'SATUI-M17-BC-da-luu', man: 'Báo cáo đã lưu', path: '/bao-cao/da-luu', nhom: 'SATUI theo màn', khi: 'BC đã lưu' },
  { sheet: 'SATUI-M18-Sao-luu', man: 'Sao lưu, khôi phục', path: '/quan-ly/sao-luu', nhom: 'SATUI theo màn', khi: 'Backup' },
  { sheet: 'SATUI-M19-Dong-bo', man: 'Đồng bộ', path: '/ket-noi / đồng bộ', nhom: 'SATUI theo màn', khi: 'Sync' },
  { sheet: 'SATUI-M20-Nhap-lieu', man: 'Giám sát nhập liệu', path: '/quan-ly/giam-sat-nhap-lieu', nhom: 'SATUI theo màn', khi: 'Nhập liệu' },
  { sheet: 'SATUI-M21-Meta-menu', man: 'Meta menu / probe', path: '—', nhom: 'SATUI theo màn', khi: 'Meta' },
  { sheet: 'SATUI-M22-Nam-hoc', man: 'Năm học, khối, lớp', path: '/khai-bao/danh-muc', nhom: 'SATUI theo màn', khi: 'Danh mục' },
  { sheet: 'SATUI-M23-Thoi-gian', man: 'Thời gian điểm danh (UI)', path: '/thiet-lap/ca', nhom: 'SATUI theo màn', khi: 'Trùng màn với sheet SATCA' },
  { sheet: 'SATUI-M24-Lich-hoc', man: 'Lịch học, ngày nghỉ', path: '/thiet-lap/lich-hoc', nhom: 'SATUI theo màn', khi: 'Lịch / nghỉ' },
  { sheet: 'SATUI-M25-Nhan-vien', man: 'Nhân viên', path: '/khai-bao/nhan-vien', nhom: 'SATUI theo màn', khi: 'NV' },
  { sheet: 'SATUI-M26-Ket-noi', man: 'Kết nối', path: '/ket-noi', nhom: 'SATUI theo màn', khi: 'Kết nối' },
  { sheet: 'SATUI-M27-Huong-dan', man: 'Hướng dẫn sử dụng', path: '/huong-dan', nhom: 'SATUI theo màn', khi: 'HDSD' },
  { sheet: 'SATUI-Wave2', man: 'Gộp Wave2 SATUI', path: 'nhiều màn', nhom: 'SATUI', khi: 'Bản gộp — xem từng M0x dễ hơn' },

  { sheet: 'SATD-Deep', man: 'Deep checklist (gộp)', path: 'nhiều màn', nhom: 'SATD Deep', khi: 'Case sâu control' },
  { sheet: 'SATD-P01-Auth', man: 'Deep — Auth', path: '/ + SSO', nhom: 'SATD Deep', khi: 'Deep Auth' },
  { sheet: 'SATD-P02-Dashboard', man: 'Deep — Dashboard', path: '/dashboard', nhom: 'SATD Deep', khi: 'Deep Dashboard' },
  { sheet: 'SATD-P03-Truong', man: 'Deep — Trường', path: '/thiet-lap/truong', nhom: 'SATD Deep', khi: 'Deep Trường' },
  { sheet: 'SATD-P04-Nam-hoc', man: 'Deep — Năm học', path: '/khai-bao/danh-muc', nhom: 'SATD Deep', khi: 'Deep Năm học' },
  { sheet: 'SATD-P05-Thoi-gian', man: 'Deep — Thời gian điểm danh', path: '/thiet-lap/ca', nhom: 'SATD Deep', khi: 'Deep Ca' },
  { sheet: 'SATD-P06-Hoc-sinh', man: 'Deep — Học sinh', path: '/khai-bao/khuon-mat', nhom: 'SATD Deep', khi: 'Deep HS' },
  { sheet: 'SATD-P07-Thiet-bi', man: 'Deep — Thiết bị', path: '/thiet-lap/thiet-bi', nhom: 'SATD Deep', khi: 'Deep TB' },
  { sheet: 'SATD-P08-Khu-vuc', man: 'Deep — Khu vực', path: '/thiet-lap/khu-vuc', nhom: 'SATD Deep', khi: 'Deep KV' },
  { sheet: 'SATD-P09-Giam-sat', man: 'Deep — Giám sát', path: '/giam-sat', nhom: 'SATD Deep', khi: 'Deep GS' },
  { sheet: 'SATD-P10-LS-DD', man: 'Deep — Lịch sử ĐD', path: '/bao-cao/diem-danh', nhom: 'SATD Deep', khi: 'Deep LS' },
  { sheet: 'SATD-P11-Theo-buoi', man: 'Deep — Theo buổi', path: '/bao-cao/theo-buoi', nhom: 'SATD Deep', khi: 'Deep buổi' },
  { sheet: 'SATD-META', man: 'Deep — Meta', path: '—', nhom: 'SATD Deep', khi: 'Meta' },
];

function normStatus(s) {
  const u = String(s || '').trim();
  if (/^pass$/i.test(u)) return 'PASS';
  if (/^fail$/i.test(u)) return 'FAIL';
  if (/^blocked$/i.test(u)) return 'BLOCKED';
  if (/not\s*test/i.test(u)) return 'NOT TEST';
  if (/on-?hold/i.test(u)) return 'ON-HOLD';
  return u;
}

function paintStatus(cell, status) {
  const st = normStatus(status);
  if (!st || !FILL[st]) return;
  cell.value = st;
  cell.fill = FILL[st];
  if (st === 'PASS') cell.font = FONT_PASS;
  else if (st === 'FAIL') cell.font = FONT_FAIL;
  else if (st === 'BLOCKED' || st === 'ON-HOLD') cell.font = FONT_BLK;
  else cell.font = { bold: true };
  cell.alignment = { horizontal: 'center', vertical: 'middle' };
}

function countCases(ws) {
  if (!ws) return { total: 0, by: {} };
  const by = {};
  let total = 0;
  const hm = {};
  ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '')] = i; });
  const statusCol = hm['Trạng thái'] || hm['Kết quả Dev'] || null;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = String(row.getCell(1).value || '');
    if (!/^(SAT_|SATUI_|SATCA_|SATCK_|SATD_|A_SA_|BS_|SAT_SMOKE)/.test(id)) return;
    total++;
    let st = 'CHƯA GHI';
    if (statusCol) st = normStatus(row.getCell(statusCol).value) || 'CHƯA GHI';
    else {
      const d = normStatus(row.getCell(11).value);
      if (d) st = d;
    }
    by[st] = (by[st] || 0) + 1;
  });
  return { total, by };
}

function moveSheetToFront(wb, sheetName) {
  const ws = wb.getWorksheet(sheetName);
  if (!ws) return;
  // exceljs: order by worksheet order in workbook._worksheets — use splice via model
  const order = wb.worksheets.map((s) => s.name);
  const idx = order.indexOf(sheetName);
  if (idx <= 0) return;
  // Recreate order by removing and re-adding is hard; set workbook views / just leave and tell user
  // ExcelJS 4: ws.orderNo
  try {
    ws.orderNo = 0;
  } catch { /* ignore */ }
}

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);

  // —— 1) Tô màu trạng thái trên các sheet có kết quả ——
  const paintTargets = [
    { name: 'Thời gian điểm danh', cols: ['Kết quả Dev'] },
    { name: 'Hop-nhat-Wave1-2', cols: ['Trạng thái'] },
    { name: 'Case-bo-sung', cols: ['Trạng thái'] },
    { name: 'Setup-Meta', cols: ['Trạng thái'] },
    { name: 'Ket-qua-run', cols: ['Trạng thái'] },
    { name: 'Chấm công E2E', cols: ['Kết quả Dev'] },
  ];
  for (const t of paintTargets) {
    const ws = wb.getWorksheet(t.name);
    if (!ws) continue;
    const hm = {};
    ws.getRow(1).eachCell((c, i) => { hm[String(c.value || '')] = i; });
    for (const colName of t.cols) {
      const ci = hm[colName];
      if (!ci) continue;
      ws.eachRow((row, i) => {
        if (i === 1) return;
        const id = String(row.getCell(1).value || '');
        if (!id || id.includes('›')) return;
        const cell = row.getCell(ci);
        if (cell.value) paintStatus(cell, cell.value);
      });
    }
  }

  // —— 2) Sheet Ket-qua-de-doc (dễ nhìn) ——
  let easy = wb.getWorksheet('Ket-qua-de-doc');
  if (easy) wb.removeWorksheet(easy.id);
  easy = wb.addWorksheet('Ket-qua-de-doc', { properties: { tabColor: { argb: 'FF00B050' } } });
  easy.mergeCells('A1:G1');
  easy.getCell('A1').value = 'KẾT QUẢ ĐÃ CHẠY — chỉ những case đã có kết quả thật (không bịa). Xanh=PASS · Đỏ=FAIL · Vàng=BLOCKED · Cam=ON-HOLD · Xanh dương=NOT TEST';
  easy.getCell('A1').fill = FILL.TITLE;
  easy.getCell('A1').font = FONT_W;
  easy.getRow(1).height = 36;
  const headers = ['ID', 'Kết quả', 'Màn hình', 'Path', 'Tóm tắt kết quả thực tế', 'Evidence / run', 'Sheet ghi'];
  headers.forEach((h, i) => {
    const c = easy.getCell(2, i + 1);
    c.value = h;
    c.fill = FILL.HEADER;
    c.font = FONT_W;
  });
  easy.getRow(2).height = 22;

  const manByPrefix = [
    { re: /^SATCA_/, man: 'Thời gian điểm danh (ca)', path: '/thiet-lap/ca', sheet: 'Thời gian điểm danh' },
    { re: /^SATCK_/, man: 'Chấm công E2E', path: '/thiet-lap/ca + Terminals', sheet: 'Chấm công E2E' },
    { re: /^A_SA_/, man: 'Smoke auto (nhiều màn)', path: 'dashboard / trường / HS…', sheet: 'Ket-qua-run' },
  ];

  const kr = wb.getWorksheet('Ket-qua-run');
  let rowN = 3;
  if (kr) {
    kr.eachRow((r, i) => {
      if (i === 1) return;
      const id = String(r.getCell(1).value || '');
      if (!id || id === 'ID') return;
      const st = normStatus(r.getCell(2).value);
      const actual = String(r.getCell(3).value || '');
      const evid = String(r.getCell(4).value || '');
      const meta = manByPrefix.find((m) => m.re.test(id)) || { man: '—', path: '—', sheet: 'Ket-qua-run' };
      easy.getCell(rowN, 1).value = id;
      paintStatus(easy.getCell(rowN, 2), st);
      easy.getCell(rowN, 3).value = meta.man;
      easy.getCell(rowN, 4).value = meta.path;
      easy.getCell(rowN, 5).value = actual.slice(0, 200);
      easy.getCell(rowN, 6).value = evid.slice(0, 120);
      easy.getCell(rowN, 7).value = meta.sheet;
      easy.getRow(rowN).alignment = { wrapText: true, vertical: 'top' };
      rowN++;
    });
  }
  // Also from Thời gian điểm danh if missing in Ket-qua-run
  const ca = wb.getWorksheet('Thời gian điểm danh');
  if (ca) {
    const have = new Set();
    for (let r = 3; r < rowN; r++) have.add(String(easy.getCell(r, 1).value || ''));
    ca.eachRow((r, i) => {
      if (i === 1) return;
      const id = String(r.getCell(1).value || '');
      if (!/^SATCA_/.test(id) || have.has(id)) return;
      const st = normStatus(r.getCell(11).value);
      if (!st) return;
      easy.getCell(rowN, 1).value = id;
      paintStatus(easy.getCell(rowN, 2), st);
      easy.getCell(rowN, 3).value = 'Thời gian điểm danh (ca)';
      easy.getCell(rowN, 4).value = '/thiet-lap/ca';
      easy.getCell(rowN, 5).value = String(r.getCell(12).value || '').slice(0, 200);
      easy.getCell(rowN, 6).value = '';
      easy.getCell(rowN, 7).value = 'Thời gian điểm danh';
      rowN++;
    });
  }
  [14, 12, 28, 22, 50, 36, 22].forEach((w, i) => { easy.getColumn(i + 1).width = w; });
  easy.views = [{ state: 'frozen', ySplit: 2 }];

  // —— 3) Sheet 00-DOC-DAU-TIEN ——
  let doc = wb.getWorksheet('00-DOC-DAU-TIEN');
  if (doc) wb.removeWorksheet(doc.id);
  doc = wb.addWorksheet('00-DOC-DAU-TIEN', { properties: { tabColor: { argb: 'FF0070C0' } } });
  doc.mergeCells('A1:H1');
  doc.getCell('A1').value = 'ĐỌC ĐẦU TIÊN — Mỗi sheet là bộ TC của màn nào? Kết quả Pass/Fail xem sheet «Ket-qua-de-doc».';
  doc.getCell('A1').fill = FILL.TITLE;
  doc.getCell('A1').font = { ...FONT_W, size: 14 };
  doc.getRow(1).height = 40;

  doc.mergeCells('A2:H2');
  doc.getCell('A2').value = [
    'CÁCH ĐỌC NHANH: (1) Sheet này = mục lục. (2) «Ket-qua-de-doc» = Pass/Fail đã chạy. (3) «Hop-nhat-Wave1-2» = bộ TC hợp nhất để chạy tiếp.',
    'Màu: XANH Pass · ĐỎ Fail · VÀNG Blocked · CAM On-hold (chờ BA) · XANH DƯƠNG Not test (chưa chạy).',
    'Không mở «Tat-ca» / «SATUI-Wave2» để chạy đợt mới — dễ trùng và khó biết màn.',
  ].join(' ');
  doc.getCell('A2').alignment = { wrapText: true };
  doc.getRow(2).height = 48;

  const h2 = ['Nhóm', 'Tên sheet (tab)', 'Màn hình trên web', 'Path', 'Dùng khi nào', 'Số case', 'PASS', 'FAIL', 'BLOCKED', 'NOT TEST', 'ON-HOLD', 'CHƯA GHI'];
  h2.forEach((h, i) => {
    const c = doc.getCell(4, i + 1);
    c.value = h;
    c.fill = FILL.HEADER;
    c.font = FONT_W;
  });

  let dr = 5;
  for (const item of SHEET_CATALOG) {
    const ws = wb.getWorksheet(item.sheet);
    const { total, by } = countCases(ws);
    doc.getCell(dr, 1).value = item.nhom;
    doc.getCell(dr, 2).value = item.sheet;
    doc.getCell(dr, 3).value = item.man;
    doc.getCell(dr, 4).value = item.path;
    doc.getCell(dr, 5).value = item.khi;
    doc.getCell(dr, 6).value = ws ? total : '(không có)';
    doc.getCell(dr, 7).value = by.PASS || 0;
    doc.getCell(dr, 8).value = by.FAIL || 0;
    doc.getCell(dr, 9).value = by.BLOCKED || 0;
    doc.getCell(dr, 10).value = by['NOT TEST'] || 0;
    doc.getCell(dr, 11).value = by['ON-HOLD'] || 0;
    doc.getCell(dr, 12).value = by['CHƯA GHI'] || 0;
    if (by.PASS) paintStatus(doc.getCell(dr, 7), 'PASS');
    if (by.FAIL) paintStatus(doc.getCell(dr, 8), 'FAIL');
    if (by.BLOCKED) paintStatus(doc.getCell(dr, 9), 'BLOCKED');
    dr++;
  }
  [16, 26, 32, 28, 40, 10, 8, 8, 10, 10, 10, 10].forEach((w, i) => { doc.getColumn(i + 1).width = w; });
  doc.views = [{ state: 'frozen', ySplit: 4 }];
  doc.getCell('A3').value = `Cập nhật mục lục: ${new Date().toISOString()}`;

  // —— 4) Banner ngắn trên vài sheet quan trọng (dòng ghi chú trong Hướng dẫn + Changelog) ——
  let hd = wb.getWorksheet('Hướng dẫn');
  if (!hd) hd = wb.addWorksheet('Hướng dẫn');
  const hr = 1;
  // Prepend by writing at top empty area — append clear block
  const start = hd.rowCount + 2;
  hd.getCell(`A${start}`).value = '========== DỄ ĐỌC (2026-12-18) ==========';
  hd.getCell(`A${start}`).font = { bold: true, size: 12, color: { argb: 'FFC00000' } };
  hd.getCell(`A${start + 1}`).value = '1) Mở tab «00-DOC-DAU-TIEN» — biết sheet nào = màn nào trên web.';
  hd.getCell(`A${start + 2}`).value = '2) Mở tab «Ket-qua-de-doc» — xem Pass/Fail (có màu) của case đã chạy.';
  hd.getCell(`A${start + 3}`).value = '3) Chạy tiếp: «Hop-nhat-Wave1-2» hoặc «Thời gian điểm danh» / «Chấm công E2E».';
  hd.getCell(`A${start + 4}`).value = '4) SATUI-M03-Truong = màn Trường học; M07 = Học sinh; M23 = Thời gian điểm danh; … (xem mục lục).';

  let cl = wb.getWorksheet('Changelog');
  if (!cl) cl = wb.addWorksheet('Changelog');
  cl.addRow([new Date().toISOString(), 'UX_READABLE', 'Thêm 00-DOC-DAU-TIEN + Ket-qua-de-doc; tô màu Pass/Fail']);

  // Rename confusing sheet display via catalog only — also rename tab tip colors
  const colorTabs = {
    '00-DOC-DAU-TIEN': 'FF0070C0',
    'Ket-qua-de-doc': 'FF00B050',
    'Thời gian điểm danh': 'FFED7D31',
    'Hop-nhat-Wave1-2': 'FF7030A0',
    'Chấm công E2E': 'FF5B9BD5',
  };
  for (const [name, argb] of Object.entries(colorTabs)) {
    const ws = wb.getWorksheet(name);
    if (ws) ws.properties.tabColor = { argb };
  }

  // Chỉ để hiện các sheet cần đọc hàng ngày; ẩn bản gốc/SATUI/SATD cho đỡ rối.
  // (Vẫn còn trong file — Unhide trong Excel nếu cần.)
  const keepVisible = new Set([
    '00-DOC-DAU-TIEN',
    'Ket-qua-de-doc',
    'Ket-qua-run',
    'Hop-nhat-Wave1-2',
    'Thời gian điểm danh',
    'Chấm công E2E',
    'Cau-hoi-BA',
    'Setup-Meta',
    'Case-bo-sung',
    'Hướng dẫn',
    'Tổng quan',
    'Changelog',
  ]);
  const hidden = [];
  for (const ws of wb.worksheets) {
    if (keepVisible.has(ws.name)) {
      ws.state = 'visible';
    } else {
      ws.state = 'hidden';
      hidden.push(ws.name);
    }
  }

  // Đưa sheet quan trọng lên đầu: rebuild workbook bằng model copy theo thứ tự keepVisible
  const preferredFront = [...keepVisible];
  const orderedNames = [
    ...preferredFront.filter((n) => wb.getWorksheet(n)),
    ...wb.worksheets.map((s) => s.name).filter((n) => !preferredFront.includes(n)),
  ];
  // ExcelJS: worksheet order khi ghi lấy từ _worksheets theo index; đồng bộ id + mảng.
  const byName = Object.fromEntries(wb.worksheets.map((s) => [s.name, s]));
  const fresh = [undefined];
  orderedNames.forEach((name, i) => {
    const ws = byName[name];
    ws.id = i + 1;
    fresh[i + 1] = ws;
  });
  wb._worksheets = fresh;
  // Ép model.sheets theo cùng thứ tự nếu getter cache
  try {
    const models = orderedNames.map((n) => byName[n].model);
    if (wb.model) wb.model.sheets = models;
  } catch { /* ignore */ }

  const docSheet = wb.getWorksheet('00-DOC-DAU-TIEN');
  const activeIdx = Math.max(0, orderedNames.indexOf('00-DOC-DAU-TIEN'));
  wb.views = [{ x: 0, y: 0, firstSheet: activeIdx, activeTab: activeIdx }];
  if (docSheet) docSheet.views = [{ state: 'normal', activeCell: 'A1', showGridLines: true }];

  await wb.xlsx.writeFile(XLSX);

  // ExcelJS không giữ thứ tự tab — sửa workbook.xml sau khi ghi
  const { spawnSync } = await import('child_process');
  const reorder = spawnSync(process.execPath, [path.join(__dirname, 'reorder-sheets-xml.mjs')], {
    cwd: path.join(__dirname, '..', '..'),
    encoding: 'utf8',
  });
  if (reorder.status !== 0) {
    console.error(reorder.stderr || reorder.stdout);
    throw new Error('reorder-sheets-xml failed');
  }

  console.log(JSON.stringify({
    ok: true,
    file: XLSX,
    visible_tabs: orderedNames.filter((n) => keepVisible.has(n)),
    hidden_count: hidden.length,
    ket_qua_de_doc_rows: rowN - 3,
    reorder: (() => { try { return JSON.parse(reorder.stdout); } catch { return reorder.stdout.trim(); } })(),
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
