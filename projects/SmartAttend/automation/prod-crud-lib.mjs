/**
 * Ghi dữ liệu trên prod CÓ GIỚI HẠN (người dùng đồng ý 23/12/2026):
 * chỉ «Trường test», prefix QA-AUTOTEST, chỉ sửa/xoá bản ghi do chính lượt chạy tạo.
 * Lớp chặn: POST phải mang QA-AUTOTEST hoặc ID đã tạo; PUT/PATCH/DELETE phải chứa ID đã tạo.
 */
import { chromium } from 'playwright';
import { BASE, login, text } from './prod-readonly-lib.mjs';

export { BASE, text };
export const T = `${BASE}/sgddtlangson`;
export const SCHOOL = 'Trường test';
export const PFX = 'QA-AUTOTEST';

export async function openCrud() {
  const user = process.env.PROD_USER;
  const pass = process.env.PROD_PASS;
  if (!user || !pass) throw new Error('Thiếu PROD_USER / PROD_PASS');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
  const ids = new Set();
  const log = [];
  const blocked = [];
  await context.route('**/*', async (route) => {
    const req = route.request();
    const m = req.method();
    const url = req.url();
    if (['GET', 'HEAD', 'OPTIONS'].includes(m) || /\/connect\/(token|authorize)|\/Account\/Login|\/hubs\/[^/]+\/negotiate/i.test(url)) return route.continue();
    const body = req.postData() || '';
    const hasId = (s) => [...ids].some((id) => s.includes(id));
    const ok = url.startsWith(BASE) && (m === 'POST' ? body.includes(PFX) || hasId(body) || hasId(url) : hasId(url));
    const line = `${m} ${url.replace(BASE, '')}`;
    if (!ok) { blocked.push(line); return route.abort(); }
    const resp = await route.fetch();
    log.push(`${line} -> ${resp.status()}`);
    if (m === 'POST' && resp.ok()) {
      const j = await resp.json().catch(() => null);
      if (j?.id) ids.add(String(j.id));
    }
    return route.fulfill({ response: resp });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  // Nhận ID của bản ghi mang tên QA-AUTOTEST từ danh sách (API không trả id khi tạo hàng loạt)
  const collect = (o) => {
    if (!o || typeof o !== 'object') return;
    if (typeof o.id === 'string' && Object.values(o).some((v) => typeof v === 'string' && v.includes(`${PFX}-`))) ids.add(o.id);
    Object.values(o).forEach(collect);
  };
  page.on('response', (r) => { if (r.request().method() === 'GET' && r.url().includes('/api/')) r.json().then(collect).catch(() => {}); });
  await login(page, user, pass);
  if (!/dashboard/.test(page.url())) throw new Error('Đăng nhập không tới dashboard');
  const scope = await text(page);
  if (!scope.includes(SCHOOL)) throw new Error(`Phạm vi không phải «${SCHOOL}» — dừng`);
  return { browser, context, page, ids, log, blocked };
}

export function helpers(page) {
  const settle = async (ms = 900) => {
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    await page.locator('.ant-spin-spinning').first().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(ms);
  };
  const go = async (path, tab) => {
    await page.goto(`${T}${path}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await settle();
    if (tab) { await page.getByRole('tab', { name: tab }).click(); await settle(); }
  };
  const modal = () => page.locator('.ant-modal:visible, .ant-drawer-content:visible').last();
  const pane = () => page.locator('.ant-tabs-tabpane-active').last();
  const rows = () => page.locator('tbody tr:not(.ant-table-placeholder):not(.ant-table-measure-row):visible');
  const row = (name) => rows().filter({ hasText: name }).first();
  const select = async (id, option) => {
    const input = modal().locator(`#${id}`);
    await input.click({ force: true });
    await page.waitForTimeout(500);
    const opts = page.locator('.ant-select-dropdown:visible .ant-select-item-option');
    const target = option ? opts.filter({ hasText: option }).first() : opts.first();
    await target.click({ timeout: 6000 });
    await page.waitForTimeout(400);
  };
  const range = async (from, to) => {
    const inputs = modal().locator('.ant-picker-range input');
    await inputs.nth(0).click();
    await inputs.nth(0).fill(from);
    await inputs.nth(0).press('Enter');
    await inputs.nth(1).fill(to);
    await inputs.nth(1).press('Enter');
    await page.waitForTimeout(300);
  };
  const time = async (id, v) => {
    const i = modal().locator(`#${id}`);
    await i.click();
    await i.fill(v);
    await i.press('Enter');
    await page.waitForTimeout(300);
  };
  const save = async () => {
    await modal().getByRole('button', { name: /^Lưu$/ }).click();
    await settle(1200);
  };
  const errors = async () => (await page.locator('.ant-form-item-explain-error:visible, .ant-message-notice:visible, .ant-notification-notice:visible').allInnerTexts()).map((x) => x.trim()).join(' | ').slice(0, 200);
  const closeModal = async () => {
    for (let i = 0; i < 3 && (await modal().isVisible().catch(() => false)); i++) {
      await modal().getByRole('button', { name: /^Hủy$/ }).click({ timeout: 3000 }).catch(() => page.keyboard.press('Escape'));
      await page.waitForTimeout(500);
    }
  };
  const remove = async (name) => {
    const r = row(name);
    if (!(await r.isVisible().catch(() => false))) return 'không thấy hàng';
    await r.getByRole('button', { name: /Xóa|Xoá|delete/i }).first().click();
    await page.waitForTimeout(700);
    await page.locator('.ant-popover:visible button, .ant-modal-confirm:visible button, .ant-modal:visible button')
      .filter({ hasText: /^(Xóa|Xoá|Đồng ý|OK|Xác nhận|Có)( học sinh| đơn)?$/ }).last().click({ timeout: 6000 });
    await settle(1500);
    return 'đã bấm xoá';
  };
  return { settle, go, modal, pane, rows, row, select, range, time, save, errors, closeModal, remove };
}
