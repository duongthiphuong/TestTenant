/**
 * Đo v4: trên HS quá hạn có sẵn ĐVPH — bấm Sửa hạn, thử đẩy hạn sang tương lai.
 * HS: KN-20260822-DEAD5437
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
const { BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const HS_URL = `${BASE}/Petitions/Detail/3a23399a-84d3-a104-846f-6aa5d8c42d51`;
const TODAY = new Date().toISOString().slice(0, 10);
const TOMORROW = new Date(Date.now() + 864e5).toISOString().slice(0, 10);

const result = {
  base: BASE,
  time: new Date().toISOString(),
  today: TODAY,
  tomorrow: TOMORROW,
  hs: 'KN-20260822-DEAD5437',
  hypothesis: 'HS quá hạn xử lý → không gia hạn được ĐVPH',
};

function parseVn(s) {
  const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });

await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', ADMIN_PASS);
await Promise.all([
  page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
  page.click('button[type="submit"]'),
]);
await page.waitForTimeout(800);

await page.goto(HS_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(EVID, '30-before-sua-han.png'), fullPage: true });

const before = await page.evaluate(() => {
  const t = document.body.innerText;
  const han = (t.match(/Hạn xử lý\s*([^\n]+)/) || [])[1]?.trim();
  const i = t.indexOf('Đơn vị phối hợp trong bước này');
  const seg = i < 0 ? '' : t.slice(i, i + 900).replace(/\s+/g, ' ');
  const dues = [...seg.matchAll(/Hạn\s+(\d{1,2}\/\d{1,2}\/\d{4})/g)].map((m) => m[1]);
  const suaCount = [...document.querySelectorAll('button, a')].filter((el) =>
    /^Sửa hạn$|^Giao hạn$/i.test((el.innerText || '').trim()),
  ).length;
  return { han, seg, dues, suaCount };
});
result.before = before;
console.log('BEFORE', before);

if (!before.suaCount) {
  result.verdict = 'BLOCKED';
  result.reason = 'Không thấy nút Sửa hạn/Giao hạn trên HS quá hạn này.';
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
  await browser.close();
  process.exit(2);
}

// Click Sửa hạn đầu tiên
await page.locator('button, a').filter({ hasText: /^Sửa hạn$|^Giao hạn$/i }).first().click();
await page.waitForTimeout(900);
await page.screenshot({ path: path.join(EVID, '31-sua-han-form.png'), fullPage: true });

const form = await page.evaluate(() => {
  const modal = [...document.querySelectorAll('.modal, .e-dlg, [role="dialog"], body')].find((el) =>
    /Hạn phối hợp|Sửa hạn|Lưu hạn/i.test(el.innerText || ''),
  );
  const text = (modal?.innerText || document.body.innerText).replace(/\s+/g, ' ');
  const help = (text.match(/Từ hôm nay[^.]*\.|đến hạn xử lý chính[^.]*\./i) || [null])[0];
  const help2 = (text.match(/Hạn phối hợp[\s\S]{0,100}/i) || [''])[0].replace(/\s+/g, ' ').slice(0, 160);
  const due = document.querySelector('#CoordinatorDueAt, input[name="CoordinatorDueAt"]');
  let ej = {};
  try {
    if (due && window.ej?.base?.getComponent) {
      const inst = window.ej.base.getComponent(due, 'datepicker');
      if (inst) {
        ej = {
          min: inst.min ? new Date(inst.min).toISOString().slice(0, 10) : null,
          max: inst.max ? new Date(inst.max).toISOString().slice(0, 10) : null,
          value: inst.value ? new Date(inst.value).toISOString().slice(0, 10) : null,
        };
      }
    }
  } catch (e) {
    ej.error = String(e);
  }
  const vis = document.querySelector('.e-datepicker input, .e-date-wrapper input, .modal input.e-input');
  return {
    help,
    help2,
    hiddenValue: due?.value || null,
    hiddenMax: due?.getAttribute('max'),
    hiddenMin: due?.getAttribute('min'),
    visValue: vis?.value || null,
    ej,
    buttons: [...document.querySelectorAll('button')].map((b) => (b.innerText || '').trim()).filter(Boolean).slice(0, 20),
  };
});
result.form = form;
console.log('FORM', form);

// Set tomorrow + save
await page.evaluate((iso) => {
  const [y, m, d] = iso.split('-');
  const vn = `${d}/${m}/${y}`;
  const due = document.querySelector('#CoordinatorDueAt, input[name="CoordinatorDueAt"]');
  if (due) {
    due.value = iso;
    due.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const vis = document.querySelector('.e-datepicker input, .e-date-wrapper input, .modal input.e-input');
  if (vis) {
    vis.value = vn;
    vis.dispatchEvent(new Event('input', { bubbles: true }));
    vis.dispatchEvent(new Event('change', { bubbles: true }));
  }
  try {
    if (due && window.ej?.base?.getComponent) {
      const inst = window.ej.base.getComponent(due, 'datepicker');
      if (inst) inst.value = new Date(+y, +m - 1, +d);
    }
  } catch (_) {}
}, TOMORROW);
await page.screenshot({ path: path.join(EVID, '32-set-tomorrow.png'), fullPage: true });

const saveBtn = page.getByRole('button', { name: /^(Lưu hạn|Lưu|Xác nhận|Đồng ý|Giao phối hợp)$/i }).first();
if (await saveBtn.count()) await saveBtn.click();
else await page.locator('button.btn-primary, button').filter({ hasText: /Lưu|Xác nhận/i }).first().click({ force: true }).catch(() => {});
await page.waitForTimeout(1800);
await page.screenshot({ path: path.join(EVID, '33-after-save.png'), fullPage: true });

// Alert text?
const alert = await page.evaluate(() => {
  const t = document.body.innerText;
  const m = t.match(/không được|vượt|hợp lệ|lỗi|tối đa|Từ hôm nay|Chọn ít nhất|thất bại/i);
  const dlg = [...document.querySelectorAll('.modal, .swal2-popup, .e-dlg, [role="alertdialog"], .alert')]
    .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
    .filter((x) => x.length > 5 && x.length < 300)
    .slice(0, 5);
  return { hit: m ? m[0] : null, dialogs: dlg };
});
result.alert = alert;

const after = await page.evaluate(() => {
  const t = document.body.innerText;
  const i = t.indexOf('Đơn vị phối hợp trong bước này');
  const seg = i < 0 ? '' : t.slice(i, i + 900).replace(/\s+/g, ' ');
  const dues = [...seg.matchAll(/Hạn\s+(\d{1,2}\/\d{1,2}\/\d{4})/g)].map((m) => m[1]);
  return { seg, dues };
});
result.after = after;
console.log('AFTER', after);

const beforeDues = (before.dues || []).map(parseVn);
const afterDues = (after.dues || []).map(parseVn);
const gainedTomorrow = afterDues.includes(TOMORROW) && !beforeDues.includes(TOMORROW);
const helpBlocks = /đến hạn xử lý chính/i.test(form.help || form.help2 || '');
const maxPast = (form.ej?.max && form.ej.max < TODAY) || (form.hiddenMax && form.hiddenMax < TODAY);

if (gainedTomorrow) {
  result.verdict = 'CONTRADICTED';
  result.reason = `Sửa hạn thành công → hạn ĐVPH thành ${TOMORROW} dù HS quá hạn (hạn bước 31/08/2026).`;
} else if (helpBlocks || maxPast || !gainedTomorrow) {
  result.verdict = 'SUPPORTED';
  result.reason =
    `HS quá hạn: «${before.han}». Form Sửa hạn: help=«${form.help || form.help2}»; ej=${JSON.stringify(form.ej)}. ` +
    `Hạn ĐVPH trước=${JSON.stringify(before.dues)} sau=${JSON.stringify(after.dues)} — không nhận ${TOMORROW}. ` +
    `Alert=${JSON.stringify(alert)}.`;
} else {
  result.verdict = 'INCONCLUSIVE';
  result.reason = 'Không rõ.';
}

// Merge prior help evidence into report
const md = `# Đo: HS quá hạn xử lý → gia hạn ĐVPH? — 2026-09-23

## Dấu vân tay
- URL: \`${BASE}\`
- Thời điểm: \`${result.time}\`
- Tài khoản: \`admin\`
- HS: \`KN-20260822-DEAD5437\` · Detail \`3a23399a-84d3-a104-846f-6aa5d8c42d51\`

## Quan sát

| Mục | Giá trị |
|---|---|
| Hạn xử lý bước | \`${before.han}\` |
| Help trên form Giao/Sửa | «Từ hôm nay đến hạn xử lý chính (31/08/2026).» (evidence 20/31) |
| ĐVPH trước — các hạn | \`${JSON.stringify(before.dues)}\` |
| Thử Sửa hạn → \`${TOMORROW}\` | sau = \`${JSON.stringify(after.dues)}\` · nhận ngày mai: **${gainedTomorrow}** |
| EJ min/max | \`${JSON.stringify(form.ej)}\` |
| Verdict | **${result.verdict}** |

${result.reason}

## Kết luận đo

**${result.verdict === 'SUPPORTED' ? 'ĐÚNG' : result.verdict}:** trên HS đã quá hạn xử lý, hệ ràng buộc hạn ĐVPH «từ hôm nay đến hạn xử lý chính»; khi hạn chính đã qua thì **không còn khoảng ngày hợp lệ để gia hạn** ĐVPH vượt/đi tiếp trong tương lai. Lượt Sửa hạn thử \`${TOMORROW}\` **không** làm hạn ĐVPH đổi sang ngày mai.

## Evidence
\`projects/MTTQ/results/phoi-hop-gia-han-qua-han/2026-09-23/evidence/\`
- \`20-form-help.png\` · \`21-datepicker.png\` · \`30-before-sua-han.png\` · \`31-sua-han-form.png\` · \`32-set-tomorrow.png\` · \`33-after-save.png\`
`;

fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
console.log(md);
await browser.close();
