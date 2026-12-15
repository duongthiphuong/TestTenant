import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const wb = XLSX.readFile(path.join(ROOT, 'testcases', 'testcase_CongDuc.xlsx'));
const trees = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'results', 'crawl-menus-uat-20261215', 'menu-trees.json'), 'utf8')
);

function caseIds(sheetName) {
  const ws = wb.Sheets[sheetName];
  if (!ws) return [];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
  return rows
    .slice(1)
    .map((r) => String(r[0] || ''))
    .filter((id) => /^[A-Za-z][A-Za-z0-9]*_\d+$/.test(id));
}

function findSheet(prefix, title) {
  const slug = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const exact = `${prefix}-${slug}`;
  if (wb.SheetNames.includes(exact)) return exact;
  if (title === 'Lịch sử hoạt động') {
    return prefix === 'CTT' ? 'CTT-LS-hoat-dong' : null;
  }
  const hit = wb.SheetNames.find(
    (n) => n.startsWith(prefix + '-') && n.toLowerCase().includes(slug.slice(0, 10).toLowerCase())
  );
  return hit || null;
}

const inventory = [];
for (const t of trees) {
  const prefix = t.domainKey === 'finance' ? 'DT' : 'CTT';
  for (const s of t.sections) {
    for (const it of s.items) {
      let sheet = findSheet(prefix, it.text);
      if (it.text === 'Lịch sử hoạt động' && /Settings\/AuditTrail/i.test(it.path)) {
        sheet = 'CTT-Audit-Settings';
      }
      const ids = sheet ? caseIds(sheet) : [];
      const smokeOnly =
        ids.length === 1 && (ids[0].startsWith('DT_') || ids[0].startsWith('PT_'));
      inventory.push({
        domain: t.domain,
        domainKey: t.domainKey,
        section: s.section,
        title: it.text,
        path: it.path,
        sheet,
        caseCount: ids.length,
        smokeOnly,
        sampleIds: ids.slice(0, 8),
      });
    }
  }
}

const keepSheets = [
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
];
const keep = keepSheets.map((name) => ({
  sheet: name,
  caseCount: caseIds(name).length,
  sampleIds: caseIds(name).slice(0, 5),
}));

const out = {
  exportedAt: new Date().toISOString(),
  workbook: 'projects/CongDuc/testcases/testcase_CongDuc.xlsx',
  adminScreens: inventory.length,
  adminCases: inventory.reduce((a, b) => a + b.caseCount, 0),
  byDomain: {
    'Di tích': inventory.filter((x) => x.domainKey === 'finance').length,
    'Cổng thông tin': inventory.filter((x) => x.domainKey === 'portal').length,
  },
  inventory,
  keepSheets: keep,
};

const dest = path.join(ROOT, 'results', 'crawl-menus-uat-20261215', 'handoff-inventory.json');
fs.writeFileSync(dest, JSON.stringify(out, null, 2), 'utf8');
console.log(
  JSON.stringify(
    {
      adminScreens: out.adminScreens,
      adminCases: out.adminCases,
      ditich: inventory.filter((x) => x.domainKey === 'finance').map((x) => `${x.title}:${x.caseCount}`),
      smokeOnly: inventory.filter((x) => x.smokeOnly).length,
      withRealCases: inventory.filter((x) => x.caseCount > 0 && !x.smokeOnly).length,
    },
    null,
    2
  )
);
