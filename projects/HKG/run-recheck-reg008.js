/**
 * Recheck HKG_REG_008 — Hủy phiên với quan_ly
 * Sửa Automation Issue: tick checkbox dòng rồi bấm Xóa toolbar (không dựa button[title=Xóa] trên row).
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
const SOURCE = 'QA-AUTOTEST-REG-F01-life-20260828';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `recheck-reg008-${STAMP}`);
const TITLE = `QA-AUTOTEST-reg008-${STAMP.slice(0, 16).replace(/T/g, '').replace(/-/g, '')}`;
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
  const line = `[${r.status}] ${r.id} — ${(r.note || '').replace(/\s+/g, ' ').slice(0, 200)}`;
  console.log(line);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), line + '\n');
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function clickBtn(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const all = [...document.querySelectorAll('button, a.btn, .e-btn')];
    const b = [...all].reverse().find((e) => rx.test((e.innerText || '').replace(/\s+/g, ' ').trim()));
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return (b.innerText || '').trim();
  }, re.source);
}

async function login(page, alias) {
  const acc = loadAlias(alias);
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);
}

async function search(page, q) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.locator('#txt-search').fill(q);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  return page.locator('.e-gridcontent .e-row').filter({ hasText: q });
}

/** Tick checkbox dòng rồi bấm nút Xóa trên toolbar */
async function deleteSelectedRow(page, row) {
  const cb = row.locator('input.e-checkselect, .e-checkbox-wrapper input, input[type="checkbox"]').first();
  if ((await cb.count()) > 0) {
    await cb.check({ force: true }).catch(async () => {
      await row.locator('.e-checkbox-wrapper, .e-icons.e-frame').first().click({ force: true });
    });
  } else {
    await row.locator('td').first().click({ force: true });
  }
  await page.waitForTimeout(500);
  await shot(page, '02-ticked');

  // Ưu tiên nút Xóa đỏ toolbar (text), không dùng title trên icon row
  let clicked = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('button, a')];
    const b = btns.find((e) => {
      const t = (e.innerText || '').replace(/\s+/g, ' ').trim();
      return /^Xóa$/i.test(t) || (e.className || '').includes('btn-danger') && /Xóa/i.test(t);
    });
    if (!b) return null;
    b.click();
    return (b.innerText || '').trim();
  });
  if (!clicked) {
    // fallback: title Xóa bất kỳ visible
    const del = page.locator('button:has-text("Xóa"), button[title="Xóa"]').first();
    if ((await del.count()) > 0) {
      await del.click({ force: true });
      clicked = 'Xóa';
    }
  }
  await page.waitForTimeout(800);
  await shot(page, '03-confirm-dialog');
  await clickBtn(page, /^\s*(Đồng ý|Xác nhận|Xóa)\s*$/);
  await page.waitForTimeout(2500);
  return clicked;
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe',
  });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();

  // 1) admin tạo nháp bằng Sao chép
  await login(page, 'admin_A');
  const src = await search(page, SOURCE);
  if ((await src.count()) === 0) throw new Error('Không thấy nguồn ' + SOURCE);
  await src.first().locator('button[title="Sao chép"]').click({ force: true });
  await page.waitForTimeout(1500);
  const inp = page.locator('.modal-dialog input[name="title"], .modal-dialog input[placeholder="Tiêu đề"]').first();
  await inp.waitFor({ state: 'visible', timeout: 15000 });
  await inp.fill(TITLE);
  await clickBtn(page, /^\s*Lưu\s*$/);
  await page.waitForTimeout(2500);
  const created = await search(page, TITLE);
  if ((await created.count()) === 0) throw new Error('Tạo nháp thất bại ' + TITLE);
  await shot(page, '01-draft-created');
  record({ id: 'SETUP', status: 'PASS', note: `Tạo nháp ${TITLE}` });

  // 2) quan_ly xóa đúng cách
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded' }).catch(() => null);
  await page.waitForTimeout(800);
  await login(page, 'quan_ly');
  const rows = await search(page, TITLE);
  if ((await rows.count()) === 0) {
    record({ id: 'HKG_REG_008', status: 'BLOCKED', note: `quan_ly không thấy ${TITLE}` });
  } else {
    const how = await deleteSelectedRow(page, rows.first());
    await shot(page, '04-after-delete');
    // thoát / search lại sạch
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    await page.locator('#txt-search').fill(TITLE);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2500);
    const left = await page.locator('.e-gridcontent .e-row').filter({ hasText: TITLE }).count();
    await shot(page, '05-research');
    const gone = left === 0;
    record({
      id: 'HKG_REG_008',
      status: gone ? 'PASS' : 'FAIL',
      note: `quan_ly delete via tick+toolbar; clicked=${how}; after re-search count=${left}; gone=${gone}`,
      evidence: [
        path.relative(__dirname, path.join(OUT, 'shots', '05-research.png')).replace(/\\/g, '/'),
      ],
    });
  }

  // cleanup admin
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded' }).catch(() => null);
  await page.waitForTimeout(500);
  await login(page, 'admin_A');
  const leftAdmin = await search(page, TITLE);
  while ((await leftAdmin.count()) > 0) {
    await deleteSelectedRow(page, leftAdmin.first()).catch(async () => {
      const del = leftAdmin.first().locator('button[title="Xóa"]').first();
      if ((await del.count()) > 0) {
        await del.click({ force: true });
        await clickBtn(page, /^\s*(Đồng ý|Xác nhận|Xóa)\s*$/);
        await page.waitForTimeout(1500);
      }
    });
    await page.waitForTimeout(1000);
  }
  const still = await search(page, TITLE);
  record({
    id: 'CLEANUP',
    status: (await still.count()) === 0 ? 'PASS' : 'FAIL',
    note: `Còn lại sau cleanup: ${(await still.count())}`,
  });

  await browser.close();
  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      `# Recheck REG_008 — ${STAMP}`,
      '',
      `Fingerprint: ${BASE} · quan_ly · tick dòng + Xóa toolbar`,
      `PASS ${counts.PASS || 0} · FAIL ${counts.FAIL || 0} · BLOCKED ${counts.BLOCKED || 0}`,
      '',
      ...results.map((r) => `- **${r.id}** ${r.status} — ${r.note}`),
    ].join('\n'),
    'utf8'
  );
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: { url: BASE }, counts, results }, null, 2));
  console.log(JSON.stringify({ out: OUT, counts }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
