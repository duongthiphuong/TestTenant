/**
 * Crawl chỉ-đọc toàn bộ màn hình MTTQ trên UAT: trang công khai (chưa đăng nhập) + trang quản trị.
 * Không bấm nút thao tác, không submit form. Chỉ goto + đọc DOM.
 * Kết quả: results/crawl-man-hinh/<ngày>/man-hinh.json
 */
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..');
const { chromium } = require(process.env.TEMP + '/qc-browser/node_modules/playwright-core');

for (const line of readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}

const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/$/, '');
const DU_KIEN = 'https://ubmattran-caobang.ddns.net';
if (BASE !== DU_KIEN) throw new Error(`Sai hệ: ${BASE} ≠ ${DU_KIEN}`);

const OUT = path.resolve(HERE, '..', 'results', 'crawl-man-hinh', new Date().toISOString().slice(0, 10));
mkdirSync(OUT, { recursive: true });

const NGUY_HIEM = /logout|signout|dang-xuat|delete|xoa|remove|revoke|thu-hoi|cancel|huy|approve|submit|send|gui-bao-cao|reset|lock|unlock|impersonat|export|download|\.xlsx|\.docx|\.pdf/i;

async function docMan(page) {
  return page.evaluate(() => {
    const vis = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    const t = (el) => (el.innerText || el.value || el.getAttribute('title') || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
    const uniq = (a) => [...new Set(a.filter(Boolean))];
    const main = document.querySelector('main, .content-wrapper, #main, .main-content, .lpx-content, .page-content') || document.body;
    const headings = uniq([...main.querySelectorAll('h1,h2,h3,h4,.card-title,.page-title,.breadcrumb')].filter(vis).map(t)).slice(0, 25);
    const buttons = uniq([...main.querySelectorAll('button, a.btn, input[type=button], input[type=submit], [role=button]')].filter(vis).map(t)).filter((s) => s.length < 60).slice(0, 60);
    const tabs = uniq([...main.querySelectorAll('.nav-tabs a, .nav-tabs button, [role=tab], .nav-pills a, .e-tab-text')].filter(vis).map(t)).slice(0, 30);
    const labels = uniq([...main.querySelectorAll('label, .form-label, .col-form-label')].filter(vis).map(t)).filter((s) => s.length < 80).slice(0, 80);
    const fields = [...main.querySelectorAll('input, select, textarea')].filter((e) => e.type !== 'hidden' && vis(e)).map((e) => ({
      tag: e.tagName.toLowerCase(), type: e.type || '', name: e.name || e.id || '', ph: e.placeholder || '',
      req: e.required || e.getAttribute('aria-required') === 'true',
      opts: e.tagName === 'SELECT' ? [...e.options].map((o) => o.text.trim()).slice(0, 15) : undefined,
    })).slice(0, 80);
    const tables = [...main.querySelectorAll('table')].filter(vis).map((tb) => ({
      headers: [...tb.querySelectorAll('thead th')].map(t).filter(Boolean),
      rows: tb.querySelectorAll('tbody tr').length,
    })).slice(0, 8);
    const links = [...document.querySelectorAll('a[href]')].map((a) => ({ text: t(a), href: a.getAttribute('href') }));
    const empty = /không có dữ liệu|no data|chưa có/i.test(main.innerText || '');
    return { title: document.title, headings, buttons, tabs, labels, fields, tables, links, textLen: (main.innerText || '').length, empty };
  });
}

async function docMenu(page) {
  return page.evaluate(() => {
    const t = (el) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    const nav = document.querySelector('nav.sidebar, .sidebar, #sidebar, .lpx-sidebar, aside, .main-sidebar, .navbar-nav, #main-navbar') || document.body;
    const out = [];
    const walk = (ul, parents) => {
      for (const li of ul.querySelectorAll(':scope > li')) {
        const a = li.querySelector(':scope > a, :scope > span, :scope > div > a, :scope > button');
        const name = a ? t(a).split('\n')[0] : '';
        const href = a && a.getAttribute ? a.getAttribute('href') : null;
        const sub = li.querySelector(':scope ul');
        if (sub) walk(sub, [...parents, name]);
        else out.push({ path: [...parents, name].filter(Boolean).join(' › '), href });
      }
    };
    const roots = [...nav.querySelectorAll('ul')].filter((u) => !u.parentElement.closest('ul'));
    roots.forEach((u) => walk(u, []));
    if (!out.length) [...nav.querySelectorAll('a[href]')].forEach((a) => out.push({ path: t(a), href: a.getAttribute('href') }));
    return out;
  });
}

function chuanHoa(href, from) {
  if (!href || href.startsWith('#') || href.startsWith('javascript') || href.startsWith('mailto') || href.startsWith('tel')) return null;
  try {
    const u = new URL(href, from);
    if (u.origin !== BASE) return null;
    u.hash = '';
    return u.toString();
  } catch { return null; }
}

function mauRoute(url) {
  const u = new URL(url);
  return u.pathname.replace(/\/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, '/{id}').replace(/\/\d+(?=\/|$)/g, '/{n}').replace(/\/KN-[\w-]+/gi, '/{ma}');
}

async function moMan(page, url, log) {
  const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch((e) => ({ err: String(e) }));
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(600);
  const status = res && res.status ? res.status() : res && res.err ? 'ERR' : '';
  const info = await docMan(page).catch((e) => ({ err: String(e) }));
  const rec = { url: url.replace(BASE, ''), finalUrl: page.url().replace(BASE, ''), status, ...info };
  log.push(rec);
  console.log(String(status).padEnd(4), rec.finalUrl, '|', (info.headings || [])[0] || info.title);
  return rec;
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 60000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(1200);
  return !page.url().includes('/Account/Login');
}

async function crawl(page, seeds, scope, maxPages, log) {
  const seen = new Set();
  const seenPattern = new Map();
  const queue = [...seeds];
  while (queue.length && log.length < maxPages) {
    const url = queue.shift();
    if (seen.has(url)) continue;
    seen.add(url);
    const pat = mauRoute(url);
    const n = seenPattern.get(pat) || 0;
    if (n >= 1 && pat.includes('{')) continue;
    seenPattern.set(pat, n + 1);
    const rec = await moMan(page, url, log);
    for (const l of rec.links || []) {
      const u = chuanHoa(l.href, page.url());
      if (!u || seen.has(u)) continue;
      if (!scope(u)) continue;
      if (NGUY_HIEM.test(new URL(u).pathname) || NGUY_HIEM.test(l.text || '')) continue;
      const q = new URL(u);
      if ([...q.searchParams.keys()].some((k) => !/^(id|code|tab)$/i.test(k)) && !q.pathname.match(/Detail|Edit|View/i)) continue;
      queue.push(u);
    }
  }
  return log;
}

const browser = await chromium.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true });
const ketQua = { moiTruong: { url: BASE, thoiDiem: new Date().toISOString(), taiKhoan: [] }, congKhai: [], quanTri: {} };

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  const log = [];
  const seeds = ['/', '/gui-phan-anh', '/tra-cuu', '/tin-tuc', '/huong-dan', '/admin/Account/Login', '/admin/Account/Register', '/admin/Account/ForgotPassword', '/Account/Register', '/Account/Login']
    .map((p) => BASE + p);
  await crawl(page, seeds, (u) => !new URL(u).pathname.startsWith('/admin') || /\/Account\//.test(u), 60, log);
  await moMan(page, `${BASE}/`, []).then(async () => {
    ketQua.congKhaiMenu = await page.evaluate(() => [...document.querySelectorAll('header a[href], nav a[href], footer a[href]')]
      .map((a) => ({ text: (a.innerText || '').replace(/\s+/g, ' ').trim(), href: a.getAttribute('href') })).filter((x) => x.text));
  });
  ketQua.congKhai = log;
  await ctx.close();
}

const taiKhoan = [
  ['admin', process.env.MTTQ_ADMIN_USER, process.env.MTTQ_ADMIN_PASS],
  ['qa', process.env.MTTQ_QA_USER, process.env.MTTQ_QA_PASS],
].filter((x) => x[1] && x[2]);

for (const [alias, user, pass] of taiKhoan) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  const ok = await login(page, user, pass);
  ketQua.moiTruong.taiKhoan.push({ alias, dangNhap: ok });
  if (!ok) { console.log('LOGIN_FAIL', alias); await ctx.close(); continue; }
  await page.goto(`${BASE}/admin/Home`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const menu = await docMenu(page);
  const userMenu = await page.evaluate(() => [...document.querySelectorAll('.dropdown-menu a[href], .user-menu a[href], #user-menu a[href]')]
    .map((a) => ({ text: (a.innerText || '').replace(/\s+/g, ' ').trim(), href: a.getAttribute('href') })));
  const log = [];
  const seeds = [`${BASE}/admin/Home`, ...menu.map((m) => chuanHoa(m.href, page.url())).filter(Boolean), ...userMenu.map((m) => chuanHoa(m.href, page.url())).filter(Boolean)]
    .filter((u) => !NGUY_HIEM.test(new URL(u).pathname));
  const maxPages = alias === 'admin' ? 160 : 60;
  await crawl(page, seeds, (u) => new URL(u).pathname.startsWith('/admin') && !/\/Account\/(Login|Logout|Register)/i.test(u), maxPages, log);
  ketQua.quanTri[alias] = { menu, userMenu, man: log };
  await ctx.close();
}

await browser.close();
const strip = (r) => { const { links, ...rest } = r; return { ...rest, soLink: (links || []).length }; };
ketQua.congKhai = ketQua.congKhai.map(strip);
for (const k of Object.keys(ketQua.quanTri)) ketQua.quanTri[k].man = ketQua.quanTri[k].man.map(strip);
writeFileSync(path.join(OUT, 'man-hinh.json'), JSON.stringify(ketQua, null, 2));
console.log('OUT', path.join(OUT, 'man-hinh.json'));
