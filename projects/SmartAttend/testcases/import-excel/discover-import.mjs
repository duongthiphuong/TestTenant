/**
 * Discover SmartAttend import templates + add-form fields (2026-12-22).
 * Read-only except opening dialogs; does not submit import.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ExcelJS from 'exceljs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(__dirname, 'discover-20261222');
const TPL = path.join(OUT, 'templates');
fs.mkdirSync(TPL, { recursive: true });

const SCREENS = [
  { id: 'M03', name: 'Trường học', path: '/thiet-lap/truong', addBtn: 'Thêm mới' },
  { id: 'M05', name: 'Khu vực điểm danh', path: '/thiet-lap/khu-vuc', addBtn: 'Thêm khu vực' },
  { id: 'M07', name: 'Học sinh', path: '/khai-bao/khuon-mat', addBtn: 'Thêm mới' },
  { id: 'M22', name: 'Năm học, khối, lớp', path: '/khai-bao/danh-muc', addBtn: null, tabs: ['Năm học', 'Khối', 'Lớp'] },
  { id: 'M23', name: 'Thời gian điểm danh', path: '/thiet-lap/ca', addBtn: 'Thêm mới' },
  { id: 'M24', name: 'Lịch học, ngày nghỉ', path: '/thiet-lap/lich-hoc', addBtn: 'Thêm ngày nghỉ', tabs: ['Ngày nghỉ', 'Lịch học trong tuần'] },
  { id: 'M25', name: 'Nhân viên', path: '/khai-bao/nhan-vien', addBtn: 'Thêm mới' },
];

function loadCred() {
  const line = fs
    .readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/)
    .find((l) => l.includes('admin_A') && l.includes('|'));
  const parts = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: parts[1], pass: parts[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 });
  await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
  await page.waitForTimeout(800);
  await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').fill(user);
  await page.locator('#AuthLoginPassword, input[name="LoginInput.Password"]').fill(pass);
  const localBtn = page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ });
  if (await localBtn.count()) await localBtn.first().click();
  else await page.locator('button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance/, { timeout: 60000 });
  await page.waitForTimeout(1000);
}

async function readTemplate(fp) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(fp);
  const sheets = [];
  for (const ws of wb.worksheets) {
    const headerRow = ws.getRow(1);
    const cols = [];
    headerRow.eachCell({ includeEmpty: false }, (cell, col) => {
      const fill = cell.fill && cell.fill.fgColor ? (cell.fill.fgColor.argb || cell.fill.fgColor.theme || JSON.stringify(cell.fill.fgColor)) : null;
      const font = cell.font || {};
      cols.push({
        col,
        value: String(cell.value ?? ''),
        fill,
        fontColor: font.color?.argb || null,
        bold: !!font.bold,
        comment: cell.note ? String(cell.note) : null,
      });
    });
    const sample = [];
    for (let r = 2; r <= Math.min(ws.rowCount, 4); r++) {
      const row = ws.getRow(r);
      const vals = [];
      row.eachCell({ includeEmpty: true }, (cell, col) => {
        if (col <= cols.length) vals.push(cell.value ?? '');
      });
      sample.push(vals);
    }
    const validations = [];
    const dvs = ws.dataValidations?.model || {};
    for (const [addr, dv] of Object.entries(dvs)) {
      validations.push({ addr, type: dv.type, formulae: dv.formulae, allowBlank: dv.allowBlank });
    }
    sheets.push({
      name: ws.name,
      rowCount: ws.rowCount,
      cols,
      sample,
      validations: validations.slice(0, 40),
    });
  }
  return { sheetNames: wb.worksheets.map((s) => s.name), sheets };
}

async function formFields(page) {
  return page.evaluate(() => {
    const root =
      [...document.querySelectorAll('.ant-modal, .ant-drawer, [role=dialog]')].find((d) => d.offsetParent) ||
      document.body;
    const items = [...root.querySelectorAll('.ant-form-item')];
    return items.map((it) => {
      const label = (it.querySelector('.ant-form-item-label')?.innerText || '').replace(/\s+/g, ' ').trim();
      const required = !!it.querySelector('.ant-form-item-required, .ant-form-item-label .ant-form-item-required');
      const star = /\*/.test(label);
      const input = it.querySelector('input, textarea, .ant-select');
      const meta = input
        ? {
            tag: input.tagName,
            type: input.getAttribute('type'),
            maxLength: input.getAttribute('maxlength') || input.getAttribute('maxLength'),
            placeholder: input.getAttribute('placeholder'),
            name: input.getAttribute('id') || input.getAttribute('name'),
          }
        : null;
      return { label, required: required || star, meta };
    }).filter((x) => x.label);
  });
}

async function modalInfo(page) {
  return page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.ant-modal, [role=dialog]')].find((d) => d.offsetParent);
    if (!dlg) return null;
    return {
      text: (dlg.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 2500),
      buttons: [...dlg.querySelectorAll('button')].map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean),
      links: [...dlg.querySelectorAll('a')].map((a) => ({ t: (a.innerText || '').trim(), h: a.getAttribute('href') || '' })),
      inputs: [...dlg.querySelectorAll('input')].map((i) => ({ type: i.type, accept: i.accept, name: i.name })),
    };
  });
}

async function downloadTemplate(page, context, screenId) {
  const info = await modalInfo(page);
  const destBase = path.join(TPL, `${screenId}`);
  if (!info) return { info: null, file: null, parsed: null };

  const link = (info.links || []).find((l) => /mẫu|template|download|\.xlsx/i.test(`${l.t} ${l.h}`));
  if (link?.h) {
    const abs = link.h.startsWith('http') ? link.h : new URL(link.h, BASE).href;
    const cookies = await context.cookies();
    const cookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join('; ');
    const r = await fetch(abs, { headers: { Cookie: cookieHeader } });
    if (r.ok) {
      const buf = Buffer.from(await r.arrayBuffer());
      const fp = `${destBase}.xlsx`;
      fs.writeFileSync(fp, buf);
      return { info, file: fp, parsed: await readTemplate(fp) };
    }
  }

  const dlBtn = page
    .locator('.ant-modal button:visible, [role=dialog] button:visible, [role=dialog] a:visible')
    .filter({ hasText: /Tải.*mẫu|file mẫu|Download|Tải file/i });
  if (await dlBtn.count()) {
    try {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 20000 }),
        dlBtn.first().click(),
      ]);
      const fp = `${destBase}.xlsx`;
      await download.saveAs(fp);
      return { info, file: fp, parsed: await readTemplate(fp), suggested: download.suggestedFilename() };
    } catch (e) {
      return { info, file: null, parsed: null, downloadError: String(e.message || e) };
    }
  }
  return { info, file: null, parsed: null };
}

async function closeOverlays(page) {
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(200);
  }
  const cancel = page.locator('.ant-modal button:visible, [role=dialog] button:visible').filter({ hasText: /Hủy|Đóng|Cancel/i });
  if (await cancel.count()) await cancel.first().click().catch(() => {});
}

async function main() {
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const report = { base: BASE, at: new Date().toISOString(), screens: [] };

  await login(page, user, pass);
  await page.screenshot({ path: path.join(OUT, '00-after-login.png'), fullPage: true });

  for (const s of SCREENS) {
    const rec = { id: s.id, name: s.name, path: s.path, tabs: [] };
    await page.goto(BASE + s.path, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(OUT, `${s.id}-list.png`), fullPage: true });

    rec.toolbar = await page.evaluate(() =>
      [...document.querySelectorAll('button, a')]
        .filter((el) => el.offsetParent)
        .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
        .filter((t) => t && t.length < 40)
        .slice(0, 40),
    );
    rec.columns = await page.evaluate(() =>
      [...document.querySelectorAll('table thead th, .ant-table-thead th')].map((th) => (th.innerText || '').replace(/\s+/g, ' ').trim()),
    );

    const tabNames = s.tabs || [null];
    for (const tab of tabNames) {
      const t = { tab, addForm: null, import: null };
      if (tab) {
        const tabEl = page.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: tab }).first();
        if (await tabEl.count()) {
          await tabEl.click();
          await page.waitForTimeout(800);
        }
      }

      const addName = s.addBtn || (tab === 'Năm học' ? 'Thêm năm học' : tab === 'Khối' ? 'Thêm khối' : tab === 'Lớp' ? 'Thêm lớp' : tab === 'Ngày nghỉ' ? 'Thêm ngày nghỉ' : null);
      if (addName) {
        const addBtn = page.locator('button:visible').filter({ hasText: new RegExp(addName, 'i') }).first();
        if (await addBtn.count()) {
          await addBtn.click();
          await page.waitForTimeout(700);
          t.addForm = await formFields(page);
          await page.screenshot({ path: path.join(OUT, `${s.id}-${tab || 'form'}-add.png`), fullPage: true }).catch(() => {});
          await closeOverlays(page);
        } else {
          t.addFormError = `Không thấy nút ${addName}`;
        }
      }

      const importBtn = page.locator('button:visible').filter({ hasText: /Nhập Excel|Nhập file|Import/i }).first();
      if (await importBtn.count()) {
        await importBtn.click();
        await page.waitForTimeout(800);
        t.import = await downloadTemplate(page, context, `${s.id}${tab ? '-' + tab.replace(/\s+/g, '') : ''}`);
        await page.screenshot({ path: path.join(OUT, `${s.id}-${tab || 'imp'}-import.png`), fullPage: true }).catch(() => {});
        await closeOverlays(page);
      } else {
        t.import = { missing: true };
      }
      rec.tabs.push(t);
    }
    report.screens.push(rec);
    fs.writeFileSync(path.join(OUT, 'discover.json'), JSON.stringify(report, null, 2));
  }

  await browser.close();
  console.log(JSON.stringify({ ok: true, screens: report.screens.map((s) => s.id), out: OUT }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
