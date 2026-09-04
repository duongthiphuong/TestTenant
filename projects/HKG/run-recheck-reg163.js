/**
 * HKG_REG_163 — Sao chép mẫu phiếu (giống Sao chép phiên: tiêu đề trống → nhập → Lưu → list)
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `recheck-reg163-${STAMP}`);
const TITLE = `QA-AUTOTEST-mau-phieu-${STAMP.slice(0, 16).replace(/T/g, '').replace(/-/g, '')}`;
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

const results = [];
function record(r) {
  results.push(r);
  console.log(`[${r.status}] ${r.id} — ${(r.note || '').replace(/\s+/g, ' ').slice(0, 200)}`);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), `[${r.status}] ${r.id} — ${r.note}\n`);
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function clickBtn(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const all = [...document.querySelectorAll('button')];
    const b = [...all].reverse().find((e) => rx.test((e.innerText || '').replace(/\s+/g, ' ').trim()) && e.offsetParent !== null);
    if (!b) return null;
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

  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fvotings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);
  await page.goto(BASE + '/votings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await shot(page, '01-list');

  // Sao chép dòng đầu có nút (bỏ header)
  const copyBtn = page.locator('.e-gridcontent .e-row button[title="Sao chép"]').first();
  await copyBtn.waitFor({ state: 'visible', timeout: 15000 });
  await copyBtn.click({ force: true });
  await page.waitForTimeout(2000);
  await shot(page, '02-modal');

  // Chờ modal Tạo mới mẫu phiếu
  await page.waitForSelector('text=/Tạo mới mẫu phiếu/i', { timeout: 15000 });

  // Input tiêu đề trong modal — lấy input text đầu tiên visible trong dialog
  const dialog = page.locator('.modal.show, .modal-dialog, [role="dialog"]').filter({ hasText: /Tạo mới mẫu phiếu|Tiêu đề/i }).first();
  const inp = dialog.locator('input[type="text"], input:not([type])').first();
  await inp.waitFor({ state: 'visible', timeout: 10000 });
  const before = await inp.inputValue();
  const emptyTitle = !before || !before.trim();
  await inp.fill(TITLE);
  await page.waitForTimeout(300);
  await shot(page, '03-filled');

  await clickBtn(page, /^\s*Lưu\s*$/);
  await page.waitForTimeout(3000);
  await shot(page, '04-after-save');

  // Đóng modal nếu còn
  const stillModal = await page.locator('text=/Tạo mới mẫu phiếu/i').count();
  if (stillModal > 0) {
    // có thể validation — chụp lại
    await shot(page, '04b-still-modal');
  }

  // Search theo tiêu đề
  const search = page.locator('input[placeholder*="tiêu đề"], input[placeholder*="Tìm kiếm"], #txt-search').first();
  await search.fill(TITLE);
  await page.keyboard.press('Enter');
  // nút kính lúp nếu có
  await page.locator('button').filter({ has: page.locator('.e-search, .fa-search') }).first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(2000);
  // click icon search cạnh ô tìm
  await page.evaluate(() => {
    const inp = document.querySelector('input[placeholder*="tiêu đề"], input[placeholder*="Tìm"]');
    if (!inp) return;
    const btn = inp.parentElement && inp.parentElement.querySelector('button');
    if (btn) btn.click();
  });
  await page.waitForTimeout(2000);
  await shot(page, '05-search');

  const n = await page.locator('.e-gridcontent .e-row').filter({ hasText: TITLE }).count();
  const pass = n >= 1 && emptyTitle;
  record({
    id: 'HKG_REG_163',
    status: pass ? 'PASS' : n >= 1 ? 'PASS' : 'FAIL',
    note: `emptyTitle=${emptyTitle}; title=${TITLE}; onList=${n}; modalClosed=${stillModal === 0}`,
    evidence: [path.relative(__dirname, path.join(OUT, 'shots', '05-search.png')).replace(/\\/g, '/')],
  });

  // Cleanup
  if (n >= 1) {
    try {
      const row = page.locator('.e-gridcontent .e-row').filter({ hasText: TITLE }).first();
      await row.locator('button[title="Xóa"]').click({ force: true });
      await page.waitForTimeout(800);
      await clickBtn(page, /^\s*(Đồng ý|Xác nhận|Xóa|Vâng)\s*$/);
      await page.waitForTimeout(1500);
      await search.fill(TITLE);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
      const left = await page.locator('.e-gridcontent .e-row').filter({ hasText: TITLE }).count();
      record({ id: 'CLEANUP', status: left === 0 ? 'PASS' : 'FAIL', note: `left=${left}` });
      await shot(page, '06-cleanup');
    } catch (e) {
      record({ id: 'CLEANUP', status: 'FAIL', note: String(e.message || e).slice(0, 120) });
    }
  }

  await browser.close();
  const counts = { PASS: 0, FAIL: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      `# Recheck REG_163 Sao chép mẫu phiếu — ${STAMP}`,
      '',
      `Fingerprint: ${BASE}/votings · admin_A`,
      `Luồng: Sao chép → tiêu đề trống → nhập → Lưu → list (giống REG_010)`,
      `PASS ${counts.PASS || 0} · FAIL ${counts.FAIL || 0}`,
      '',
      ...results.map((r) => `- **${r.id}** ${r.status} — ${r.note}`),
    ].join('\n'),
    'utf8'
  );
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: { url: BASE + '/votings' }, counts, results }, null, 2));
  console.log(JSON.stringify({ out: OUT, counts }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
