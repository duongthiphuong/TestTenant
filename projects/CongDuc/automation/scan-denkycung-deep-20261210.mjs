import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from '../../../node_modules/playwright/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = path.resolve(__dirname, '..');
const ACCOUNT_MD = path.join(PROJECT_DIR, 'account.md');
const OUT_JSON = path.join(PROJECT_DIR, 'Docs', 'scan-denkycung-deep-20261210.json');
const BASE = 'https://congduclangson.ddns.net/denkycung';

function readAccount(alias) {
  const txt = fs.readFileSync(ACCOUNT_MD, 'utf8');
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/);
    if (m && m[1].trim() === alias) return { user: m[2].trim(), pass: m[3].trim() };
  }
  throw new Error('Alias not found');
}

const TARGET_PAGES = [
  // Merit / CongDuc (20 screens)
  { group: 'CÔNG ĐỨC', name: 'Tổng quan công đức', path: '/Admin/Merit/CongDuc/Dashboard' },
  { group: 'CÔNG ĐỨC', name: 'Quản lý công đức', path: '/Admin/Merit/CongDuc/CongDuc' },
  { group: 'CÔNG ĐỨC', name: 'Hòm công đức', path: '/Admin/Merit/CongDuc/HomCongDuc' },
  { group: 'CÔNG ĐỨC', name: 'Bảng vàng công đức', path: '/Admin/Merit/CongDuc/BangVang' },
  { group: 'THU CHI', name: 'Tổng quan thu chi', path: '/Admin/Merit/CongDuc/ThuChi' },
  { group: 'THU CHI', name: 'Quản lý thu', path: '/Admin/Merit/CongDuc/Thu' },
  { group: 'THU CHI', name: 'Quản lý chi', path: '/Admin/Merit/CongDuc/Chi' },
  { group: 'THU CHI', name: 'Quỹ', path: '/Admin/Merit/CongDuc/Quy' },
  { group: 'THU CHI', name: 'Tài khoản nhận', path: '/Admin/Merit/CongDuc/TaiKhoan' },
  { group: 'THU CHI', name: 'Đối soát két', path: '/Admin/Merit/CongDuc/Quy/DoiSoatKet' },
  { group: 'HIỆN VẬT', name: 'Tổng quan hiện vật', path: '/Admin/Merit/CongDuc/HienVat/TongQuan' },
  { group: 'HIỆN VẬT', name: 'Loại hiện vật', path: '/Admin/Merit/CongDuc/HienVat' },
  { group: 'HIỆN VẬT', name: 'Chờ nhập từ công đức', path: '/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc' },
  { group: 'HIỆN VẬT', name: 'Kho hiện vật', path: '/Admin/Merit/CongDuc/Kho' },
  { group: 'VẬN HÀNH & CẤU HÌNH', name: 'Điểm tiếp nhận', path: '/Admin/Merit/CongDuc/DiemTiepNhan' },
  { group: 'BÁO CÁO & KỲ', name: 'Báo cáo tài chính', path: '/Admin/Merit/CongDuc/BaoCao' },
  { group: 'BÁO CÁO & KỲ', name: 'Kỳ tài chính', path: '/Admin/Merit/CongDuc/KyTaiChinh' },
  { group: 'VẬN HÀNH & CẤU HÌNH', name: 'Cấu hình QR/Thanh toán', path: '/Admin/Merit/CongDuc/QrConfig' },
  { group: 'VẬN HÀNH & CẤU HÌNH', name: 'Âm thanh đọc số tiền', path: '/Admin/Merit/CongDuc/MoneyAudio' },
  { group: 'VẬN HÀNH & CẤU HÌNH', name: 'Xóa dữ liệu', path: '/Admin/Merit/CongDuc/XoaDuLieu' },
  // Payment & CMS liên quan
  { group: 'THANH TOÁN', name: 'Tra cứu sự kiện thanh toán', path: '/Admin/PaymentEvents' },
  { group: 'NỘI DUNG', name: 'Tin tức (Admin)', path: '/Admin/TinTuc' },
  { group: 'NỘI DUNG', name: 'Bình luận (Admin)', path: '/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index' },
  { group: 'NỘI DUNG', name: 'Email bị chặn', path: '/Admin/Portal.Core.Modules.Comment/BlockedEmailAdmin/Index' },
  { group: 'NỘI DUNG', name: 'Văn bản / Tư liệu', path: '/Admin/VanBan' },
  { group: 'NỘI DUNG', name: 'Hỏi đáp', path: '/Admin/HoiDap' },
  { group: 'NỘI DUNG', name: 'Giới thiệu trang chủ', path: '/Admin/TrangChu/GioiThieu' },
  { group: 'NỘI DUNG', name: 'Thông tin cổng thông tin', path: '/Admin/ThongTinCong' },
  { group: 'BẢO MẬT', name: 'Người dùng', path: '/Admin/Users/Index' },
  { group: 'BẢO MẬT', name: 'Vai trò', path: '/Admin/Roles/Index' },
  // CTV operational (logged in)
  { group: 'CTV', name: 'Tiếp nhận công đức (CTV)', path: '/tiep-nhan-cong-duc' },
];

(async () => {
  const cred = readAccount('host_admin');
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();

  await page.goto(BASE + '/Admin', { waitUntil: 'networkidle', timeout: 45000 });
  if (await page.locator('input[type="password"]').count()) {
    for (const sel of ['#LoginInput_UserNameOrEmailAddress', 'input[name="UserName"]', '#UserName', 'input:not([type="password"]):not([type="hidden"])']) {
      const el = page.locator(sel).first();
      if (await el.count()) { await el.fill(cred.user); break; }
    }
    await page.locator('input[type="password"]').first().fill(cred.pass);
    await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
    await page.waitForLoadState('networkidle', { timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(1200);
  }

  const out = { scannedAt: new Date().toISOString(), targetBase: BASE, pages: [] };

  for (const t of TARGET_PAGES) {
    try {
      const resp = await page.goto(BASE + t.path, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(300);

      const info = await page.evaluate(() => {
        const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
        // Find main content area (exclude sidebar & top navbar)
        const mainEl = document.querySelector('.ta-content, #ta-content, .content-wrapper, main') || document.body;
        const inNav = (el) => !!el.closest('#left-nav, .ta-left-sidebar, .ta-navbar-top, header.navbar, #ta-left-sidebar');

        const headings = [...mainEl.querySelectorAll('h1, h2, h3, h4, h5')]
          .filter(el => !inNav(el) && !el.closest('.modal'))
          .map(el => clean(el.innerText))
          .filter(Boolean)
          .slice(0, 12);

        const tabs = [...mainEl.querySelectorAll('.nav-tabs a, .nav-tabs button, .nav-pills a, .nav-pills button, [role="tab"]')]
          .filter(el => !inNav(el))
          .map(el => clean(el.innerText))
          .filter(Boolean);

        const tables = [...mainEl.querySelectorAll('table')]
          .filter(el => !inNav(el))
          .map(tbl => ({
            headers: [...tbl.querySelectorAll('thead th')].map(th => clean(th.innerText)).filter(Boolean),
            rows: tbl.querySelectorAll('tbody tr').length,
          }));

        const filters = [...mainEl.querySelectorAll('input, select, textarea')]
          .filter(el => !inNav(el) && !el.closest('.modal') && el.type !== 'hidden' && el.offsetParent !== null)
          .map(el => {
            const id = el.id || '';
            const lbl = id ? mainEl.querySelector(`label[for="${CSS.escape(id)}"]`) : el.closest('.mb-3, .form-group, .col, [class*="col-"]')?.querySelector('label');
            return {
              tag: el.tagName.toLowerCase(),
              type: el.type || '',
              name: el.name || id || '',
              label: clean(lbl?.innerText),
              placeholder: el.placeholder || '',
              required: el.required || (lbl?.innerText || '').includes('*'),
              options: el.tagName === 'SELECT' ? [...el.options].map(o => clean(o.text)).slice(0, 10) : undefined,
            };
          });

        const buttons = [...mainEl.querySelectorAll('button, a.btn, input[type="submit"], a[class*="btn"]')]
          .filter(el => !inNav(el) && !el.closest('.modal') && el.offsetParent !== null)
          .map(el => ({
            text: clean(el.innerText || el.value),
            href: el.getAttribute('href') || '',
            dataTarget: el.getAttribute('data-bs-target') || el.getAttribute('data-target') || '',
          }))
          .filter(b => b.text);
        const uniqBtns = [];
        const seen = new Set();
        for (const b of buttons) {
          const k = b.text + '|' + b.href;
          if (!seen.has(k)) { seen.add(k); uniqBtns.push(b); }
        }

        const modals = [...document.querySelectorAll('.modal')].map(m => {
          const mTitle = clean(m.querySelector('.modal-title, h5, h4')?.innerText);
          const fields = [...m.querySelectorAll('input, select, textarea')]
            .filter(el => el.type !== 'hidden')
            .map(el => {
              const id = el.id || '';
              const lbl = id ? m.querySelector(`label[for="${CSS.escape(id)}"]`) : el.closest('.mb-3, .form-group, .col, [class*="col-"]')?.querySelector('label');
              return {
                tag: el.tagName.toLowerCase(),
                type: el.type || '',
                name: el.name || id || '',
                label: clean(lbl?.innerText),
                required: el.required || (lbl?.innerText || '').includes('*'),
                placeholder: el.placeholder || '',
                readonly: el.readOnly || el.disabled || false,
                options: el.tagName === 'SELECT' ? [...el.options].map(o => clean(o.text)).slice(0, 10) : undefined,
              };
            });
          return { id: m.id || '', title: mTitle, fieldCount: fields.length, fields };
        }).filter(m => m.title || m.fieldCount > 0);

        const bodySnippet = clean(mainEl.innerText).slice(0, 350);
        return { title: clean(document.title), headings, tabs, tables, filters, buttons: uniqBtns.slice(0, 25), modals, bodySnippet };
      });

      out.pages.push({ ...t, status: resp?.status(), finalUrl: page.url(), ...info });
      console.log(`[${resp?.status()}] ${t.group} / ${t.name} | tables=${info.tables.length} (rows=${info.tables[0]?.rows||0}) | filters=${info.filters.length} | modals=${info.modals.length} | btns=${info.buttons.slice(0,6).map(b=>b.text).join(', ')}`);
    } catch (e) {
      out.pages.push({ ...t, error: e.message });
      console.log(`[ERR] ${t.name}: ${e.message}`);
    }
  }

  fs.writeFileSync(OUT_JSON, JSON.stringify(out, null, 2), 'utf8');
  console.log('Saved deep scan to', OUT_JSON);
  await browser.close();
})();
