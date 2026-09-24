/**
 * Đo: hết hạn phối hợp → ĐVPH còn thấy HS?
 * Giao Sở Công Thương → Sửa hạn = hôm qua → login QA-AT-so-congthuong đo.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/phoi-hop-het-han/2026-09-22');
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '') || 'QaAtTest@2026';
const COORD = 'QA-AT-so-congthuong';
const OU_RE = /Sở Công Thương|Cong Thuong|công thương/i;
const YESTERDAY = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
const TODAY = new Date().toISOString().slice(0, 10);

const result = { base: BASE, time: new Date().toISOString(), yesterday: YESTERDAY, today: TODAY };

async function login(page, user, pass) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(1000);
}

function readCoordBlock(text) {
  const i = text.indexOf('Đơn vị phối hợp trong bước này');
  if (i < 0) return { raw: '', hasCongThuong: false, empty: true };
  const seg = text.slice(i, i + 800).replace(/\s+/g, ' ');
  return {
    raw: seg,
    hasCongThuong: OU_RE.test(seg),
    empty: /Chưa giao đơn vị phối hợp/i.test(seg),
  };
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });

await login(page, 'admin', ADMIN_PASS);
await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing&PageSize=30`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1200);
const links = await page.evaluate(() =>
  [...document.querySelectorAll('a[href*="Detail/"]')].map((a) => a.href).filter((h, i, a) => a.indexOf(h) === i),
);

let hs = null;
for (const href of links.slice(0, 30)) {
  await page.goto(href, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(800);
  const info = await page.evaluate(() => {
    const t = document.body.innerText;
    const code = (t.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0];
    const hasBtn = [...document.querySelectorAll('button, a')].some((el) => /Giao đơn vị phối hợp|Giao phối hợp/i.test(el.innerText || ''));
    const hasField = /CoordinatorOrganizationUnitId|CoordinatorDueAt/i.test(document.documentElement.innerHTML);
    return { code, hasBtn, hasField, url: location.href };
  });
  if (info.hasBtn || info.hasField) {
    hs = info;
    break;
  }
}
if (!hs) throw new Error('Không tìm HS có Giao phối hợp');
result.hs = hs;
console.log('HS', hs);
await page.screenshot({ path: path.join(EVID, '01-before.png'), fullPage: true });

// Giao Sở Công Thương — hạn hôm nay trước (để chắc giao được)
const openAssign = page.locator('button, a').filter({ hasText: /Giao đơn vị phối hợp/i }).first();
if (await openAssign.count()) await openAssign.click();
await page.waitForTimeout(800);

// Syncfusion DropdownList — click UI rồi chọn option
const dd = page.locator('#CoordinatorOrganizationUnitId').locator('..').locator('.e-ddl, .e-input-group, .e-control-wrapper').first();
const ddAlt = page.locator('.e-ddl[aria-owns*="Coordinator"], span.e-input-group').filter({ has: page.locator('#CoordinatorOrganizationUnitId') }).first();
if (await page.locator('#CoordinatorOrganizationUnitId_hidden, #CoordinatorOrganizationUnitId').count()) {
  // Click visible dropdown
  await page.locator('.e-ddl .e-input-group, .e-control-wrapper.e-ddl').first().click({ force: true }).catch(() => {});
  await page.waitForTimeout(500);
  // Gõ tìm
  const filterBox = page.locator('.e-ddl.e-popup input, .e-filter-parent input, .e-input-filter').first();
  if (await filterBox.count()) {
    await filterBox.fill('Công Thương');
    await page.waitForTimeout(600);
  }
  const opt = page.locator('.e-list-item, li[role="option"]').filter({ hasText: /Sở Công Thương/i }).first();
  if (await opt.count()) {
    await opt.click();
    result.ouSelected = 'Sở Công Thương';
  } else {
    // JS set value trên select ẩn
    const set = await page.evaluate(() => {
      const sel = document.querySelector('#CoordinatorOrganizationUnitId');
      if (!sel) return null;
      const opt = [...sel.options].find((o) => /Công Thương|công thương/i.test(o.textContent || ''));
      if (!opt) return null;
      sel.value = opt.value;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      // Syncfusion instance
      const inst = sel.ej2_instances?.[0];
      if (inst?.value !== undefined) {
        inst.value = opt.value;
        inst.dataBind?.();
      }
      return { text: opt.textContent.trim(), value: opt.value };
    });
    if (!set) throw new Error('Không chọn được Sở Công Thương trong dropdown');
    result.ouSelected = set.text;
  }
} else {
  throw new Error('Không thấy #CoordinatorOrganizationUnitId');
}
console.log('OU', result.ouSelected);

const work = page.locator('#CoordinatorWorkContent, textarea[name="CoordinatorWorkContent"], textarea[name*="Coordinator"]').first();
if (await work.count()) {
  await work.fill('QA-AUTOTEST đo hết hạn phối hợp', { force: true });
} else {
  await page.evaluate(() => {
    const el =
      document.querySelector('#CoordinatorWorkContent') ||
      document.querySelector('textarea[name="CoordinatorWorkContent"]');
    if (el) {
      el.value = 'QA-AUTOTEST đo hết hạn phối hợp';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
}

await page.evaluate((today) => {
  const el = document.querySelector('#CoordinatorDueAt, input[name="CoordinatorDueAt"]');
  if (el) {
    el.value = today;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  // DatePicker EJ2
  const dp = el?.ej2_instances?.[0];
  if (dp?.value !== undefined) {
    dp.value = new Date(today);
    dp.dataBind?.();
  }
}, TODAY);
result.dueConstraints = { note: 'hidden input + EJ2 DatePicker' };
await page.getByRole('button', { name: /^Giao phối hợp$/i }).click();
await page.waitForTimeout(2000);

let block = readCoordBlock(await page.locator('body').innerText());
result.afterAssign = block;
console.log('after assign CongThuong?', block.hasCongThuong, block.raw.slice(0, 200));
await page.screenshot({ path: path.join(EVID, '02-after-assign.png'), fullPage: true });

if (!block.hasCongThuong) {
  result.verdict = 'BLOCKED';
  result.reason = 'Giao xong không thấy Sở Công Thương trong khối phối hợp';
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), `# BLOCKED\n${result.reason}\n`);
  await browser.close();
  process.exit(2);
}

// Sửa hạn của dòng Sở Công Thương → hôm qua
const suaHan = page.locator('tr, li, .card, div').filter({ hasText: OU_RE }).locator('button, a').filter({ hasText: /Sửa hạn/i }).first();
if (await suaHan.count()) {
  await suaHan.click();
  await page.waitForTimeout(800);
  const dueEdit = page.locator('input[name="CoordinatorDueAt"], input[type="date"]').last();
  await dueEdit.evaluate((el, v) => {
    el.removeAttribute('min');
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, YESTERDAY);
  result.dueAfterEdit = await dueEdit.inputValue().catch(() => null);
  await page.getByRole('button', { name: /Lưu hạn/i }).click();
  await page.waitForTimeout(2000);
} else {
  // Fallback: tìm mọi «Sửa hạn» gần text Công Thương trên trang
  const clicked = await page.evaluate((yesterday) => {
    const nodes = [...document.querySelectorAll('button, a')].filter((el) => /Sửa hạn/i.test(el.innerText || ''));
    for (const btn of nodes) {
      const row = btn.closest('tr, li, .list-group-item, .card, div');
      if (row && /Công Thương|công thương/i.test(row.innerText || '')) {
        btn.click();
        return true;
      }
    }
    if (nodes[0]) {
      nodes[0].click();
      return 'first';
    }
    return false;
  }, YESTERDAY);
  result.suaHanClick = clicked;
  await page.waitForTimeout(800);
  if (clicked) {
    const dueEdit = page.locator('input[type="date"], input[name="CoordinatorDueAt"]').last();
    if (await dueEdit.count()) {
      await dueEdit.evaluate((el, v) => {
        el.removeAttribute('min');
        el.value = v;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, YESTERDAY);
      result.dueAfterEdit = await dueEdit.inputValue();
      await page.getByRole('button', { name: /Lưu hạn/i }).click();
      await page.waitForTimeout(2000);
    }
  }
}

await page.screenshot({ path: path.join(EVID, '03-after-sua-han.png'), fullPage: true });
block = readCoordBlock(await page.locator('body').innerText());
result.afterSuaHan = block;
// Parse hạn gần Công Thương
const dueMatch = block.raw.match(/Công Thương[\s\S]{0,80}?Hạn\s+(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})/i);
result.dueShownNearOu = dueMatch?.[1] || null;
result.expiredByCalendar =
  result.dueAfterEdit === YESTERDAY ||
  (result.dueShownNearOu &&
    (() => {
      const s = result.dueShownNearOu;
      if (/^\d{4}-/.test(s)) return s < TODAY;
      const [d, m, y] = s.split('/').map(Number);
      const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      return iso < TODAY;
    })());

console.log('due shown', result.dueShownNearOu, 'expired?', result.expiredByCalendar, 'dueAfterEdit', result.dueAfterEdit);

// Đo COORD
await login(page, COORD, QA_PASS);

async function listHas(mode) {
  const url = `${BASE}/admin/Petitions?AccessMode=${mode}&PageSize=50&Filter=${encodeURIComponent(hs.code)}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  // mở bộ lọc nếu Filter ẩn
  await page.locator('button, a').filter({ hasText: /bộ lọc|lọc hồ sơ/i }).first().click({ timeout: 2000 }).catch(() => {});
  await page.waitForTimeout(400);
  const filter = page.locator('#Filter, input[name="Filter"]');
  if (await filter.count()) {
    await filter.first().fill(hs.code, { force: true }).catch(() => {});
    await page.locator('button').filter({ hasText: /^Lọc$/i }).first().click().catch(() => {});
    await page.waitForTimeout(1200);
  }
  await page.screenshot({ path: path.join(EVID, `04-coord-${mode}.png`), fullPage: true });
  const body = await page.locator('body').innerText();
  return body.includes(hs.code);
}

const inP = await listHas('Processing');
const inF = await listHas('Following');

await page.goto(hs.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(EVID, '05-coord-detail.png'), fullPage: true });
const dUrl = page.url();
const dBody = await page.locator('body').innerText();
const d404 = /httpStatusCode=404/i.test(dUrl);
const dDenied = /không có quyền|access denied|forbidden/i.test(dBody.slice(0, 800));
const dOk = !d404 && !dDenied && (dBody.includes(hs.code) || /chi tiết hồ sơ/i.test(dBody));
result.coord = { inProcessing: inP, inFollowing: inF, detailOk: dOk, detail404: d404, detailDenied: dDenied, canSee: inP || inF || dOk, detailUrl: dUrl };
console.log('coord', result.coord);

// Cleanup: xóa dòng phối hợp Sở Công Thương
await login(page, 'admin', ADMIN_PASS);
await page.goto(hs.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1000);
const del = page.locator('tr, li, div').filter({ hasText: OU_RE }).locator('button, a').filter({ hasText: /^Xóa$|Gỡ/i }).first();
if (await del.count()) {
  await del.click();
  await page.waitForTimeout(500);
  await page.locator('button').filter({ hasText: /đồng ý|xác nhận|xóa/i }).last().click().catch(() => {});
  await page.waitForTimeout(1500);
}
await page.screenshot({ path: path.join(EVID, '06-cleanup.png'), fullPage: true });
result.cleanup = readCoordBlock(await page.locator('body').innerText());

await browser.close();

if (!result.expiredByCalendar) {
  result.verdict = 'INCONCLUSIVE';
  result.reason = `Chưa xác nhận hạn đã qua ngày (dueShown=${result.dueShownNearOu}, dueAfterEdit=${result.dueAfterEdit}). ĐVPH canSee=${result.coord.canSee}`;
} else if (result.coord.canSee) {
  result.verdict = 'STILL_VISIBLE';
  result.reason = 'Hạn phối hợp đã qua ngày nhưng ĐVPH (Sở Công Thương) vẫn thấy/mở được HS.';
} else {
  result.verdict = 'HIDDEN';
  result.reason = 'Hạn phối hợp đã qua ngày và ĐVPH không còn thấy/mở được HS.';
}

const md = `# Đo: hết hạn phối hợp → ĐVPH còn thấy HS? — 2026-09-22

## Dấu vân tay (E-02)

| | |
|---|---|
| URL | \`${BASE}\` |
| HS | \`${hs.code}\` |
| ĐVPH | \`${COORD}\` (Sở Công Thương) |
| Hạn sau Sửa hạn | \`${result.dueAfterEdit || result.dueShownNearOu}\` · hôm nay \`${TODAY}\` · hết hạn lịch: **${result.expiredByCalendar}** |

## Kết quả

**${result.verdict}** — ${result.reason}

| Kiểm | Kết quả |
|---|---|
| List Processing | ${result.coord.inProcessing} |
| List Following | ${result.coord.inFollowing} |
| Detail | ok=${result.coord.detailOk} · 404=${result.coord.detail404} · denied=${result.coord.detailDenied} |
| ĐVPH còn thấy | **${result.coord.canSee}** |

## Evidence
\`projects/MTTQ/results/phoi-hop-het-han/2026-09-22/evidence/\`

## Liên quan
\`Q-MTTQ-36\` · \`INT-04.6\` (hết khi **chuyển bước** → không thấy).
`;

fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
console.log('VERDICT', result.verdict);
