/**
 * Probe UI «Đổi mật khẩu» — Account/Manage + ChangePassword (dân + cán bộ).
 * Chỉ đọc/quan sát form; không đổi mật khẩu thật trừ khi user yêu cầu.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/doi-mat-khau/2026-09-25-probe');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const report = {
  fingerprint: {
    at: new Date().toISOString(),
    base: BASE,
    accounts: ['QA-AUTOTEST-dan-A', 'QA-AT-mttq-xa-a'],
  },
  sessions: {},
};

async function loginPw(page, user, pass) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(800);
}

async function dump(page, name) {
  await page.screenshot({ path: path.join(EV, `${name}.png`), fullPage: true }).catch(() => {});
  const text = await page.locator('body').innerText().catch(() => '');
  fs.writeFileSync(path.join(EV, `${name}.txt`), text.slice(0, 15000));
  const inputs = await page.locator('input, select, textarea, button').evaluateAll((els) =>
    els
      .map((e) => ({
        tag: e.tagName,
        type: e.type || '',
        name: e.name || '',
        id: e.id || '',
        placeholder: e.placeholder || '',
        label: (e.labels && e.labels[0] && e.labels[0].innerText) || '',
        text: (e.innerText || e.value || '').trim().slice(0, 80),
        required: !!e.required,
        minLength: e.minLength > 0 ? e.minLength : null,
        maxLength: e.maxLength > 0 && e.maxLength < 524288 ? e.maxLength : null,
        pattern: e.pattern || '',
        aria: e.getAttribute('aria-label') || '',
      }))
      .filter((x) => x.name || x.id || x.text || x.placeholder)
      .slice(0, 80),
  );
  const links = await page.locator('a').evaluateAll((els) =>
    els
      .map((e) => ({ text: (e.innerText || '').trim(), href: e.getAttribute('href') || '' }))
      .filter((x) => /mật khẩu|password|manage|account|đổi/i.test(x.text + x.href))
      .slice(0, 30),
  );
  const hints = await page.locator('.text-muted, .form-text, .help-block, .field-validation-valid, .field-validation-error, [class*="hint"], [class*="Hint"], small, .password-requirements, .validation-summary-errors').evaluateAll((els) =>
    els.map((e) => (e.innerText || '').trim()).filter(Boolean).slice(0, 40),
  ).catch(() => []);
  return {
    url: page.url(),
    title: await page.title(),
    textHead: text.slice(0, 3500),
    inputs,
    links,
    hints,
    hasChangePwText: /đổi mật khẩu|change password|current password|mật khẩu hiện tại|mật khẩu mới/i.test(text),
  };
}

async function probeUser(alias, user) {
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await ctx.newPage();
  const session = { alias, user, steps: {} };

  await loginPw(page, user, QA_PASS);
  session.steps.afterLogin = { url: page.url(), head: (await page.locator('body').innerText().catch(() => '')).slice(0, 400) };

  const paths = [
    '/Account/Manage',
    '/admin/Account/Manage',
    '/Account/Manage/ChangePassword',
    '/admin/Account/Manage/ChangePassword',
    '/Account/ChangePassword',
    '/admin/Account/ChangePassword',
  ];

  for (const p of paths) {
    await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(700);
    const key = `goto:${p.replace(/\W+/g, '_')}`;
    session.steps[key] = await dump(page, `${alias}${key}`);
  }

  // Click tab/link «Đổi mật khẩu» if present on Manage
  await page.goto(`${BASE}/Account/Manage`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(600);
  const tab = page.getByRole('link', { name: /đổi mật khẩu/i }).or(page.getByText(/đổi mật khẩu/i)).first();
  if (await tab.count()) {
    await tab.click().catch(() => {});
    await page.waitForTimeout(900);
    session.steps.clickTabDoiMk = await dump(page, `${alias}-click-doi-mk`);
  } else {
    session.steps.clickTabDoiMk = { found: false };
  }

  // Soft validation probe: open form, leave empty / mismatch — do NOT submit success change
  if (session.steps.clickTabDoiMk?.hasChangePwText || session.steps['goto:_admin_Account_Manage_ChangePassword']?.hasChangePwText) {
    const current = page.locator('input[type=password]').nth(0);
    const neu = page.locator('input[type=password]').nth(1);
    const confirm = page.locator('input[type=password]').nth(2);
    const n = await page.locator('input[type=password]').count();
    session.passwordFieldCount = n;
    if (n >= 3) {
      await current.fill('SaiCu@1').catch(() => {});
      await neu.fill('QA-AUTOTEST-Moi#2026').catch(() => {});
      await confirm.fill('QA-AUTOTEST-Khac#2026').catch(() => {});
      const submit = page.locator('button[type=submit], input[type=submit]').first();
      await submit.click().catch(() => {});
      await page.waitForTimeout(1200);
      session.steps.softMismatch = await dump(page, `${alias}-soft-mismatch`);
      // clear — never leave half-state; we used wrong current so should fail
    }
    // empty submit
    await page.goto(page.url(), { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.waitForTimeout(500);
    const submit2 = page.locator('button[type=submit], input[type=submit]').first();
    await submit2.click().catch(() => {});
    await page.waitForTimeout(800);
    session.steps.softEmpty = await dump(page, `${alias}-soft-empty`);
  }

  report.sessions[alias] = session;
  await ctx.close();
}

const browser = await chromium.launch({ headless: true });
try {
  await probeUser('dan', 'QA-AUTOTEST-dan-A');
  await probeUser('canbo', 'QA-AT-mttq-xa-a');
} finally {
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'PROBE.json'), JSON.stringify(report, null, 2));
const md = [
  '# Probe Đổi mật khẩu — 2026-09-25',
  '',
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${report.fingerprint.at} |`,
  `| TK | dan_A · mttq_xa (alias) |`,
  '',
  '## Dân (`QA-AUTOTEST-dan-A`)',
  '```json',
  JSON.stringify(
    {
      afterLogin: report.sessions.dan?.steps?.afterLogin,
      manage: report.sessions.dan?.steps?.['goto:_Account_Manage']?.url,
      changePw: report.sessions.dan?.steps?.['goto:_admin_Account_Manage_ChangePassword'] || report.sessions.dan?.steps?.clickTabDoiMk,
      passwordFieldCount: report.sessions.dan?.passwordFieldCount,
      softMismatchHead: report.sessions.dan?.steps?.softMismatch?.textHead?.slice(0, 800),
      softEmptyHead: report.sessions.dan?.steps?.softEmpty?.textHead?.slice(0, 800),
      hints: report.sessions.dan?.steps?.clickTabDoiMk?.hints || report.sessions.dan?.steps?.['goto:_admin_Account_Manage_ChangePassword']?.hints,
      inputs: report.sessions.dan?.steps?.clickTabDoiMk?.inputs || report.sessions.dan?.steps?.['goto:_admin_Account_Manage_ChangePassword']?.inputs,
    },
    null,
    2,
  ),
  '```',
  '',
  '## Cán bộ (`QA-AT-mttq-xa-a`)',
  '```json',
  JSON.stringify(
    {
      afterLogin: report.sessions.canbo?.steps?.afterLogin,
      changePw: report.sessions.canbo?.steps?.['goto:_admin_Account_Manage_ChangePassword'] || report.sessions.canbo?.steps?.clickTabDoiMk,
      passwordFieldCount: report.sessions.canbo?.passwordFieldCount,
      softMismatchHead: report.sessions.canbo?.steps?.softMismatch?.textHead?.slice(0, 800),
      softEmptyHead: report.sessions.canbo?.steps?.softEmpty?.textHead?.slice(0, 800),
      hints: report.sessions.canbo?.steps?.clickTabDoiMk?.hints || report.sessions.canbo?.steps?.['goto:_admin_Account_Manage_ChangePassword']?.hints,
      inputs: report.sessions.canbo?.steps?.clickTabDoiMk?.inputs || report.sessions.canbo?.steps?.['goto:_admin_Account_Manage_ChangePassword']?.inputs,
    },
    null,
    2,
  ),
  '```',
].join('\n');
fs.writeFileSync(path.join(OUT, 'PROBE.md'), md);
console.log('Wrote', path.join(OUT, 'PROBE.md'));
