/**
 * Cổng dụng cụ đo và cổng môi trường cho lượt chạy tiếp hoàn thành phối hợp.
 *   node --use-system-ca projects/MTTQ/testcases/int-02/cong-moi-truong-hoan-thanh-phoi-hop-20261211.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const EXPECTED = 'https://ubmattran-caobang.ddns.net';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/hoso/${stamp.slice(0, 12)}-hoan-thanh-phoi-hop`);
fs.mkdirSync(OUT, { recursive: true });
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);

function is404Text(text) {
  const s = String(text || '');
  return /Đường dẫn không tồn tại hoặc đã bị di chuyển/i.test(s) || (/\b404\b/.test(s) && /không tồn tại/i.test(s));
}

function selfTest() {
  const checks = [];
  const ok = (name, pass) => checks.push({ name, pass: !!pass });
  ok('404 theo câu đã quan sát', is404Text('Đường dẫn không tồn tại hoặc đã bị di chuyển'));
  ok('trang thường không bị nhận là 404', !is404Text('Hồ sơ kiến nghị Đang xử lý Theo dõi'));
  ok('chuỗi rỗng không phải 404', !is404Text(''));
  ok('đúng hệ', BASE.replace(/\/+$/, '') === EXPECTED);
  ok('có mật khẩu quản trị', !!process.env.MTTQ_ADMIN_PASS);
  ok('có mật khẩu tài khoản QA', !!process.env.MTTQ_QA_PASS);
  const failed = checks.filter((c) => !c.pass);
  return { checks, failed: failed.length, total: checks.length };
}

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data };
}

const evidence = {
  baseDuKien: EXPECTED,
  baseThucTe: BASE,
  at: new Date().toISOString(),
  taiKhoan: ['admin', 'QA-AT-mttq-tinh', 'QA-AT-hdnd-tinh', 'QA-AT-ubnd-tinh', 'QA-AUTOTEST-ban-tinh', 'QA-AT-so-vanhoa'],
  steps: [],
  ketQua: 'KHONG_DAT',
};

const meter = selfTest();
evidence.selfTest = meter;
fs.writeFileSync(path.join(OUT, 'SELF-TEST.json'), JSON.stringify(meter, null, 2));
log(`self-test ${meter.total - meter.failed}/${meter.total}`);
if (meter.failed) {
  evidence.ketQua = 'SELF_TEST_FAILED';
  fs.writeFileSync(path.join(OUT, 'ENV-GATE.json'), JSON.stringify(evidence, null, 2));
  console.log(OUT);
  process.exit(2);
}

let browser;
try {
  if (BASE.replace(/\/+$/, '') !== EXPECTED) throw new Error(`sai hệ: ${BASE}`);
  evidence.steps.push({ buoc: 0, ten: 'đúng hệ', dat: true, chiTiet: BASE });

  const loginPage = await fetch(`${EXPECTED}/admin/Account/Login`, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  evidence.steps.push({ buoc: 1, ten: 'trang đăng nhập', dat: loginPage.status >= 200 && loginPage.status < 400, chiTiet: `HTTP ${loginPage.status}` });
  if (loginPage.status < 200 || loginPage.status >= 400) throw new Error(`trang đăng nhập HTTP ${loginPage.status}`);

  const admin = new Client('admin');
  const adminLogin = await admin.login(process.env.MTTQ_ADMIN_USER || 'admin', process.env.MTTQ_ADMIN_PASS);
  evidence.steps.push({ buoc: 2, ten: 'đăng nhập admin', dat: adminLogin.ok, chiTiet: adminLogin.ok ? 'ok' : adminLogin.reason });
  if (!adminLogin.ok) throw new Error('đăng nhập admin thất bại');

  const roles = [
    ['QA-AUTOTEST-ban-tinh', process.env.MTTQ_QA_PASS],
    ['QA-AT-mttq-tinh', process.env.MTTQ_QA_PASS],
    ['QA-AT-hdnd-tinh', process.env.MTTQ_QA_PASS],
    ['QA-AT-ubnd-tinh', process.env.MTTQ_QA_PASS],
    ['QA-AT-so-vanhoa', process.env.MTTQ_QA_PASS],
    ['QA-AT-so-xaydung', process.env.MTTQ_QA_PASS],
  ];
  for (const [user, pass] of roles) {
    const c = new Client(user);
    const lg = await c.login(user, pass);
    evidence.steps.push({ buoc: 2, ten: `đăng nhập ${user}`, dat: lg.ok, chiTiet: lg.ok ? 'ok' : lg.reason });
    if (!lg.ok) throw new Error(`đăng nhập ${user} thất bại: ${lg.reason || ''}`);
  }

  const ous = await api(admin, 'GET', '/api/identity/organization-units?MaxResultCount=1000');
  const users = await api(admin, 'GET', '/api/identity/users?MaxResultCount=1');
  evidence.steps.push({
    buoc: 3,
    ten: 'API cốt lõi',
    dat: ous.ok && users.ok,
    chiTiet: `organization-units HTTP ${ous.status}, users HTTP ${users.status}, số đơn vị ${ous.data?.items?.length ?? 0}`,
  });
  if (!ous.ok || !users.ok) throw new Error('API cốt lõi không gọi được');

  const t0 = Date.now();
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  await page.goto(`${EXPECTED}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"], #LoginInput_UserNameOrEmailAddress', 'admin');
  await page.fill('input[name="LoginInput.Password"], #LoginInput_Password', process.env.MTTQ_ADMIN_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type=submit]'),
  ]);
  await page.goto(`${EXPECTED}/admin/Petitions`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const body = await page.locator('body').innerText();
  const shot = path.join(OUT, 'canary-admin-petitions.png');
  await page.screenshot({ path: shot, fullPage: true });
  const elapsed = Date.now() - t0;
  const canaryOk = elapsed <= 120000 && /Petitions/i.test(page.url()) && !/Account\/Login/i.test(page.url()) && !is404Text(body);
  evidence.steps.push({
    buoc: 4,
    ten: 'canary open_admin_page',
    dat: canaryOk,
    chiTiet: `url=${page.url().replace(EXPECTED, '')} ms=${elapsed} 404=${is404Text(body)}`,
    anh: 'canary-admin-petitions.png',
  });
  if (!canaryOk) throw new Error('canary không đạt');
  evidence.ketQua = 'DAT';
  evidence.out = OUT;
  log('cổng môi trường ĐẠT');
} catch (e) {
  evidence.ketQua = 'KHONG_DAT';
  evidence.loi = e.message;
  log('cổng môi trường KHÔNG ĐẠT: ' + e.message);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close().catch(() => {});
  fs.writeFileSync(path.join(OUT, 'ENV-GATE.json'), JSON.stringify(evidence, null, 2));
  fs.writeFileSync(path.join(repo, 'projects/MTTQ/results/hoso/_latest-hoan-thanh-phoi-hop.txt'), OUT);
  console.log(OUT);
}
