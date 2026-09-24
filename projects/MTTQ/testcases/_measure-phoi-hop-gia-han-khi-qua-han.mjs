/**
 * Đo v3: lọc «Chỉ hồ sơ quá hạn» → HS có Hạn xử lý thật + form Giao ĐVPH
 * → đọc max CoordinatorDueAt → thử hạn = ngày mai / > max (HTTP + UI).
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
const { Client, extractToken, parseForm, BASE } = requireCjs(
  path.join(REPO, 'projects/MTTQ/automation/lib/client.js'),
);

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const TODAY = new Date().toISOString().slice(0, 10);
const TOMORROW = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
const MARK = `QA-AUTOTEST gia-han-qua-han ${Date.now()}`;

const result = { base: BASE, time: new Date().toISOString(), today: TODAY, tomorrow: TOMORROW };

function parseVnDate(s) {
  if (!s || s === '—' || s === '-') return null;
  const m = String(s).trim().match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  const iso = String(s).trim().match(/(\d{4})-(\d{2})-(\d{2})/);
  return iso ? iso[0] : null;
}

function khoiPhoiHop(html) {
  const plain = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
  const i = plain.indexOf('Đơn vị phối hợp trong bước này');
  const text = i < 0 ? '' : plain.slice(i, i + 500);
  return { co: /Sở Công Thương|QA-AUTOTEST gia-han-qua-han/i.test(text), text };
}

function readHanXuLyFromHtml(html) {
  // Khối meta: sau nhãn Hạn xử lý, value thường là span/dd/div kế bên — không lấy Ngày tiếp nhận
  const m = html.match(
    /Hạn xử lý[\s\S]{0,120}?(?:<[^>]+>){0,6}\s*([—\-]|(\d{1,2}\/\d{1,2}\/\d{4})|(\d{4}-\d{2}-\d{2}))/i,
  );
  if (!m) return { raw: null, iso: null };
  const raw = m[1];
  return { raw, iso: parseVnDate(raw) };
}

async function loginPw(page) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(500);
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', ADMIN_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(800);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await loginPw(page);

// Lọc chỉ quá hạn
await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing&PageSize=30`, {
  waitUntil: 'domcontentloaded',
  timeout: 60000,
});
await page.waitForTimeout(1000);

const overdueCb = page.locator('input[type="checkbox"]').filter({ has: page.locator('xpath=..') });
// Tìm checkbox theo label
const labeled = page.locator('label').filter({ hasText: /Chỉ hồ sơ quá hạn/i });
if (await labeled.count()) {
  await labeled.click();
} else {
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('label')].find((l) => /Chỉ hồ sơ quá hạn/i.test(l.innerText || ''));
    if (lab) lab.click();
    else {
      const cb = document.querySelector('input[name*="overdue" i], input[name*="Overdue"], input#OverdueOnly');
      if (cb && !cb.checked) cb.click();
    }
  });
}
await page.waitForTimeout(300);
const locBtn = page.getByRole('button', { name: /^Lọc$/i }).first();
if (await locBtn.count()) await locBtn.click();
else await page.locator('button').filter({ hasText: /^Lọc$/i }).first().click();
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(EVID, '10-list-overdue-only.png'), fullPage: true });

result.filterUrl = page.url();
const links = await page.evaluate(() =>
  [...document.querySelectorAll('a[href*="Detail/"]')].map((a) => a.href).filter((h, i, a) => a.indexOf(h) === i),
);
result.overdueListCount = links.length;
console.log('overdue filter links', links.length, result.filterUrl);

const scanned = [];
let picked = null;
for (const href of links.slice(0, 40)) {
  const id = (href.match(/Detail\/([a-f0-9-]+)/i) || [])[1];
  await page.goto(href, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(400);
  const html = await page.content();
  const han = readHanXuLyFromHtml(html);
  const hasAssign = /Giao đơn vị phối hợp/i.test(html);
  const hasSuaHan = />Sửa hạn<|>Giao hạn</i.test(html) || /Sửa hạn/i.test(await page.locator('body').innerText());
  const code = ((await page.locator('body').innerText()).match(/KN-\d{8}-[A-Z0-9]+/) || [])[0];
  const row = {
    code,
    id,
    href,
    hanRaw: han.raw,
    hanIso: han.iso,
    stepOverdue: !!(han.iso && han.iso < TODAY),
    hasAssign,
    hasSuaHan,
  };
  scanned.push(row);
  if (hasAssign && row.stepOverdue) {
    picked = row;
    break;
  }
  // cũng chấp nhận có hạn + assign (kể cả hạn = hôm nay) để đọc max — nhưng ưu tiên quá hạn
  if (!picked && hasAssign && han.iso && han.iso <= TODAY) {
    // giữ ứng viên; tiếp tục tìm quá hạn thật
    picked = { ...row, candidateOnly: !row.stepOverdue };
  }
}
result.scanned = scanned;

if (!picked || (!picked.stepOverdue && picked.candidateOnly && !scanned.some((s) => s.stepOverdue && s.hasAssign))) {
  // Nếu picked chỉ là candidate ≦ today mà không có quá hạn+assign
  const strict = scanned.find((s) => s.stepOverdue && s.hasAssign);
  if (strict) picked = strict;
}

if (!picked) {
  result.verdict = 'BLOCKED';
  result.reason = `Lọc quá hạn ra ${links.length} HS; quét ${scanned.length} — không có HS vừa Hạn xử lý < hôm nay vừa có Giao ĐVPH. Có hạn=${scanned.filter((s) => s.hanIso).length} có nút=${scanned.filter((s) => s.hasAssign).length}`;
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), `# BLOCKED\n\n${result.reason}\n`);
  console.log(result.reason);
  await browser.close();
  process.exit(2);
}

result.hs = picked;
console.log('PICKED', picked);
await page.goto(picked.href, { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(EVID, '11-detail.png'), fullPage: true });

// Mở form UI → đọc max từ HTML form
await page.locator('button, a').filter({ hasText: /Giao đơn vị phối hợp/i }).first().click();
await page.waitForTimeout(900);
await page.screenshot({ path: path.join(EVID, '12-form.png'), fullPage: true });

const formInfo = await page.evaluate(() => {
  const form =
    document.querySelector('form[action*="AddCoordinator"]') ||
    [...document.querySelectorAll('form')].find((f) => /CoordinatorDueAt|CoordinatorOrganizationUnitId/.test(f.innerHTML));
  const html = form?.outerHTML || '';
  const max = (html.match(/name="CoordinatorDueAt"[^>]*max="([^"]+)"/) ||
    html.match(/max="([^"]+)"[^>]*name="CoordinatorDueAt"/) ||
    [])[1] || null;
  const min = (html.match(/name="CoordinatorDueAt"[^>]*min="([^"]+)"/) ||
    html.match(/min="([^"]+)"[^>]*name="CoordinatorDueAt"/) ||
    [])[1] || null;
  const help = (document.body.innerText.match(/Hạn phối hợp[\s\S]{0,80}/) || [''])[0].replace(/\s+/g, ' ');
  return { max, min, help, formLen: html.length, snippet: html.slice(0, 800) };
});
result.formInfo = formInfo;
console.log('form max/min', formInfo.max, formInfo.min, formInfo.help);

// Đóng modal → đo bằng HTTP (chắc OU + đọc kết quả)
await page.keyboard.press('Escape').catch(() => {});
await page.waitForTimeout(400);

const c = new Client('admin');
await c.login('admin', ADMIN_PASS);
const detailHtml = await (await c.get(`/admin/Petitions/Detail/${picked.id}`)).text();
const formMatch = (detailHtml.match(/<form[^>]*handler=AddCoordinator[\s\S]*?<\/form>/i) || [''])[0];
// Form có thể chỉ hiện sau khi mở modal — lấy từ page content đã mở
let formHtml = formMatch;
if (!formHtml || formHtml.length < 50) {
  // lấy lại qua PW: mở form, dump HTML
  await page.goto(picked.href, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('button, a').filter({ hasText: /Giao đơn vị phối hợp/i }).first().click();
  await page.waitForTimeout(800);
  formHtml = await page.evaluate(() => {
    const f =
      document.querySelector('form[action*="AddCoordinator"]') ||
      [...document.querySelectorAll('form')].find((x) => /CoordinatorDueAt/.test(x.innerHTML));
    return f ? f.outerHTML : '';
  });
}

const maxAttr =
  (formHtml.match(/name="CoordinatorDueAt"[^>]*max="([^"]+)"/) ||
    formHtml.match(/max="([^"]+)"[^>]*name="CoordinatorDueAt"/) ||
    [])[1] || formInfo.max || null;
const minAttr =
  (formHtml.match(/name="CoordinatorDueAt"[^>]*min="([^"]+)"/) ||
    formHtml.match(/min="([^"]+)"[^>]*name="CoordinatorDueAt"/) ||
    [])[1] || formInfo.min || null;
result.maxAttr = maxAttr;
result.minAttr = minAttr;

// Lấy OU Sở Công Thương qua API users
const usersHtml = await (await c.get('/api/identity/users?MaxResultCount=200&Filter=QA-AT-so-congthuong', {
  Accept: 'application/json',
})).text();
let ouId = null;
let ouName = 'Sở Công Thương';
try {
  const users = JSON.parse(usersHtml);
  const u = (users.items || users || []).find?.((x) => x.userName === 'QA-AT-so-congthuong') ||
    (Array.isArray(users.items) ? users.items.find((x) => /so-congthuong/i.test(x.userName || '')) : null);
  if (u) {
    const ous = JSON.parse(
      await (await c.get(`/api/identity/users/${u.id}/organization-units`, { Accept: 'application/json' })).text(),
    );
    const ou = Array.isArray(ous) ? ous[0] : ous?.items?.[0];
    if (ou) {
      ouId = ou.id;
      ouName = ou.displayName || ouName;
    }
  }
} catch (e) {
  result.ouLookupError = String(e);
}

// Fallback: parse options từ form dropdown
if (!ouId && formHtml) {
  const opt = formHtml.match(/value="([a-f0-9-]{20,})"[^>]*>[^<]*Công Thương/i) ||
    formHtml.match(/Công Thương[^<]*value="([a-f0-9-]{20,})"/i);
  if (opt) ouId = opt[1];
}

result.ouId = ouId;
result.ouName = ouName;

if (!ouId) {
  // UI path: chọn OU trên modal rồi submit với ngày mai
  await page.goto(picked.href, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('button, a').filter({ hasText: /Giao đơn vị phối hợp/i }).first().click();
  await page.waitForTimeout(800);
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
  await page.evaluate((m) => {
    const ta = document.querySelector('textarea');
    if (ta) {
      ta.value = m;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, MARK);
  // set due tomorrow on hidden
  await page.evaluate((iso) => {
    const el = document.querySelector('#CoordinatorDueAt');
    if (el) {
      el.value = iso;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const vis = document.querySelector('.e-datepicker input, .e-date-wrapper input');
    if (vis) {
      const [y, mo, d] = iso.split('-');
      vis.value = `${d}/${mo}/${y}`;
      vis.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, TOMORROW);
  await page.screenshot({ path: path.join(EVID, '13-ui-filled-tomorrow.png'), fullPage: true });
  await page.getByRole('button', { name: /^Giao phối hợp$/i }).click();
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(EVID, '14-ui-after-tomorrow.png'), fullPage: true });
  const afterTxt = await page.locator('body').innerText();
  const i = afterTxt.indexOf('Đơn vị phối hợp trong bước này');
  const seg = i < 0 ? '' : afterTxt.slice(i, i + 600).replace(/\s+/g, ' ');
  result.uiAttempt = {
    dueTried: TOMORROW,
    seg,
    hasOu: /Sở Công Thương/i.test(seg),
    dueShown: ((seg.match(/Hạn\s+(\d{1,2}\/\d{1,2}\/\d{4})/) || [])[1]) || null,
  };
  result.uiAttempt.dueIso = parseVnDate(result.uiAttempt.dueShown);
  result.uiAttempt.acceptedTomorrow = result.uiAttempt.dueIso === TOMORROW;
} else {
  // HTTP: thử ngày mai
  const htmlForToken = await (await c.get(`/admin/Petitions/Detail/${picked.id}`)).text();
  // Cần form fields — mở bằng cách POST cần token từ detail
  let token = extractToken(formHtml) || extractToken(htmlForToken);
  const fields = formHtml ? parseForm(formHtml) : {};
  const attempts = [];

  async function tryDue(due, label) {
    const body = {
      CoordinatorOrganizationUnitId: ouId,
      CoordinatorWorkContent: `${MARK} ${label}`,
      __RequestVerificationToken: token,
    };
    if ('CoordinatorDueAt' in fields || true) body.CoordinatorDueAt = due;
    const r = await c.postMultipart(`/admin/Petitions/Detail/${picked.id}?handler=AddCoordinator`, body, {
      Referer: `${BASE}/admin/Petitions/Detail/${picked.id}`,
    });
    const sauHtml = await (await c.get(`/admin/Petitions/Detail/${picked.id}`)).text();
    const khoi = khoiPhoiHop(sauHtml);
    const dueShown = ((khoi.text.match(/Hạn\s+(\d{1,2}\/\d{1,2}\/\d{4})/) || [])[1]) || null;
    const dueIso = parseVnDate(dueShown);
    return {
      label,
      due,
      status: r.status,
      assigned: khoi.co,
      dueShown,
      dueIso,
      acceptedExact: dueIso === due,
      khoi: khoi.text.slice(0, 220),
    };
  }

  // 1) ngày mai (gia hạn tương lai)
  attempts.push(await tryDue(TOMORROW, 'tomorrow'));
  // 2) nếu có max — thử max+2 ngày
  if (maxAttr) {
    const beyond = new Date(new Date(maxAttr).getTime() + 2 * 864e5).toISOString().slice(0, 10);
    // refresh token
    token = extractToken(await (await c.get(`/admin/Petitions/Detail/${picked.id}`)).text()) || token;
    attempts.push(await tryDue(beyond, 'beyond-max'));
  }
  // 3) control: hạn = maxAttr hoặc hôm qua (trong hạn bước) — phải giao được nếu rule chỉ cấm vượt
  if (maxAttr) {
    token = extractToken(await (await c.get(`/admin/Petitions/Detail/${picked.id}`)).text()) || token;
    attempts.push(await tryDue(maxAttr, 'at-max'));
  } else if (picked.hanIso) {
    token = extractToken(await (await c.get(`/admin/Petitions/Detail/${picked.id}`)).text()) || token;
    const safe = picked.hanIso < TODAY ? picked.hanIso : TODAY;
    attempts.push(await tryDue(safe, 'at-step-han'));
  }

  result.httpAttempts = attempts;

  // Cleanup: gỡ dòng có MARK
  const afterAll = await (await c.get(`/admin/Petitions/Detail/${picked.id}`)).text();
  result.cleanup = { note: 'cần gỡ tay/UI nếu còn QA-AUTOTEST', stillHasMark: /QA-AUTOTEST gia-han-qua-han/i.test(afterAll) };
}

// Cleanup UI nếu còn
await page.goto(picked.href, { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(500);
const bodyTxt = await page.locator('body').innerText();
if (/QA-AUTOTEST gia-han-qua-han/i.test(bodyTxt) || /Sở Công Thương/i.test(bodyTxt)) {
  const clicked = await page.evaluate(() => {
    const buttons = [...document.querySelectorAll('button, a')].filter((el) => /^Xóa$/i.test((el.innerText || '').trim()));
    for (const btn of buttons) {
      const wrap = btn.closest('tr, li, .card, .row, div') || btn.parentElement;
      if (wrap && /Sở Công Thương|QA-AUTOTEST gia-han-qua-han/i.test(wrap.innerText || '')) {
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
  result.cleanup = result.cleanup || {};
  result.cleanup.uiTried = true;
  result.cleanup.uiGone = !/QA-AUTOTEST gia-han-qua-han/i.test(await page.locator('body').innerText());
}
await page.screenshot({ path: path.join(EVID, '15-final.png'), fullPage: true });

// Verdict
const maxIso = parseVnDate(maxAttr) || maxAttr;
const stepOverdue = !!picked.stepOverdue;
const http = result.httpAttempts || [];
const tomorrow = http.find((a) => a.label === 'tomorrow') || result.uiAttempt;
const beyond = http.find((a) => a.label === 'beyond-max');
const atMax = http.find((a) => a.label === 'at-max' || a.label === 'at-step-han');

const acceptedFuture =
  (tomorrow && (tomorrow.acceptedExact || tomorrow.acceptedTomorrow)) ||
  (beyond && beyond.acceptedExact);
const blockedFuture =
  tomorrow &&
  (tomorrow.acceptedExact === false || tomorrow.acceptedTomorrow === false) &&
  !(tomorrow.assigned && (tomorrow.dueIso > (maxIso || picked.hanIso || '')));

if (!stepOverdue) {
  result.verdict = 'BLOCKED';
  result.reason = `HS chọn không chứng minh quá hạn (han=${picked.hanIso || picked.hanRaw}).`;
} else if (acceptedFuture) {
  result.verdict = 'CONTRADICTED';
  result.reason = `HS quá hạn (${picked.hanIso}) nhưng hệ chấp nhận hạn ĐVPH tương lai/vượt max (max=${maxAttr}).`;
} else if (maxIso && maxIso <= picked.hanIso && blockedFuture) {
  result.verdict = 'SUPPORTED';
  result.reason = `HS quá hạn (${picked.hanIso}). Form max=${maxAttr}. Thử ${TOMORROW} → không nhận đúng ngày đó. Rule hạn ĐVPH ≤ hạn bước giữ.`;
} else if (maxIso && maxIso < TODAY && (blockedFuture || !acceptedFuture)) {
  result.verdict = 'SUPPORTED';
  result.reason = `HS quá hạn (${picked.hanIso}). max ĐVPH=${maxAttr} đã qua. Không gia hạn được sang ${TOMORROW}.`;
} else if (!maxAttr && blockedFuture) {
  result.verdict = 'INCONCLUSIVE';
  result.reason = `HS quá hạn nhưng form không có max; thử ngày mai không thành (có thể lỗi OU/khác). atMax=${JSON.stringify(atMax || null)}`;
} else {
  result.verdict = 'INCONCLUSIVE';
  result.reason = `Chưa đủ bằng chứng. max=${maxAttr}; tomorrow=${JSON.stringify(tomorrow || null)}`;
}

fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
const md = `# Đo: HS quá hạn xử lý → gia hạn ĐVPH? — 2026-09-23 (v3)

| Mục | Giá trị |
|---|---|
| URL | \`${BASE}\` |
| Thời điểm | \`${result.time}\` |
| Lọc | Chỉ hồ sơ quá hạn · \`${result.filterUrl}\` |
| HS | \`${picked.code}\` · hạn xử lý **${picked.hanIso}** (raw \`${picked.hanRaw}\`) |
| Form max/min | max=\`${maxAttr || 'n/a'}\` min=\`${minAttr || 'n/a'}\` |
| Verdict | **${result.verdict}** |

${result.reason}

## Attempts
\`\`\`json
${JSON.stringify(result.httpAttempts || result.uiAttempt, null, 2)}
\`\`\`

## Evidence
\`results/phoi-hop-gia-han-qua-han/2026-09-23/evidence/\` (10–15)
`;
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
console.log(md);
await browser.close();
process.exit(result.verdict === 'BLOCKED' ? 2 : 0);
