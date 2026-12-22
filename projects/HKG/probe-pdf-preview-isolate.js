/**
 * Cô lập: click mắt lần đầu vs lần sau trên form tạo phiên; quét thư viện (#8803).
 * node --use-system-ca projects/HKG/probe-pdf-preview-isolate.js
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');
const { BASE, RUN_ID, sleep, chromium } = W;

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `probe-pdf-preview-isolate-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const PDF_2 = path.join(W.FIX, 'valid_pdf_2trang.pdf');
const PDF_DEMO = path.join(__dirname, 'demo-manual-files', '01_ToTrinh_CCHC_2027.pdf');
const ERR_RE = /Không mở được tài liệu này/;
const result = { stamp: STAMP, runId: RUN_ID, trials: [], screens: {}, net: [] };
const note = (k, v) => console.log(k + ':', typeof v === 'string' ? v : JSON.stringify(v));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, 'evidence', name + '.png'), fullPage: false }).catch(() => null);
const shotFull = (page, name) => page.screenshot({ path: path.join(OUT, 'evidence', name + '.png'), fullPage: true }).catch(() => null);

function watch(page) {
  page.on('response', async (r) => {
    const u = r.url();
    if (!/document-viewer|FileTopics\/uploadFileTemp|DocumentLibrary\/FileOperations/i.test(u)) return;
    let body = '';
    try {
      const ct = (r.headers()['content-type'] || '').toLowerCase();
      if (/json|text/.test(ct)) body = (await r.text()).slice(0, 240);
    } catch (_) {}
    result.net.push({
      status: r.status(), method: r.request().method(),
      url: u.replace(/^https?:\/\/[^/]+/, '').slice(0, 240),
      ct: r.headers()['content-type'] || '',
      len: r.headers()['content-length'] || '',
      body,
    });
  });
}

async function listEyes(page) {
  return page.evaluate(() => [...document.querySelectorAll('[aria-label="eye"], .anticon-eye, button:has(.anticon-eye)')].map((el, i) => {
    const btn = el.closest('button, a, [role=button]') || el;
    const r = btn.getBoundingClientRect();
    return {
      i,
      tag: btn.tagName,
      aria: btn.getAttribute('aria-label') || el.getAttribute('aria-label') || '',
      title: btn.getAttribute('title') || '',
      text: (btn.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40),
      visible: r.width > 0 && r.height > 0,
      x: Math.round(r.x), y: Math.round(r.y),
      near: ((btn.closest('tr, .ant-tabs-tab, li, div') || btn).innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
    };
  }));
}

async function viewerSnap(page) {
  const body = await page.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' ')).catch(() => '');
  const dlg = await page.evaluate(() => [...document.querySelectorAll('.ant-modal, [role=dialog]')]
    .filter((e) => e.getClientRects().length)
    .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 280))).catch(() => []);
  const joined = [body, ...dlg].join(' | ');
  return {
    hasError: ERR_RE.test(joined),
    hasContent: /QA-AUTOTEST valid pdf 2 trang|TỜ TRÌNH KẾ HOẠCH|ỦY BAN NHÂN DÂN/.test(joined),
    toolbar: /của\s*\d+|100%/.test(joined),
    dialogs: dlg.slice(-2),
    url: page.url(),
  };
}

async function closePreview(page) {
  const x = page.locator('button[aria-label="Close"], .ant-modal-close').last();
  if (await x.count() && await x.isVisible().catch(() => false)) await x.click({ force: true }).catch(() => null);
  await page.keyboard.press('Escape').catch(() => null);
  await sleep(500);
}

async function openNewDocs(page, title) {
  await page.goto(BASE + '/admin/meetings/new', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(1600);
  await page.locator('input[placeholder="Nhập tiêu đề phiên họp"]').first().fill(title).catch(() => null);
  await page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }).click();
  await sleep(1200);
}

async function upload(page, filePath, name) {
  const plus = page.locator('button').filter({ has: page.locator('.anticon-plus') });
  const n = await plus.count();
  for (let i = n - 1; i >= 0; i--) {
    if (await plus.nth(i).isVisible().catch(() => false)) { await plus.nth(i).click({ force: true }); break; }
  }
  await sleep(800);
  const input = page.locator('input[type=file]').last();
  await input.waitFor({ state: 'attached', timeout: 12000 });
  await input.setInputFiles({ name, mimeType: 'application/pdf', buffer: fs.readFileSync(filePath) });
  await sleep(2800);
  const conf = page.locator('button').filter({ hasText: /^Xác nhận$/ }).last();
  if (await conf.count() && await conf.isVisible().catch(() => false)) {
    await conf.click({ force: true });
    await sleep(1500);
  }
}

async function clickRowEye(page, name) {
  const row = page.locator('tr, .ant-table-row').filter({ hasText: name }).first();
  const eye = row.locator('button:has([aria-label="eye"]), button:has(.anticon-eye), [aria-label="eye"]').first();
  if (!(await eye.count())) return { ok: false, reason: 'no-row-eye' };
  await eye.click({ force: true, timeout: 8000 });
  return { ok: true };
}

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined });
  let adm;
  try {
    adm = await W.login(browser, 'admin_A');
    const page = adm.page;
    watch(page);
    result.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null);

    // 3 lượt độc lập: form tạo mới + PDF 2 trang + click mắt hàng ngay sau upload.
    for (let t = 1; t <= 3; t++) {
      const name = `QA-AUTOTEST PDFISO ${RUN_ID} T${t}.pdf`;
      await openNewDocs(page, `QA-AUTOTEST PDFISO ${RUN_ID} T${t}`);
      await upload(page, PDF_2, name);
      const eyes = await listEyes(page);
      await shotFull(page, `T${t}-sau-upload`);
      const click = await clickRowEye(page, name);
      await sleep(2500);
      const early = await viewerSnap(page);
      await sleep(5000);
      const late = await viewerSnap(page);
      await shot(page, `T${t}-lan-1`);
      await closePreview(page);
      const click2 = await clickRowEye(page, name);
      await sleep(7000);
      const second = await viewerSnap(page);
      await shot(page, `T${t}-lan-2`);
      await closePreview(page);
      const trial = { t, name, eyes, click, early, late, click2, second };
      result.trials.push(trial);
      note('trial' + t, { eyes: eyes.filter((e) => e.visible), early, late, second });
    }

    // PDF demo thật, click ngay sau upload.
    {
      const name = `QA-AUTOTEST PDFISO ${RUN_ID} DEMO.pdf`;
      await openNewDocs(page, `QA-AUTOTEST PDFISO ${RUN_ID} DEMO`);
      await upload(page, PDF_DEMO, name);
      await clickRowEye(page, name);
      await sleep(2500);
      result.screens.demoEarly = await viewerSnap(page);
      await sleep(5000);
      result.screens.demoLate = await viewerSnap(page);
      await shot(page, 'DEMO-lan-1');
      note('demo', { early: result.screens.demoEarly, late: result.screens.demoLate });
      await closePreview(page);
    }

    // Click mắt ngay lập tức (không chờ 2.8s sau setInputFiles).
    {
      const name = `QA-AUTOTEST PDFISO ${RUN_ID} FAST.pdf`;
      await openNewDocs(page, `QA-AUTOTEST PDFISO ${RUN_ID} FAST`);
      const plus = page.locator('button').filter({ has: page.locator('.anticon-plus') });
      const n = await plus.count();
      for (let i = n - 1; i >= 0; i--) {
        if (await plus.nth(i).isVisible().catch(() => false)) { await plus.nth(i).click({ force: true }); break; }
      }
      await sleep(600);
      await page.locator('input[type=file]').last().setInputFiles({
        name, mimeType: 'application/pdf', buffer: fs.readFileSync(PDF_2),
      });
      const t0 = Date.now();
      let appeared = false;
      for (let i = 0; i < 40; i++) {
        if (await page.getByText(name).count()) { appeared = true; break; }
        await sleep(150);
      }
      result.screens.fastAppearMs = Date.now() - t0;
      result.screens.fastAppeared = appeared;
      await clickRowEye(page, name);
      await sleep(7000);
      result.screens.fastPreview = await viewerSnap(page);
      await shot(page, 'FAST-lan-1');
      note('fast', result.screens.fastPreview);
      await closePreview(page);
    }

    // Thư viện cá nhân — #8803
    try {
      await W.sfOpen(page);
      await W.sfEnter(page, 'Thư viện cá nhân');
      await W.sfEnter(page, 'Tài liệu của tôi');
      const libName = `QA-AUTOTEST PDFISO ${RUN_ID} lib.pdf`;
      await page.locator('.e-filemanager input[type=file]').first().setInputFiles({
        name: libName, mimeType: 'application/pdf', buffer: fs.readFileSync(PDF_2),
      });
      await sleep(5000);
      await shotFull(page, 'LIB-sau-upload');
      const row = W.sfRows(page).filter({ hasText: libName }).first();
      result.screens.libRow = await row.count();
      if (await row.count()) {
        await row.dblclick({ timeout: 10000 }).catch(async () => { await row.click(); });
        await sleep(7000);
        result.screens.libPreview1 = await viewerSnap(page);
        await shot(page, 'LIB-lan-1');
        note('lib1', result.screens.libPreview1);
        await closePreview(page);
        await W.sfClose(page);
        await row.dblclick({ timeout: 10000 }).catch(async () => { await row.click(); });
        await sleep(7000);
        result.screens.libPreview2 = await viewerSnap(page);
        await shot(page, 'LIB-lan-2');
        note('lib2', result.screens.libPreview2);
        await closePreview(page);
      }
    } catch (e) {
      result.screens.libError = String(e.message || e);
      await shotFull(page, 'LIB-loi');
      note('libError', result.screens.libError);
    }

    // File PDF có sẵn trong thư viện (canary #8803) nếu còn
    try {
      await W.sfOpen(page);
      await W.sfEnter(page, 'Thư viện cá nhân');
      await W.sfEnter(page, 'Tài liệu của tôi');
      const names = await W.sfRowNames(page);
      result.screens.libExisting = names.filter((n) => /\.pdf/i.test(n)).slice(0, 12);
      const canary = names.find((n) => /T3-test\.pdf|valid_pdf|06_NhomRieng/i.test(n));
      if (canary) {
        const key = canary.split(/\s+/)[0];
        const row = W.sfRows(page).filter({ hasText: key }).first();
        await row.dblclick().catch(() => null);
        await sleep(7000);
        result.screens.libCanary = { name: canary, ...(await viewerSnap(page)) };
        await shot(page, 'LIB-canary');
        note('libCanary', result.screens.libCanary);
        await closePreview(page);
      }
    } catch (e) {
      result.screens.libCanaryError = String(e.message || e);
    }

    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
    note('done', OUT);
  } catch (e) {
    result.error = String(e && e.stack || e);
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
    console.error(result.error);
  } finally {
    try {
      if (adm) {
        await W.sfOpen(adm.page);
        await W.sfEnter(adm.page, 'Thư viện cá nhân');
        await W.sfEnter(adm.page, 'Tài liệu của tôi');
        result.libCleanup = await W.sfDeleteRow(adm.page, `QA-AUTOTEST PDFISO ${RUN_ID}`).catch((e) => e.message);
        note('cleanup', result.libCleanup);
        fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
      }
    } catch (e2) { console.error('cleanup', e2.message); }
    await browser.close().catch(() => null);
  }
})();
