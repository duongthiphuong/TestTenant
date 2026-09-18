/** Probe: DocLib seed trống? + Chọn từ danh sách phiếu trống trong khi Phiếu của tôi có data */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const seed = require('./seed-batch-data.js');
const OUT = path.join(__dirname, 'results', `_probe-pickers-${Date.now()}`);
fs.mkdirSync(OUT, { recursive: true });

async function shot(page, n) {
  await page.screenshot({ path: path.join(OUT, n + '.png'), fullPage: true }).catch(() => null);
}
async function body(page, n = 2000) {
  return (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, n);
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { apis: [] };

  page.on('response', (res) => {
    const u = res.url();
    if (!/vot|ballot|Document|Library|File|phieu|Pick|meeting/i.test(u)) return;
    if (!/api|Application|abp|swagger/i.test(u) && !u.includes('/api/')) return;
    report.apis.push({ status: res.status(), method: res.request().method(), url: u.slice(0, 220) });
  });

  await seed.login(page, accounts.admin_A);

  // A. DocLib
  await page.goto(seed.BASE + '/DocumentLibrary', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  await shot(page, '01-doclib-root');
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('.e-list-text')].find((e) => /Thư viện cá nhân/i.test(e.innerText || ''));
    if (el) el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, view: window }));
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('.e-list-text')].find((e) => /Tài liệu của tôi/i.test(e.innerText || ''));
    if (el) el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, view: window }));
  });
  await page.waitForTimeout(2000);
  await shot(page, '02-doclib-personal');
  const personal = await body(page, 1800);
  report.doclib = {
    hasQA: /QA-AUTOTEST|SEED|\.pdf/i.test(personal),
    noRecords: /No records|Không có hồ sơ|empty/i.test(personal),
    snippet: personal.slice(0, 800),
  };

  // B. Phiếu của tôi
  await page.goto(seed.BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  let openedMy = await page.evaluate(() => {
    const el = [...document.querySelectorAll('a, .lpx-menu-item-text')].find((e) =>
      /Phiếu biểu quyết của tôi/i.test(e.innerText || '')
    );
    if (!el) return false;
    el.click();
    return true;
  });
  await page.waitForTimeout(2000);
  if (!openedMy) {
    for (const u of ['/my-votings', '/MyVotings', '/votings/my', '/Votings/MyVotes']) {
      await page.goto(seed.BASE + u, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => null);
      await page.waitForTimeout(700);
      if (!/404|Không tìm thấy/i.test(await body(page, 300))) {
        openedMy = true;
        break;
      }
    }
  }
  await shot(page, '03-my-votings');
  report.myVotings = {
    url: page.url(),
    rows: await page.locator('.e-row, table tbody tr').count(),
    snippet: (await body(page, 1200)).slice(0, 900),
  };

  // C. Quản lý phiếu / mẫu
  await page.goto(seed.BASE + '/votings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await shot(page, '04-votings');
  report.votings = {
    url: page.url(),
    rows: await page.locator('.e-row').count(),
    snippet: (await body(page, 1000)).slice(0, 700),
  };

  // D. Edit meeting → Chọn từ danh sách phiếu
  await seed.gotoMeetings(page);
  const search = page.locator('#txt-search').first();
  await search.fill('QA_QC2');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  await page.locator('.e-row').filter({ hasText: 'QA_QC2' }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(2500);
  await page.evaluate(() => {
    const m = document.querySelector('.modal-dialog');
    if (m) m.scrollTop = m.scrollHeight;
  });
  await shot(page, '05-edit');

  report.apis = [];
  const clickedPhieu = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button, a')]
      .reverse()
      .find((e) => /Chọn từ danh sách phiếu/i.test((e.innerText || '').trim()));
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return (b.innerText || '').trim();
  });
  await page.waitForTimeout(3000);
  await shot(page, '06-phieu-picker');
  const pickerBody = await body(page, 2000);
  report.phieuPicker = {
    clicked: clickedPhieu,
    rows: await page.locator('.modal .e-row, .e-dialog .e-row, [role="dialog"] .e-row, .modal table tbody tr').count(),
    empty: /No records|Không có hồ sơ|không có phiếu|trống/i.test(pickerBody),
    snippet: pickerBody.slice(0, 1000),
    dialogTitle: await page.evaluate(() => {
      const h = document.querySelector('.modal.show .modal-title, .e-dialog .e-dlg-header, [role="dialog"] h4, [role="dialog"] .modal-title');
      return h ? (h.innerText || '').trim() : null;
    }),
  };
  report.phieuPickerApis = report.apis.slice(-20);

  // close picker
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((e) => /^\s*(Đóng|Hủy|Close)\s*$/i.test((e.innerText || '').trim()));
    if (b) b.click();
  });
  await page.waitForTimeout(800);

  // E. Chọn từ thư viện tài liệu (trong section tài liệu hoặc form phiếu)
  report.apis = [];
  // mở Tạo phiếu mới để thấy nút chọn thư viện, hoặc nút trên section TL
  const clickedDoc = await page.evaluate(() => {
    const modal = document.querySelector('.modal-dialog') || document.body;
    modal.scrollTop = 0;
    const b = [...document.querySelectorAll('button, a')]
      .reverse()
      .find((e) => /Chọn từ thư viện tài liệu|Chọn từ thư viện/i.test((e.innerText || '').trim()));
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return (b.innerText || '').trim();
  });
  if (!clickedDoc) {
    // thử tạo phiếu để hiện nút
    await page.evaluate(() => {
      const m = document.querySelector('.modal-dialog');
      if (m) m.scrollTop = m.scrollHeight;
      const b = [...document.querySelectorAll('button, a')].find((e) => /Tạo phiếu mới|Thêm phiếu lấy ý kiến/i.test(e.innerText || ''));
      if (b) b.click();
    });
    await page.waitForTimeout(2000);
    await shot(page, '07-ballot-form');
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button, a')]
        .reverse()
        .find((e) => /Chọn từ thư viện tài liệu|Chọn từ thư viện/i.test((e.innerText || '').trim()));
      if (b) b.click();
    });
  }
  await page.waitForTimeout(3000);
  await shot(page, '08-doc-picker');
  const docPick = await body(page, 1500);
  report.docPicker = {
    clicked: clickedDoc || 'via-ballot-form',
    rows: await page.locator('.modal .e-row, .e-dialog .e-row, [role="dialog"] .e-row').count(),
    empty: /No records|Không có|trống/i.test(docPick),
    snippet: docPick.slice(0, 900),
  };
  report.docPickerApis = report.apis.slice(-20);

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log(
    JSON.stringify(
      {
        out: OUT,
        doclib: report.doclib,
        myVotings: { url: report.myVotings.url, rows: report.myVotings.rows },
        votings: { rows: report.votings.rows },
        phieuPicker: report.phieuPicker,
        docPicker: { empty: report.docPicker.empty, rows: report.docPicker.rows, clicked: report.docPicker.clicked },
        phieuApis: report.phieuPickerApis,
        docApis: report.docPickerApis,
      },
      null,
      2
    )
  );
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
