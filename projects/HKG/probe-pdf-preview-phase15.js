/**
 * Phase 1.5: xem trước PDF — lần mở đầu sau login + các màn tương tự.
 * node --use-system-ca projects/HKG/probe-pdf-preview-phase15.js
 */
const fs = require('fs');
const path = require('path');
const W = require('./w6-lib');
const { BASE, RUN_ID, sleep, chromium } = W;

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `probe-pdf-preview-phase15-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const PDF_2 = path.join(W.FIX, 'valid_pdf_2trang.pdf');
const ERR_RE = /Không mở được tài liệu này/;
const result = { stamp: STAMP, runId: RUN_ID, screens: {}, flakes: [], net: [], consoles: [] };
const note = (k, v) => console.log(k + ':', typeof v === 'string' ? v : JSON.stringify(v));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, 'evidence', name + '.png'), fullPage: false }).catch(() => null);
const shotFull = (page, name) => page.screenshot({ path: path.join(OUT, 'evidence', name + '.png'), fullPage: true }).catch(() => null);

function watch(page, tag) {
  page.on('console', (m) => {
    const t = m.text();
    if (/pdf|viewer|document|wasm|Không mở/i.test(t)) result.consoles.push({ tag, type: m.type(), text: t.slice(0, 240) });
  });
  page.on('response', async (r) => {
    const u = r.url();
    if (!/document-viewer\/(access|bytes)|FileTopics\/uploadFileTemp/i.test(u)) return;
    result.net.push({
      tag, status: r.status(), method: r.request().method(),
      url: u.replace(/^https?:\/\/[^/]+/, '').slice(0, 220),
      len: r.headers()['content-length'] || '',
    });
  });
}

async function viewerSnap(page) {
  const body = await page.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' ')).catch(() => '');
  return {
    hasError: ERR_RE.test(body),
    hasContent: /QA-AUTOTEST valid pdf 2 trang|TỜ TRÌNH/.test(body),
    toolbar: /của\s*\d+|100%/.test(body),
    snippet: (body.match(/Không mở được tài liệu này\.?|QA-AUTOTEST valid pdf 2 trang|của\s*\d+/) || [])[0] || '',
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
  await sleep(1500);
  await page.locator('input[placeholder="Nhập tiêu đề phiên họp"]').first().fill(title).catch(() => null);
  await page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }).click();
  await sleep(1100);
}
async function uploadPdf(page, name) {
  const plus = page.locator('button').filter({ has: page.locator('.anticon-plus') });
  const n = await plus.count();
  for (let i = n - 1; i >= 0; i--) {
    if (await plus.nth(i).isVisible().catch(() => false)) { await plus.nth(i).click({ force: true }); break; }
  }
  await sleep(700);
  await page.locator('input[type=file]').last().setInputFiles({
    name, mimeType: 'application/pdf', buffer: fs.readFileSync(PDF_2),
  });
  await sleep(2800);
  const conf = page.locator('button').filter({ hasText: /^Xác nhận$/ }).last();
  if (await conf.count() && await conf.isVisible().catch(() => false)) {
    await conf.click({ force: true }); await sleep(1200);
  }
}
async function clickRowEye(page, name) {
  const row = page.locator('tr, .ant-table-row').filter({ hasText: name }).first();
  const eye = row.locator('button[aria-label="Xem tài liệu"], button:has([aria-label="eye"])').first();
  if (!(await eye.count())) return false;
  await eye.click({ force: true, timeout: 8000 });
  return true;
}

async function firstPreviewCreate(browser, tag) {
  const sess = await W.login(browser, 'admin_A');
  watch(sess.page, tag);
  const page = sess.page;
  const name = `QA-AUTOTEST PDF15 ${RUN_ID} ${tag}.pdf`;
  await openNewDocs(page, `QA-AUTOTEST PDF15 ${RUN_ID} ${tag}`);
  await uploadPdf(page, name);
  const clicked = await clickRowEye(page, name);
  await sleep(7000);
  const first = await viewerSnap(page);
  await shot(page, `${tag}-create-first`);
  await closePreview(page);
  await clickRowEye(page, name);
  await sleep(6000);
  const second = await viewerSnap(page);
  await shot(page, `${tag}-create-second`);
  await closePreview(page);
  await sess.ctx.close().catch(() => null);
  return { tag, clicked, first, second };
}

(async () => {
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined });
  let adm, meetId;
  const TITLE_M = `QA-AUTOTEST PDF15 ${RUN_ID} PHIEN`;
  try {
    // 1) 3 phiên đăng nhập mới: lần mở PDF đầu trên form tạo phiên
    for (const tag of ['L1', 'L2', 'L3']) {
      const row = await firstPreviewCreate(browser, tag);
      result.flakes.push(row);
      note('flake-' + tag, row);
    }

    adm = await W.login(browser, 'admin_A');
    watch(adm.page, 'main');
    const page = adm.page;
    result.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null);

    // 2) Thư viện — lần mở đầu sau login mới (đối chiếu #8803)
    try {
      await W.sfOpen(page);
      await W.sfEnter(page, 'Thư viện cá nhân');
      await W.sfEnter(page, 'Tài liệu của tôi');
      const names = await W.sfRowNames(page);
      result.screens.libNames = names.filter((n) => /\.pdf/i.test(n)).slice(0, 15);
      const libName = `QA-AUTOTEST PDF15 ${RUN_ID} lib.pdf`;
      await page.locator('.e-filemanager input[type=file]').first().setInputFiles({
        name: libName, mimeType: 'application/pdf', buffer: fs.readFileSync(PDF_2),
      });
      await sleep(5000);
      const row = W.sfRows(page).filter({ hasText: libName }).first();
      if (await row.count()) {
        await row.dblclick().catch(async () => { await row.click(); });
        await sleep(7000);
        result.screens.libFirst = await viewerSnap(page);
        await shot(page, 'LIB-first');
        await closePreview(page);
        await W.sfClose(page);
        await row.dblclick().catch(() => null);
        await sleep(6000);
        result.screens.libSecond = await viewerSnap(page);
        await shot(page, 'LIB-second');
        await closePreview(page);
      } else {
        result.screens.libFirst = { error: 'upload không thấy dòng' };
        await shotFull(page, 'LIB-upload-miss');
      }
      note('lib', { first: result.screens.libFirst, second: result.screens.libSecond });
    } catch (e) {
      result.screens.libError = String(e.message || e);
      note('libError', result.screens.libError);
    }

    // 3) Thư viện dùng chung
    try {
      await W.sfOpen(page);
      await W.sfEnter(page, 'Thư viện dùng chung');
      await sleep(1200);
      const names = await W.sfRowNames(page);
      result.screens.sharedNames = names.slice(0, 20);
      let pdf = names.find((n) => /\.pdf/i.test(n));
      if (!pdf) {
        // vào thư mục con đầu tiên nếu gốc không có PDF
        const folders = names.filter((n) => n && !/\.[a-z0-9]{2,5}$/i.test(n.split(/\s+/)[0] || ''));
        result.screens.sharedFolders = folders.slice(0, 8);
      }
      if (pdf) {
        const key = pdf.replace(/\s+\d{2}\/\d{2}\/\d{4}.*$/, '').trim() || pdf.split(/\s+/)[0];
        await W.sfRows(page).filter({ hasText: key }).first().dblclick().catch(() => null);
        await sleep(7000);
        result.screens.sharedPreview = { name: pdf, ...(await viewerSnap(page)) };
        await shot(page, 'SHARED-preview');
        await closePreview(page);
      } else {
        result.screens.sharedPreview = { skip: 'không thấy PDF ở gốc dùng chung' };
      }
      note('shared', result.screens.sharedPreview);
    } catch (e) {
      result.screens.sharedPreview = { error: String(e.message || e) };
    }

    // 4) Sửa phiên đã lưu: API draft → /config → upload → mắt
    const ids = {};
    ids.chu_tri = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias('chu_tri').user))).json || {}).id;
    ids.admin_A = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias('admin_A').user))).json || {}).id;
    const tpl = await W.findTemplate(adm);
    const vn = new Date(Date.now() + 7 * 3600e3);
    const f = new Date(vn.getTime() + 30 * 60e3); f.setUTCSeconds(0, 0);
    const to = new Date(f.getTime() + 60 * 60e3);
    const att = [{ ParticipantType: 4, ParticipantId: ids.chu_tri }, { ParticipantType: 1, ParticipantId: ids.admin_A }];
    const created = await adm.api('POST', '/api/meeting-config', {
      MeetingInformation: { Title: TITLE_M, TypeId: tpl.typeId, From: W.isoNoZ(f), To: W.isoNoZ(to), LocationId: tpl.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1, NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false } },
      NewMeetingContents: [{ MeetingContentInformation: { Title: TITLE_M + ' ND1', From: W.isoNoZ(f), To: W.isoNoZ(new Date(f.getTime() + 25 * 60e3)), ProgramContent: '<p>QA</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att, Order: 0 }],
      NewMeetingAttendees: att, UpdateType: 0,
    });
    meetId = created.json && created.json.id;
    result.meetId = meetId;
    result.createStatus = created.status;
    note('draft', { meetId, status: created.status });

    if (meetId) {
      await page.goto(BASE + `/admin/meetings/${meetId}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await sleep(1800);
      await page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }).click();
      await sleep(1200);
      const editName = `QA-AUTOTEST PDF15 ${RUN_ID} edit.pdf`;
      await uploadPdf(page, editName);
      await shotFull(page, 'EDIT-sau-upload');
      await clickRowEye(page, editName);
      await sleep(7000);
      result.screens.editFirst = await viewerSnap(page);
      await shot(page, 'EDIT-first');
      await closePreview(page);
      await clickRowEye(page, editName);
      await sleep(6000);
      result.screens.editSecond = await viewerSnap(page);
      await shot(page, 'EDIT-second');
      await closePreview(page);
      note('edit', { first: result.screens.editFirst, second: result.screens.editSecond });

      // Lưu để gắn tài liệu rồi mở lại
      await page.getByRole('button', { name: /^\s*Lưu\s*$/ }).last().click({ timeout: 10000 }).catch(() => null);
      await sleep(2500);
      result.screens.saveToast = await W.toasts(page);
      await page.goto(BASE + `/admin/meetings/${meetId}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await sleep(1800);
      await page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }).click();
      await sleep(1400);
      await shotFull(page, 'EDIT-sau-luu');
      const savedHas = await page.getByText(editName).count();
      result.screens.savedHasFile = savedHas;
      if (savedHas) {
        await clickRowEye(page, editName);
        await sleep(7000);
        result.screens.reopenFirst = await viewerSnap(page);
        await shot(page, 'REOPEN-first');
        await closePreview(page);
      }
      note('reopen', result.screens.reopenFirst);

      // Tab Nội dung phiên họp — tìm chỗ gắn/xem tài liệu
      await page.locator('.ant-tabs-tab').filter({ hasText: /Nội dung phiên họp/ }).click().catch(() => null);
      await sleep(1500);
      result.screens.contentTab = await page.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 700));
      result.screens.contentEyes = await page.locator('button[aria-label="Xem tài liệu"]').count();
      await shotFull(page, 'CONTENT-tab');
      if (result.screens.contentEyes) {
        await page.locator('button[aria-label="Xem tài liệu"]').first().click({ force: true }).catch(() => null);
        await sleep(7000);
        result.screens.contentPreview = await viewerSnap(page);
        await shot(page, 'CONTENT-preview');
        await closePreview(page);
      }
      note('content', { eyes: result.screens.contentEyes, preview: result.screens.contentPreview });
    }

    // 5) Form tạo: chọn tài liệu từ thư viện cá nhân rồi xem
    await openNewDocs(page, `QA-AUTOTEST PDF15 ${RUN_ID} PICK`);
    const plus = page.locator('button').filter({ has: page.locator('.anticon-plus') });
    const n = await plus.count();
    for (let i = n - 1; i >= 0; i--) {
      if (await plus.nth(i).isVisible().catch(() => false)) { await plus.nth(i).click({ force: true }); break; }
    }
    await sleep(1200);
    result.screens.pickModal = await page.evaluate(() => {
      const m = [...document.querySelectorAll('.ant-modal, [role=dialog]')].filter((e) => e.getClientRects().length).pop();
      return m ? (m.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 800) : (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 400);
    });
    await shotFull(page, 'PICK-modal');
    const libBtn = page.getByText(/thư viện cá nhân|Chọn từ thư viện|Tài liệu của tôi/i).first();
    if (await libBtn.count() && await libBtn.isVisible().catch(() => false)) {
      await libBtn.click({ force: true }).catch(() => null);
      await sleep(2000);
      await shotFull(page, 'PICK-lib');
      const pickName = `QA-AUTOTEST PDF15 ${RUN_ID} lib.pdf`;
      const hit = page.getByText(pickName).first();
      if (await hit.count()) {
        await hit.click({ force: true }).catch(() => null);
        await sleep(800);
        const ok = page.locator('button').filter({ hasText: /^(Xác nhận|Chọn|Thêm)$/ }).last();
        if (await ok.count() && await ok.isVisible().catch(() => false)) await ok.click().catch(() => null);
        await sleep(2000);
        result.screens.picked = await page.getByText(pickName).count();
        if (result.screens.picked) {
          await clickRowEye(page, pickName);
          await sleep(7000);
          result.screens.pickPreview = await viewerSnap(page);
          await shot(page, 'PICK-preview');
          await closePreview(page);
        }
      }
    }
    note('pick', { modal: result.screens.pickModal, preview: result.screens.pickPreview });

    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
    note('done', OUT);
  } catch (e) {
    result.error = String(e && e.stack || e);
    fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
    console.error(result.error);
  } finally {
    try {
      if (adm) {
        if (meetId) result.cleanupMeet = await W.cleanupMeeting(adm, meetId, TITLE_M);
        const found = await adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST PDF15')&$select=Id,Title&$top=20`);
        for (const m of ((found.json && found.json.value) || [])) {
          const t = m.Title || m.title || '';
          if (/QA-AUTOTEST PDF15/.test(t)) await W.cleanupMeeting(adm, m.Id || m.id, t);
        }
        try {
          await W.sfOpen(adm.page);
          await W.sfEnter(adm.page, 'Thư viện cá nhân');
          await W.sfEnter(adm.page, 'Tài liệu của tôi');
          result.libCleanup = [];
          for (const needle of [`QA-AUTOTEST PDF15 ${RUN_ID}`, 'QA-AUTOTEST PDFISO 202612211405']) {
            try { result.libCleanup.push(await W.sfDeleteRow(adm.page, needle.includes(RUN_ID) ? needle : `QA-AUTOTEST PDFISO ${RUN_ID}`)); } catch (e) { result.libCleanup.push(e.message); }
          }
        } catch (eC) { result.libCleanup = String(eC.message || eC); }
        note('cleanup', { meet: result.cleanupMeet, lib: result.libCleanup });
        fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(result, null, 2));
      }
    } catch (e2) { console.error('cleanup', e2.message); }
    await browser.close().catch(() => null);
  }
})();
