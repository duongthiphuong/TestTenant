/** Probe chọn sơ đồ — flow ổn định hơn */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const FIXTURE = 'QA-AUTOTEST-REG-F01-life-20260828';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `probe-sodo-confirm-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function loadAlias(alias) {
  const cells = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes('`' + alias + '`'))
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return { user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return p;
}

async function clickByText(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const btns = [...document.querySelectorAll('button, a.btn')];
    const b = [...btns].reverse().find((e) => rx.test((e.innerText || '').replace(/\s+/g, ' ').trim()));
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return (b.innerText || '').trim();
  }, re.source);
}

(async () => {
  const acc = loadAlias('admin_A');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe',
  });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();

  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);

  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.locator('#txt-search').fill(FIXTURE);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  await page.evaluate((t) => {
    [...document.querySelectorAll('.e-gridcontent .e-row')]
      .find((r) => (r.innerText || '').includes(t))
      ?.querySelector('button[title="Chỉnh sửa"]')
      ?.click();
  }, FIXTURE);
  await page.waitForTimeout(2500);
  await shot(page, '01-edit');

  // Scroll to sơ đồ section in meeting modal and click Sắp xếp chỗ ngồi if present
  await page.evaluate(() => {
    const label = [...document.querySelectorAll('*')].find((e) => e.childNodes.length && /^\s*Sơ đồ chỗ ngồi\s*$/i.test((e.textContent || '').trim()) && e.children.length < 3);
    label?.scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(500);

  let clicked = await clickByText(page, /Sắp xếp chỗ ngồi/);
  if (!clicked) clicked = await clickByText(page, /Chọn sơ đồ phòng họp/);
  await page.waitForTimeout(2500);
  await shot(page, '02-seat-page');

  // Must be on Sắp xếp chỗ ngồi page
  const onSeat = await page.locator('text=Sắp xếp chỗ ngồi').count();
  // Click center Chọn sơ đồ phòng họp
  await clickByText(page, /^\s*Chọn sơ đồ phòng họp\s*$/);
  await page.waitForTimeout(2500);
  await shot(page, '03-picker');

  // Dump all visible dialogs
  const dialogs = await page.evaluate(() =>
    [...document.querySelectorAll('.modal.show, .modal.d-block, .modal-dialog, [role=dialog]')]
      .map((d, i) => ({
        i,
        visible: !!(d.offsetWidth || d.offsetHeight),
        text: (d.innerText || '').replace(/\s+/g, ' ').slice(0, 400),
        checks: d.querySelectorAll('input[type=checkbox]').length,
        buttons: [...d.querySelectorAll('button')].map((b) => (b.innerText || '').trim()).filter(Boolean).slice(0, 15),
      }))
      .filter((x) => x.visible || x.text.length > 20)
  );
  fs.writeFileSync(path.join(OUT, 'dialogs.json'), JSON.stringify(dialogs, null, 2));

  // Prefer dialog with Xác nhận + Chọn sơ đồ
  const pick = await page.evaluate(() => {
    const all = [...document.querySelectorAll('.modal-dialog, [role=dialog], .modal')];
    const picker = all.find((d) => /Xác nhận/i.test(d.innerText || '') && /Chọn sơ đồ|Quản lý phòng họp/i.test(d.innerText || ''));
    if (!picker) return { ok: false, reason: 'picker-not-found', texts: all.map((d) => d.innerText.slice(0, 80)) };
    // click first checkbox or first clickable tile
    const cb = picker.querySelector('input[type=checkbox]');
    if (cb) {
      cb.click();
      return { ok: true, via: 'checkbox', checked: cb.checked };
    }
    const tile = [...picker.querySelectorAll('div, label, img')].find((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 80 && r.height > 60 && r.width < 600;
    });
    if (tile) {
      tile.click();
      return { ok: true, via: 'tile' };
    }
    return { ok: false, reason: 'nothing-to-select', text: picker.innerText.slice(0, 300) };
  });
  await page.waitForTimeout(800);
  await shot(page, '04-selected');

  const confirmed = await page.evaluate(() => {
    const all = [...document.querySelectorAll('.modal-dialog, [role=dialog], .modal')];
    const picker = all.find((d) => /Xác nhận/i.test(d.innerText || '') && /Chọn sơ đồ|Quản lý phòng họp/i.test(d.innerText || ''));
    const btn = [...(picker || document).querySelectorAll('button')].find((b) => /^\s*Xác nhận\s*$/i.test((b.innerText || '').trim()));
    if (!btn) return false;
    btn.click();
    return true;
  });
  await page.waitForTimeout(3000);
  await shot(page, '05-after-xacnhan');

  const state = await page.evaluate(() => {
    const text = document.body.innerText.replace(/\s+/g, ' ');
    const chon = [...document.querySelectorAll('button')].find((b) => /Chọn tất cả/i.test(b.innerText || ''));
    const pickerOpen = [...document.querySelectorAll('.modal-dialog, [role=dialog]')].some(
      (d) => /Xác nhận/i.test(d.innerText || '') && /Quản lý phòng họp/i.test(d.innerText || '')
    );
    return {
      onSapXep: /Sắp xếp chỗ ngồi/i.test(text),
      chuaCoSoDo: /Chưa có sơ đồ nào được chọn/i.test(text),
      chonTatCaDisabled: chon ? !!(chon.disabled || chon.classList.contains('disabled')) : null,
      hasChonTatCa: !!chon,
      pickerOpen,
      snippet: (text.match(/Sắp xếp chỗ ngồi.{0,450}/) || text.match(/Chưa có sơ đồ.{0,120}/) || [''])[0],
    };
  });

  // Close picker if still open then re-read
  if (state.pickerOpen) {
    await clickByText(page, /^\s*Đóng\s*$/);
    await page.waitForTimeout(1500);
    await shot(page, '06-closed-picker');
  }

  const state2 = await page.evaluate(() => {
    const text = document.body.innerText.replace(/\s+/g, ' ');
    const chon = [...document.querySelectorAll('button')].find((b) => /Chọn tất cả/i.test(b.innerText || ''));
    return {
      chuaCoSoDo: /Chưa có sơ đồ nào được chọn/i.test(text),
      chonTatCaDisabled: chon ? !!(chon.disabled || chon.classList.contains('disabled')) : null,
      hasChonTatCa: !!chon,
      snippet: (text.match(/Sắp xếp chỗ ngồi.{0,450}/) || [''])[0],
    };
  });

  const repro =
    pick.ok &&
    confirmed &&
    state2.chuaCoSoDo === true &&
    (state2.chonTatCaDisabled === true || state2.chonTatCaDisabled === null);

  const report = {
    fingerprint: { url: BASE, fixture: FIXTURE, time: new Date().toISOString() },
    onSeatPage: onSeat > 0,
    firstClick: clicked,
    dialogs,
    pick,
    confirmed,
    stateAfterConfirm: state,
    stateAfterClose: state2,
    verdict: repro
      ? 'POTENTIAL_FAILURE Application Bug nghi ngờ: đã chọn + Xác nhận nhưng vẫn «Chưa có sơ đồ nào được chọn» / Chọn tất cả disabled'
      : !pick.ok
        ? 'BLOCKED_PROBE — không tick được sơ đồ trong picker (ô trống / không checkbox) — khớp quan sát preview trắng'
        : 'KHÁC — xem JSON',
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [`# ${STAMP}`, '', `**${report.verdict}**`, '', '```json', JSON.stringify(report, null, 2), '```'].join('\n')
  );
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
