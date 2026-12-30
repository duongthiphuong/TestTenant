// Dump nháp nửa đầu 535 case. Xuất Excel qua ../xuat-testcase-excel.mjs.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { idsLienTuc } from './_lib.mjs';
import { CASES as A, SHEETS as SA } from './nua1-l1.mjs';
import { CASES as B, SHEETS as SB } from './nua1-l1b.mjs';
import { CASES as C, SHEETS as SC } from './nua1-l2a.mjs';
import { CASES as D, SHEETS as SD } from './nua1-l2b.mjs';

const CASES = [...A, ...B, ...C, ...D];
const SHEETS = { ...SA, ...SB, ...SC, ...SD };
const CAN = {
  LMLOP: 84, LMCT: 50, LMDH: 20, LMLICH: 16, LMDK: 14, LMDD: 14, LMSL: 10, LMKSL: 9,
  LMHV: 14, LMTDK: 16, LMCN: 14, LMDT: 48,
  LMTQ: 12, LMHS: 52, LMKH: 50, LMCTI: 16, LMKS: 40, LMPR: 14, LMKP: 42,
};

for (const [p, n] of Object.entries(CAN)) idsLienTuc(CASES, p, n);
if (CASES.length !== 535) throw new Error(`Tổng ${CASES.length}, cần 535`);

const ids = CASES.map((c) => c.id);
if (new Set(ids).size !== ids.length) throw new Error('Trùng ID trong nửa đầu');

const khongDau = CASES.filter((c) => /[ăâêôơưáàảãạéèẻẽẹíìỉĩịóòỏõọúùủũụýỳỷỹỵđ]/i.test(c.caseName) === false);
if (khongDau.length) console.warn('Tên không dấu?', khongDau.map((c) => c.id).slice(0, 10));

const soDongSo = (s) => String(s).split('\n').filter((l) => /^\d+\./.test(l)).length;
const buocLech = CASES.filter((c) => {
  const steps = soDongSo(c.steps);
  return String(c.expectedResult).split('\n').some((l) => {
    const n = parseInt(l, 10);
    return /^\d+\./.test(l) && n > steps;
  });
});
if (buocLech.length) throw new Error(`Bước/expected lệch: ${buocLech.map((c) => c.id).join(',')}`);

const out = {
  meta: {
    duAn: 'ELearning',
    wave: 'live-nua1',
    ngay: '2026-12-24',
    url: 'https://elearning-dongkinh.ddns.net/',
    alias: 'admin_dongkinh',
    bundle: 'index-B5drEDsc.js',
    tong: CASES.length,
    sheets: SHEETS,
  },
  cases: CASES,
};

const dir = dirname(fileURLToPath(import.meta.url));
const dest = join(dir, '..', '.draft_live_nua1.json');
writeFileSync(dest, JSON.stringify(out, null, 2), 'utf8');
console.log('Wrote', dest, CASES.length);
for (const [p, n] of Object.entries(CAN)) console.log(p, n);
