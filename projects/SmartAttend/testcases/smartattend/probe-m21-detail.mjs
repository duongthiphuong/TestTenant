/**
 * Probe chi tiết 6 path mới (M21) — nút, cột, field.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(__dirname, 'probe-m21-detail-20261215.json');
const SHOT = path.join(__dirname, 'probe-shots');

const TARGETS = [
  { id: 'M22', label: 'Năm học, khối, lớp', path: '/sgddtlangson/khai-bao/danh-muc' },
  { id: 'M23', label: 'Thời gian điểm danh', path: '/sgddtlangson/thiet-lap/ca' },
  { id: 'M24', label: 'Lịch học, ngày nghỉ', path: '/sgddtlangson/thiet-lap/lich-hoc' },
  { id: 'M25', label: 'Nhân viên', path: '/sgddtlangson/khai-bao/nhan-vien' },
  { id: 'M26', label: 'Các kết nối', path: '/sgddtlangson/ket-noi' },
  { id: 'M27', label: 'Hướng dẫn sử dụng', path: '/sgddtlangson/huong-dan' },
  // thử thêm path quản trị thường gặp
  { id: 'M28?', label: 'QUẢN TRỊ guess', path: '/sgddtlangson/quan-ly/nguoi-dung' },
  { id: 'M28b?', label: 'QUẢN TRỊ tenant', path: '/sgddtlangson/quan-ly/tenant' },
  { id: 'M28c?', label: 'Cấu hình', path: '/sgddtlangson/thiet-lap/cau-hinh' },
];

function loadCred() {
  const line = fs.readFileSync(path.join(__dirname, '../../account.md'), 'utf8')
    .split(/\r?\n/).find((l) => l.includes('admin_A') && l.includes('|'));
  const p = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: p[1], pass: p[2] };
}

async function login(page, user, pass) {
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 });
  await page.getByRole('button', { name: 'Đăng nhập' }).first().click();
  await page.waitForURL(/authserver-qctech/, { timeout: 30000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('#AuthLoginPassword').fill(pass);
  await page.locator('form.auth-form-stack button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance\.ddns\.net/, { timeout: 60000 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
}

async function detail(page) {
  return page.evaluate(() => {
    const ths = [...document.querySelectorAll('th, .ant-table-thead th')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const labels = [...document.querySelectorAll('label, .ant-form-item-label')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 50);
    const buttons = [...document.querySelectorAll('button')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 40)
      .filter((t, i, a) => a.indexOf(t) === i);
    const placeholders = [...document.querySelectorAll('input[placeholder], textarea[placeholder]')]
      .map((e) => e.getAttribute('placeholder')).filter(Boolean);
    const tabs = [...document.querySelectorAll('.ant-tabs-tab, [role="tab"]')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    return {
      url: location.href,
      path: location.pathname,
      h1: [...document.querySelectorAll('h1,h2,.ant-page-header-heading-title')]
        .map((e) => e.innerText.trim()).filter(Boolean)[0] || '',
      columns: [...new Set(ths)].slice(0, 20),
      labels: [...new Set(labels)].slice(0, 30),
      buttons: buttons.filter((t) => !/TỔNG QUAN|DANH MỤC|HỌC SINH|NHÂN VIÊN|THIẾT BỊ|GIÁM SÁT|BÁO CÁO|KẾT NỐI|QUẢN TRỊ|TRỢ GIÚP/i.test(t)).slice(0, 25),
      placeholders: [...new Set(placeholders)].slice(0, 15),
      tabs: [...new Set(tabs)].slice(0, 15),
      hasTable: !!document.querySelector('table, .ant-table'),
      inputCount: [...document.querySelectorAll('input:not([type=hidden]),select,textarea')]
        .filter((e) => e.offsetParent !== null).length,
      preview: (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 400),
      looks404: /404|không tìm thấy|not found|trang không tồn tại/i.test(document.body?.innerText || ''),
    };
  });
}

async function main() {
  fs.mkdirSync(SHOT, { recursive: true });
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await login(page, user, pass);

  const screens = [];
  for (const t of TARGETS) {
    try {
      await page.goto(`https://i-attendance.ddns.net${t.path}`, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.waitForTimeout(1200);
      if (page.url().includes('authserver')) {
        screens.push({ ...t, error: 'auth_redirect' });
        continue;
      }
      const info = await detail(page);
      const safe = (info.h1 || t.label).replace(/[^\w\u00C0-\u1EF9]+/gi, '_').slice(0, 40);
      const shot = `m21det-${t.id.replace('?', '')}-${safe}.png`;
      await page.screenshot({ path: path.join(SHOT, shot), fullPage: true });
      const valid = !info.looks404 && (info.h1 || info.hasTable || info.buttons.length > 0);
      screens.push({ ...t, ...info, shot, valid, newScreen: valid && !info.looks404 });
    } catch (e) {
      screens.push({ ...t, error: String(e.message || e) });
    }
  }

  const report = {
    probedAt: new Date().toISOString(),
    screens,
    confirmedNew: screens.filter((s) => s.valid && s.newScreen !== false && !String(s.id).includes('?')),
  };
  // mark guesses separately
  report.confirmedNew = screens.filter((s) => s.valid && !s.looks404 && !s.error);
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({
    out: OUT,
    screens: screens.map((s) => ({
      id: s.id,
      label: s.label,
      path: s.path,
      h1: s.h1,
      valid: s.valid,
      looks404: s.looks404,
      buttons: s.buttons,
      columns: s.columns,
      tabs: s.tabs,
      placeholders: s.placeholders,
      error: s.error,
    })),
  }, null, 2));
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
