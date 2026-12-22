/**
 * Gộp testcase_CongDuc.xlsx: 103 sheet theo màn → lại sheet module (~30).
 * Giữ mọi case (ID không đổi); ưu tiên bản trên sheet màn nếu trùng ID với ARCHIVE.
 * Xoá ARCHIVE_* và sheet DT-/CTT- sau khi gộp.
 *
 *   node projects/CongDuc/testcases/merge-sheets-to-modules-20261216.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ExcelJS from 'exceljs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX_PATH = path.join(__dirname, 'testcase_CongDuc.xlsx');
const BACKUP = path.join(
  __dirname,
  `testcase_CongDuc.backup-before-merge-modules-20261216.xlsx`
);

const HEADERS = [
  'ID',
  'Requirement / Rule Ref',
  'Tên Test Case (scenario)',
  'Độ ưu tiên',
  'Điều kiện tiên quyết',
  'Test Data',
  'Các bước thực hiện',
  'Kết quả mong đợi',
  'Kỹ thuật',
  'Coverage Category',
  'Kết quả Dev',
  'Kết quả thực tế',
  'Mã bug / ADO',
  'Ghi chú',
  'Môi trường chạy',
  'Mâu thuẫn với',
];

/** Sheet chức năng / meta giữ nguyên */
const KEEP = new Set([
  'Report',
  'Cong-thong-tin',
  'Tra-cuu-CD',
  'Tin-tuc',
  'Tiep-nhan-CTV',
  'Man-hinh-khach',
  'Mock-VTB',
  'Admin-smoke',
  'ARCHIVE_Cong-duc-QR',
  'ARCHIVE_Mua-ve-QR',
  'Case bổ sung',
  'Bug tự phát hiện',
  'Hướng dẫn',
  'Auth-Dang-nhap',
  'Cong-khai-va-UI',
  'Phan-quyen-Va-Audit',
  'Host-Landing-Public',
  'Host-QuanTri-Tenant',
  'Host-ThietBi-IoT',
  'Change-log',
  'Cau-hoi-can-chot',
  'Bug-can-tao',
]);

/** Sheet màn → module đích */
const SCREEN_TO_MODULE = {
  // Công đức
  'DT-Tong-quan-cong-duc': 'Quan-tri-CongDuc',
  'DT-Quan-ly-cong-duc': 'Quan-tri-CongDuc',
  'DT-Hom-cong-duc': 'Quan-tri-CongDuc',
  'DT-Bang-vang-cong-duc': 'Quan-tri-CongDuc',
  // Thu chi quỹ
  'DT-Tong-quan-thu-chi': 'Quan-tri-Thu-Chi-Quy',
  'DT-Quan-ly-thu': 'Quan-tri-Thu-Chi-Quy',
  'DT-Quan-ly-chi': 'Quan-tri-Thu-Chi-Quy',
  'DT-Quy': 'Quan-tri-Thu-Chi-Quy',
  'DT-Tai-khoan-nhan': 'Quan-tri-Thu-Chi-Quy',
  'DT-Doi-soat-ket': 'Quan-tri-Thu-Chi-Quy',
  // Hiện vật
  'DT-Tong-quan-hien-vat': 'Quan-tri-Hien-Vat-Kho',
  'DT-Loai-hien-vat': 'Quan-tri-Hien-Vat-Kho',
  'DT-Cho-nhap-tu-cong-duc': 'Quan-tri-Hien-Vat-Kho',
  'DT-Kho-hien-vat': 'Quan-tri-Hien-Vat-Kho',
  'DT-Diem-tiep-nhan': 'Quan-tri-Hien-Vat-Kho',
  // Cấu hình vận hành
  'DT-Bao-cao-tai-chinh': 'Cau-hinh-Va-Van-Hanh',
  'DT-Ky-tai-chinh': 'Cau-hinh-Va-Van-Hanh',
  'DT-Cau-hinh-QR-Thanh-toan': 'Cau-hinh-Va-Van-Hanh',
  'DT-Am-thanh-doc-so-tien': 'Cau-hinh-Va-Van-Hanh',
  'DT-Tra-cuu': 'Cau-hinh-Va-Van-Hanh',
  'DT-Xoa-du-lieu': 'Cau-hinh-Va-Van-Hanh',
  // CMS nội dung / thiết kế / tìm kiếm
  'CTT-Cac-muc-Noi-dung': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Menu': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Chu-de': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Tien-ich': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Loai-Noi-dung': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Phan-Noi-dung': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Quang-cao': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Chien-dich': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Van-ban-Tu-lieu': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Tin-tuc': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Binh-luan': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Email-bi-chan': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Indexes': 'Quan-tri-Noi-Dung-CMS',
  'CTT-All-Queries': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Run-Lucene-Query': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Thuc-hien-truy-van-SQL': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Hoi-dap': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Gioi-thieu-trang-chu': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Thong-tin-cong-thong-tin': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Thu-vien': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Ho-so': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Cong-thuc': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Noi-dung-don-vi-cap-duoi': 'Quan-tri-Noi-Dung-CMS',
  'CTT-Dong-bo-noi-dung': 'Quan-tri-Noi-Dung-CMS',
  // Biên tập / nhuận bút
  'CTT-Quy-trinh-bien-tap': 'CTT-BienTap-NhuanBut',
  'CTT-Danh-sach-bien-tap': 'CTT-BienTap-NhuanBut',
  'CTT-Thong-ke-nhuan-but': 'CTT-BienTap-NhuanBut',
  'CTT-Nhuan-but-bai-viet': 'CTT-BienTap-NhuanBut',
  'CTT-Cong-tac-vien': 'CTT-BienTap-NhuanBut',
  'CTT-Don-gia-nhuan-but': 'CTT-BienTap-NhuanBut',
  'CTT-Vai-tro-nhuan-but': 'CTT-BienTap-NhuanBut',
  // Hệ thống / cài đặt / bảo mật
  'CTT-Applications': 'CTT-HeThong-CaiDat',
  'CTT-Scopes': 'CTT-HeThong-CaiDat',
  'CTT-Nguoi-dung': 'CTT-HeThong-CaiDat',
  'CTT-Vai-tro': 'CTT-HeThong-CaiDat',
  'CTT-LS-hoat-dong': 'CTT-HeThong-CaiDat',
  'CTT-Tac-vu-Chay-nen': 'CTT-HeThong-CaiDat',
  'CTT-Tinh-nang': 'CTT-HeThong-CaiDat',
  'CTT-Tong-quat': 'CTT-HeThong-CaiDat',
  'CTT-Go-loi': 'CTT-HeThong-CaiDat',
  'CTT-Ngon-ngu': 'CTT-HeThong-CaiDat',
  'CTT-Nguoi-dung-dang-nhap': 'CTT-HeThong-CaiDat',
  'CTT-reCaptcha': 'CTT-HeThong-CaiDat',
  'CTT-Khu-vuc': 'CTT-HeThong-CaiDat',
  'CTT-Authorization-Server': 'CTT-HeThong-CaiDat',
  'CTT-Token-Validation': 'CTT-HeThong-CaiDat',
  'CTT-Audit-Settings': 'CTT-HeThong-CaiDat',
  'CTT-Noi-dung-trang-chu': 'CTT-HeThong-CaiDat',
  'CTT-Quan-tri': 'CTT-HeThong-CaiDat',
  'CTT-Tuy-chon': 'CTT-HeThong-CaiDat',
  'CTT-Site-Search': 'CTT-HeThong-CaiDat',
  // Chưa gán → Case bổ sung
  'Chua-gan-man': 'Case bổ sung',
};

const MODULE_ORDER = [
  'Quan-tri-CongDuc',
  'Quan-tri-Thu-Chi-Quy',
  'Quan-tri-Hien-Vat-Kho',
  'Cau-hinh-Va-Van-Hanh',
  'Quan-tri-Noi-Dung-CMS',
  'CTT-BienTap-NhuanBut',
  'CTT-HeThong-CaiDat',
];

const ARCHIVE_OF = Object.fromEntries(
  MODULE_ORDER.map((m) => [m, `ARCHIVE_${m}`.slice(0, 31)])
);

function cellText(v) {
  if (v == null || v === '') return '';
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return v;
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((x) => x.text).join('');
    if (v.text != null) return v.text;
    if (v.result != null) return v.result;
    if (v.formula != null) return v.result ?? '';
  }
  return String(v);
}

function isCaseId(id) {
  if (!id || id.includes('›')) return false;
  return /^[A-Z][A-Z0-9_]*_/i.test(id);
}

function readCases(ws) {
  /** @type {Map<string, any[]>} */
  const map = new Map();
  if (!ws) return map;
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const vals = [];
    for (let c = 1; c <= 16; c++) vals.push(cellText(row.getCell(c).value));
    const id = String(vals[0] || '').trim();
    if (!isCaseId(id)) return;
    map.set(id, vals);
  });
  return map;
}

function writeModuleSheet(wb, name, cases, note) {
  const ws = wb.addWorksheet(name);
  ws.addRow(HEADERS);
  if (note) {
    const group = Array(16).fill('');
    group[0] = note;
    ws.addRow(group);
  }
  for (const vals of cases) {
    const row = HEADERS.map((_, i) => vals[i] ?? '');
    ws.addRow(row);
  }
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  ws.columns = [
    18, 28, 48, 10, 36, 32, 48, 48, 10, 16, 12, 28, 14, 28, 16, 14,
  ].map((w) => ({ width: w }));
  return ws;
}

function copySheet(srcWs, destWb, name) {
  const ws = destWb.addWorksheet(name);
  srcWs.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    const vals = [];
    row.eachCell({ includeEmpty: true }, (cell, col) => {
      vals[col - 1] = cell.value;
    });
    ws.addRow(vals);
  });
  if (srcWs.views?.length) ws.views = srcWs.views;
  srcWs.columns?.forEach((col, i) => {
    if (col.width) ws.getColumn(i + 1).width = col.width;
  });
  return ws;
}

(async () => {
  fs.copyFileSync(XLSX_PATH, BACKUP);
  console.log('Backup →', BACKUP);

  const wbIn = new ExcelJS.Workbook();
  await wbIn.xlsx.readFile(XLSX_PATH);

  /** moduleName → Map<id, vals> */
  const modules = new Map(MODULE_ORDER.map((m) => [m, new Map()]));
  modules.set('Case bổ sung', new Map());

  // 1) Seed từ ARCHIVE (thứ tự gốc)
  for (const m of MODULE_ORDER) {
    const archName = ARCHIVE_OF[m];
    const archWs = wbIn.getWorksheet(archName);
    const cases = readCases(archWs);
    for (const [id, vals] of cases) modules.get(m).set(id, vals);
    console.log(`Seed ${m} từ ${archName}: ${cases.size}`);
  }

  // 2) Overlay / bổ sung từ sheet màn (ưu tiên bản màn)
  let overlay = 0;
  let added = 0;
  const unmappedScreens = [];
  for (const ws of wbIn.worksheets) {
    const target = SCREEN_TO_MODULE[ws.name];
    if (!target) continue;
    if (!modules.has(target)) modules.set(target, new Map());
    const bucket = modules.get(target);
    const cases = readCases(ws);
    for (const [id, vals] of cases) {
      if (bucket.has(id)) overlay++;
      else added++;
      bucket.set(id, vals);
    }
  }

  // Mọi sheet DT-/CTT-/Chua-gan phải có map
  for (const ws of wbIn.worksheets) {
    if (/^(DT-|CTT-|Chua-gan)/.test(ws.name) && !SCREEN_TO_MODULE[ws.name]) {
      unmappedScreens.push(ws.name);
    }
  }
  if (unmappedScreens.length) {
    console.error('Sheet màn chưa map:', unmappedScreens);
    process.exit(1);
  }

  console.log(`Overlay (trùng ID): ${overlay} | Case mới từ màn: ${added}`);

  // 3) Build workbook mới
  const wbOut = new ExcelJS.Workbook();

  // Tổng quan (viết sau cùng — placeholder trước)
  const overviewNames = [
    'Cong-thong-tin',
    'Tra-cuu-CD',
    'Tin-tuc',
    'Tiep-nhan-CTV',
    'Man-hinh-khach',
    'Mock-VTB',
    'Admin-smoke',
    'Auth-Dang-nhap',
    'Cong-khai-va-UI',
    'Phan-quyen-Va-Audit',
    ...MODULE_ORDER,
    'Host-Landing-Public',
    'Host-QuanTri-Tenant',
    'Host-ThietBi-IoT',
  ];

  const overviewWs = wbOut.addWorksheet('Tổng quan');
  overviewWs.addRow([
    'Tổng quan test CongDuc — gộp lại sheet theo module (2026-12-16). Một file testcase_CongDuc.xlsx.',
  ]);
  overviewWs.addRow([]);
  overviewWs.addRow(['Sheet', 'Số case', 'PASS', 'FAIL', 'BLOCKED', 'Not test']);

  // Copy KEEP sheets (trừ Tổng quan cũ; Case bổ sung viết lại nếu có gộp)
  const keepOrder = [
    'Report',
    'Cong-thong-tin',
    'Tra-cuu-CD',
    'Tin-tuc',
    'Tiep-nhan-CTV',
    'Man-hinh-khach',
    'Mock-VTB',
    'Admin-smoke',
    'ARCHIVE_Cong-duc-QR',
    'ARCHIVE_Mua-ve-QR',
    'Bug tự phát hiện',
    'Hướng dẫn',
    'Auth-Dang-nhap',
    'Cong-khai-va-UI',
  ];

  for (const name of keepOrder) {
    const src = wbIn.getWorksheet(name);
    if (!src) {
      console.warn('Thiếu sheet giữ:', name);
      continue;
    }
    copySheet(src, wbOut, name);
  }

  // Module sheets
  for (const m of MODULE_ORDER) {
    const map = modules.get(m);
    const note = `${m} › gộp từ sheet màn DT-/CTT- + ARCHIVE · 2026-12-16 · ${map.size} case`;
    writeModuleSheet(wbOut, m, map.values(), note);
    console.log(`Write ${m}: ${map.size}`);
  }

  // Phan-quyen + Host + meta
  for (const name of [
    'Phan-quyen-Va-Audit',
    'Host-Landing-Public',
    'Host-QuanTri-Tenant',
    'Host-ThietBi-IoT',
    'Change-log',
    'Cau-hoi-can-chot',
    'Bug-can-tao',
  ]) {
    const src = wbIn.getWorksheet(name);
    if (!src) continue;
    copySheet(src, wbOut, name);
  }

  // Case bổ sung = cũ + Chua-gan-man
  {
    const merged = new Map();
    const old = readCases(wbIn.getWorksheet('Case bổ sung'));
    for (const [id, v] of old) merged.set(id, v);
    for (const [id, v] of modules.get('Case bổ sung')) merged.set(id, v);
    writeModuleSheet(
      wbOut,
      'Case bổ sung',
      merged.values(),
      merged.size
        ? `Case bổ sung › gồm Chua-gan-man (nếu có) · ${merged.size} case`
        : 'Case bổ sung › (trống)'
    );
    console.log(`Write Case bổ sung: ${merged.size}`);
  }

  // Fill Tổng quan COUNTIF
  let r = 4;
  for (const name of overviewNames) {
    const q = `'${name.replace(/'/g, "''")}'`;
    overviewWs.addRow([
      name,
      { formula: `COUNTIF(${q}!A2:A5000,"*_*")` },
      { formula: `COUNTIF(${q}!K2:K5000,"Passed")` },
      { formula: `COUNTIF(${q}!K2:K5000,"Failed")` },
      { formula: `COUNTIF(${q}!K2:K5000,"Blocked")` },
      { formula: `COUNTIF(${q}!K2:K5000,"Not test")` },
    ]);
    r++;
  }
  overviewWs.addRow([]);
  overviewWs.addRow([
    'Ghi chú',
    'Đã gộp sheet theo màn (DT-/CTT-) về 7 sheet module. ARCHIVE_QR giữ nguyên. Backup: testcase_CongDuc.backup-before-merge-modules-20261216.xlsx',
  ]);

  // Verify: mọi ID case từ sheet màn + ARCHIVE đều còn
  const outIds = new Set();
  for (const ws of wbOut.worksheets) {
    for (const id of readCases(ws).keys()) outIds.add(id);
  }
  const inIds = new Set();
  for (const ws of wbIn.worksheets) {
    if (ws.name === 'Tổng quan' || ws.name === 'Report' || ws.name === 'Change-log') continue;
    if (ws.name.startsWith('ARCHIVE_Quan') || ws.name.startsWith('ARCHIVE_Cau') || ws.name.startsWith('ARCHIVE_CTT')) {
      // chỉ đếm để so — sẽ có trong module
      for (const id of readCases(ws).keys()) inIds.add(id);
      continue;
    }
    if (/^(DT-|CTT-|Chua-gan)/.test(ws.name) || KEEP.has(ws.name) || ws.name === 'Case bổ sung') {
      for (const id of readCases(ws).keys()) inIds.add(id);
    }
  }
  // Source of truth = screen sheets + keep (không đếm ARCHIVE trùng)
  const truth = new Set();
  for (const ws of wbIn.worksheets) {
    if (ws.name === 'Tổng quan' || ws.name === 'Report' || ws.name === 'Change-log') continue;
    if (ws.name.startsWith('ARCHIVE_Quan') || ws.name.startsWith('ARCHIVE_Cau') || ws.name.startsWith('ARCHIVE_CTT')) continue;
    if (ws.name.startsWith('ARCHIVE_Cong') || ws.name.startsWith('ARCHIVE_Mua')) {
      for (const id of readCases(ws).keys()) truth.add(id);
      continue;
    }
    for (const id of readCases(ws).keys()) truth.add(id);
  }
  const missing = [...truth].filter((id) => !outIds.has(id));
  const extra = [...outIds].filter((id) => !truth.has(id));
  console.log({
    sheetsIn: wbIn.worksheets.length,
    sheetsOut: wbOut.worksheets.length,
    truthIds: truth.size,
    outIds: outIds.size,
    missing: missing.length,
    extraFromArchiveOnly: extra.length,
  });
  if (missing.length) {
    console.error('MISSING IDs sample:', missing.slice(0, 30));
    process.exit(1);
  }

  await wbOut.xlsx.writeFile(XLSX_PATH);
  console.log('Wrote', XLSX_PATH);
  console.log('Sheets:', wbOut.worksheets.map((w) => w.name).join(' | '));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
