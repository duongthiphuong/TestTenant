/** Recheck SATEXP_01 + SATEXP_21 ở phạm vi «Tất cả các trường» (bộ lọc M03 ẩn khi chọn 1 trường — #9358). */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import XLSX from 'xlsx';
import {
  login, readGrid, exportExcel, readXlsx, uploadAndPreview, confirmImport, closeModal, searchList, clearSearch,
  deleteRows, waitTableIdle, BASE,
} from './sat-lib.mjs';
import { compareGridFile } from './run-satexp.mjs';

const require = createRequire(import.meta.url);
const { SCREEN_META } = require('./satexp-cases.js');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, '../../results/export-satexp-20261222');
const EVID = path.join(OUT, 'evidence');
const DATA = path.join(__dirname, 'testdata-export-20261222');
const TR_CODE = '88000012';
const TR_NAME = 'QA-AUTOTEST-EXP-TR-VOHIEU';

async function scopeAll(page) {
  await page.goto(BASE + '/thiet-lap/truong', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(900);
  const scope = page.locator('.ant-select:visible').first();
  if (!/Tất cả các trường/.test(await scope.innerText())) {
    await scope.click();
    await page.waitForTimeout(400);
    await page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: /Tất cả/ }).first().click();
    await page.waitForTimeout(900);
  }
  await waitTableIdle(page);
}

const res = {};
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ acceptDownloads: true, viewport: { width: 1600, height: 900 } })).newPage();
page.setDefaultTimeout(25000);
await login(page);
await scopeAll(page);

const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Mã trường', 'Tên trường', 'Mô tả', 'Trạng thái'], [TR_CODE, TR_NAME, '', 'Vô hiệu']]), 'Truong');
const seedFp = path.join(DATA, 'seed-M03-vohieu.xlsx');
XLSX.writeFile(wb, seedFp);
const seed = await uploadAndPreview(page, seedFp);
res.seed = seed.preview;
if ((seed.preview.error || 0) === 0) await confirmImport(page); else await closeModal(page);
await scopeAll(page);

// SATEXP_01 recheck — mọi trường
const grid = await readGrid(page);
await page.screenshot({ path: path.join(EVID, 'SATEXP_01-recheck-grid.png'), fullPage: true });
const fp1 = path.join(EVID, 'SATEXP_01-recheck-export.xlsx');
await exportExcel(page, fp1);
const f1 = readXlsx(fp1);
res.satexp01 = compareGridFile(grid, f1, SCREEN_META.M03);
const zero = f1.rawCells[Object.keys(f1.rawCells).find((a) => /^A\d+$/.test(a) && String(f1.rawCells[a].w).startsWith('0'))] || null;
res.zeroCell = zero;

// SATEXP_21 — lọc Vô hiệu
const sel = page.locator('.ant-select:visible').filter({ hasText: /Tất cả trạng thái/ }).first();
await sel.click();
await page.waitForTimeout(400);
await page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: 'Vô hiệu' }).first().click();
await page.locator('button:visible').filter({ hasText: /Tìm kiếm/ }).first().click();
await waitTableIdle(page);
const g21 = await readGrid(page);
await page.screenshot({ path: path.join(EVID, 'SATEXP_21-grid.png'), fullPage: true });
const fp21 = path.join(EVID, 'SATEXP_21-export.xlsx');
await exportExcel(page, fp21);
const f21 = readXlsx(fp21);
const si = f21.headers.indexOf('Trạng thái');
res.satexp21 = { gridRows: g21.rows.length, gridStatuses: g21.rows.map((r) => r.join(' ')).slice(0, 5), fileRows: f21.rows.length, fileStatuses: [...new Set(f21.rows.map((r) => r[si]))] };
await clearSearch(page);

// cleanup trường seed
const remain = await deleteRows(page, TR_NAME, { search: true });
await clearSearch(page);
const verify = await searchList(page, TR_NAME);
res.cleanup = { remain, verifyRows: verify.rows.filter((r) => r.join(' ').includes(TR_NAME)).length };
await page.screenshot({ path: path.join(EVID, 'SATEXP_21-after-cleanup.png'), fullPage: true });
await clearSearch(page);
await browser.close();

fs.writeFileSync(path.join(OUT, 'recheck.json'), JSON.stringify(res, null, 2));
console.log(JSON.stringify(res, null, 2));
