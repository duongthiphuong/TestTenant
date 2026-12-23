import fs from 'fs';
import path from 'path';
import { BASE, ROOT } from './checklai-lib.mjs';

export const STATE = path.join(ROOT, 'results', 'checklai-20261223', 'data', 'w2-state.json');
export const DEVICES = [['123', 'Chấm công 1'], ['1', 'Chấm công 2'], ['6283620584', 'SenseFace 1']];

export async function openSim(browser) {
  const key = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8').split(/\r?\n/)
    .find((l) => l.includes('terminal_sim_A') && l.includes('|')).split('|').map((x) => x.trim()).filter(Boolean)[2];
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1600, height: 1000 } });
  const t = await ctx.newPage();
  await t.goto('https://qc-gialap.ddns.net/Terminals', { waitUntil: 'domcontentloaded' });
  await t.locator('#Key').fill(key);
  await t.locator('button[type=submit]').click();
  await t.waitForURL(/Terminals/i);
  return t;
}

export async function deviceTab(t, name, tab = 'Người dùng') {
  await t.goto('https://qc-gialap.ddns.net/Terminals', { waitUntil: 'domcontentloaded' });
  await t.locator('a').filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) }).first().click();
  await t.waitForTimeout(2000);
  await t.locator('a, button, .nav-link').filter({ hasText: new RegExp(`^${tab}$`) }).first().click();
  await t.waitForTimeout(1500);
}

// Đọc người dùng trên máy theo chuỗi tìm (tên bị máy cắt 24 ký tự nên tìm theo tiền tố)
export async function deviceUsers(t, name, q, shotPath) {
  await deviceTab(t, name);
  await t.locator('#userFilter').fill(q);
  await t.waitForTimeout(1500);
  if (shotPath) await t.screenshot({ path: shotPath, fullPage: true });
  const head = (await t.locator('body').innerText()).match(/NGƯỜI DÙNG\s+(\d+)\s+([^\n]+)/);
  const rows = await t.locator('table tbody tr').filter({ visible: true }).allInnerTexts();
  return { total: head?.[1], summary: head?.[2], rows: rows.map((r) => r.replace(/\s+/g, ' ').trim()).filter((r) => r.includes(q)) };
}

export async function studentList(page, q) {
  await page.goto(`${BASE}/khai-bao/khuon-mat`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Thêm mới/ }).waitFor({ timeout: 40000 });
  await page.waitForTimeout(2000);
  await page.locator('input[placeholder*="Mã"]').first().fill(q);
  await page.getByRole('button', { name: /Tìm kiếm/ }).first().click();
  await page.waitForTimeout(3000);
  return (await page.locator('.ant-table-tbody tr').filter({ hasText: q }).allInnerTexts()).map((r) => r.replace(/\t/g, ' | ').replace(/\n/g, ' '));
}

export async function pickSchool(page, code = '00000000') {
  const top = page.locator('.ant-layout-header .ant-select, header .ant-select').first();
  await top.waitFor({ timeout: 40000 });
  if ((await top.innerText()).includes(code)) return;
  await top.click();
  await page.keyboard.type(code);
  await page.waitForTimeout(800);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
}
