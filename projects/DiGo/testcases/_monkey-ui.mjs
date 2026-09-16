/**
 * Monkey / structural-exploratory — DiGo («Thôn bản số»)  ·  run-tc lane: et (monkey)
 * ---------------------------------------------------------------------------------
 * Tenant: **Thất Khê** DUY NHẤT — tenant test sạch (D-03 cấm chạm Hữu Lễ / Chi Lăng / Host).
 *
 * ⚠ Account: dùng seed tên riêng — KHÔNG dùng `admin` (F-01 / Q-DIGO-28: ô Đơn vị bị bỏ qua).
 * CỔNG E-02: decode OIDC token, bắt buộc tenantid == Thất Khê + username khớp. Lệch → exit 3.
 *
 * Lượt r2 (20260904-monkey-r2): bổ sung pageerror + roam 2 vai còn lại
 *   phamthimai (CAN_BO_XA) · tranquocviet (TRUC_XA). Không mutate.
 * Lượt 1 (20260904-monkey): đã roam QUAN_TRI + RBAC thôn — xem ET-MONKEY.md.
 *
 * KHÔNG mutation / KHÔNG security payload / KHÔNG chụp chi tiết PII.
 * Prefix nếu lỡ tạo: QA-AUTOTEST-MONKEY-
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const RUN = '20260904-monkey-r2';
const evidenceDir = path.resolve(dir, '..', 'results', 'digo', RUN, 'evidence');
const reportDir = path.resolve(dir, '..', 'results', 'digo', RUN);
fs.mkdirSync(evidenceDir, { recursive: true });

const BASE = 'https://digital-gov.ddns.net';
const ORG = 'Thất Khê';
const EXPECT_TENANT_ID = '3a237822-d031-ad4c-1fff-f80100b5de61'; // Thất Khê

const accountText = fs.readFileSync(path.resolve(dir, '..', 'account.md'), 'utf8');
const SEED_PASS = (accountText.match(/Tất cả mật khẩu:\s*(\S+)/) || [])[1];
if (!SEED_PASS) throw new Error('account.md: không tìm thấy dòng "Tất cả mật khẩu:" (khối Thất Khê)');
function seedUser(name) {
  if (!new RegExp('\\b' + name.replace(/\./g, '\\.') + '\\b').test(accountText))
    throw new Error('account.md không nhắc user ' + name);
  return { user: name, pass: SEED_PASS };
}
const CAN_BO_XA = seedUser('phamthimai');       // Cán bộ xã
const TRUC_XA = seedUser('tranquocviet');       // Trực xã

const findings = [];
const note = (kind, title, detail) => {
  const f = { kind, title, detail: String(detail).slice(0, 300), at: new Date().toISOString() };
  findings.push(f);
  console.log(`[${kind}] ${title} — ${f.detail.slice(0, 150)}`);
};
const consoleErrors = [];
const pageErrors = [];
const netBad = [];
const routeMap = {};
let inputRejects = 0;

const CRASH_SIG = /is not iterable|cannot read propert|undefined is not|null is not an object|Minified React error|Uncaught |ChunkLoadError|Loading chunk \d+ failed/i;
const BLOCK = /đăng xuất|logout|log ?out|thoát|đăng nhập|xóa|xoá|delete|remove|gỡ|thu hồi|vô hiệu|disable|khóa|khoá|ban\b|seed|khởi tạo|demo seed|reset|đặt lại|làm rỗng|clear|phát hành|^gửi|gửi nhắc|gửi báo|gửi phản|^lưu|lưu lại|^tạo |tạo mới|tạo nhiệm|tạo chỉ|thêm mới|^thêm|duyệt|phê duyệt|xác nhận|hoàn thành|đồng ý|chấp nhận|nhắc nhở|cấp lại|đổi mật khẩu|import|nhập từ|tải lên|upload|lên lịch|kết thúc phiên/i;
const PII_PAGES = /cư dân|hộ gia đình|hộ nghèo|cận nghèo|đối tượng chính sách/i;

const FUZZ = [
  'QA-AUTOTEST-MONKEY-' + Date.now(),
  'Ạ'.repeat(300),
  '     ',
  '   lề trước sau   ',
  '😀🎉🚀 khỉ gõ phím 🐒',
  '\u202Etxet oagn urt\u202C',
  'a<b>c & "d" \' e \\ f % _ #',
  '-1', '999999999999', '3.14159265358979', '2e9',
  '2026-02-29', '2026-13-45', '٢٠٢٦ ١٢٣',
];

const ADMIN_ONLY = ['/admin/users', '/admin/org-units', '/admin/llm', '/admin/dev-tools/seeding'];

const shot = (page, name) =>
  page.screenshot({ path: path.join(evidenceDir, `${name}.png`), fullPage: true }).catch(() => {});

async function selectOrg(page) {
  const btn = page.getByRole('button', { name: /^(Organization|Đơn vị)$/ }).first();
  if (!(await btn.count())) { note('LOGIN', 'org combobox', 'KHÔNG thấy nút Organization/Đơn vị'); return; }
  await btn.click().catch(() => {});
  await page.waitForTimeout(400);
  const opt = page.getByRole('option', { name: ORG, exact: true }).first();
  await opt.waitFor({ state: 'visible', timeout: 4000 }).catch(() => {});
  await opt.click().catch(() => {});
  await page.waitForTimeout(500);
  const label = (await btn.innerText().catch(() => '')) || '';
  if (!label.includes(ORG)) note('LOGIN', 'org chọn không dính?', `nút vẫn hiển thị "${label.trim()}"`);
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(700);
  await selectOrg(page);
  await page.getByRole('textbox', { name: /User name or email|Tên đăng nhập|Email/i }).first().fill(user);
  await page.getByRole('textbox', { name: /Password|Mật khẩu/i }).first().fill(pass);
  await page.getByRole('button', { name: /^(Login|Đăng nhập)$/i }).first().click();
  await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
  await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
}

async function clearSession(page, ctx) {
  await ctx.clearCookies();
  await ctx.clearPermissions();
  await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} }).catch(() => {});
}

async function readIdentity(page) {
  return page.evaluate(() => {
    try {
      const raw = localStorage.getItem('oidc.user:https://digital-gov.ddns.net:DigitalGov_Client');
      if (!raw) return { err: 'no oidc.user' };
      const at = JSON.parse(raw).access_token;
      const p = JSON.parse(atob(at.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return { tenantid: p.tenantid, email: p.email, user: p.preferred_username, role: p.role };
    } catch (e) { return { err: String(e) }; }
  });
}

async function envGate(page, expectUser) {
  const id = await readIdentity(page);
  const aside = await page.evaluate(() => document.querySelector('aside')?.innerText?.split('\n').slice(0, 3).join(' | ') || '');
  const ok = id.tenantid === EXPECT_TENANT_ID && (id.user || '').toLowerCase() === expectUser.toLowerCase();
  note(ok ? 'ENV-GATE' : 'ENV-GATE-FAIL', `${expectUser} → tenant`,
    `token.tenantid=${id.tenantid} user=${id.user} email=${id.email} role=${id.role} · aside="${aside}"`);
  if (!ok) {
    fs.writeFileSync(path.join(reportDir, 'ENV-GATE-FAILED.md'),
      `# ENV-GATE-FAILED — DiGo monkey ${RUN}\n\n` +
      `Đăng nhập **${expectUser}** chọn Organization **${ORG}** nhưng phiên KHÔNG rơi vào tenant Thất Khê.\n\n` +
      `- token.tenantid quan sát: \`${id.tenantid}\` (kỳ vọng \`${EXPECT_TENANT_ID}\`)\n` +
      `- token.user / email: \`${id.user}\` / \`${id.email}\`\n` +
      `- sidebar: \`${aside}\`\n\n` +
      `→ KHÔNG chạy monkey (rủi ro fuzz nhầm tenant có dữ liệu thật — D-03).\n`, 'utf8');
    await shot(page, 'ENV-GATE-FAILED');
  }
  return ok;
}

async function pageHealth(page, tag) {
  const info = await page.evaluate(() => {
    const root = document.querySelector('main') || document.querySelector('#root') || document.body;
    const txt = (root?.innerText || '').replace(/\s+/g, ' ').trim();
    const emptyState = /chưa có|không có dữ liệu|no data|trống|empty|chưa được gán|giao diện mô phỏng|mô phỏng/i.test(txt);
    return { len: txt.length, head: txt.slice(0, 140), emptyState,
             rows: document.querySelectorAll('table tbody tr, [role=row]').length,
             mock: /giao diện mô phỏng|chưa nối api|dữ liệu mẫu/i.test(txt) };
  });
  routeMap[tag] = { url: page.url(), len: info.len, rows: info.rows, mock: info.mock, head: info.head };
  if (info.len < 15 && !info.emptyState) {
    note('CRASH?', `màn trắng: ${tag}`, `url=${page.url()} · main len=${info.len}`);
    await shot(page, `crash__${String(tag).replace(/[^\w]+/g, '-')}`);
  }
  return info;
}

async function fuzzInputs(page, tag) {
  const inputs = page.locator('main input:visible:not([type=password]):not([type=file]):not([type=hidden]):not([type=checkbox]):not([type=radio]), main textarea:visible');
  const n = Math.min(await inputs.count(), 6);
  let filled = 0;
  for (let i = 0; i < n; i++) {
    const payload = FUZZ[(i * 3 + tag.length) % FUZZ.length];
    try { await inputs.nth(i).fill(payload, { timeout: 1000 }); filled++; }
    catch { inputRejects++; }
  }
  if (filled > 0) {
    await shot(page, `fuzz__${String(tag).replace(/[^\w]+/g, '-')}`);
    await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.waitForTimeout(400);
  }
}

async function safeClicks(page, tag, budget = 5) {
  for (let i = 0; i < budget; i++) {
    const els = page.locator('main button:visible, main [role=tab]:visible, [role=dialog] button:visible');
    const c = await els.count();
    if (!c) break;
    const el = els.nth(Math.floor(Math.random() * Math.min(c, 25)));
    const t = ((await el.innerText().catch(() => '')) || '').trim().replace(/\s+/g, ' ').slice(0, 50);
    if (!t || BLOCK.test(t)) continue;
    const before = page.url();
    try {
      await el.click({ timeout: 1500 });
      await page.waitForTimeout(350 + Math.random() * 450);
      const modal = page.locator('[role=dialog]:visible, .ant-modal:visible');
      if (await modal.count()) { await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(200); }
      if (page.url() !== before) {
        note('NAV', `${tag} "${t}"`, `→ ${page.url().replace(BASE, '')}`);
        if (!page.url().includes('/admin')) { await page.goBack().catch(() => {}); await page.waitForTimeout(300); }
      }
      const err = await page.evaluate(() =>
        /object is not iterable|Cannot read|Something went wrong|Đã xảy ra lỗi|error boundary/i.test(document.body.innerText || '') ? document.body.innerText.slice(0, 120) : '');
      if (err) { note('PAGE-ERR', `${tag} sau click "${t}"`, err); await shot(page, `err__${String(tag).replace(/[^\w]+/g, '-')}__${i}`); }
    } catch (e) {
      if (!/timeout/i.test(e.message)) note('CLICK-ERR', `${tag} "${t}"`, e.message.slice(0, 90));
    }
  }
}

/** Lấy nhãn menu sidebar — bỏ badge số cuối (vd "Phản ánh của dân 3" → "Phản ánh của dân") */
async function discoverMenus(page) {
  return page.evaluate(() => {
    const seen = new Set();
    const out = [];
    for (const b of document.querySelectorAll('aside button, nav button')) {
      let t = (b.innerText || '').replace(/\s+/g, ' ').trim();
      if (!t || t.length > 60) continue;
      t = t.replace(/\s+\d+\s*$/, '').trim(); // bỏ badge số
      if (!t || seen.has(t)) continue;
      if (/đăng xuất|logout|thoát/i.test(t)) continue;
      // bỏ khối branding/header (không phải mục menu)
      if (/thôn bản số|ubnd xã|quản trị\b/i.test(t) && /thôn bản số|ubnd/i.test(t)) continue;
      seen.add(t);
      out.push(t);
    }
    return out;
  });
}

function menuLocator(page, label) {
  const esc = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // prefix match: cho phép badge số / khoảng trắng sau nhãn
  return page.locator('aside button, nav button', {
    hasText: new RegExp('^\\s*' + esc + '(\\s+\\d+)?\\s*$'),
  }).first();
}

async function roamRole(page, roleTag, menus) {
  note('INFO', `${roleTag} menus`, `${menus.length} mục: ${menus.join(' · ').slice(0, 220)}`);
  let idx = 0;
  for (const label of menus) {
    idx++;
    const tag = `${roleTag}-${String(idx).padStart(2, '0')}-${label}`;
    const btn = menuLocator(page, label);
    if (!(await btn.count())) { note('MENU-MISS', `${roleTag}:${label}`, 'không thấy trên sidebar'); continue; }
    try { await btn.click({ timeout: 3000 }); }
    catch (e) { note('MENU-ERR', `${roleTag}:${label}`, e.message.slice(0, 90)); continue; }
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(800);
    const h = await pageHealth(page, tag);
    const isPII = PII_PAGES.test(label);
    if (isPII) {
      note('PII-PAGE', tag, `url=${page.url().replace(BASE, '')} · rows=${h.rows} · len=${h.len} — không chụp chi tiết (D-03)`);
      if (h.rows === 0) await shot(page, `${tag}__empty`);
    } else {
      await shot(page, tag);
      if (h.mock) note('MOCK', tag, 'banner "giao diện mô phỏng / chưa nối API"');
      await fuzzInputs(page, tag);
      await safeClicks(page, tag, 4);
    }
    await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.waitForTimeout(400);
  }
}

async function recheckL01(page, roleTag) {
  await page.goto(`${BASE}/admin/commune/incidents/duty`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1800);
  const l01 = await page.evaluate(() => {
    const m = document.querySelector('main') || document.body;
    const t = (m.innerText || '').trim();
    return { len: t.length, head: t.slice(0, 120),
      crash: /object is not iterable|Something went wrong|Đã xảy ra lỗi/i.test(document.body.innerText || ''),
      unauthorized: /unauthorized|không đủ quyền|access denied|403/i.test(document.body.innerText || '') };
  });
  await shot(page, `${roleTag}-L01-lichtruc`);
  const kind = l01.unauthorized ? 'RBAC-OK' : (l01.len < 20 || l01.crash ? 'BUG-L01' : 'INFO');
  note(kind, `${roleTag} Lịch trực`,
    `main len=${l01.len} · crash=${l01.crash} · unauth=${l01.unauthorized} · "${l01.head}"`);
}

async function rbacSpot(page, roleTag) {
  for (const r of ADMIN_ONLY) {
    await page.goto(BASE + r, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const u = page.url();
    const body = await page.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 140));
    const denied = /unauthorized|không đủ quyền|access denied|403/i.test(body) || !u.includes(r);
    note(denied ? 'RBAC-OK' : 'RBAC-LEAK?', `${roleTag} → ${r}`, `url=${u.replace(BASE, '')} · "${body.slice(0, 90)}"`);
  }
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  const page = await ctx.newPage();

  page.on('console', (m) => {
    if (m.type() === 'error') {
      const txt = m.text().slice(0, 240);
      consoleErrors.push({ url: page.url().replace(BASE, ''), txt });
      if (CRASH_SIG.test(txt)) note('CONSOLE-CRASH', 'runtime error', `${page.url().replace(BASE, '')} :: ${txt}`);
    }
  });
  page.on('pageerror', (err) => {
    const txt = String(err?.message || err).slice(0, 300);
    pageErrors.push({ url: page.url().replace(BASE, ''), txt });
    note('PAGEERROR', 'uncaught exception', `${page.url().replace(BASE, '')} :: ${txt}`);
    if (CRASH_SIG.test(txt)) note('CONSOLE-CRASH', 'pageerror crash-sig', `${page.url().replace(BASE, '')} :: ${txt}`);
  });
  page.on('response', (r) => {
    const s = r.status();
    if (s >= 400 && !/\.(png|jpe?g|svg|css|js|woff2?|ico|map)(\?|$)/i.test(r.url()))
      netBad.push({ url: r.url().replace(BASE, ''), status: s, method: r.request().method() });
  });
  page.on('dialog', (d) => d.dismiss().catch(() => {}));

  // ════ PASS 3 — Cán bộ xã (phamthimai) ════
  await login(page, CAN_BO_XA.user, CAN_BO_XA.pass);
  if (!(await envGate(page, CAN_BO_XA.user))) { await browser.close(); dump(); process.exit(3); }
  await shot(page, '30-canboxa-home');
  await pageHealth(page, 'canboxa-home');
  const menusXa = await discoverMenus(page);
  await roamRole(page, 'canboxa', menusXa);
  await recheckL01(page, 'canboxa');
  await rbacSpot(page, 'canboxa');
  await shot(page, '39-canboxa-last');

  // ════ PASS 4 — Trực xã (tranquocviet) ════
  await clearSession(page, ctx);
  await login(page, TRUC_XA.user, TRUC_XA.pass);
  if (!(await envGate(page, TRUC_XA.user))) { await browser.close(); dump(); process.exit(3); }
  await shot(page, '40-trucxa-home');
  await pageHealth(page, 'trucxa-home');
  const menusTruc = await discoverMenus(page);
  await roamRole(page, 'trucxa', menusTruc);
  await recheckL01(page, 'trucxa');
  await rbacSpot(page, 'trucxa');
  await shot(page, '49-trucxa-last');

  await browser.close();
  dump();
}

function dedupNet(arr) {
  const seen = new Set(); const o = [];
  for (const x of arr) { const k = x.method + x.status + x.url.split('?')[0]; if (seen.has(k)) continue; seen.add(k); o.push(x); }
  return o;
}

function dump() {
  const out = {
    runId: RUN, base: BASE, org: ORG, expectTenantId: EXPECT_TENANT_ID,
    roles: [CAN_BO_XA.user, TRUC_XA.user],
    started: findings[0]?.at, ended: new Date().toISOString(),
    inputRejects, routeMap, findings,
    consoleErrors: consoleErrors.slice(0, 80),
    pageErrors: pageErrors.slice(0, 80),
    netBad: dedupNet(netBad).slice(0, 80),
  };
  fs.writeFileSync(path.join(reportDir, 'monkey-ui.json'), JSON.stringify(out, null, 2), 'utf8');
  console.log('\n=== SUMMARY ===');
  console.log('routes', Object.keys(routeMap).length, '· findings', findings.length,
    '· consoleErr', consoleErrors.length, '· pageErrors', pageErrors.length,
    '· net>=400', dedupNet(netBad).length, '· inputRejects', inputRejects);
  for (const k of ['CRASH?', 'CONSOLE-CRASH', 'PAGEERROR', 'PAGE-ERR', 'BUG-L01', 'ENV-GATE-FAIL', 'RBAC-LEAK?', 'RBAC-OK', 'MOCK', 'MENU-MISS'])
    console.log('  ', k, findings.filter((f) => f.kind === k).length);
}

run().catch((e) => { console.error(e); try { dump(); } catch {} process.exit(2); });
