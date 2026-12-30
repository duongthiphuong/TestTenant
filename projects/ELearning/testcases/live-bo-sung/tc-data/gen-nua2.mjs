// Dump nháp nửa sau 542 case. Không xuất Excel.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { idsLienTuc } from './_lib.mjs';
import { CASES as TT, SHEETS as ST } from './nua2-tt.mjs';
import { CASES as SO, SHEETS as SS } from './nua2-so.mjs';
import { CASES as PO, SHEETS as SP } from './nua2-portal.mjs';
import { SHEETS as S1 } from './nua1-l1.mjs';
import { SHEETS as S2 } from './nua1-l1b.mjs';
import { SHEETS as S3 } from './nua1-l2a.mjs';
import { SHEETS as S4 } from './nua1-l2b.mjs';

const CASES = [...TT, ...SO, ...PO];
const SHEETS = { ...ST, ...SS, ...SP };
const CAN = {
  LMHT: 24, LM3: 16, LM6: 16, LMMC: 14, LMBC: 28, LM42: 14, LMGT: 12, LMQTD: 14, LMHST: 8,
  LMTB: 48, LMLX: 16, LMTH: 18, LMKHO: 40, LMHLT: 16,
  LMSOTQ: 18, LMSOTN: 10, LMSOBC: 16, LMSON: 18, LMSOHK: 28, LMSOTD: 12, LMSOHL: 36,
  LMSONN: 20, LMSOM: 28, LMSOGV: 24, LMSOLX: 12,
  LMPDK: 18, LMPSO: 14, LMPUB: 4,
};

for (const [p, n] of Object.entries(CAN)) idsLienTuc(CASES, p, n);
if (CASES.length !== 542) throw new Error(`Tổng ${CASES.length}, cần 542`);

const ids = CASES.map((c) => c.id);
if (new Set(ids).size !== ids.length) throw new Error('Trùng ID trong nửa sau');

const SHEET_CU = new Set([...Object.values(S1), ...Object.values(S2), ...Object.values(S3), ...Object.values(S4)]);
for (const [p, name] of Object.entries(SHEETS)) {
  if (name.length > 31) throw new Error(`Sheet ${p} dài ${name.length}: ${name}`);
  if (/[:\\/?*[\]]/.test(name)) throw new Error(`Sheet ${p} ký tự cấm: ${name}`);
  if (SHEET_CU.has(name)) throw new Error(`Sheet trùng nửa đầu: ${name}`);
}
const tenSheet = Object.values(SHEETS);
if (new Set(tenSheet).size !== tenSheet.length) throw new Error('Trùng tên sheet nửa sau');

const khongDau = CASES.filter((c) => /[ăâêôơưáàảãạéèẻẽẹíìỉĩịóòỏõọúùủũụýỳỷỹỵđ]/i.test(c.caseName) === false);
if (khongDau.length) throw new Error('Tên không dấu: ' + khongDau.map((c) => c.id).join(','));

const soDongSo = (s) => String(s).split('\n').filter((l) => /^\d+\./.test(l)).length;
const buocLech = CASES.filter((c) => {
  const steps = soDongSo(c.steps);
  return String(c.expectedResult).split('\n').some((l) => {
    const n = parseInt(l, 10);
    return /^\d+\./.test(l) && n > steps;
  });
});
if (buocLech.length) throw new Error(`Bước/expected lệch: ${buocLech.map((c) => c.id).join(',')}`);

const conMuiTen = CASES.filter((c) => String(c.expectedResult).includes(' => ') || String(c.steps).includes(' => '));
if (conMuiTen.length) throw new Error('Còn => trong bước/expected: ' + conMuiTen.map((c) => c.id).join(','));

const PTR_MAP = {
  LMHT_04: 'ELR99_09', LMHT_05: 'ELR99_10', LMTH_03: 'ELR99_12',
  LMKHO_13: 'ELR99_14', LMKHO_14: 'ELR99_15', LMKHO_15: 'ELR99_16',
  LMBC_13: 'ELR99_18',
  LMSOHK_04: 'ELR99_20', LMSOHK_05: 'ELR99_21', LMSOHK_06: 'ELR99_22', LMSOHK_07: 'ELR99_23',
  LMSOHL_07: 'ELR99_25', LMSOHL_08: 'ELR99_26', LMSOHL_09: 'ELR99_27',
  LMSOHL_10: 'ELR99_28', LMSOHL_11: 'ELR99_29', LMSOHL_12: 'ELR99_30',
  LMSONN_04: 'ELR99_32', LMSONN_05: 'ELR99_33',
  LMSOM_08: 'ELR99_35', LMSOM_09: 'ELR99_36',
  LMSOGV_05: 'ELR99_38', LMSOGV_06: 'ELR99_39', LMSOGV_07: 'ELR99_40',
};
for (const [id, elr] of Object.entries(PTR_MAP)) {
  const c = CASES.find((x) => x.id === id);
  if (!c) throw new Error(`Thiếu case trỏ ${id}`);
  const blob = `${c.expectedResult}\n${c.steps}`;
  if (!blob.includes(`Chạy theo ${elr}`)) throw new Error(`${id} chưa trỏ ${elr}`);
  if (!blob.includes('không chấm lại')) throw new Error(`${id} thiếu câu không chấm lại`);
}

const authz = CASES.filter((c) => c.technique === 'AUTHZ');
for (const c of authz) {
  if (!/Không đăng nhập|không bắt buộc đăng nhập|Không đăng nhập tài khoản/i.test(c.prerequisites)) {
    throw new Error(`${c.id}: AUTHZ thiếu tiên quyết không đăng nhập`);
  }
}

const dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(dir, '../../../../..');
const require = createRequire(join(ROOT, 'package.json'));

const idCu = new Set();
const nua1 = JSON.parse(readFileSync(join(dir, '..', '.draft_live_nua1.json'), 'utf8'));
for (const c of nua1.cases) idCu.add(c.id);
if (nua1.cases.length !== 535) throw new Error(`Nửa đầu ${nua1.cases.length}, cần 535`);

const r100 = join(dir, '../../cap-nhat-r100/.draft_r100.json');
if (existsSync(r100)) {
  for (const c of JSON.parse(readFileSync(r100, 'utf8')).cases) idCu.add(c.id);
}

const xlsxPath = join(dir, '../../testcase_ELearning.xlsx');
if (existsSync(xlsxPath)) {
  const ExcelJS = require('exceljs');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsxPath);
  for (const ws of wb.worksheets) {
    ws.eachRow((row) => {
      const v = row.getCell(1).value;
      const id = (v && typeof v === 'object' && v.text) ? v.text : (v == null ? '' : String(v));
      if (/^[A-Z][A-Z0-9]*_\d+$/.test(id)) idCu.add(id);
    });
  }
}

const trung = ids.filter((id) => idCu.has(id));
if (trung.length) throw new Error('Trùng ID cũ: ' + trung.join(','));

const out = {
  meta: {
    duAn: 'ELearning',
    wave: 'live-nua2',
    ngay: '2026-12-30',
    url: 'https://elearning-dongkinh.ddns.net/',
    alias: 'admin_dongkinh / so_admin_A',
    bundle: 'index-B5drEDsc.js',
    tong: CASES.length,
    sheets: SHEETS,
    qaDuyet: 'ok cả 3 — 30/12/2026',
    xuatExcel: false,
  },
  cases: CASES,
};

const dest = join(dir, '..', '.draft_live_nua2.json');
writeFileSync(dest, JSON.stringify(out, null, 2), 'utf8');
console.log('Wrote', dest, CASES.length);
for (const [p, n] of Object.entries(CAN)) console.log(p, n, SHEETS[p]);
console.log('ID cũ đã đối chiếu', idCu.size);
console.log('AUTHZ', authz.length);
console.log('PTR', Object.keys(PTR_MAP).length);
