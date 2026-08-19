'use strict';
/**
 * Dọn báo cáo QA-AUTOTEST / QA_AUTOTEST qua API.
 * Chạy creator + admin. Bản đã soft-delete vẫn hiện Tra cứu khi tick «đã xóa/thu hồi».
 *
 *   MTTQ_QA_PASS=... [MTTQ_ADMIN_PASS=...] node cleanup-rpt.js --confirm
 */
const path = require('path');
const fs = require('fs');
const {
  cleanupReportsViaApi, listReports, ensureReportsContext, QA_TITLE_RE,
} = require('./rpt-api-cleanup');

const BASE = process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net';
const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS;
const QA_PASS = process.env.MTTQ_QA_PASS;
const CONFIRM = process.argv.includes('--confirm');
const OUT_EV = path.join(__dirname, '..', '..', '..', 'reports', 'phanquyen', 'evidence');
const CREATOR = process.env.MTTQ_RPT_A || 'QA-AT-mttq-tinh';
const USER_B = process.env.MTTQ_RPT_B || 'QA-AT-hdnd-tinh';
const ADMIN_USER = process.env.MTTQ_ADMIN_USER || 'admin';

if (!QA_PASS && !ADMIN_PASS) {
  console.error('Cần MTTQ_QA_PASS hoặc MTTQ_ADMIN_PASS');
  process.exit(1);
}

async function loadPw() {
  try { return require('playwright'); } catch { /* */ }
  return require(path.join(__dirname, '..', 'playwright-pub', 'node_modules', 'playwright'));
}

async function login(page, user, pass) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('input[name="LoginInput.UserNameOrEmailAddress"], input[type="text"]').first().fill(user);
  await page.locator('input[name="LoginInput.Password"], input[type="password"]').first().fill(pass);
  await page.getByRole('button', { name: /đăng nhập|login/i }).first().click();
  await page.waitForURL(/\/admin\//, { timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(800);
}

async function shot(page, name) {
  // Cleanup chỉ chụp khi MTTQ_SHOT_ALL=1
  if (process.env.MTTQ_SHOT_ALL !== '1') return null;
  fs.mkdirSync(OUT_EV, { recursive: true });
  const p = path.join(OUT_EV, `cleanup-${name}-${Date.now()}.png`);
  await page.screenshot({ path: p, fullPage: false }).catch(() => {});
  console.log('    shot', p);
  return p;
}

async function summarize(page, label) {
  await ensureReportsContext(page);
  const active = await listReports(page, {
    filter: 'QA-AUTOTEST', mailbox: 'search', includeRecalled: false,
  });
  const withFlag = await listReports(page, {
    filter: 'QA-AUTOTEST', mailbox: 'search', includeRecalled: true,
  });
  const a = active.filter((x) => QA_TITLE_RE.test(x.title || ''));
  const w = withFlag.filter((x) => QA_TITLE_RE.test(x.title || ''));
  console.log(`\n[${label}] Tra cứu thường: ${a.length} · có cờ đã xóa/thu hồi: ${w.length}`);
  for (const it of a) console.log(`  ACTIVE [${it.status}] ${(it.title || '').slice(0, 70)}`);
  for (const it of w.filter((x) => !a.some((y) => y.id === x.id))) {
    console.log(`  RECALLED/HIDDEN [${it.status}] ${(it.title || '').slice(0, 70)}`);
  }
  return { active: a.length, withFlag: w.length };
}

(async () => {
  const { chromium } = await loadPw();
  const browser = await chromium.launch({ headless: process.env.MTTQ_HEADED !== '1' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  if (!CONFIRM) console.log('Dry-run: thêm --confirm để xóa.');

  if (QA_PASS) {
    await login(page, CREATOR, QA_PASS);
    await summarize(page, `trước · ${CREATOR}`);
    if (CONFIRM) {
      const r = await cleanupReportsViaApi(page, { filter: 'QA-AUTOTEST' });
      console.log(`Creator: deleted=${r.deleted.length} stuck=${r.stuck.length}`);
    }
  }

  if (CONFIRM && ADMIN_PASS) {
    await login(page, ADMIN_USER, ADMIN_PASS);
    const r = await cleanupReportsViaApi(page, { filter: 'QA-AUTOTEST' });
    console.log(`Admin: deleted=${r.deleted.length} stuck=${r.stuck.length}`);
  }

  if (QA_PASS) {
    await login(page, CREATOR, QA_PASS);
    const s = await summarize(page, `sau · ${CREATOR}`);
    await shot(page, 'after-api');

    await login(page, USER_B, QA_PASS);
    const incoming = await listReports(page, {
      filter: 'QA-AUTOTEST', mailbox: 'incoming', includeRecalled: false,
    });
    console.log(`\n${USER_B} incoming ACTIVE: ${incoming.filter((x) => QA_TITLE_RE.test(x.title || '')).length}`);
    await shot(page, 'incoming-after');
    await browser.close();

    console.log('\n--- Giải thích ---');
    console.log('Cùng 1 báo cáo hiện ở nhiều tab (Đến/Đi/Tra cứu) = 1 bản ghi, không phải nhiều bản.');
    console.log('Tick «Hiển thị báo cáo đã xóa/thu hồi» → thấy thêm bản soft-delete (Đã hủy) — API không hard-delete được.');
    console.log('Bản ACTIVE còn lại = đã đọc/hoàn thành → API 403.');
    if (s.active > 0) process.exit(0);
  } else {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
