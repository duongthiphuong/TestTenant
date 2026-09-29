/**
 * Đo luồng cổng dân theo rule trang /huong-dan (không submit hồ sơ — captcha).
 *   node projects/MTTQ/testcases/_run-huong-dan.mjs
 */
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = Date.now();
const RUN = `2026-09-28-run-${STAMP}`;
const OUT = path.join(REPO, `projects/MTTQ/results/huong-dan-su-dung/${RUN}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
if (!ADMIN_PASS || !QA_PASS) {
  console.error('Thiếu account.md');
  process.exit(1);
}

const DAN_USER = `QA-AUTOTEST-hd-${STAMP}`;
const cases = {};
function set(id, status, note, evidence = []) {
  cases[id] = { status, note: String(note).slice(0, 500), evidence, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${String(note).slice(0, 180)}`);
}

{
  const st = spawnSync(process.execPath, [path.join(REPO, 'shared/measurement-integrity/selftest.js')], {
    encoding: 'utf8',
    cwd: REPO,
  });
  fs.writeFileSync(path.join(OUT, 'selftest.txt'), (st.stdout || '') + (st.stderr || ''));
  if (st.status !== 0) {
    console.error('E-01a FAIL');
    process.exit(1);
  }
  console.log('E-01a OK', BASE);
}

const admin = new Client('hd-run');
if (!(await admin.login('admin', ADMIN_PASS)).ok) {
  console.error('admin login fail');
  process.exit(1);
}
const created = await admin.json('POST', '/api/identity/users', {
  userName: DAN_USER,
  name: 'QA',
  surname: 'HD',
  email: `${DAN_USER}@qa.local`,
  password: QA_PASS,
  isActive: true,
  lockoutEnabled: false,
  phoneNumber: `09${String(STAMP).slice(-8)}`,
  extraProperties: { MustChangePassword: false },
  roleNames: [],
});
const danId = created.data?.id || null;
console.log('fixture', danId ? 'ok' : created.status);

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
const page = await ctx.newPage();

async function shot(name) {
  const rel = `evidence/${name}.png`;
  await page.screenshot({ path: path.join(OUT, rel), fullPage: true }).catch(() => {});
  return rel;
}

try {
  await page.goto(`${BASE}/huong-dan`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  const html = await page.content();
  const guide = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, '\n');
  fs.writeFileSync(path.join(EV, 'guide.txt'), guide);
  const need = ['5 tệp', '200MB', 'Đã có kết quả', 'Không bắt buộc để gửi', 'Tôi muốn gửi ẩn danh'];
  const miss = need.filter((s) => !guide.toLowerCase().includes(s.toLowerCase()));
  set(
    'HD_01',
    miss.length ? 'FAIL' : 'PASS',
    miss.length ? `Thiếu đoạn: ${miss.join(' | ')}` : 'Trang /huong-dan đủ các rule đã ghi NOTES',
    [await shot('HD_01')],
  );

  await page.context().clearCookies();
  await page.goto(`${BASE}/gui-phan-anh`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(800);
  const guestUrl = page.url();
  const guestText = await page.locator('body').innerText();
  const banner = /cần đăng ký tài khoản để gửi|Đăng nhập để gửi kiến nghị/i.test(guestText);
  const guestHasForm = /Gửi phản ánh, kiến nghị/i.test(guestText) && /Nội dung phản ánh/i.test(guestText);
  let submitNote = 'chưa bấm gửi';
  const sendBtn = page.getByRole('button', { name: /Gửi phản ánh, kiến nghị/i }).first();
  if (await sendBtn.count()) {
    await sendBtn.click();
    await page.waitForTimeout(1200);
    const after = await page.locator('body').innerText();
    const wentLogin = /Account\/Login/i.test(page.url());
    const modal = /Cần tài khoản để gửi kiến nghị/i.test(after);
    submitNote = `afterClick loginRedirect=${wentLogin} modalCanTK=${modal}`;
    fs.writeFileSync(path.join(EV, 'guest-submit.txt'), after.slice(0, 2500));
  }
  set(
    'HD_02',
    banner && /modalCanTK=true/.test(submitNote) ? 'PASS' : 'FAIL',
    `bannerYeuCauTK=${banner} formVanHien=${guestHasForm} · ${submitNote}`,
    [await shot('HD_02')],
  );

  await page.goto(`${BASE}/tra-cuu`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(600);
  const lookupText = await page.locator('body').innerText();
  const lookupOpen = /Tra cứu/i.test(lookupText) && !/Account\/Login/i.test(page.url());
  set('HD_03', lookupOpen ? 'PASS' : 'FAIL', `url=${page.url()} open=${lookupOpen}`, [await shot('HD_03')]);

  const box = page.locator('input[type="text"], input:not([type])').first();
  if (await box.count()) {
    await box.fill('QA-AUTOTEST-KHONG-TON-TAI');
    const btn = page.getByRole('button', { name: /tra cứu/i }).first();
    if (await btn.count()) await btn.click();
    await page.waitForTimeout(1500);
  }
  const afterLookup = await page.locator('body').innerText();
  const serverErr = /500|stack trace|exception/i.test(afterLookup);
  set(
    'HD_04',
    !serverErr ? 'PASS' : 'FAIL',
    `guest tra cứu mã không tồn tại · err=${serverErr} · head=${afterLookup.replace(/\s+/g, ' ').slice(0, 160)}`,
    [await shot('HD_04')],
  );

  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', DAN_USER);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', QA_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.goto(`${BASE}/gui-phan-anh`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1000);
  const formText = await page.locator('body').innerText();
  const controls = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('input, textarea, select, button')].slice(0, 80).map((el) => ({
      tag: el.tagName,
      type: el.getAttribute('type'),
      name: el.getAttribute('name'),
      id: el.id,
      required: el.required,
      accept: el.getAttribute('accept'),
      multiple: el.multiple || el.hasAttribute('multiple'),
      text: (el.innerText || el.getAttribute('aria-label') || '').slice(0, 60),
    }));
    return rows;
  });
  fs.writeFileSync(path.join(EV, 'form-controls.json'), JSON.stringify(controls, null, 2));
  const hasAnon = /Tôi muốn gửi ẩn danh/i.test(formText);
  const hasCaptcha = /mã xác minh|captcha/i.test(formText);
  const hasCap = /Cấp tỉnh|Cấp xã/i.test(formText);
  const hasSend = /Gửi phản ánh, kiến nghị/i.test(formText);
  const phone = controls.find((c) => /phone|dien-thoai|sdt/i.test(`${c.name} ${c.id}`));
  const email = controls.find((c) => /email/i.test(`${c.name} ${c.id} ${c.type}`));
  const file = controls.find((c) => c.type === 'file');
  const limitInUi = (formText.match(/.{0,40}(200\s?MB|5 tệp|tối đa).{0,40}/gi) || []).slice(0, 6);
  const phoneRequired = phone ? phone.required : null;
  const emailRequired = email ? email.required : null;
  set(
    'HD_05',
    hasAnon && hasCaptcha && hasCap && hasSend ? 'PASS' : 'FAIL',
    `anon=${hasAnon} captcha=${hasCaptcha} cap=${hasCap} send=${hasSend} url=${page.url()}`,
    [await shot('HD_05')],
  );
  set(
    'HD_06',
    phoneRequired === false && emailRequired === false ? 'PASS' : phone || email ? 'FAIL' : 'BLOCKED',
    `phoneRequired=${phoneRequired} emailRequired=${emailRequired} phone=${phone?.name || phone?.id || 'none'} email=${email?.name || email?.id || 'none'}`,
    [await shot('HD_06')],
  );
  const mentions5 = /5\s*tệp|tối đa\s*5/i.test(formText);
  const mentions200 = /200\s*MB/i.test(formText);
  set(
    'HD_07',
    mentions5 && mentions200 ? 'PASS' : 'FAIL',
    `form ghi 5 tệp=${mentions5} 200MB=${mentions200} accept=${file?.accept || 'none'} multiple=${file?.multiple} snippets=${JSON.stringify(limitInUi)}`,
    [await shot('HD_07')],
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}/gui-phan-anh`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  const mobileText = await page.locator('body').innerText();
  set(
    'HD_08',
    /Gửi phản ánh|Đăng nhập/i.test(mobileText) ? 'PASS' : 'FAIL',
    `viewport 390 · url=${page.url()} hasForm=${/Gửi phản ánh/i.test(mobileText)}`,
    [await shot('HD_08')],
  );
} catch (err) {
  set('BATCH', 'FAIL', String(err?.message || err));
} finally {
  await browser.close().catch(() => {});
  if (danId) {
    const d = await admin.json('DELETE', `/api/identity/users/${danId}`);
    const again = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(DAN_USER)}&MaxResultCount=5`);
    const still = (again.data?.items || []).some((u) => u.userName === DAN_USER);
    fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify({ user: DAN_USER, status: d.status, still }, null, 2));
    console.log('cleanup', d.status, 'still', still);
  }
}

const summary = { PASS: 0, FAIL: 0, BLOCKED: 0 };
for (const c of Object.values(cases)) summary[c.status] = (summary[c.status] || 0) + 1;
const report = {
  fingerprint: { at: new Date().toISOString(), base: BASE, account: DAN_USER },
  summary,
  cases,
};
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(report, null, 2));
const md = [
  '# REPORT — Hướng dẫn sử dụng (luồng cổng dân)',
  '',
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${report.fingerprint.at} |`,
  `| Tài khoản | \`${DAN_USER}\` (đã xoá nếu cleanup ok) |`,
  `| Nguồn rule | \`/huong-dan\` · \`NOTES.md\` |`,
  `| Tóm tắt | PASS ${summary.PASS} · FAIL ${summary.FAIL} · BLOCKED ${summary.BLOCKED || 0} |`,
  '',
  '| ID | Status | Ghi chú |',
  '|---|---|---|',
  ...Object.entries(cases).map(([id, c]) => `| ${id} | **${c.status}** | ${c.note.replace(/\|/g, '/').replace(/\n/g, ' ')} |`),
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
console.log('Wrote', path.join(OUT, 'REPORT.md'), summary);
