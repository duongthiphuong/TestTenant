/**
 * Đo v3b: trên HS quá hạn đã biết — xác nhận UI datepicker + giao không kèm hạn.
 * HS: KN-20260822-DEAD5437 (hạn xử lý 31/08/2026)
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/phoi-hop-gia-han-qua-han/2026-09-23');
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, extractToken, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const HS_ID = '3a23399a-84d3-a104-846f-6aa5d8c42d51';
const HS_URL = `${BASE}/Petitions/Detail/${HS_ID}`;
const TODAY = new Date().toISOString().slice(0, 10);
const TOMORROW = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
const MARK = `QA-AUTOTEST gia-han-v3b ${Date.now()}`;

const prev = JSON.parse(fs.readFileSync(path.join(OUT, 'RESULT.json'), 'utf8'));
const result = {
  ...prev,
  time: new Date().toISOString(),
  phase: 'v3b-ui-confirm',
  today: TODAY,
  tomorrow: TOMORROW,
};

async function login(page) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', ADMIN_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(800);
}

async function openForm(page) {
  await page.goto(HS_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(600);
  await page.locator('button, a').filter({ hasText: /Giao đơn vị phối hợp/i }).first().click();
  await page.waitForTimeout(900);
}

async function pickOu(page) {
  await page.locator('.e-ddl .e-input-group, .e-control-wrapper.e-ddl').first().click({ force: true }).catch(() => {});
  await page.waitForTimeout(400);
  const filterBox = page.locator('.e-ddl.e-popup input, .e-filter-parent input, .e-input-filter').first();
  if (await filterBox.count()) {
    await filterBox.fill('Công Thương');
    await page.waitForTimeout(700);
  }
  const opt = page.locator('.e-popup li, .e-list-item, li[role="option"]').filter({ hasText: /Sở Công Thương/i }).first();
  if (await opt.count()) await opt.click();
  await page.waitForTimeout(400);
}

async function fillWork(page, text) {
  await page.evaluate((m) => {
    const ta = document.querySelector('.modal textarea, .e-dlg textarea, textarea');
    if (ta) {
      ta.value = m;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, text);
}

function readCoord(text) {
  const i = text.indexOf('Đơn vị phối hợp trong bước này');
  const seg = i < 0 ? '' : text.slice(i, i + 700).replace(/\s+/g, ' ');
  return {
    seg,
    hasOu: /Sở Công Thương/i.test(seg),
    hasMark: /QA-AUTOTEST gia-han-v3b/i.test(seg),
    due: ((seg.match(/Hạn\s+(\d{1,2}\/\d{1,2}\/\d{4})/) || [])[1]) || null,
  };
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await login(page);
await openForm(page);
await page.screenshot({ path: path.join(EVID, '20-form-help.png'), fullPage: true });

const help = await page.evaluate(() => {
  const modal = document.querySelector('.modal.show, .modal, .e-dlg-content, [role="dialog"]') || document.body;
  const t = modal.innerText || '';
  const line = (t.match(/Hạn phối hợp[\s\S]{0,120}/) || [''])[0].replace(/\s+/g, ' ').trim();
  // DatePicker min/max via EJ
  let ej = {};
  try {
    const el = document.querySelector('#CoordinatorDueAt');
    if (el && window.ej?.base?.getComponent) {
      const inst = window.ej.base.getComponent(el, 'datepicker');
      if (inst) {
        ej = {
          min: inst.min ? new Date(inst.min).toISOString().slice(0, 10) : null,
          max: inst.max ? new Date(inst.max).toISOString().slice(0, 10) : null,
          value: inst.value ? new Date(inst.value).toISOString().slice(0, 10) : null,
          enabled: inst.enabled,
        };
      }
    }
  } catch (e) {
    ej.error = String(e);
  }
  return { line, ej, hanXuLyOnPage: (document.body.innerText.match(/Hạn xử lý\s*([^\n]+)/) || [])[1] };
});
result.help = help;
console.log('HELP', help);

// Mở calendar — xem ngày mai có bị disable không
await page.locator('.e-date-icon, .e-input-group-icon.e-date-icon, .e-datepicker .e-input-group-icon').first().click({ force: true }).catch(async () => {
  await page.locator('label').filter({ hasText: /Hạn phối hợp/i }).click().catch(() => {});
});
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(EVID, '21-datepicker.png'), fullPage: true });

const cal = await page.evaluate((tomorrowIso) => {
  const popup = document.querySelector('.e-datepicker.e-popup-open, .e-calendar, .e-datepicker-container');
  const days = [...document.querySelectorAll('.e-calendar span.e-day, .e-cell')].map((el) => ({
    text: (el.innerText || '').trim(),
    title: el.getAttribute('title') || el.getAttribute('aria-label') || '',
    disabled: el.classList.contains('e-disabled') || el.getAttribute('aria-disabled') === 'true' || el.classList.contains('e-other-month'),
    classes: el.className,
  })).filter((d) => d.text && /^\d+$/.test(d.text)).slice(0, 40);
  const [y, m, d] = tomorrowIso.split('-');
  const tomorrowDay = String(Number(d));
  const tomorrowCells = days.filter((x) => x.text === tomorrowDay);
  return {
    hasPopup: !!popup || days.length > 0,
    daysSample: days.slice(0, 15),
    tomorrowCells,
    allDisabled: days.length > 0 && days.every((x) => x.disabled),
    enabledCount: days.filter((x) => !x.disabled).length,
  };
}, TOMORROW);
result.calendar = cal;
console.log('CAL', JSON.stringify(cal));

// Thử 1: giao KHÔNG kèm hạn
await page.keyboard.press('Escape').catch(() => {});
await page.waitForTimeout(300);
await openForm(page);
await pickOu(page);
await fillWork(page, `${MARK} no-due`);
// clear due
await page.evaluate(() => {
  const el = document.querySelector('#CoordinatorDueAt');
  if (el) el.value = '';
  const vis = document.querySelector('.e-datepicker input, .e-date-wrapper input');
  if (vis) vis.value = '';
});
await page.screenshot({ path: path.join(EVID, '22-before-nodue.png'), fullPage: true });
await page.getByRole('button', { name: /^Giao phối hợp$/i }).click();
await page.waitForTimeout(2000);
await page.screenshot({ path: path.join(EVID, '23-after-nodue.png'), fullPage: true });
let after = readCoord(await page.locator('body').innerText());
result.assignNoDue = after;
console.log('NO-DUE', after);

// Cleanup nếu giao được
async function cleanupOu(page) {
  const clicked = await page.evaluate(() => {
    const buttons = [...document.querySelectorAll('button, a')].filter((el) => /^Xóa$/i.test((el.innerText || '').trim()));
    for (const btn of buttons) {
      const wrap = btn.closest('tr, li, .card, .row, div') || btn.parentElement;
      if (wrap && /Sở Công Thương|QA-AUTOTEST gia-han-v3b/i.test(wrap.innerText || '')) {
        btn.click();
        return true;
      }
    }
    return false;
  });
  if (clicked) {
    await page.waitForTimeout(500);
    const conf = page.getByRole('button', { name: /Đồng ý|Xác nhận|Xóa|OK/i }).first();
    if (await conf.count()) await conf.click().catch(() => {});
    await page.waitForTimeout(800);
  }
}
if (after.hasOu || after.hasMark) await cleanupOu(page);

// Thử 2: giao kèm hạn = ngày mai (UI)
await openForm(page);
await pickOu(page);
await fillWork(page, `${MARK} tomorrow`);
await page.evaluate((iso) => {
  const [y, m, d] = iso.split('-');
  const vn = `${d}/${m}/${y}`;
  const el = document.querySelector('#CoordinatorDueAt');
  if (el) {
    el.value = iso;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const vis = document.querySelector('.e-datepicker input, .e-date-wrapper input');
  if (vis) {
    vis.value = vn;
    vis.dispatchEvent(new Event('input', { bubbles: true }));
    vis.dispatchEvent(new Event('change', { bubbles: true }));
  }
  try {
    if (el && window.ej?.base?.getComponent) {
      const inst = window.ej.base.getComponent(el, 'datepicker');
      if (inst) inst.value = new Date(+y, +m - 1, +d);
    }
  } catch (_) {}
}, TOMORROW);
await page.screenshot({ path: path.join(EVID, '24-before-tomorrow.png'), fullPage: true });
await page.getByRole('button', { name: /^Giao phối hợp$/i }).click();
await page.waitForTimeout(2000);
await page.screenshot({ path: path.join(EVID, '25-after-tomorrow.png'), fullPage: true });
after = readCoord(await page.locator('body').innerText());
result.assignTomorrow = after;
console.log('TOMORROW', after);
if (after.hasOu || after.hasMark) await cleanupOu(page);

// Thử 3: HTTP không kèm hạn + HTTP hạn=tomorrow (đã có) + lấy OU id chắc
const c = new Client('admin');
const loginOk = await c.login('admin', ADMIN_PASS);
result.httpLogin = !!loginOk?.ok;
const users = JSON.parse(
  await (await c.get('/api/identity/users?MaxResultCount=50&Filter=QA-AT-so-congthuong', { Accept: 'application/json' })).text(),
);
const u = (users.items || []).find((x) => x.userName === 'QA-AT-so-congthuong');
let ouId = null;
if (u) {
  const ous = JSON.parse(await (await c.get(`/api/identity/users/${u.id}/organization-units`, { Accept: 'application/json' })).text());
  ouId = (Array.isArray(ous) ? ous[0] : ous?.items?.[0])?.id;
}
result.httpOuId = ouId;

if (ouId) {
  const detail = await (await c.get(`/admin/Petitions/Detail/${HS_ID}`)).text();
  const token = extractToken(detail);
  // no due
  let r = await c.postMultipart(
    `/admin/Petitions/Detail/${HS_ID}?handler=AddCoordinator`,
    {
      CoordinatorOrganizationUnitId: ouId,
      CoordinatorWorkContent: `${MARK} http-nodue`,
      __RequestVerificationToken: token,
    },
    { Referer: `${BASE}/admin/Petitions/Detail/${HS_ID}` },
  );
  let sau = await (await c.get(`/admin/Petitions/Detail/${HS_ID}`)).text();
  result.httpNoDue = {
    status: r.status,
    assigned: /QA-AUTOTEST gia-han-v3b http-nodue|Sở Công Thương/i.test(sau),
  };
  // cleanup via UI
  await page.goto(HS_URL, { waitUntil: 'domcontentloaded' });
  await cleanupOu(page);

  // with tomorrow
  const detail2 = await (await c.get(`/admin/Petitions/Detail/${HS_ID}`)).text();
  const token2 = extractToken(detail2);
  r = await c.postMultipart(
    `/admin/Petitions/Detail/${HS_ID}?handler=AddCoordinator`,
    {
      CoordinatorOrganizationUnitId: ouId,
      CoordinatorWorkContent: `${MARK} http-tomorrow`,
      CoordinatorDueAt: TOMORROW,
      __RequestVerificationToken: token2,
    },
    { Referer: `${BASE}/admin/Petitions/Detail/${HS_ID}` },
  );
  sau = await (await c.get(`/admin/Petitions/Detail/${HS_ID}`)).text();
  const dueM = sau.replace(/<[^>]+>/g, ' ').match(/Hạn\s+(\d{1,2}\/\d{1,2}\/\d{4})/);
  result.httpTomorrow = {
    status: r.status,
    assigned: /http-tomorrow|Sở Công Thương/i.test(sau),
    dueShown: dueM ? dueM[1] : null,
  };
  await page.goto(HS_URL, { waitUntil: 'domcontentloaded' });
  await cleanupOu(page);
}

// Verdict cuối
const helpSaysToStepDue = /đến hạn xử lý chính/i.test(help.line || '');
const rangeImpossible =
  helpSaysToStepDue &&
  /31\/08\/2026|2026-08-31/.test(help.line || '') &&
  TODAY > '2026-08-31';
const ejMaxPast = help.ej?.max && help.ej.max < TODAY;
const ejMinToday = help.ej?.min && help.ej.min >= TODAY;
const cannotExtend =
  rangeImpossible ||
  (ejMaxPast && ejMinToday) ||
  (result.assignTomorrow && result.assignTomorrow.hasOu && result.assignTomorrow.due && parseVn(result.assignTomorrow.due) > '2026-08-31' ? false : null);

function parseVn(s) {
  const m = String(s).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
}

const tomorrowAccepted =
  (result.assignTomorrow?.due && parseVn(result.assignTomorrow.due) === TOMORROW) ||
  (result.httpTomorrow?.dueShown && parseVn(result.httpTomorrow.dueShown) === TOMORROW);

if (tomorrowAccepted) {
  result.verdict = 'CONTRADICTED';
  result.reason = 'HS quá hạn nhưng vẫn gán được hạn ĐVPH = ngày mai.';
} else if (helpSaysToStepDue && rangeImpossible) {
  result.verdict = 'SUPPORTED';
  result.reason =
    `Form ghi: «${help.line}». Hôm nay ${TODAY} > hạn bước 31/08/2026 → không còn ngày hợp lệ để gia hạn ĐVPH. ` +
    `ej min/max=${JSON.stringify(help.ej)}. Giao kèm tomorrow accepted=${!!tomorrowAccepted}. ` +
    `Giao không hạn (UI)=${!!result.assignNoDue?.hasOu}; HTTP no-due=${JSON.stringify(result.httpNoDue)}; HTTP tomorrow=${JSON.stringify(result.httpTomorrow)}.`;
} else {
  result.verdict = 'INCONCLUSIVE';
  result.reason = `help=${help.line}; ej=${JSON.stringify(help.ej)}; tomorrowAccepted=${tomorrowAccepted}`;
}

fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
const md = `# Đo: HS quá hạn xử lý → gia hạn ĐVPH? — 2026-09-23

| Mục | Giá trị |
|---|---|
| URL | \`${BASE}\` |
| Thời điểm | \`${result.time}\` |
| HS | \`KN-20260822-DEAD5437\` · Hạn xử lý **31/08/2026** (quá hạn) |
| Help form | ${help.line} |
| EJ DatePicker | min=\`${help.ej?.min}\` max=\`${help.ej?.max}\` |
| Giao không hạn (UI) | hasOu=\`${!!result.assignNoDue?.hasOu}\` |
| Giao + hạn ngày mai (UI) | hasOu=\`${!!result.assignTomorrow?.hasOu}\` due=\`${result.assignTomorrow?.due || 'n/a'}\` |
| HTTP no-due | \`${JSON.stringify(result.httpNoDue)}\` |
| HTTP tomorrow | \`${JSON.stringify(result.httpTomorrow)}\` |
| Verdict | **${result.verdict}** |

${result.reason}

## Evidence
\`results/phoi-hop-gia-han-qua-han/2026-09-23/evidence/\` (20–25 + 10–15)
`;
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
console.log(md);
await browser.close();
process.exit(0);
