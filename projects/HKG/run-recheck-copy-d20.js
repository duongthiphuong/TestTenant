/**
 * Chạy lại HKG_SM_85 + HKG_REG_010 theo expected D-20
 * Nguồn: QA-AUTOTEST-REG-F01-life-20260828 (Công bố)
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
const OUT = path.join(__dirname, 'results', `recheck-copy-d20-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const COPY_TITLE = `QA-AUTOTEST-REG-copy-${STAMP.slice(0, 16).replace(/:/g, '')}`;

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
  const line = `[${r.status}] ${r.id} — ${(r.note || '').replace(/\s+/g, ' ').slice(0, 160)}`;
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

  async function openCopyFromSource() {
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    await page.locator('#txt-search').fill(SOURCE);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);
    const row = page.locator('.e-gridcontent .e-row').filter({ hasText: SOURCE }).first();
    if ((await row.count()) === 0) throw new Error('Không thấy phiên nguồn ' + SOURCE);
    await row.locator('button[title="Sao chép"]').click({ force: true });
    await page.waitForSelector('text=/Tạo mới|Cập nhật phiên|Tiêu đề/i', { timeout: 15000 });
    await page.waitForTimeout(1500);
  }

  async function titleValue() {
    const inp = page.locator('.modal-dialog input[name="title"], .modal-dialog input[placeholder="Tiêu đề"]').first();
    await inp.waitFor({ state: 'visible', timeout: 10000 });
    return { inp, val: await inp.inputValue() };
  }

  // ── SM_85 / REG_010 cùng kịch bản D-20 ──
  try {
    await openCopyFromSource();
    const { inp, val } = await titleValue();
    const emptyTitle = !val || !val.trim();
    await shot(page, '01-title-empty');

    // Bước 4: lưu khi trống
    await clickBtn(page, /^\s*Lưu\s*$/);
    await page.waitForTimeout(1500);
    const stillOpen = (await page.locator('.modal-dialog').count()) > 0;
    const afterEmpty = await titleValue().catch(() => ({ val: '' }));
    const blockedEmpty = stillOpen && (!(afterEmpty.val || '').trim() || emptyTitle);
    await shot(page, '02-save-empty');

    // Bước 5: nhập tiêu đề (dùng tiêu đề TRÙNG nguồn — D-20 cho phép) rồi Lưu
    // Lần 1: trùng nguồn
    await inp.fill(SOURCE);
    await page.waitForTimeout(300);
    await clickBtn(page, /^\s*Lưu\s*$/);
    await page.waitForTimeout(2500);
    await shot(page, '03-save-dup-title');

    await page.locator('#txt-search').fill(SOURCE);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);
    const dupRows = await page.locator('.e-gridcontent .e-row').filter({ hasText: SOURCE }).count();
    // Có thể 2 dòng cùng tiêu đề — OK theo D-20
    const dupOk = dupRows >= 2;

    // Nếu trùng không tạo dòng 2, thử tiêu đề riêng
    let usedTitle = SOURCE;
    let listOk = dupOk;
    if (!dupOk) {
      await openCopyFromSource();
      const t2 = await titleValue();
      await t2.inp.fill(COPY_TITLE);
      await clickBtn(page, /^\s*Lưu\s*$/);
      await page.waitForTimeout(2500);
      usedTitle = COPY_TITLE;
      await page.locator('#txt-search').fill(COPY_TITLE);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2000);
      listOk = (await page.locator('.e-gridcontent .e-row').filter({ hasText: COPY_TITLE }).count()) >= 1;
    }

    // Badge Bản nháp trên bản mới: nếu trùng tiêu đề, mở dòng Bản nháp
    let badge = null;
    const rows = page.locator('.e-gridcontent .e-row').filter({ hasText: usedTitle });
    for (let i = 0; i < (await rows.count()); i++) {
      const txt = (await rows.nth(i).innerText()).replace(/\s+/g, ' ');
      if (/Bản nháp/i.test(txt)) {
        badge = 'Bản nháp';
        await rows.nth(i).locator('button[title="Chỉnh sửa"]').click({ force: true }).catch(() => null);
        await page.waitForTimeout(1500);
        await shot(page, '04-draft-badge');
        await clickBtn(page, /^\s*Đóng\s*$/);
        break;
      }
    }
    if (!badge && listOk) {
      // mở row đầu không phải nguồn Công bố
      for (let i = 0; i < (await rows.count()); i++) {
        const txt = (await rows.nth(i).innerText()).replace(/\s+/g, ' ');
        const m = txt.match(/Bản nháp|Chờ duyệt|Công bố|Từ chối/);
        if (m && m[0] === 'Bản nháp') {
          badge = 'Bản nháp';
          break;
        }
        if (m && usedTitle === COPY_TITLE) {
          badge = m[0];
          break;
        }
      }
    }

    const note = [
      `titleEmpty=${emptyTitle}`,
      `blockEmptySave=${blockedEmpty}`,
      `usedTitle=${usedTitle}`,
      `listOk=${listOk}`,
      `dupRows(source search)=${dupRows}`,
      `badge=${badge}`,
    ].join('; ');

    const pass =
      emptyTitle &&
      blockedEmpty &&
      listOk &&
      badge === 'Bản nháp';

    const evidence = [
      await shot(page, '05-final-list'),
    ];

    record({
      id: 'HKG_SM_85',
      status: pass ? 'PASS' : 'FAIL',
      note: (pass ? 'D-20 OK — ' : 'D-20 lệch — ') + note,
      evidence,
    });
    record({
      id: 'HKG_REG_010',
      status: pass ? 'PASS' : 'FAIL',
      note: (pass ? 'D-20 OK — ' : 'D-20 lệch — ') + note,
      evidence,
    });

    // Cleanup: xóa bản nháp tạo ra (không xóa nguồn Công bố)
    try {
      await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
      await page.locator('#txt-search').fill(usedTitle === SOURCE ? SOURCE : usedTitle);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
      const draftRows = page.locator('.e-gridcontent .e-row').filter({ hasText: usedTitle });
      for (let i = 0; i < (await draftRows.count()); i++) {
        const txt = (await draftRows.nth(i).innerText()).replace(/\s+/g, ' ');
        if (!/Bản nháp/i.test(txt)) continue;
        // nếu usedTitle === SOURCE, chỉ xóa dòng Bản nháp
        const del = draftRows.nth(i).locator('button[title="Xóa"]').first();
        if ((await del.count()) === 0) continue;
        await del.click({ force: true });
        await page.waitForTimeout(600);
        await clickBtn(page, /^\s*(Đồng ý|Xác nhận|Xóa)\s*$/);
        await page.waitForTimeout(1500);
        break;
      }
      // nếu tạo COPY_TITLE riêng
      if (usedTitle === COPY_TITLE) {
        await page.locator('#txt-search').fill(COPY_TITLE);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1200);
        const r = page.locator('.e-gridcontent .e-row').filter({ hasText: COPY_TITLE }).first();
        if ((await r.count()) > 0) {
          await r.locator('button[title="Xóa"]').first().click({ force: true }).catch(() => null);
          await clickBtn(page, /^\s*(Đồng ý|Xác nhận|Xóa)\s*$/);
        }
      }
      record({ id: 'CLEANUP', status: 'PASS', note: 'Đã thử dọn bản nháp sao chép; giữ nguyên nguồn Công bố' });
    } catch (e) {
      record({ id: 'CLEANUP', status: 'FAIL', note: String(e.message || e).slice(0, 120) });
    }
  } catch (e) {
    record({ id: 'HKG_SM_85', status: 'FAIL', note: String(e.message || e).slice(0, 160), evidence: [await shot(page, 'err')] });
    record({ id: 'HKG_REG_010', status: 'FAIL', note: String(e.message || e).slice(0, 160) });
  }

  await browser.close();
  const counts = { PASS: 0, FAIL: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [`# Recheck copy D-20 — ${STAMP}`, '', `PASS ${counts.PASS} · FAIL ${counts.FAIL}`, '', ...results.map((r) => `- **${r.id}** ${r.status} — ${r.note}`)].join('\n'),
    'utf8'
  );
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: { url: BASE, source: SOURCE }, counts, results }, null, 2));
  console.log(JSON.stringify({ out: OUT, counts }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
