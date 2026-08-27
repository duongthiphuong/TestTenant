/**
 * Kiểm tra fixture phiên «QA_Qc» — có trên list, thành phần, và lịch từng vai trò.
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
const OUT = path.join(__dirname, 'results', 'check-QA_Qc');
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function loadAcc(alias) {
  const line = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split('\n')
    .find((l) => l.includes(`\`${alias}\``));
  const cells = line.split('|').map((s) => s.trim()).filter(Boolean);
  return { alias, user: cells[1].replace(/`/g, ''), pass: cells[2].replace(/`/g, '') };
}

async function login(page, acc) {
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(500);
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2F', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(1500);
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

(async () => {
  const report = { meetingHint: 'QA_Qc', checks: [] };
  const browser = await chromium.launch({ headless: true });

  // 1) admin — tìm phiên trên /meetings
  {
    const acc = loadAcc('admin_A');
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })).newPage();
    await login(page, acc);
    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const search = page.locator('#txt-search').first();
    await search.fill('QA_Qc');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);
    const listShot = await shot(page, 'admin-list');
    const listText = await page.locator('body').innerText();
    const row = page.locator('.e-gridcontent .e-row').filter({ hasText: /QA_Qc/i });
    const rowCount = await row.count();
    let detail = { rowCount, rowTexts: [] };
    for (let i = 0; i < Math.min(rowCount, 5); i++) {
      detail.rowTexts.push((await row.nth(i).innerText()).replace(/\s+/g, ' ').trim());
    }
    report.checks.push({
      who: 'admin_A',
      step: 'search /meetings QA_Qc',
      found: rowCount > 0 || /QA_Qc/i.test(listText),
      detail,
      evidence: [listShot],
    });

    if (rowCount > 0) {
      await row.first().locator('button[title="Chỉnh sửa"]').click({ force: true });
      await page.waitForTimeout(2500);
      const editShot = await shot(page, 'admin-edit');
      const modal = page
        .locator('.modal-dialog.modal-fullscreen')
        .filter({ hasText: /Tạo mới phiên họp|Sửa|Thông tin phiên/i })
        .first();
      const modalText = (await modal.innerText().catch(() => page.locator('body').innerText())).replace(/\s+/g, ' ');
      const hasChuTri = /Chủ trì|Chủ tọa|QA_chutri|chutri/i.test(modalText);
      const rolesSnippet = {
        title: (await page.locator('input[name="title"]').inputValue().catch(() => '')),
        hasChuTriSection: /Chủ trì/i.test(modalText),
        mentions: {
          QA_chutri: /QA_chutri|chutri/i.test(modalText),
          QA_TK: /QA_TK|\bTK\b|Thư ký/i.test(modalText),
          QA_hotro: /QA_hotro|hotro|hỗ trợ/i.test(modalText),
          QA_TV: /QA_TV|\bTV\b/i.test(modalText),
          QA_Qli: /QA_Qli|Qli/i.test(modalText),
          QA_Qc: /QA_Qc/i.test(modalText),
        },
        // chips around thành phần
        chips: await page.evaluate(() => {
          const modal = [...document.querySelectorAll('.modal-dialog')].find((m) =>
            /Thông tin phiên|Tạo mới phiên|Sửa/.test(m.innerText),
          );
          if (!modal) return [];
          return [...modal.querySelectorAll('.e-chips, .e-chipcontent, .name-individual')]
            .map((el) => el.innerText.trim())
            .filter(Boolean)
            .slice(0, 40);
        }),
        statusHint: /Bản nháp|Công bố|Chờ duyệt|Đang diễn ra|Đã kết thúc|Hoàn thành/i.exec(modalText)?.[0] || null,
        snippet: modalText.slice(0, 1200),
      };
      report.checks.push({
        who: 'admin_A',
        step: 'open edit / thành phần',
        found: true,
        detail: rolesSnippet,
        evidence: [editShot],
      });
      await page.keyboard.press('Escape').catch(() => {});
      await page.locator('button:has-text("Đóng")').last().click().catch(() => {});
    }
    await page.context().close();
  }

  // 2) từng vai trò — trang chủ / meetings có thấy QA_Qc không
  for (const alias of ['chu_tri', 'thu_ky', 'ho_tro', 'thanh_vien', 'quan_ly']) {
    const acc = loadAcc(alias);
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })).newPage();
    await login(page, acc);
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const homeShot = await shot(page, `${alias}-home`);
    const homeText = await page.locator('body').innerText();
    const onHome = /QA_Qc/i.test(homeText);

    await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const search = page.locator('#txt-search').first();
    if ((await search.count()) > 0) {
      await search.fill('QA_Qc');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
    }
    const meetShot = await shot(page, `${alias}-meetings`);
    const meetText = await page.locator('body').innerText();
    const onMeetings = /QA_Qc/i.test(meetText) && !/Không có hồ sơ để hiển thị/i.test(meetText);

    report.checks.push({
      who: alias,
      step: 'thấy QA_Qc trên lịch/list',
      found: onHome || onMeetings,
      detail: {
        onHome,
        onMeetings,
        homeHasZero: /0 phiên họp|không có lịch họp/i.test(homeText),
        meetSnippet: meetText.slice(0, 350).replace(/\s+/g, ' '),
      },
      evidence: [homeShot, meetShot],
    });
    await page.context().close();
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));

  // short md
  const lines = [
    '# Check phiên QA_Qc',
    '',
    ...report.checks.map(
      (c) =>
        `- **${c.who}** · ${c.step}: ${c.found ? 'CÓ' : 'KHÔNG'} — ${JSON.stringify(c.detail).slice(0, 200)}`,
    ),
  ];
  fs.writeFileSync(path.join(OUT, 'RESULT.md'), lines.join('\n'));
  console.log(JSON.stringify(report, null, 2));
  console.log('OUT', OUT);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
