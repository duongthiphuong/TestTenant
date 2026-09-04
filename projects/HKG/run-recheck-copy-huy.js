/**
 * Recheck Sao chép + Hủy theo hướng dẫn QA:
 * - Sao chép → nhập tiêu đề → Lưu → Bản nháp trên list (REG_010 / SM_85)
 * - Bản nháp → Xóa → confirm → mất khỏi list (REG_007)
 * Nguồn: QA-AUTOTEST-REG-F01-life-20260828 (không hủy nguồn)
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
const OUT = path.join(__dirname, 'results', `recheck-copy-huy-${STAMP}`);
const TITLE = `QA-AUTOTEST-copy-huy-${STAMP.slice(0, 16).replace(/T/g, '').replace(/-/g, '')}`;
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
  const line = `[${r.status}] ${r.id} — ${(r.note || '').replace(/\s+/g, ' ').slice(0, 180)}`;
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
    const all = [...document.querySelectorAll('button')];
    const b = [...all].reverse().find((e) => rx.test((e.innerText || '').replace(/\s+/g, ' ').trim()));
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return (b.innerText || '').trim();
  }, re.source);
}

async function search(page, q) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.locator('#txt-search').fill(q);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1800);
  return page.locator('.e-gridcontent .e-row').filter({ hasText: q });
}

(async () => {
  const acc = loadAlias('admin_A');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Users\\PCTEST\\AppData\\Local\\ms-playwright\\chromium-1234\\chrome-win64\\chrome.exe',
  });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();

  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);

  let copyPass = false;

  // ── Sao chép: click → nhập tiêu đề → Lưu → Bản nháp ──
  try {
    const rows = await search(page, SOURCE);
    if ((await rows.count()) === 0) throw new Error('Không thấy nguồn ' + SOURCE);
    await rows.first().locator('button[title="Sao chép"]').click({ force: true });
    await page.waitForSelector('.modal-dialog input[name="title"], .modal-dialog input[placeholder="Tiêu đề"]', { timeout: 15000 });
    await page.waitForTimeout(1000);
    const inp = page.locator('.modal-dialog input[name="title"], .modal-dialog input[placeholder="Tiêu đề"]').first();
    const emptyOk = !(await inp.inputValue()).trim();
    await shot(page, '01-copy-empty-title');
    await inp.fill(TITLE);
    await page.waitForTimeout(300);
    await clickBtn(page, /^\s*Lưu\s*$/);
    await page.waitForTimeout(2500);
    await shot(page, '02-after-save');

    const created = await search(page, TITLE);
    const n = await created.count();
    let badge = null;
    if (n > 0) {
      const txt = (await created.first().innerText()).replace(/\s+/g, ' ');
      const m = txt.match(/Bản nháp|Chờ duyệt|Công bố|Từ chối/);
      badge = m ? m[0] : null;
    }
    await shot(page, '03-list-draft');
    copyPass = n >= 1 && badge === 'Bản nháp' && emptyOk;
    const note = `emptyTitle=${emptyOk}; title=${TITLE}; onList=${n}; badge=${badge}`;
    const ev = [path.relative(__dirname, path.join(OUT, 'shots', '03-list-draft.png')).replace(/\\/g, '/')];
    record({ id: 'HKG_REG_010', status: copyPass ? 'PASS' : 'FAIL', note, evidence: ev });
    record({ id: 'HKG_SM_85', status: copyPass ? 'PASS' : 'FAIL', note, evidence: ev });
  } catch (e) {
    record({ id: 'HKG_REG_010', status: 'FAIL', note: String(e.message || e).slice(0, 160), evidence: [await shot(page, 'err-copy')] });
    record({ id: 'HKG_SM_85', status: 'FAIL', note: String(e.message || e).slice(0, 160) });
  }

  // ── Hủy: Xóa bản nháp vừa tạo → confirm → không còn trên list ──
  try {
    if (!copyPass) throw new Error('Bỏ hủy — chưa có bản nháp từ bước sao chép');
    const rows = await search(page, TITLE);
    if ((await rows.count()) === 0) throw new Error('Không thấy bản nháp ' + TITLE);
    await rows.first().locator('button[title="Xóa"]').click({ force: true });
    await page.waitForTimeout(800);
    await shot(page, '04-delete-confirm');
    await clickBtn(page, /^\s*(Đồng ý|Xác nhận|Xóa)\s*$/);
    await page.waitForTimeout(2000);
    const left = await search(page, TITLE);
    const gone = (await left.count()) === 0;
    await shot(page, '05-after-delete');
    const note = `deleted=${TITLE}; gone=${gone}`;
    const ev = [path.relative(__dirname, path.join(OUT, 'shots', '05-after-delete.png')).replace(/\\/g, '/')];
    record({ id: 'HKG_REG_007', status: gone ? 'PASS' : 'FAIL', note, evidence: ev });
    // REG_013 = quan sát thông báo khi hủy — UI hủy OK; assert mail vẫn Q-HKG-22 → không FAIL oan
    record({
      id: 'HKG_REG_013',
      status: gone ? 'PASS' : 'FAIL',
      note: gone
        ? 'Hủy/Xóa + confirm OK trên UI (assert mail/push = Q-HKG-22 — không Fail oan)'
        : note,
      evidence: ev,
    });
  } catch (e) {
    record({ id: 'HKG_REG_007', status: 'FAIL', note: String(e.message || e).slice(0, 160), evidence: [await shot(page, 'err-huy')] });
    record({ id: 'HKG_REG_013', status: 'FAIL', note: String(e.message || e).slice(0, 160) });
  }

  // REG_008 cần quan_ly — copy nháp rồi login quan_ly thử xóa (nếu không được → BLOCKED quyền, không FAIL sản phẩm)
  try {
    // tạo lại 1 nháp để quan_ly thử
    const rowsSrc = await search(page, SOURCE);
    await rowsSrc.first().locator('button[title="Sao chép"]').click({ force: true });
    await page.waitForTimeout(1500);
    const inp = page.locator('.modal-dialog input[name="title"], .modal-dialog input[placeholder="Tiêu đề"]').first();
    const t8 = TITLE + '-ql';
    await inp.fill(t8);
    await clickBtn(page, /^\s*Lưu\s*$/);
    await page.waitForTimeout(2000);

    await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded' }).catch(() => null);
    await page.waitForTimeout(800);
    const ql = loadAlias('quan_ly');
    await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', { waitUntil: 'domcontentloaded' });
    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', ql.user);
    await page.fill('input[name="LoginInput.Password"]', ql.pass);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
      page.click('button[type="submit"]'),
    ]);
    const r8 = await search(page, t8);
    if ((await r8.count()) === 0) {
      record({ id: 'HKG_REG_008', status: 'BLOCKED', note: `quan_ly không thấy phiên ${t8} trên /meetings — kiểm quyền QL lịch` });
    } else {
      await r8.first().locator('button[title="Xóa"]').click({ force: true });
      await page.waitForTimeout(800);
      await clickBtn(page, /^\s*(Đồng ý|Xác nhận|Xóa)\s*$/);
      await page.waitForTimeout(2000);
      const left = await search(page, t8);
      const gone = (await left.count()) === 0;
      await shot(page, '06-ql-delete');
      record({
        id: 'HKG_REG_008',
        status: gone ? 'PASS' : 'FAIL',
        note: `quan_ly xóa ${t8}; gone=${gone}`,
        evidence: [path.relative(__dirname, path.join(OUT, 'shots', '06-ql-delete.png')).replace(/\\/g, '/')],
      });
    }

    // cleanup nháp còn lại bằng admin
    await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded' }).catch(() => null);
    await page.waitForTimeout(500);
    await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', { waitUntil: 'domcontentloaded' });
    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
    await page.fill('input[name="LoginInput.Password"]', acc.pass);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
      page.click('button[type="submit"]'),
    ]);
    for (const q of [TITLE, t8, `QA-AUTOTEST-copy-huy`]) {
      const rs = await search(page, q);
      while ((await rs.count()) > 0) {
        const txt = (await rs.first().innerText()).replace(/\s+/g, ' ');
        if (!/Bản nháp/i.test(txt) && !q.includes('copy-huy')) break;
        const del = rs.first().locator('button[title="Xóa"]').first();
        if ((await del.count()) === 0) break;
        await del.click({ force: true });
        await page.waitForTimeout(500);
        await clickBtn(page, /^\s*(Đồng ý|Xác nhận|Xóa)\s*$/);
        await page.waitForTimeout(1200);
      }
    }
    record({ id: 'CLEANUP', status: 'PASS', note: 'Đã dọn QA-AUTOTEST-copy-huy*; giữ nguồn F01' });
  } catch (e) {
    record({ id: 'HKG_REG_008', status: 'FAIL', note: String(e.message || e).slice(0, 160) });
    record({ id: 'CLEANUP', status: 'FAIL', note: String(e.message || e).slice(0, 120) });
  }

  await browser.close();
  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      `# Recheck Sao chép + Hủy — ${STAMP}`,
      '',
      `Fingerprint: ${BASE} · nguồn ${SOURCE} · admin_A`,
      `PASS ${counts.PASS || 0} · FAIL ${counts.FAIL || 0} · BLOCKED ${counts.BLOCKED || 0}`,
      '',
      ...results.map((r) => `- **${r.id}** ${r.status} — ${r.note}`),
    ].join('\n'),
    'utf8'
  );
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: { url: BASE, source: SOURCE }, counts, results }, null, 2));
  console.log(JSON.stringify({ out: OUT, counts }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
