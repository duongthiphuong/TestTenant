/**
 * Phase 1.5 — Enter trên ô nhập lọc có tự tìm không?
 * Không in mật khẩu. Kết quả: FAIL nếu Enter không kích hoạt lọc (network/URL/table không đổi).
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'https://i-attendance.ddns.net/sgddtlangson';
const OUT = path.join(__dirname, 'probe-filter-enter-20261217.json');

const SCREENS = [
  { id: 'M03', name: 'Trường học', path: '/thiet-lap/truong', ph: /Tên hoặc mã|tên hoặc mã/i },
  { id: 'M04', name: 'Thiết bị', path: '/thiet-lap/thiet-bi', ph: /Serial|serial/i },
  { id: 'M07', name: 'Học sinh', path: '/khai-bao/khuon-mat', ph: /Mã hoặc họ tên|mã hoặc họ tên/i },
  { id: 'M10', name: 'Thẻ RFID', path: '/khai-bao/hoc-sinh-the', ph: /Mã hoặc tên|mã hoặc tên/i },
  { id: 'M11', name: 'Giám sát thiết bị', path: '/giam-sat', ph: /Serial|serial/i },
  { id: 'M14', name: 'Lịch sử điểm danh', path: '/bao-cao/diem-danh', ph: /Mã hoặc họ tên|mã hoặc họ tên/i },
  { id: 'M15', name: 'Điểm danh theo buổi', path: '/bao-cao/theo-buoi', ph: /Mã hoặc họ tên|mã hoặc họ tên/i },
  { id: 'M25', name: 'Nhân viên', path: '/khai-bao/nhan-vien', ph: /Mã hoặc họ tên|mã hoặc họ tên/i },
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
  await page.waitForURL(/authserver-qctech|Account\/Login|i-attendance/, { timeout: 30000 });
  await page.waitForTimeout(800);
  await page.locator('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]').fill(user);
  await page.locator('#AuthLoginPassword, input[name="LoginInput.Password"]').fill(pass);
  const localBtn = page
    .locator('form.auth-form-stack button[type="submit"], form.auth-form-stack button')
    .filter({ hasText: /^Đăng nhập$/ });
  if (await localBtn.count()) await localBtn.first().click();
  else await page.locator('button').filter({ hasText: /^Đăng nhập$/ }).first().click();
  await page.waitForURL(/i-attendance\.ddns\.net/, { timeout: 60000 });
  await page.waitForTimeout(1500);
}

async function tableFingerprint(page) {
  return page.evaluate(() => {
    const rows = [...document.querySelectorAll('table tbody tr, .ant-table-tbody > tr, [role="row"]')]
      .map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 12);
    const body = (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 500);
    return { url: location.href, rowCount: rows.length, rows, body };
  });
}

async function findFilterInput(page, ph) {
  const byPh = page.locator('input:visible').filter({ has: page.locator(`xpath=.`) });
  const inputs = page.locator('input:visible');
  const n = await inputs.count();
  for (let i = 0; i < n; i++) {
    const el = inputs.nth(i);
    const meta = await el.evaluate((e) => ({
      type: e.type || 'text',
      ph: e.placeholder || '',
      name: e.name || '',
      aria: e.getAttribute('aria-label') || '',
    }));
    if (meta.type === 'password' || meta.type === 'checkbox' || meta.type === 'radio') continue;
    if (ph.test(meta.ph) || ph.test(meta.aria) || ph.test(meta.name)) return el;
  }
  // fallback: first text-like input near toolbar / not in modal
  for (let i = 0; i < n; i++) {
    const el = inputs.nth(i);
    const meta = await el.evaluate((e) => ({
      type: e.type || 'text',
      ph: e.placeholder || '',
      inDialog: !!e.closest('[role="dialog"], .ant-modal, .modal'),
    }));
    if (meta.inDialog) continue;
    if (['text', 'search', ''].includes(meta.type) && meta.ph) return el;
  }
  return null;
}

async function checkScreen(page, s) {
  const url = BASE.replace(/\/$/, '') + s.path;
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1200);

  const input = await findFilterInput(page, s.ph);
  if (!input) {
    return { ...s, status: 'BLOCKED', note: 'Không tìm thấy ô nhập lọc matching placeholder' };
  }

  const phText = await input.getAttribute('placeholder');
  const before = await tableFingerprint(page);

  let networkAfterEnter = [];
  const onReq = (r) => {
    if (['xhr', 'fetch'].includes(r.resourceType())) {
      networkAfterEnter.push({ method: r.method(), url: r.url().slice(0, 180) });
    }
  };

  await input.click({ timeout: 5000 });
  await input.fill('');
  await input.fill('QA-AUTOTEST-ENTER');
  await page.waitForTimeout(300);

  networkAfterEnter = [];
  page.on('request', onReq);
  await input.press('Enter');
  await page.waitForTimeout(1500);
  page.off('request', onReq);

  const afterEnter = await tableFingerprint(page);
  const enterChanged =
    afterEnter.url !== before.url ||
    JSON.stringify(afterEnter.rows) !== JSON.stringify(before.rows) ||
    afterEnter.rowCount !== before.rowCount ||
    networkAfterEnter.length > 0;

  // Verify Lọc button does trigger something (control)
  let locBtn = page.locator('button:visible, a:visible').filter({ hasText: /^(Lọc|Tìm|Tìm kiếm|Search|Apply|Áp dụng)$/i });
  let locCount = await locBtn.count();
  if (!locCount) {
    locBtn = page.locator('button:visible').filter({ hasText: /Lọc|Tìm/i });
    locCount = await locBtn.count();
  }

  let filterBtnWorks = null;
  let networkAfterClick = [];
  if (locCount) {
    const beforeClick = await tableFingerprint(page);
    const onReq2 = (r) => {
      if (['xhr', 'fetch'].includes(r.resourceType())) {
        networkAfterClick.push({ method: r.method(), url: r.url().slice(0, 180) });
      }
    };
    page.on('request', onReq2);
    await locBtn.first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1500);
    page.off('request', onReq2);
    const afterClick = await tableFingerprint(page);
    filterBtnWorks =
      afterClick.url !== beforeClick.url ||
      JSON.stringify(afterClick.rows) !== JSON.stringify(beforeClick.rows) ||
      afterClick.rowCount !== beforeClick.rowCount ||
      networkAfterClick.length > 0;
  }

  let status;
  let note;
  if (enterChanged) {
    status = 'PASS';
    note = 'Enter kích hoạt lọc/tìm (URL/bảng/network đổi)';
  } else if (filterBtnWorks === true) {
    status = 'FAIL';
    note = 'Enter không đổi gì; nút Lọc/Tìm có kích hoạt';
  } else if (filterBtnWorks === false) {
    status = 'FAIL';
    note = 'Enter không đổi; nút Lọc cũng không thấy đổi rõ (vẫn ghi nhận Enter không tự tìm)';
  } else {
    status = 'FAIL';
    note = 'Enter không đổi URL/bảng/network; không rõ nút Lọc';
  }

  return {
    ...s,
    status,
    note,
    placeholder: phText,
    enterChanged,
    filterBtnWorks,
    networkEnter: networkAfterEnter.length,
    networkClick: networkAfterClick.length,
  };
}

async function main() {
  const { user, pass } = loadCred();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await login(page, user, pass);

  const results = [];
  for (const s of SCREENS) {
    try {
      results.push(await checkScreen(page, s));
    } catch (e) {
      results.push({ ...s, status: 'BLOCKED', note: String(e.message || e).slice(0, 200) });
    }
  }

  await browser.close();
  const summary = {
    checkedAt: new Date().toISOString(),
    fail: results.filter((r) => r.status === 'FAIL').map((r) => r.id),
    pass: results.filter((r) => r.status === 'PASS').map((r) => r.id),
    blocked: results.filter((r) => r.status === 'BLOCKED').map((r) => r.id),
    results,
  };
  fs.writeFileSync(OUT, JSON.stringify(summary, null, 2), 'utf8');
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
