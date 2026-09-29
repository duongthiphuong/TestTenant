/**
 * Gắn tệp > 200MB vào form gửi kiến nghị (Web + MuMu). Không bấm Gửi hồ sơ.
 *   node projects/MTTQ/testcases/_probe-file-200mb.mjs
 */
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = Date.now();
const OUT = path.join(REPO, `projects/MTTQ/results/huong-dan-su-dung/2026-09-28-file200-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });

const FILE = path.join(OUT, 'QA-AUTOTEST-201MB.pdf');
const SIZE = 201 * 1024 * 1024;
{
  const fd = fs.openSync(FILE, 'w');
  const head = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');
  fs.writeSync(fd, head, 0, head.length, 0);
  fs.writeSync(fd, Buffer.from([0]), 0, 1, SIZE - 1);
  fs.closeSync(fd);
  console.log('file bytes', fs.statSync(FILE).size);
}

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const USER = `QA-AUTOTEST-f200-${STAMP}`;

const admin = new Client('f200');
if (!(await admin.login('admin', ADMIN_PASS)).ok) process.exit(1);
const created = await admin.json('POST', '/api/identity/users', {
  userName: USER,
  name: 'QA',
  surname: 'F200',
  email: `${USER}@qa.local`,
  password: QA_PASS,
  isActive: true,
  lockoutEnabled: false,
  extraProperties: { MustChangePassword: false },
  roleNames: [],
});
const uid = created.data?.id;
console.log('fixture', uid ? 'ok' : created.status);

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true })).newPage();
const notes = [];
try {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', USER);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', QA_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.goto(`${BASE}/gui-phan-anh`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(800);
  const input = page.locator('input[type="file"]').first();
  await input.waitFor({ state: 'attached', timeout: 15000 });
  const before = await page.locator('body').innerText();
  await input.setInputFiles(FILE);
  await page.waitForTimeout(1500);
  const after = await page.locator('body').innerText();
  const shot = path.join(OUT, 'web-after-201mb.png');
  await page.screenshot({ path: shot, fullPage: false });
  const near = (after.match(/.{0,80}QA-AUTOTEST-201MB.{0,80}/s) || [''])[0].replace(/\s+/g, ' ');
  notes.push({
    side: 'web',
    url: page.url(),
    fileNameShown: /QA-AUTOTEST-201MB/i.test(after),
    mentions200: /200\s*MB/i.test(after),
    formatReject: /định dạng|đính dạng|không hỗ trợ/i.test(after),
    sizeReject: /vượt|quá lớn|dung lượng|tối đa|200\s*MB/i.test(after),
    near,
    shot,
  });
  console.log('WEB', JSON.stringify(notes[0], null, 2));
} catch (e) {
  notes.push({ side: 'web', error: String(e.message || e) });
  console.error('WEB_ERR', e.message);
} finally {
  await browser.close().catch(() => {});
  if (uid) {
    const d = await admin.json('DELETE', `/api/identity/users/${uid}`);
    console.log('cleanup', d.status);
  }
}

const ADB = 'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe';
const SERIAL = '127.0.0.1:16384';
function adb(args, timeout = 120000) {
  return spawnSync(ADB, ['-s', SERIAL, ...args], { encoding: 'utf8', timeout, maxBuffer: 8 * 1024 * 1024 });
}
adb(['connect', SERIAL]);
const state = String(adb(['get-state']).stdout || '').trim();
console.log('mumu', state);
if (state === 'device') {
  console.log('push start');
  const push = adb(['push', FILE, '/sdcard/Download/QA-AUTOTEST-201MB.pdf'], 180000);
  console.log('push', push.status, (push.stderr || push.stdout || '').slice(0, 200));
  const ls = adb(['shell', 'ls', '-l', '/sdcard/Download/QA-AUTOTEST-201MB.pdf']);
  notes.push({ side: 'mumu-push', ls: String(ls.stdout || ls.stderr || '').trim() });
}

fs.writeFileSync(path.join(OUT, 'notes.json'), JSON.stringify({ base: BASE, size: SIZE, notes }, null, 2));
console.log('OUT', OUT);
