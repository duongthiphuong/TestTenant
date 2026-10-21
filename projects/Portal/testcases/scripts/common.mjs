import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import XLSX from 'xlsx';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../..');

export const DEFAULT_TENANT = 'https://thcsthatkhe.langson.edu.vn';
export const ETP_ADMIN_USERNAME = 'quantri';
export const TIMEOUT_MS = 6000;

export const KNOWN_ERROR_PATTERNS = [
  '404',
  '500',
  'Internal Server Error',
  'Page not found',
  'không tìm thấy trang',
  'Access Denied',
  'không có quyền truy cập',
  'An unhandled exception occurred'
];

export function getAdminPassword() {
  if (process.env.ETP_ADMIN_PASSWORD) return process.env.ETP_ADMIN_PASSWORD.trim();
  const accountPath = path.join(ROOT_DIR, 'projects/Portal/account.md');
  if (fs.existsSync(accountPath)) {
    const text = fs.readFileSync(accountPath, 'utf8');
    const m = text.match(/Password:\s*<?([^>\r\n]+)>?/i);
    if (m && m[1]) return m[1].trim();
  }
  return null;
}

export async function createBrowser(options = {}) {
  const headless = options.headless !== undefined ? options.headless : true;
  const browser = await chromium.launch({
    headless,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    ignoreHTTPSErrors: true
  });
  const page = await context.newPage();
  return { browser, context, page };
}

export async function loginSSO(page, baseUrl, password) {
  if (!password) {
    return { success: false, reason: 'Chưa cấu hình mật khẩu (ETP_ADMIN_PASSWORD trống)' };
  }
  try {
    const normBase = baseUrl.replace(/\/+$/, '');
    await page.goto(normBase + '/', { timeout: TIMEOUT_MS, waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);

    // Kiểm tra xem đã login chưa
    const userTrigger = await page.$('button.etp-topbar__user-trigger, a[href="/Admin"]');
    if (userTrigger) {
      return { success: true, message: 'Đã có phiên đăng nhập sẵn' };
    }

    // Tìm login button
    let loginHref = '/Portal/Sso/SignIn';
    const candidates = [
      "a.btn-login-icon[href*='SignIn']",
      "a.thcs-topbar__signin",
      "a.etp-topbar__login",
      "a[href*='SignIn']"
    ];
    for (const sel of candidates) {
      const el = await page.$(sel);
      if (el) {
        const h = await el.getAttribute('href');
        if (h) { loginHref = h; break; }
      }
    }

    const targetLoginUrl = loginHref.startsWith('http') ? loginHref : normBase + loginHref;
    await page.goto(targetLoginUrl, { timeout: TIMEOUT_MS, waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);

    // Điền credentials
    await page.fill('#LoginInput_UserNameOrEmailAddress', ETP_ADMIN_USERNAME, { timeout: TIMEOUT_MS });
    await page.fill('#AuthLoginPassword', password, { timeout: TIMEOUT_MS });
    await page.click("button.auth-btn-primary[type='submit'], button[type='submit']", { timeout: TIMEOUT_MS });

    await page.waitForURL(u => u.href.includes(new URL(normBase).host), { timeout: TIMEOUT_MS }).catch(() => {});
    await page.waitForTimeout(600);

    const hasUser = await page.$('button.etp-topbar__user-trigger, a[href="/Admin"]');
    return {
      success: hasUser !== null,
      message: hasUser !== null ? 'Đăng nhập SSO thành công' : 'Không tìm thấy user trigger sau đăng nhập'
    };
  } catch (err) {
    return { success: false, reason: err.message };
  }
}

export function sanitizeAssertion(text) {
  if (!text || text.trim().length === 0) {
    return { pass: false, error: 'Dữ liệu trang rỗng' };
  }
  for (const pat of KNOWN_ERROR_PATTERNS) {
    if (text.toLowerCase().includes(pat.toLowerCase())) {
      return { pass: false, error: `Phát hiện lỗi trang: ${pat}` };
    }
  }
  return { pass: true };
}

export function updateWorkbookResults(resultsMap, sheetName) {
  const wbPath = path.join(ROOT_DIR, 'projects/Portal/testcases/testcase_Portal.xlsx');
  if (!fs.existsSync(wbPath)) return;

  const wb = XLSX.readFile(wbPath);
  const ws = wb.Sheets[sheetName];
  if (!ws) return;

  const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
  if (rows.length < 2) return;

  const idColIdx = 0; // Col A
  const statusDevColIdx = 10; // Col K: Kết quả Dev
  const statusActualColIdx = 11; // Col L: Kết quả thực tế

  for (let r = 1; r < rows.length; r++) {
    const caseId = rows[r][idColIdx];
    if (resultsMap[caseId]) {
      const res = resultsMap[caseId];
      // Update cell in worksheet
      const cellK = XLSX.utils.encode_cell({ r, c: statusDevColIdx });
      const cellL = XLSX.utils.encode_cell({ r, c: statusActualColIdx });
      ws[cellK] = { t: 's', v: res.status };
      ws[cellL] = { t: 's', v: res.actual || res.status };
    }
  }

  // Append to Report sheet
  const reportWs = wb.Sheets['Report'];
  if (reportWs) {
    const reportRows = XLSX.utils.sheet_to_json(reportWs, { header: 1 });
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    for (const [caseId, res] of Object.entries(resultsMap)) {
      reportRows.push([
        nowStr,
        res.url || DEFAULT_TENANT,
        ETP_ADMIN_USERNAME,
        sheetName,
        caseId,
        res.status,
        '',
        res.note || ''
      ]);
    }
    const newReportWs = XLSX.utils.aoa_to_sheet(reportRows);
    newReportWs['!cols'] = [20, 32, 18, 22, 18, 12, 30, 40].map(wch => ({ wch }));
    wb.Sheets['Report'] = newReportWs;
  }

  XLSX.writeFile(wb, wbPath);
}
