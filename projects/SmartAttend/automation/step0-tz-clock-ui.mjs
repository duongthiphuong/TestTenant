/**
 * Đọc form đặt giờ / múi giờ trên giả lập (chỉ đọc, không bấm Lưu).
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const TERM = 'https://qc-gialap.ddns.net/Terminals';
const SERIAL = '123';
const RUN_ID = `step0-tz-clock-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);

function loadCred() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const term = txt.split(/\r?\n/).find((l) => l.includes('terminal_sim_A') && l.includes('|'));
  const t = term.split('|').map((s) => s.trim()).filter(Boolean);
  return { termKey: t[2] };
}

fs.mkdirSync(OUT, { recursive: true });
const cred = loadCred();
const browser = await chromium.launch({ headless: true });
const term = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const out = { runId: RUN_ID };
try {
  await term.goto(TERM, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (/Account\/Login/i.test(term.url())) {
    await term.locator('#Key').fill(cred.termKey);
    await term.locator('button[type="submit"]').click();
    await term.waitForURL(/Terminals/i, { timeout: 30000 });
  }
  const q = term.locator('input[placeholder*="Tìm"]').first();
  if (await q.isVisible().catch(() => false)) { await q.fill(SERIAL); await term.waitForTimeout(400); }
  await term.locator('a').filter({ hasText: /Chấm công 1/ }).first().click();
  await term.waitForTimeout(800);
  const headerBtns = await term.locator('button, a.btn').allInnerTexts();
  out.headerBtns = headerBtns.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 20);

  // Mở bằng title/aria
  const clock = term.locator('[title*="giờ"], [aria-label*="giờ"], button').filter({ hasText: /Đặt giờ|Chỉnh giờ|đồng hồ/i });
  out.clockCandidates = await clock.count();

  // Tab Tổng quan có form giờ?
  await term.locator('a, button, .nav-link').filter({ hasText: /^Tổng quan$/ }).first().click().catch(() => {});
  await term.waitForTimeout(400);

  // Tìm input liên quan múi giờ trên toàn trang
  out.inputs = await term.locator('input, select').evaluateAll((els) => els.map((el) => ({
    tag: el.tagName, id: el.id, name: el.name, type: el.type, value: el.value,
    label: (el.labels && el.labels[0] && el.labels[0].innerText) || el.getAttribute('aria-label') || '',
  })));

  const btns = term.locator('.btn, button');
  const n = await btns.count();
  out.btnTexts = [];
  for (let i = 0; i < Math.min(n, 25); i++) {
    out.btnTexts.push((await btns.nth(i).innerText().catch(() => '')).replace(/\s+/g, ' ').trim());
  }

  // Ảnh full
  await term.screenshot({ path: path.join(OUT, 'clock-page.png'), fullPage: true });

  // Click icon đồng hồ: button có svg clock — thử getByRole Tắt máy rồi Tab
  const tat = term.getByRole('button', { name: 'Tắt máy' });
  if (await tat.isVisible().catch(() => false)) {
    const html = await tat.evaluate((el) => el.parentElement?.innerHTML?.slice(0, 1500) || '');
    out.tatParent = html;
  }

  // Thử mở modal đặt giờ bằng nút có class
  const maybe = term.locator('button[data-bs-target*="time"], button[data-bs-toggle="modal"], a[data-bs-toggle="modal"]');
  out.modalBtns = await maybe.evaluateAll((els) => els.map((el) => ({
    text: (el.innerText || '').trim(), target: el.getAttribute('data-bs-target'), id: el.id,
  })));
} catch (e) {
  out.error = String(e && e.stack ? e.stack : e);
} finally {
  fs.writeFileSync(path.join(OUT, 'CLOCK.json'), JSON.stringify(out, null, 2));
  await browser.close();
  console.log(JSON.stringify({
    runId: RUN_ID,
    headerBtns: out.headerBtns,
    btnTexts: out.btnTexts,
    modalBtns: out.modalBtns,
    inputs: (out.inputs || []).filter((i) => /time|tz|zone|clock|offset|gio|hour|utc|at|date/i.test(`${i.id} ${i.name} ${i.label} ${i.type}`)),
    allInputNames: (out.inputs || []).map((i) => `${i.name || i.id}:${i.type}=${i.value}`).slice(0, 40),
    tatParent: (out.tatParent || '').slice(0, 400),
    error: out.error || null,
    out: OUT,
  }, null, 2));
}
