/**
 * Seed Đơn vị thứ hai và tài khoản phụ trên hệ iMeeting (Q-HKG-01, D-38).
 * Tên đơn vị: QA-AUTOTEST Đơn vị 2
 * User: dv2_user (QA_dv2)
 *
 *   node projects/HKG/seed-don-vi-thu-hai.js
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `seed-don-vi-thu-hai-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });

const ACC_PATH = path.join(__dirname, 'account.md');
let ACC_LINES = fs.readFileSync(ACC_PATH, 'utf8').split('\n');

function loadAlias(alias) {
  const line = ACC_LINES.find((l) => l.includes('`' + alias + '`'));
  if (!line) throw new Error('account.md thiếu alias ' + alias);
  const cells = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function login(page, acc) {
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[type=password]', acc.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(6000);
  return !/Account\/Login/.test(page.url());
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A' } };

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

  // 1. Kiểm tra danh sách OU hiện tại
  const ousRes = await api('GET', '/api/identity/organization-units/all');
  const items = (ousRes.json && ousRes.json.items) || [];
  report.existingOus = items.map(o => ({ id: o.id, displayName: o.displayName, code: o.code }));

  // Tìm xem đã có đơn vị thứ hai chưa
  let ou2 = items.find(o => o.displayName === 'QA-AUTOTEST Đơn vị 2');
  if (!ou2) {
    // Tìm parent id nếu có root OU hoặc tạo root
    // Lấy parentId của Phòng Công nghệ thông tin để cùng cấp
    const cntt = items.find(o => o.displayName && o.displayName.includes('Công nghệ thông tin'));
    const parentId = cntt ? cntt.parentId : null;

    const createOuRes = await api('POST', '/api/identity/organization-units', {
      displayName: 'QA-AUTOTEST Đơn vị 2',
      DisplayName: 'QA-AUTOTEST Đơn vị 2',
      parentId: parentId,
      ParentId: parentId,
      displayOrder: 1,
      DisplayOrder: 1,
    });
    report.createOu = { status: createOuRes.status, json: createOuRes.json, text: createOuRes.text };
    if (createOuRes.status < 300) {
      ou2 = createOuRes.json;
    } else {
      // Fallback: dùng đơn vị thứ hai sẵn có trên hệ thống
      const fallbackOu = items.find(o => o.displayName === 'Phòng Hành chính - Tổ chức') || items.find(o => o.displayName.includes('Sở Thông tin'));
      if (fallbackOu) {
        ou2 = fallbackOu;
        report.createOu.fallback = `Dùng đơn vị sẵn có: ${ou2.displayName} (${ou2.code})`;
      }
    }
  } else {
    report.createOu = { note: 'Đã tồn tại', id: ou2.id, displayName: ou2.displayName };
  }

  // 2. Kiểm tra/Tạo user cho Đơn vị thứ hai (đọc từ account.md qua loadAlias, tuân thủ D-04)
  const accDv2 = loadAlias('dv2_user');
  const userCheck = await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(accDv2.user));
  const userExists = userCheck.status === 200 && userCheck.json && userCheck.json.id;

  if (!userExists && ou2 && ou2.id) {
    const createUserRes = await api('POST', '/api/identity/users', {
      userName: accDv2.user,
      name: 'QA-AUTOTEST Đại diện Đơn vị 2',
      surname: '',
      email: accDv2.user.toLowerCase() + '@qa-autotest.local',
      password: accDv2.pass,
      isActive: true,
      lockoutEnabled: false,
      roleNames: ['Cán bộ'],
      organizationUnitIds: [ou2.id],
    });
    report.createUser = { status: createUserRes.status, json: createUserRes.json, text: createUserRes.text };
  } else if (userExists) {
    report.createUser = { note: 'User đã tồn tại', id: userCheck.json.id };
  }

  await ctx.close();

  // 3. Verify đăng nhập
  const c = await browser.newContext();
  const p = await c.newPage();
  report.loginDv2Ok = await login(p, accDv2).catch(() => false);
  report.landing = p.url().replace(BASE, '');
  await p.screenshot({ path: path.join(OUT, 'login-dv2_user.png') }).catch(() => null);
  await c.close();

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})();
