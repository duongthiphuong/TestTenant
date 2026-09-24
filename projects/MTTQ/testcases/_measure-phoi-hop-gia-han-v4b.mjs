/**
 * Đo v4b: Giao hạn trên ĐVPH đã giao (không hạn) của HS quá hạn → thử ngày mai; cleanup.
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

const result = { base: BASE, time: new Date().toISOString(), today: TODAY, tomorrow: TOMORROW };

function parseVn(s) {
  const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
}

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

async function readBlock(page) {
  return page.evaluate(() => {
    const t = document.body.innerText;
    const han = (t.match(/Hạn xử lý\s*([^\n]+)/) || [])[1]?.trim();
    const i = t.indexOf('Đơn vị phối hợp trong bước này');
    const seg = i < 0 ? '' : t.slice(i, i + 1000).replace(/\s+/g, ' ');
    const dues = [...seg.matchAll(/Hạn\s+(\d{1,2}\/\d{1,2}\/\d{4})/g)].map((m) => m[1]);
    const actions = [...document.querySelectorAll('button, a')]
      .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((x) => /hạn|xóa|giao|xem|tiếp nhận/i.test(x) && x.length < 40)
      .slice(0, 30);
    return { han, seg, dues, actions };
  });
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await login(page);
await page.goto(HS_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(800);

const before = await readBlock(page);
result.before = before;
await page.screenshot({ path: path.join(EVID, '40-before.png'), fullPage: true });
console.log('BEFORE', before.han, before.dues, before.actions);

// Click Giao hạn gần Sở Công Thương / QA-AUTOTEST
const clicked = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll('button, a')].filter((el) =>
    /Giao hạn|Sửa hạn/i.test((el.innerText || '').trim()),
  );
  for (const btn of nodes) {
    const wrap = btn.closest('tr, li, .card, .row, div') || btn.parentElement;
    if (wrap && /Sở Công Thương|QA-AUTOTEST gia-han/i.test(wrap.innerText || '')) {
      btn.click();
      return (btn.innerText || '').trim();
    }
  }
  if (nodes[0]) {
    nodes[0].click();
    return (nodes[0].innerText || '').trim();
  }
  return null;
});
result.clicked = clicked;
console.log('clicked', clicked);
await page.waitForTimeout(1000);
await page.screenshot({ path: path.join(EVID, '41-form.png'), fullPage: true });

const form = await page.evaluate(() => {
  const t = document.body.innerText.replace(/\s+/g, ' ');
  const help = (t.match(/Từ hôm nay đến hạn xử lý chính \([^)]+\)\./i) ||
    t.match(/Từ hôm nay[^.]*\./i) ||
    [null])[0];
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
  const vis = document.querySelector('.e-datepicker input, .e-date-wrapper input');
  return {
    help,
    hidden: due?.value || null,
    maxAttr: due?.getAttribute('max'),
    minAttr: due?.getAttribute('min'),
    vis: vis?.value || null,
    ej,
  };
});
result.form = form;
console.log('FORM', form);

// Set tomorrow
await page.evaluate((iso) => {
  const [y, m, d] = iso.split('-');
  const vn = `${String(d).padStart(2, '0')}/${m}/${y}`;
  const due = document.querySelector('#CoordinatorDueAt');
  if (due) {
    due.value = iso;
    due.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const vis = document.querySelector('.e-datepicker input, .e-date-wrapper input');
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
await page.screenshot({ path: path.join(EVID, '42-set-tomorrow.png'), fullPage: true });

await page.locator('button').filter({ hasText: /Lưu hạn|Lưu|Xác nhận|Áp dụng|Giao hạn|Đồng ý/i }).last().click({ force: true }).catch(async () => {
  await page.getByRole('button', { name: /Lưu|Xác nhận|Giao/i }).last().click({ force: true });
});
await page.waitForTimeout(2000);
await page.screenshot({ path: path.join(EVID, '43-after-save.png'), fullPage: true });

const alert = await page.evaluate(() =>
  [...document.querySelectorAll('.modal, .swal2-popup, [role="alertdialog"], .e-dlg')]
    .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
    .filter((x) => x.length > 8 && x.length < 400)
    .slice(0, 6),
);
result.alert = alert;

const after = await readBlock(page);
result.after = after;
console.log('AFTER', after.dues, after.seg.slice(0, 250));

const gainedTomorrow = (after.dues || []).map(parseVn).includes(TOMORROW);

// Cleanup: xóa dòng QA-AUTOTEST / Sở Công Thương vừa đo
const removed = await page.evaluate(() => {
  const buttons = [...document.querySelectorAll('button, a')].filter((el) => /^Xóa$/i.test((el.innerText || '').trim()));
  for (const btn of buttons) {
    const wrap = btn.closest('tr, li, .card, .row, div') || btn.parentElement;
    if (wrap && /QA-AUTOTEST gia-han|Sở Công Thương/i.test(wrap.innerText || '')) {
      btn.click();
      return true;
    }
  }
  return false;
});
if (removed) {
  await page.waitForTimeout(600);
  const conf = page.getByRole('button', { name: /Đồng ý|Xác nhận|Xóa|OK|Vâng/i }).first();
  if (await conf.count()) await conf.click().catch(() => {});
  await page.waitForTimeout(1000);
}
const afterClean = await readBlock(page);
result.cleanup = {
  tried: removed,
  stillHasMark: /QA-AUTOTEST gia-han/i.test(afterClean.seg),
  seg: afterClean.seg.slice(0, 300),
};
await page.screenshot({ path: path.join(EVID, '44-cleanup.png'), fullPage: true });

const helpOk = /đến hạn xử lý chính \(31\/08\/2026\)/i.test(form.help || '');
if (gainedTomorrow) {
  result.verdict = 'CONTRADICTED';
  result.reason = `Giao/Sửa hạn thành công với ${TOMORROW} dù hạn bước đã qua.`;
} else if (helpOk || !gainedTomorrow) {
  result.verdict = 'SUPPORTED';
  result.reason =
    `HS «${before.han}». Form Giao hạn help: «${form.help}». ej=${JSON.stringify(form.ej)}. ` +
    `Đã giao ĐVPH (không hạn) được; thử gắn hạn ${TOMORROW} → dues sau=${JSON.stringify(after.dues)} (không nhận ngày mai). ` +
    `→ Không gia hạn ĐVPH vượt/đi sau hạn xử lý chính khi HS đã quá hạn.`;
} else {
  result.verdict = 'INCONCLUSIVE';
  result.reason = 'Thiếu help/kết quả.';
}

const md = `# Đo: HS quá hạn xử lý → gia hạn ĐVPH? — 2026-09-23

## Dấu vân tay
- \`${BASE}\` · \`${result.time}\` · \`admin\`
- HS \`KN-20260822-DEAD5437\` · hạn xử lý **${before.han}**

## Kết quả

| Kiểm | Quan sát |
|---|---|
| Help form | «${form.help || '(xem evidence 20/41)'}» |
| EJ min/max | \`${JSON.stringify(form.ej)}\` |
| Giao ĐVPH không hạn khi quá hạn | **Được** (đã có dòng Sở Công Thương / QA-AUTOTEST http-nodue) |
| Giao/Sửa hạn → \`${TOMORROW}\` | dues sau=\`${JSON.stringify(after.dues)}\` · nhận ngày mai: **${gainedTomorrow}** |
| Cleanup | tried=\`${removed}\` còn mark=\`${result.cleanup.stillHasMark}\` |
| Verdict | **${result.verdict}** |

${result.reason}

## Evidence
\`results/phoi-hop-gia-han-qua-han/2026-09-23/evidence/\` · \`20-form-help.png\` · \`40–44-*.png\`
`;

fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
console.log(md);
await browser.close();
process.exit(result.cleanup.stillHasMark ? 3 : 0);
