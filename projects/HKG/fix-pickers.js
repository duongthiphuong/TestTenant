/**
 * Fix 2 picker trống:
 * A) Vào đúng «Tài liệu của tôi» → upload PDF hợp lệ hơn → verify lưới + picker thư viện
 * B) Tạo phiếu đủ field (mẫu, tiêu đề, giờ, điều hành, voter) bằng Playwright fill
 *    → verify «Chọn từ danh sách phiếu» có dòng PREFIX
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const seed = require('./seed-batch-data.js');
const BASE = seed.BASE;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `fix-pickers-${STAMP}`);
const PREFIX = `QA-AUTOTEST-FX-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
async function shot(page, n) {
  await page.screenshot({ path: path.join(OUT, 'shots', n + '.png'), fullPage: true }).catch(() => null);
}
async function body(page, n = 2000) {
  return (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, n);
}
async function clickRe(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const b = [...document.querySelectorAll('button, a')]
      .reverse()
      .find((e) => rx.test(((e.innerText || '') + ' ' + (e.title || '')).replace(/\s+/g, ' ').trim()) && e.offsetParent !== null);
    if (!b) return null;
    b.click();
    return ((b.innerText || '') + '').trim().slice(0, 60);
  }, re.source || String(re));
}

/** PDF tối thiểu hợp lệ hơn (tránh File upload canceled) */
function makeBetterPdf(filePath, label) {
  // dùng buffer binary-ish content
  const content = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792]
/Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 55 >>
stream
BT /F1 24 Tf 100 700 Td (${label}) Tj ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000266 00000 n 
0000000371 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
444
%%EOF
`;
  fs.writeFileSync(filePath, content, 'binary');
  return filePath;
}

async function dbl(page, text) {
  await page.evaluate((t) => {
    const nodes = [...document.querySelectorAll('.e-list-text, .e-list-item, .e-row, td, span')];
    const el = nodes.find((e) => (e.innerText || '').trim() === t || (e.innerText || '').trim().startsWith(t));
    if (!el) return;
    el.scrollIntoView({ block: 'center' });
    el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }));
  }, text);
  await page.waitForTimeout(1800);
}

async function seedIntoTaiLieuCuaToi(page) {
  const r = { steps: [] };
  await page.goto(BASE + '/DocumentLibrary', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  await dbl(page, 'Thư viện cá nhân');
  await shot(page, 'd1-personal');
  await dbl(page, 'Tài liệu của tôi');
  await shot(page, 'd2-cuatoi');
  let t = await body(page, 800);
  r.inFolder = /Tài liệu của tôi|No records|\.pdf/i.test(t) && !/Tài liệu cần duyệt/i.test(t);
  // nếu vẫn thấy 4 folder → chưa vào
  if (/Tài liệu cần duyệt/i.test(t)) {
    // click grid row
    await page.evaluate(() => {
      const row = [...document.querySelectorAll('.e-row')].find((x) => /Tài liệu của tôi/i.test(x.innerText || ''));
      if (row) row.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, view: window }));
    });
    await page.waitForTimeout(2000);
    await shot(page, 'd2b-cuatoi');
    t = await body(page, 800);
    r.inFolder = !/Tài liệu cần duyệt/i.test(t);
  }
  r.before = t.slice(0, 400);

  const names = [];
  for (let i = 1; i <= 2; i++) {
    const name = `${PREFIX}-doc-${i}.pdf`;
    const fp = makeBetterPdf(path.join(OUT, 'files', name), `FXDOC${i}`);
    const fi = page.locator('#file_upload, input[type="file"]').first();
    await fi.setInputFiles(fp);
    await page.waitForTimeout(4000);
    // đóng dialog upload nếu còn
    const canceled = /File upload canceled|Không thể tải lên/i.test(await body(page, 600));
    await clickRe(page, /Giữ cả hai|Thay thế|Đóng|Close/i);
    await page.waitForTimeout(800);
    names.push({ name, canceled });
  }
  await clickRe(page, /Làm mới/i);
  await page.waitForTimeout(1500);
  await shot(page, 'd3-after');
  const after = await body(page, 1500);
  r.names = names;
  r.visible = names.some((n) => after.includes(n.name.replace(/\.pdf$/i, '')) || after.includes(PREFIX));
  r.afterSnippet = after.slice(0, 500);
  // Duyệt
  await page.evaluate((stem) => {
    const rows = [...document.querySelectorAll('.e-row')].filter((r) => (r.innerText || '').includes(stem));
    for (const row of rows) {
      const cb = row.querySelector('input[type="checkbox"]');
      if (cb && !cb.checked) cb.click();
    }
  }, PREFIX);
  await clickRe(page, /^\s*Duyệt\s*$/);
  await page.waitForTimeout(800);
  await clickRe(page, /Đồng ý|Xác nhận/i);
  await page.waitForTimeout(1000);
  await shot(page, 'd4-duyet');
  return r;
}

async function createBallotProper(page, accounts) {
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /Thêm mới/i }).click();
  await page.waitForTimeout(2000);
  await shot(page, 'b1-form');

  const title = `${PREFIX}-phieu`;
  const modal = page.locator('.modal').last();

  // Chọn mẫu phiếu — dropdown đầu
  await modal.locator('.e-ddl, .e-dropdownlist, select').first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(700);
  await page.locator('li.e-list-item, .e-popup li').first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(500);

  // Tiêu đề — getByRole / placeholder
  const titleInp = modal.getByRole('textbox', { name: /Tiêu đề/i }).or(modal.locator('input').nth(1));
  await titleInp.click({ force: true }).catch(() => null);
  await titleInp.fill(title).catch(async () => {
    await page.keyboard.type(title, { delay: 15 });
  });

  // Thời gian: click radio + fill spin
  await modal.getByText(/Chọn thời gian biểu quyết/i).click({ force: true }).catch(() => null);
  const spins = modal.locator('input[role="spinbutton"]');
  if ((await spins.count()) >= 1) {
    await spins.nth(0).click({ force: true });
    await spins.nth(0).fill('30');
  }
  if ((await spins.count()) >= 2) {
    await spins.nth(1).click({ force: true });
    await spins.nth(1).fill('0');
  }
  // fallback type vào ô gần "giờ"
  await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop();
    if (!root) return;
    const inputs = [...root.querySelectorAll('input')].filter((e) => e.offsetParent && e.type !== 'checkbox' && e.type !== 'hidden');
    for (const inp of inputs) {
      const ctx = (inp.closest('div')?.innerText || '').slice(0, 40);
      if (/giờ/i.test(ctx) && !inp.value) {
        inp.focus();
        inp.value = '30';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (/phút/i.test(ctx) && !inp.value) {
        inp.value = '0';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  });

  // Người điều hành
  async function pick(label, user) {
    const box = modal.getByText(label, { exact: false }).first();
    await box.click({ force: true }).catch(() => null);
    const inp = modal.locator('input[type="text"]').filter({ hasNot: page.locator('[readonly]') });
    // tìm input gần label
    await page.evaluate(
      ({ label, user }) => {
        const root = [...document.querySelectorAll('.modal')].pop();
        const lab = [...root.querySelectorAll('label, span, div')].find((e) =>
          new RegExp(label, 'i').test((e.innerText || '').trim().slice(0, 50))
        );
        const inp =
          lab?.closest('.form-group, .mb-3, div')?.querySelector('input[type="text"]') ||
          lab?.parentElement?.querySelector('input');
        if (!inp) return;
        inp.focus();
        inp.click();
        inp.value = user;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      },
      { label, user }
    );
    await page.waitForTimeout(900);
    await page.keyboard.press('ArrowDown').catch(() => null);
    await page.keyboard.press('Enter').catch(() => null);
    await page.evaluate((u) => {
      const it = [...document.querySelectorAll('li, .e-list-item')].find((e) => (e.innerText || '').includes(u));
      if (it) it.click();
    }, user);
    await page.waitForTimeout(400);
  }

  await pick('Người điều hành', accounts.chu_tri.user);
  await pick('biểu quyết', accounts.thanh_vien.user);
  await pick('biểu quyết', accounts.chu_tri.user);

  await shot(page, 'b2-filled');
  await clickRe(page, /^\s*Hoàn thành\s*$/);
  await page.waitForTimeout(3000);
  const fail = /Vui lòng điền đầy đủ|không được bỏ trống|không hợp lệ/i.test(await body(page, 800));
  await shot(page, 'b3-after');
  // nếu fail → Lưu nháp
  if (fail) {
    await clickRe(page, /^\s*Lưu nháp\s*$/);
    await page.waitForTimeout(2000);
  }
  // reload list
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const list = await body(page, 2000);
  await shot(page, 'b4-list');
  return {
    title,
    fail,
    onList: list.includes(PREFIX),
    noiSuDung: (() => {
      const i = list.indexOf(PREFIX);
      if (i < 0) return null;
      return list.slice(i, i + 200);
    })(),
  };
}

async function verifyPhieuPicker(page) {
  await seed.gotoMeetings(page);
  const mtg = `${PREFIX}-mtg`;
  await seed.createDraftByCopy(page, mtg, ['QA_QC2']);
  await page.locator('.e-row').filter({ hasText: mtg }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(2500);
  await page.evaluate(() => {
    const m = document.querySelector('.modal-dialog');
    if (m) m.scrollTop = m.scrollHeight;
  });
  const apis = [];
  page.on('response', async (res) => {
    const u = res.url();
    if (/survey|Survey|ballot|Ballot|vot|available|pick|Pick/i.test(u)) {
      let b = '';
      try {
        b = (await res.text()).slice(0, 800);
      } catch (_) {}
      apis.push({ status: res.status(), url: u.slice(0, 200), body: b });
    }
  });
  await clickRe(page, /Chọn từ danh sách phiếu/i);
  await page.waitForTimeout(3500);
  await shot(page, 'p-phieu');
  const side = await page.evaluate(() => {
    const panels = [...document.querySelectorAll('.modal, .e-sidebar, .e-dialog, aside, [class*="drawer"], [class*="side"]')];
    const dlg = panels.find((e) => /Chọn từ danh sách phiếu/i.test(e.innerText || ''));
    if (!dlg) return { found: false };
    return {
      found: true,
      text: (dlg.innerText || '').replace(/\s+/g, ' ').slice(0, 1500),
      items: [...dlg.querySelectorAll('.e-row, .e-list-item, .e-card, label, .form-check')]
        .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
        .filter((t) => t.length > 2 && t.length < 120)
        .slice(0, 30),
    };
  });
  return { mtg, side, apis: apis.slice(-10), hasPrefix: (side.text || '').includes(PREFIX) };
}

async function verifyDocPicker(page) {
  // assume edit modal still open or reopen
  await clickRe(page, /^\s*Hủy\s*$/);
  await page.waitForTimeout(500);
  await clickRe(page, /Tạo phiếu mới|Thêm phiếu lấy ý kiến/i);
  await page.waitForTimeout(1500);
  const apis = [];
  page.on('response', async (res) => {
    if (/DocumentLibrary|FileOperations/i.test(res.url())) {
      let b = '';
      try {
        b = (await res.text()).slice(0, 600);
      } catch (_) {}
      apis.push({ url: res.url().slice(0, 120), body: b });
    }
  });
  await clickRe(page, /Chọn từ thư viện tài liệu/i);
  await page.waitForTimeout(3000);
  await shot(page, 'p-doc');
  // navigate inside picker to cá nhân / tài liệu của tôi
  await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.modal, .e-dialog, [role="dialog"]')].find((e) =>
      /thư viện|Tìm kiếm|Thư viện/i.test(e.innerText || '')
    );
    if (!dlg) return;
    const el = [...dlg.querySelectorAll('.e-list-text, .e-row, span')].find((e) => /Thư viện cá nhân/i.test(e.innerText || ''));
    if (el) el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, view: window }));
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('.e-list-text, .e-row')].find((e) => /Tài liệu của tôi/i.test(e.innerText || ''));
    if (el) el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, view: window }));
  });
  await page.waitForTimeout(2000);
  await shot(page, 'p-doc-inside');
  const side = await page.evaluate((prefix) => {
    const dlg = [...document.querySelectorAll('.modal, .e-dialog, [role="dialog"]')].find((e) =>
      /thư viện|Tài liệu|Tìm kiếm/i.test(e.innerText || '')
    );
    const text = (dlg || document.body).innerText.replace(/\s+/g, ' ');
    return { text: text.slice(0, 1200), hasPrefix: text.includes(prefix), hasPdf: /\.pdf/i.test(text) };
  }, PREFIX);
  return { side, apis: apis.slice(-8) };
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX } };

  await seed.login(page, accounts.admin_A);

  log('[DOC] seed vào Tài liệu của tôi');
  report.doc = await seedIntoTaiLieuCuaToi(page);
  log('  inFolder=' + report.doc.inFolder + ' visible=' + report.doc.visible + ' canceled=' + JSON.stringify(report.doc.names));

  log('[BALLOT] tạo phiếu đủ field');
  report.ballot = await createBallotProper(page, accounts);
  log('  onList=' + report.ballot.onList + ' fail=' + report.ballot.fail);

  log('[PICKER] phiếu');
  report.phieuPicker = await verifyPhieuPicker(page);
  log('  found=' + report.phieuPicker.side.found + ' hasPrefix=' + report.phieuPicker.hasPrefix + ' items=' + (report.phieuPicker.side.items || []).length);

  log('[PICKER] doc');
  report.docPicker = await verifyDocPicker(page);
  log('  hasPrefix=' + report.docPicker.side.hasPrefix + ' hasPdf=' + report.docPicker.side.hasPdf);

  report.answer = {
    docWhyEmpty:
      'Seed trước upload nhầm ở folder cha (Thư viện cá nhân) → File upload canceled. Phải dblclick vào «Tài liệu của tôi» rồi mới Tải lên. Picker «Chọn từ thư viện» mở ở root Thư viện văn bản — phải tự vào cá nhân/Tài liệu của tôi.',
    phieuWhyEmpty:
      '«Phiếu biểu quyết của tôi» (/my-surveys) đang toàn phiếu ĐÃ có Nơi sử dụng (gắn phiên UBND…). Picker «Chọn từ danh sách phiếu» trong form phiên = danh sách phiếu khả dụng (chưa gắn / đúng filter API), KHÔNG phải dump nguyên list «của tôi». /votings là Quản lý MẪU phiếu — cũng khác picker.',
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Fix pickers — DocLib + Phiếu',
      `- Prefix \`${PREFIX}\``,
      '',
      '## DocLib',
      `- inFolder: ${report.doc.inFolder} · visible files: ${report.doc.visible}`,
      `- uploads: ${JSON.stringify(report.doc.names)}`,
      '',
      '## Phiếu',
      `- onList: ${report.ballot.onList} · validationFail: ${report.ballot.fail}`,
      `- snippet nơi sử dụng: ${report.ballot.noiSuDung}`,
      '',
      '## Picker',
      `- Phiếu picker hasPrefix: ${report.phieuPicker.hasPrefix} · items: ${JSON.stringify(report.phieuPicker.side.items || []).slice(0, 400)}`,
      `- Doc picker hasPrefix: ${report.docPicker.side.hasPrefix} · hasPdf: ${report.docPicker.side.hasPdf}`,
      '',
      '## Trả lời user',
      report.answer.docWhyEmpty,
      '',
      report.answer.phieuWhyEmpty,
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
