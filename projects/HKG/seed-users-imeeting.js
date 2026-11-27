/**
 * Seed user test trên hệ iMeeting. Username/mật khẩu lấy NGUYÊN từ account.md (không sinh secret mới).
 * Email giả `<username>@qa-autotest.local`. Idempotent: user đã tồn tại → bỏ qua. Log chỉ in alias (D-04).
 *
 *   node projects/HKG/seed-users-imeeting.js           # tạo + verify đăng nhập
 *   node projects/HKG/seed-users-imeeting.js --purge   # xoá các user trong USERS (cờ dọn fixture — D-01). Không đụng admin_A.
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://imeeting.ddns.net';
const PURGE_UNIT = process.argv.includes('--purge-unit');
const PURGE = process.argv.includes('--purge') || PURGE_UNIT;
const OU_CODE = '00003.00001.00003'; // Phòng Công nghệ thông tin (cây đơn vị demo)
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `seed-users-imeeting-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });

// alias → tên hiển thị + role hệ thống (role là ánh xạ QA chọn, ghi ở decisions.md)
const USERS = [
  { alias: 'chu_tri', name: 'QA-AUTOTEST Chủ trì', roles: ['Lãnh đạo'] },
  { alias: 'thu_ky', name: 'QA-AUTOTEST Thư ký', roles: ['Cán bộ'] },
  { alias: 'quan_tri', name: 'QA-AUTOTEST Quản trị phiên', roles: ['Quản trị phiên họp'] },
  { alias: 'nguoi_duyet_tl', name: 'QA-AUTOTEST Người duyệt TL', roles: ['Cán bộ'] },
  { alias: 'nguoi_chuan_bi_tl', name: 'QA-AUTOTEST Chuẩn bị TL', roles: ['Cán bộ'] },
  { alias: 'ho_tro', name: 'QA-AUTOTEST Hỗ trợ', roles: ['Cán bộ'] },
  { alias: 'thanh_vien', name: 'QA-AUTOTEST Thành viên', roles: ['Cán bộ'] },
  { alias: 'khach_moi', name: 'QA-AUTOTEST Khách mời', roles: ['Cán bộ'], noOu: true },
  { alias: 'quan_ly', name: 'QA-AUTOTEST Quản lý lịch', roles: ['Quản lý lịch của đơn vị'] },
  { alias: 'nguoi_uy_quyen', name: 'QA-AUTOTEST Người được ủy quyền', roles: ['Cán bộ'] },
];

const ACC_LINES = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
function loadAlias(alias) {
  const line = ACC_LINES.find((l) => l.includes('`' + alias + '`'));
  if (!line) throw new Error('account.md thiếu alias ' + alias);
  const cells = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function login(page, acc) {
  await page.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('input[name="LoginInput.UserNameOrEmailAddress"]').waitFor({ state: 'visible', timeout: 45000 });
  const switchTenant = page.locator('#AbpTenantSwitchLink');
  if (await switchTenant.count()) {
    await switchTenant.click();
    await page.locator('#Input_Name').fill('imeeting');
    await page.locator('.modal').filter({ has: page.locator('#Input_Name') }).getByRole('button', { name: 'Lưu' }).click();
    await page.locator('#Input_Name').waitFor({ state: 'hidden' });
    await page.waitForLoadState('networkidle').catch(() => null);
  }
  const userInp = page.locator('input[name="LoginInput.UserNameOrEmailAddress"]');
  await userInp.click({ force: true });
  await userInp.evaluate((el) => el.removeAttribute('readonly'));
  await userInp.fill(acc.user);
  const passInp = page.locator('input[type=password]');
  await passInp.click({ force: true });
  await passInp.evaluate((el) => el.removeAttribute('readonly'));
  await passInp.fill(acc.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForURL((u) => u.origin === BASE && /^\/admin(?:\/|$)/.test(u.pathname), { timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(1500);
  return new URL(page.url()).origin === BASE && /\/admin(?:\/|$)/.test(new URL(page.url()).pathname);
}

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A', mode: PURGE ? 'purge' : 'seed' }, users: [] };

  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  let bearer = null;
  page.on('request', (r) => {
    const h = r.headers()['authorization'];
    if (h && r.url().includes('/api/')) bearer = h;
  });
  if (!(await login(page, loadAlias('admin_A')))) throw new Error('admin_A không đăng nhập được');
  await page.waitForTimeout(1500);
  if (!bearer) throw new Error('Không bắt được token API của admin_A');

  const api = (method, url, body) =>
    page.evaluate(
      async ({ method, url, body, bearer }) => {
        const r = await fetch(url, {
          method,
          headers: { Authorization: bearer, 'Content-Type': 'application/json' },
          body: body ? JSON.stringify(body) : undefined,
        });
        const t = await r.text();
        let j = null;
        try { j = JSON.parse(t); } catch (_) {}
        return { status: r.status, json: j, text: j ? null : t.slice(0, 300) };
      },
      { method, url, body, bearer }
    );

  const ous = await api('GET', '/api/identity/organization-units/all');
  if (ous.status !== 200) throw new Error('Không đọc được cây đơn vị');
  let ou = ((ous.json && ous.json.items) || []).find((o) => o.displayName === 'QA-AUTOTEST Đơn vị test HKG') || ((ous.json && ous.json.items) || []).find((o) => o.code === OU_CODE);
  if (!PURGE && !ou && ((ous.json && ous.json.items) || []).length === 0) {
    const created = await api('POST', '/api/identity/organization-units', { displayName: 'QA-AUTOTEST Đơn vị test HKG', parentId: null, extraProperties: { DisplayOrder: 1 } });
    if (created.status >= 300) throw new Error('Tạo đơn vị fixture thất bại: HTTP ' + created.status);
    const check = await api('GET', '/api/identity/organization-units/all');
    ou = ((check.json && check.json.items) || []).find(o => o.displayName === 'QA-AUTOTEST Đơn vị test HKG');
    report.organizationFixture = { name: 'QA-AUTOTEST Đơn vị test HKG', verified: !!ou, createStatus: created.status };
  }
  if (!PURGE && !ou) throw new Error('Không thấy đơn vị code ' + OU_CODE);

  for (const u of USERS) {
    const acc = loadAlias(u.alias);
    const found = await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(acc.user));
    const exists = found.status === 200 && found.json && found.json.id;
    const row = { alias: u.alias, existedBefore: !!exists };

    if (PURGE) {
      if (exists) {
        const d = await api('DELETE', '/api/identity/users/' + found.json.id);
        row.deleteStatus = d.status;
        const again = await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(acc.user));
        row.verifiedGone = !(again.status === 200 && again.json && again.json.id); // D-02
      } else row.verifiedGone = true;
      report.users.push(row);
      continue;
    }

    if (!exists) {
      const c = await api('POST', '/api/identity/users', {
        userName: acc.user,
        name: u.name,
        surname: '',
        email: acc.user.toLowerCase() + '@qa-autotest.local',
        password: acc.pass,
        isActive: true,
        lockoutEnabled: false,
        roleNames: u.roles,
        organizationUnitIds: u.noOu ? [] : [ou.id],
      });
      row.createStatus = c.status;
      if (c.status >= 300) row.createError = (c.json && c.json.error && c.json.error.message) || c.text;
    }
    const checkUser = await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(acc.user));
    row.verifiedExists = checkUser.status === 200 && !!checkUser.json?.id;
    if (row.verifiedExists) {
      const rr = await api('GET', '/api/identity/users/' + checkUser.json.id + '/roles');
      row.rolesVerified = rr.status === 200 && u.roles.every(n => (rr.json?.items || []).some(r => r.name === n));
    }
    report.users.push(row);
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  }
  if (PURGE_UNIT && ou?.displayName === 'QA-AUTOTEST Đơn vị test HKG') {
    if (!report.users.every(x => x.verifiedGone)) throw new Error('Chưa dọn hết tài khoản, không xóa đơn vị');
    const d = await api('DELETE', '/api/identity/organization-units/' + ou.id);
    const check = await api('GET', '/api/identity/organization-units/all');
    report.organizationCleanup = { status: d.status, verifiedGone: check.status === 200 && !(check.json?.items || []).some(x => x.id === ou.id) };
    if (!report.organizationCleanup.verifiedGone) throw new Error('CLEANUP_FAILED: đơn vị fixture');
  }
  await ctx.close();

  // Verify: đăng nhập thật từng user (E-03 — có bằng chứng mới ghi OK)
  if (!PURGE) {
    for (const row of report.users) {
      const c = await browser.newContext();
      const p = await c.newPage();
      row.loginOk = await login(p, loadAlias(row.alias)).catch(() => false);
      row.landing = p.url().replace(BASE, '');
      await p.screenshot({ path: path.join(OUT, `login-${row.alias}.png`) }).catch(() => null);
      await c.close();
    }
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(String(e).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g, '<email>'));
  process.exit(1);
});
