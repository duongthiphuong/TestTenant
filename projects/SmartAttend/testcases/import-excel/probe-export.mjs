/** Probe chỉ đọc: Xuất Excel 9 màn/tab, so header + dòng với lưới. */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { SCREENS, login, gotoScreen, readGrid, exportExcel, readXlsx } from './sat-lib.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, 'discover-export-20261222');
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1600, height: 900 } });
const page = await ctx.newPage();
page.setDefaultTimeout(25000);
await login(page);

const res = {};
for (const id of Object.keys(SCREENS)) {
  try {
    await gotoScreen(page, id);
    const grid = await readGrid(page);
    await page.screenshot({ path: path.join(OUT, `${id}-grid.png`), fullPage: true });
    const fp = path.join(OUT, `${id}-export.xlsx`);
    const dl = await exportExcel(page, fp);
    const x = readXlsx(fp);
    res[id] = { grid, file: dl.suggested, sheets: x.sheets, headers: x.headers, rows: x.rows.slice(0, 5), rowCount: x.rows.length, cells: Object.fromEntries(Object.entries(x.rawCells).slice(0, 40)) };
    console.log(`${id}: file=${dl.suggested} sheets=${x.sheets.join('/')} rows=${x.rows.length}\n  grid: ${grid.headers.filter(Boolean).join(' | ')} (${grid.rows.length} dòng, pager="${grid.pager}")\n  file: ${x.headers.join(' | ')}`);
  } catch (e) {
    res[id] = { error: e.message };
    console.log(`${id}: ERROR ${e.message}`);
  }
}
fs.writeFileSync(path.join(OUT, 'probe-export.json'), JSON.stringify(res, null, 2));
await browser.close();
