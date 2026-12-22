/**
 * Tách testcase_CongDuc.xlsx: mỗi màn chính (crawl UAT 2026-12-15) = 1 sheet.
 * Chuyển case từ sheet module cũ → sheet màn; sheet module → ARCHIVE_*.
 * Không xoá case, không đổi ID.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX_PATH = path.join(__dirname, 'testcase_CongDuc.xlsx');
const BACKUP = path.join(__dirname, `testcase_CongDuc.backup-before-split-20261215.xlsx`);
const TREES = path.join(
  __dirname,
  '..',
  'results',
  'crawl-menus-uat-20261215',
  'menu-trees.json'
);
const MAX_ROW = 5000;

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

/** Sheet module sẽ archive sau khi chuyển case */
const MODULE_SOURCES = [
  'Quan-tri-CongDuc',
  'Quan-tri-Thu-Chi-Quy',
  'Quan-tri-Hien-Vat-Kho',
  'Cau-hinh-Va-Van-Hanh',
  'Quan-tri-Noi-Dung-CMS',
  'CTT-BienTap-NhuanBut',
  'CTT-HeThong-CaiDat',
];

/** Sheet giữ nguyên (đã theo chức năng / xuyên suốt) */
const KEEP_SHEETS = new Set([
  'Tổng quan',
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

function sheetName(raw) {
  let s = String(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9\-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (s.length > 31) s = s.slice(0, 31).replace(/-$/, '');
  return s || 'Man';
}

function uniqSheetNames(defs) {
  const used = new Set();
  for (const d of defs) {
    let base = d.sheet;
    let name = base;
    let i = 2;
    while (used.has(name.toLowerCase())) {
      const suffix = `-${i}`;
      name = (base.slice(0, 31 - suffix.length) + suffix).replace(/-$/, '');
      i++;
    }
    used.add(name.toLowerCase());
    d.sheet = name;
  }
  return defs;
}

function buildScreenDefs(trees) {
  const defs = [];
  // Di tích — tiền tố DT- tránh trùng sheet public/host
  for (const item of trees.find((t) => t.domainKey === 'finance')?.flat || []) {
    defs.push({
      domain: 'Di tích',
      section: item.section,
      title: item.text,
      path: item.path,
      sheet: sheetName('DT-' + item.text),
      matchTags: [item.text],
      matchPaths: [item.path.replace(/^\/denkycung/i, ''), item.path],
    });
  }
  // Portal — tiền tố CTT-
  for (const item of trees.find((t) => t.domainKey === 'portal')?.flat || []) {
    let sn = sheetName('CTT-' + item.text);
    if (item.text === 'Lịch sử hoạt động' && /Settings\/AuditTrail/i.test(item.path)) {
      sn = 'CTT-Audit-Settings';
    } else if (item.text === 'Lịch sử hoạt động') {
      sn = 'CTT-LS-hoat-dong';
    }
    defs.push({
      domain: 'Cổng thông tin',
      section: item.section,
      title: item.text,
      path: item.path,
      sheet: sn,
      matchTags: [item.text, `${item.section} · ${item.text}`, item.section],
      matchPaths: [item.path.replace(/^\/denkycung/i, ''), item.path],
    });
  }
  return uniqSheetNames(defs);
}

/** Bổ sung alias khớp tag case cũ */
const TAG_ALIASES = {
  'Quản lí công đức': 'Quản lý công đức',
  'Quản lý công đức': 'Quản lý công đức',
  'Lập phiếu chi': 'Quản lý chi',
  'Phiếu chi': 'Quản lý chi',
  'Ghi nhận công đức': 'Quản lý công đức',
  'Tin tức Admin': 'Tin tức',
  'Tin tức Public': 'Tin tức',
  'Bình luận Admin': 'Bình luận',
  'Bình luận Public': 'Bình luận',
  'Upload / Media': 'Thư viện',
  'MEDIA · Library': 'Thư viện',
  'MEDIA · Profiles': 'Hồ sơ',
  'Xóa dữ liệu tài chính': 'Xóa dữ liệu',
  'Sự kiện thanh toán': 'Tra cứu',
  'NỘI DUNG · Các mục Nội dung': 'Các mục Nội dung',
  'NỘI DUNG · Menu': 'Menu',
  'QUẢN LÝ NỘI DUNG · Quảng cáo': 'Quảng cáo',
  'QUẢN LÝ NỘI DUNG · Chiến dịch': 'Chiến dịch',
  'CÔNG CỤ NỘI DUNG · Quy trình biên tập': 'Quy trình biên tập',
  'CÔNG CỤ NỘI DUNG · Danh sách biên tập': 'Danh sách biên tập',
  'NHUẬN BÚT · Nhuận bút bài viết': 'Nhuận bút bài viết',
  'NHUẬN BÚT · Cộng tác viên': 'Cộng tác viên',
  'NHUẬN BÚT · Đơn giá nhuận bút': 'Đơn giá nhuận bút',
  'NHUẬN BÚT · Vai trò nhuận bút': 'Vai trò nhuận bút',
  'ĐỒNG BỘ · Đồng bộ nội dung': 'Đồng bộ nội dung',
  'ĐƠN VỊ · Nội dung đơn vị cấp dưới': 'Nội dung đơn vị cấp dưới',
  'THIẾT KẾ · Chủ đề': 'Chủ đề',
  'THIẾT KẾ · Tiện ích': 'Tiện ích',
  'THIẾT KẾ · Loại Nội dung & Phần Nội dung': 'Loại Nội dung',
  'TÌM KIẾM · Indexes': 'Indexes',
  'TÌM KIẾM · All Queries': 'All Queries',
  'TÌM KIẾM · Run Lucene Query': 'Run Lucene Query',
  'TÌM KIẾM · Thực hiện truy vấn SQL': 'Thực hiện truy vấn SQL',
  'ACCESS CONTROL · OpenId Applications & Scopes': 'Applications',
  'TOOLS · Lịch sử hoạt động': 'Lịch sử hoạt động',
  'TOOLS · Tác vụ Chạy nền': 'Tác vụ Chạy nền',
  'TOOLS · Tính năng & Công thức': 'Tính năng',
  'CÀI ĐẶT · Tổng quát': 'Tổng quát',
  'CÀI ĐẶT · Ngôn ngữ': 'Ngôn ngữ',
  'CÀI ĐẶT · Người dùng đăng nhập': 'Người dùng đăng nhập',
  'CÀI ĐẶT · reCaptcha': 'reCaptcha',
  'CÀI ĐẶT · Nội dung trang chủ': 'Nội dung trang chủ',
  'CÀI ĐẶT · Site Search': 'Site Search',
  'CÀI ĐẶT · Quản trị & Khu vực & Media Options': 'Quản trị',
  'CÀI ĐẶT · Debugging & OpenId Server/Token': 'Gỡ lỗi',
};

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

function isCaseRow(row) {
  const id = String(row[0] || '');
  if (!id || id.includes('›')) return false;
  if (/^(UC-|ID$)/i.test(id)) return false;
  return /^[A-Z][A-Z0-9_]*_\d+/i.test(id) || /^[A-Z]{2,}_/i.test(id);
}

function isGroupRow(row) {
  const id = String(row[0] || '');
  return id.includes('›') || (id && !row[2] && !isCaseRow(row));
}

function extractTag(caseName) {
  const m = String(caseName || '').match(/^\[([^\]]+)\]/);
  return m ? m[1].trim() : '';
}

function findDef(defs, row) {
  const ref = String(row[1] || '');
  const name = String(row[2] || '');
  const tag = extractTag(name);
  const alias = TAG_ALIASES[tag] || tag;
  const blob = norm(`${ref} ${name} ${tag} ${alias}`);

  // 1) path match
  for (const d of defs) {
    for (const p of d.matchPaths) {
      const short = p.replace(/^\/denkycung/i, '');
      if (ref.includes(p) || ref.includes(short) || name.includes(p) || name.includes(short)) {
        return d;
      }
    }
  }

  // 2) tag exact / alias (ưu tiên khớp đúng title màn)
  if (alias) {
    const na = norm(alias);
    // Bỏ tag quá chung — tránh gán nhầm «Quản trị» → Cài đặt/Quản trị
    const tooGeneric = new Set([
      'quan tri',
      'bao mat cms',
      'ngon ngu & ux',
      'cong thong tin · responsive',
      'cong thong tin · phan quyen',
      'cong thong tin · phan quyen he thong',
      'phan quyen ngoai ui',
    ]);
    if (!tooGeneric.has(na)) {
      for (const d of defs) {
        if (norm(d.title) === na) return d;
      }
      for (const d of defs) {
        for (const t of d.matchTags) {
          if (norm(t) === na) return d;
        }
      }
    }
  }

  // 3) title contained in name — chỉ title ≥ 8 ký tự (tránh «Quỹ», «Menu» nhầm)
  const ranked = [...defs]
    .map((d) => ({ d, n: norm(d.title) }))
    .filter((x) => x.n.length >= 8 && blob.includes(x.n))
    .sort((a, b) => b.n.length - a.n.length);
  if (ranked.length) return ranked[0].d;

  // 4) title ngắn nhưng tag khớp đúng title
  if (alias) {
    const na = norm(alias);
    for (const d of defs) {
      if (norm(d.title) === na) return d;
    }
  }

  // 5) Heuristic theo ID prefix + từ khóa (case không có [tag])
  const id = String(row[0] || '');
  if (/^QT_/i.test(id)) {
    if (/chuyen khoan|bien lai|cong duc|luu khoan|huy khong tao/i.test(blob)) {
      return defs.find((d) => norm(d.title) === norm('Quản lý công đức')) || null;
    }
  }
  if (/^TCQ_/i.test(id) && /quy /i.test(blob)) {
    return defs.find((d) => norm(d.title) === 'quy') || null;
  }

  return null;
}

function smokeCase(def, idx) {
  const prefix = def.domain === 'Di tích' ? 'DT' : 'PT';
  const id = `${prefix}_${String(idx).padStart(2, '0')}`;
  return [
    id,
    def.path,
    `[${def.title}] Mở màn — HTTP 200, heading/tiêu đề khớp, không AccessDenied`,
    'P1',
    'Đăng nhập alias host_admin trên UAT denkycung; domain Admin đúng (Di tích / Cổng thông tin)',
    `URL: ${def.path}`,
    `1. Mở ${def.path}\n2. Quan sát HTTP status, tiêu đề trang, sidebar đang active\n3. Chụp ảnh bằng chứng`,
    'Trang tải HTTP 200; không AccessDenied; tiêu đề/heading liên quan màn; sidebar phản ánh đúng mục',
    'EP',
    'Happy path',
    '',
    '',
    '',
    'Seed từ crawl-menus-uat-20261215 — bổ sung TC chi tiết sau',
    'UAT denkycung',
    '',
  ];
}

function aoaToSheet(aoa) {
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [20, 28, 48, 10, 40, 35, 55, 55, 10, 18, 14, 40, 14, 30, 18, 18].map((wch) => ({
    wch,
  }));
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };
  return ws;
}

function overviewRow(row, name) {
  const q = `'${name.replace(/'/g, "''")}'`;
  return [
    name,
    { t: 'n', v: 0, f: `COUNTIF(${q}!A2:A${MAX_ROW},"*_*")` },
    { t: 'n', v: 0, f: `COUNTIF(${q}!K2:K${MAX_ROW},"Passed")` },
    { t: 'n', v: 0, f: `COUNTIF(${q}!K2:K${MAX_ROW},"Failed")` },
    { t: 'n', v: 0, f: `COUNTIF(${q}!K2:K${MAX_ROW},"Blocked")` },
    { t: 'n', v: 0, f: `COUNTIF(${q}!K2:K${MAX_ROW},"Not test")` },
  ];
}

(async () => {
  fs.copyFileSync(XLSX_PATH, BACKUP);
  console.log('Backup →', BACKUP);

  const trees = JSON.parse(fs.readFileSync(TREES, 'utf8'));
  const defs = buildScreenDefs(trees);
  console.log('Screen defs:', defs.length);

  const wbIn = XLSX.readFile(XLSX_PATH);
  const bySheet = new Map(); // sheetName -> { def, cases: row[] }
  for (const d of defs) bySheet.set(d.sheet, { def: d, cases: [] });

  const unmatched = [];
  let moved = 0;

  for (const src of MODULE_SOURCES) {
    const ws = wbIn.Sheets[src];
    if (!ws) {
      console.warn('Missing sheet', src);
      continue;
    }
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    for (const row of rows.slice(1)) {
      if (!isCaseRow(row)) continue;
      // pad to HEADERS length
      const full = HEADERS.map((_, i) => row[i] ?? '');
      const def = findDef(defs, full);
      if (!def) {
        unmatched.push({ from: src, id: full[0], name: full[2] });
        continue;
      }
      bySheet.get(def.sheet).cases.push(full);
      moved++;
    }
  }

  console.log('Moved cases:', moved, '| Unmatched:', unmatched.length);
  if (unmatched.length) {
    console.log('Unmatched sample:');
    unmatched.slice(0, 30).forEach((u) => console.log(' ', u.from, u.id, u.name?.slice(0, 70)));
  }

  // Build new workbook: keep sheets + new screen sheets + archives
  const wbOut = XLSX.utils.book_new();

  // 1) Keep non-module sheets (copy)
  for (const name of wbIn.SheetNames) {
    if (MODULE_SOURCES.includes(name)) continue;
    if (name === 'Tổng quan') continue; // rebuild
    XLSX.utils.book_append_sheet(wbOut, wbIn.Sheets[name], name);
  }

  // 2) Screen sheets
  const screenSheetNames = [];
  let smokeIdx = 1;
  for (const d of defs) {
    const bucket = bySheet.get(d.sheet);
    const cases = bucket.cases;
    const aoa = [HEADERS];
    aoa.push([
      `${d.sheet} › ${d.domain} / ${d.section} / ${d.title} · crawl 2026-12-15 · ${d.path}`,
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
    ]);
    if (cases.length) {
      for (const c of cases) aoa.push(c);
    } else {
      aoa.push(smokeCase(d, smokeIdx++));
    }
    XLSX.utils.book_append_sheet(wbOut, aoaToSheet(aoa), d.sheet);
    screenSheetNames.push(d.sheet);
  }

  // 3) Unmatched → sheet riêng
  if (unmatched.length) {
    // re-read and collect unmatched rows fully
    const rowsOut = [HEADERS, ['Chua-gan-man › Case từ module cũ chưa map được màn crawl — cần QA gán lại']];
    for (const src of MODULE_SOURCES) {
      const ws = wbIn.Sheets[src];
      if (!ws) continue;
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      for (const row of rows.slice(1)) {
        if (!isCaseRow(row)) continue;
        const full = HEADERS.map((_, i) => row[i] ?? '');
        if (!findDef(defs, full)) {
          full[13] = [full[13], `Nguồn: ${src}`].filter(Boolean).join(' | ');
          rowsOut.push(full);
        }
      }
    }
    XLSX.utils.book_append_sheet(wbOut, aoaToSheet(rowsOut), 'Chua-gan-man');
    screenSheetNames.push('Chua-gan-man');
  }

  // 4) Archive module sheets
  for (const src of MODULE_SOURCES) {
    if (!wbIn.Sheets[src]) continue;
    let arch = `ARCHIVE_${src}`.slice(0, 31);
    XLSX.utils.book_append_sheet(wbOut, wbIn.Sheets[src], arch);
  }

  // 5) Tổng quan
  const keepFunctionSheets = [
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
    'Host-Landing-Public',
    'Host-QuanTri-Tenant',
    'Host-ThietBi-IoT',
  ].filter((n) => wbOut.SheetNames.includes(n) || wbIn.SheetNames.includes(n));

  const overviewAoa = [
    [
      'Tổng quan test CongDuc — tách sheet theo màn crawl UAT 2026-12-15. Mỗi màn chính 1 sheet. Module cũ giữ ARCHIVE_*.',
    ],
    [],
    ['Sheet', 'Số case', 'PASS', 'FAIL', 'BLOCKED', 'Not test'],
  ];
  let r = 4;
  const overviewNames = [...keepFunctionSheets, ...screenSheetNames];
  for (const name of overviewNames) {
    overviewAoa.push(overviewRow(r, name));
    r++;
  }
  overviewAoa.push([]);
  overviewAoa.push([
    'Ghi chú',
    'Nguồn cấu trúc menu: results/crawl-menus-uat-20261215. Case chuyển từ Quan-tri-* / CTT-* ; sheet trống nhận 1 case smoke mở màn (DT_/PT_).',
  ]);
  overviewAoa.push([
    'Archive',
    'ARCHIVE_Quan-tri-CongDuc, ARCHIVE_Quan-tri-Thu-Chi-Quy, ARCHIVE_Quan-tri-Hien-Vat-Kho, ARCHIVE_Cau-hinh-Va-Van-Hanh, ARCHIVE_Quan-tri-Noi-Dung-CMS, ARCHIVE_CTT-BienTap-NhuanBut, ARCHIVE_CTT-HeThong-CaiDat',
  ]);

  // Insert Tong quan at beginning
  const wbFinal = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wbFinal, XLSX.utils.aoa_to_sheet(overviewAoa), 'Tổng quan');
  for (const name of wbOut.SheetNames) {
    XLSX.utils.book_append_sheet(wbFinal, wbOut.Sheets[name], name);
  }

  XLSX.writeFile(wbFinal, XLSX_PATH);
  console.log('Wrote', XLSX_PATH);
  console.log('Sheets total:', wbFinal.SheetNames.length);
  console.log(
    'Screen sheets with cases:',
    [...bySheet.values()].filter((b) => b.cases.length).length
  );
  console.log(
    'Screen sheets smoke-only:',
    [...bySheet.values()].filter((b) => !b.cases.length).length
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
