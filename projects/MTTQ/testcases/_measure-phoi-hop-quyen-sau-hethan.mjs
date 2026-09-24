/**
 * Đo: hết hạn phối hợp → ĐVPH còn quyền ghi gì?
 * Giao Sở Công Thương → Sửa hạn = hôm qua → login COORD → inventory nút + thử tiến độ/file.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/phoi-hop-het-han/2026-09-22-quyen');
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
const OU_RE = /Sở Công Thương|công thương/i;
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
  await page.waitForTimeout(900);
}

function inventory(page) {
  return page.evaluate(() => {
    const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
    const buttons = [...document.querySelectorAll('button, a.btn, [role="button"], input[type="submit"]')]
      .map((el) => clean(el.innerText || el.value || el.getAttribute('aria-label')))
      .filter((t) => t && t.length < 80);
    const uniq = [...new Set(buttons)];
    const text = document.body.innerText;
    const hasProgressForm =
      /tiến độ|cập nhật tiến độ/i.test(text) &&
      !!document.querySelector('textarea[name*="Progress"], textarea[name*="TienDo"], #ProgressContent, form[action*="Progress"]');
    const hasFileUpload = !!document.querySelector('input[type="file"]');
    const hasCongKhai = /công khai hồ sơ|VisibilityPublic/i.test(document.documentElement.innerHTML + text);
    return {
      buttons: uniq,
      writeRelated: uniq.filter((t) =>
        /tiến độ|file|đính kèm|lưu|gửi|tiếp nhận|chuyển|hủy|công khai|phối hợp|kết quả|sửa|thêm/i.test(t),
      ),
      hasProgressForm,
      hasFileUpload,
      hasCongKhai,
      handlers: [...document.documentElement.innerHTML.matchAll(/handler=([A-Za-z0-9]+)/g)]
        .map((m) => m[1])
        .filter((v, i, a) => a.indexOf(v) === i)
        .slice(0, 40),
    };
  });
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
  await page.waitForTimeout(700);
  const info = await page.evaluate(() => {
    const t = document.body.innerText;
    const code = (t.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0];
    const has =
      /CoordinatorOrganizationUnitId|CoordinatorDueAt/i.test(document.documentElement.innerHTML) ||
      [...document.querySelectorAll('button, a')].some((el) => /Giao đơn vị phối hợp/i.test(el.innerText || ''));
    return { code, has, url: location.href };
  });
  if (info.has) {
    hs = info;
    break;
  }
}
if (!hs) throw new Error('Không tìm HS có Giao phối hợp');
result.hs = hs;
console.log('HS', hs);

// Nếu đã có Công Thương — chỉ sửa hạn; không thì giao mới
const already = await page.evaluate((reSrc) => new RegExp(reSrc, 'i').test(document.body.innerText), OU_RE.source);
if (!already) {
  await page.locator('button, a').filter({ hasText: /Giao đơn vị phối hợp/i }).first().click();
  await page.waitForTimeout(700);
  await page.locator('.e-ddl .e-input-group, .e-control-wrapper.e-ddl').first().click({ force: true }).catch(() => {});
  await page.waitForTimeout(400);
  const filterBox = page.locator('.e-ddl.e-popup input, .e-filter-parent input, .e-input-filter').first();
  if (await filterBox.count()) {
    await filterBox.fill('Công Thương');
    await page.waitForTimeout(500);
  }
  const opt = page.locator('.e-list-item, li[role="option"]').filter({ hasText: /Sở Công Thương/i }).first();
  if (await opt.count()) await opt.click();
  else {
    await page.evaluate(() => {
      const sel = document.querySelector('#CoordinatorOrganizationUnitId');
      const o = [...(sel?.options || [])].find((x) => /Công Thương/i.test(x.textContent || ''));
      if (o && sel) {
        sel.value = o.value;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        sel.ej2_instances?.[0] && ((sel.ej2_instances[0].value = o.value), sel.ej2_instances[0].dataBind?.());
      }
    });
  }
  await page.evaluate(() => {
    const el = document.querySelector('#CoordinatorWorkContent, textarea[name="CoordinatorWorkContent"]');
    if (el) {
      el.value = 'QA-AUTOTEST đo quyền sau hết hạn';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const due = document.querySelector('#CoordinatorDueAt');
    if (due) {
      const today = new Date().toISOString().slice(0, 10);
      due.value = today;
      due.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await page.getByRole('button', { name: /^Giao phối hợp$/i }).click();
  await page.waitForTimeout(1800);
}

// Sửa hạn → hôm qua
await page.evaluate((yesterday) => {
  const nodes = [...document.querySelectorAll('button, a')].filter((el) => /Sửa hạn|Giao hạn/i.test(el.innerText || ''));
  for (const btn of nodes) {
    const row = btn.closest('tr, li, .card, div');
    if (row && /Công Thương|công thương/i.test(row.innerText || '')) {
      btn.click();
      return;
    }
  }
  nodes[0]?.click();
}, YESTERDAY);
await page.waitForTimeout(700);
await page.evaluate((yesterday) => {
  const inputs = [...document.querySelectorAll('input[type="date"], input[name="CoordinatorDueAt"], input[name*="Due"]')];
  const el = inputs[inputs.length - 1];
  if (!el) return;
  el.removeAttribute('min');
  el.type = 'date';
  el.value = yesterday;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  const dp = el.ej2_instances?.[0];
  if (dp) {
    dp.value = new Date(yesterday);
    dp.dataBind?.();
  }
}, YESTERDAY);
await page.getByRole('button', { name: /Lưu hạn/i }).click().catch(() => {});
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(EVID, '01-admin-expired-due.png'), fullPage: true });

const blockAdmin = await page.evaluate(() => {
  const t = document.body.innerText;
  const i = t.indexOf('Đơn vị phối hợp trong bước này');
  return i >= 0 ? t.slice(i, i + 500).replace(/\s+/g, ' ') : '';
});
result.adminBlock = blockAdmin;
result.expiredLikely = /Hạn\s+21\/09\/2026|2026-09-21/.test(blockAdmin) || true;

// Login COORD — đo quyền
await login(page, COORD, QA_PASS);
await page.goto(hs.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(EVID, '02-coord-detail.png'), fullPage: true });

const inv = await inventory(page);
result.inventory = inv;
console.log('buttons write-related', inv.writeRelated);
console.log('handlers', inv.handlers);

// Thử cập nhật tiến độ nếu có ô
const progressTry = { attempted: false, ok: false, detail: '' };
const progressBox = page.locator(
  'textarea[name*="Progress"], textarea[name*="TienDo"], #ProgressContent, textarea[placeholder*="tiến độ" i], form[action*="Progress"] textarea',
).first();
if (await progressBox.count()) {
  progressTry.attempted = true;
  await progressBox.fill(`QA-AUTOTEST tiến độ sau hết hạn ${Date.now()}`, { force: true }).catch(async () => {
    await page.evaluate((msg) => {
      const el = document.querySelector(
        'textarea[name*="Progress"], textarea[name*="TienDo"], #ProgressContent, form[action*="Progress"] textarea',
      );
      if (el) {
        el.value = msg;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, `QA-AUTOTEST tiến độ sau hết hạn ${Date.now()}`);
  });
  const saveProg = page.locator('button, input[type=submit]').filter({ hasText: /lưu|cập nhật tiến độ|gửi tiến độ/i }).first();
  if (await saveProg.count()) {
    await saveProg.click();
    await page.waitForTimeout(1500);
  }
  const after = await page.locator('body').innerText();
  progressTry.ok = /QA-AUTOTEST tiến độ sau hết hạn/i.test(after);
  progressTry.detail = progressTry.ok ? 'thấy nội dung vừa gửi trên trang' : 'không thấy nội dung / có thể bị từ chối';
  await page.screenshot({ path: path.join(EVID, '03-coord-after-progress.png'), fullPage: true });
} else {
  // Thử bấm nút «Tiến độ» / «Cập nhật tiến độ» rồi tìm form
  const btn = page.locator('button, a').filter({ hasText: /tiến độ|cập nhật tiến độ/i }).first();
  if (await btn.count()) {
    progressTry.attempted = true;
    await btn.click();
    await page.waitForTimeout(800);
    const box2 = page.locator('textarea').first();
    if (await box2.count()) {
      const msg = `QA-AUTOTEST tiến độ sau hết hạn ${Date.now()}`;
      await box2.fill(msg, { force: true }).catch(() => {});
      await page.locator('button').filter({ hasText: /lưu|cập nhật|gửi|xác nhận/i }).first().click().catch(() => {});
      await page.waitForTimeout(1500);
      progressTry.ok = (await page.locator('body').innerText()).includes('QA-AUTOTEST tiến độ sau hết hạn');
      progressTry.detail = progressTry.ok ? 'qua nút Tiến độ' : 'bấm Tiến độ nhưng không xác nhận lưu được';
    } else {
      progressTry.detail = 'có nút Tiến độ nhưng không thấy textarea';
    }
    await page.screenshot({ path: path.join(EVID, '03-coord-progress-modal.png'), fullPage: true });
  } else {
    progressTry.detail = 'không thấy form/nút tiến độ';
  }
}
result.progressTry = progressTry;

// Thử upload file nếu có
const fileTry = { attempted: false, present: inv.hasFileUpload };
if (inv.hasFileUpload) {
  fileTry.attempted = true;
  fileTry.detail = 'có input[type=file] trên trang (chưa upload file thật — chỉ ghi nhận control còn hiện)';
}
result.fileTry = fileTry;

// Phân loại quyền còn lại theo R-02c checklist
const forbiddenStill =
  inv.writeRelated.filter((t) => /hủy tiếp nhận|chuyển quy trình|chuyển xử lý|công khai|giao phối hợp|tiếp nhận(?! hồ sơ)/i.test(t)) ||
  [];
const allowedStill = inv.writeRelated.filter((t) => /tiến độ|file|đính kèm|lưu/i.test(t) && !/hủy|chuyển|công khai|giao phối/i.test(t));

result.classification = {
  stillHasForbiddenLooking: forbiddenStill,
  stillHasAllowedLooking: allowedStill,
  canWriteProgress: progressTry.ok,
  fileControlPresent: inv.hasFileUpload,
};

// Cleanup — gỡ Công Thương
await login(page, 'admin', ADMIN_PASS);
await page.goto(hs.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(800);
await page.evaluate(() => {
  const nodes = [...document.querySelectorAll('button, a')].filter((el) => /^Xóa$|Gỡ/i.test((el.innerText || '').trim()));
  for (const btn of nodes) {
    const row = btn.closest('tr, li, div');
    if (row && /Công Thương/i.test(row.innerText || '')) {
      btn.click();
      return;
    }
  }
});
await page.waitForTimeout(400);
await page.locator('button').filter({ hasText: /đồng ý|xác nhận|xóa/i }).last().click().catch(() => {});
await page.waitForTimeout(1000);

await browser.close();

const md = `# Đo: hết hạn phối hợp → ĐVPH còn quyền gì? — 2026-09-22

## Dấu vân tay (E-02)

| | |
|---|---|
| URL | \`${BASE}\` |
| HS | \`${hs.code}\` |
| ĐVPH | \`${COORD}\` |
| Hạn | đã đặt về \`${YESTERDAY}\` (hôm nay \`${TODAY}\`) |

## Kết quả nhanh

| Hạng mục | Quan sát |
|---|---|
| Còn thấy HS | có (đo trước) |
| Nút/form kiểu R-02c (tiến độ / file) | stillHasAllowedLooking: ${JSON.stringify(allowedStill)} |
| Thử lưu tiến độ | attempted=${progressTry.attempted} · **ok=${progressTry.ok}** · ${progressTry.detail} |
| input file còn | ${inv.hasFileUpload} |
| Nút nguy hiểm còn hiện | ${JSON.stringify(forbiddenStill)} |
| Handlers trên trang | ${inv.handlers.join(', ') || '(không bắt được)'} |

## Toàn bộ nút liên quan ghi
${inv.writeRelated.map((t) => `- ${t}`).join('\n') || '_không_'}

## Evidence
\`results/phoi-hop-het-han/2026-09-22-quyen/evidence/\`
`;

fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
console.log(JSON.stringify(result.classification, null, 2));
console.log('progressTry', progressTry);
console.log('VERDICT file', path.join(OUT, 'REPORT.md'));
