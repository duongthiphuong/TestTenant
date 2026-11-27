/**
 * HKG — seed data đầy đủ trước batch (D-01 prefix QA-AUTOTEST-SEED-).
 *
 * Seed:
 *  1) Thư viện cá nhân → «Tài liệu của tôi»: ≥2 PDF
 *  2) Thư viện dùng chung (vào thư mục con nếu root cấm upload): ≥1 PDF
 *  3) Phiên nguồn Sao chép ổn định (KEEP hoặc tạo Bản nháp seed)
 *  4) Phiên mẫu: Bản nháp · Chờ duyệt · (cố gắng) Công bố
 *
 * File tải lên = bản sao từ shared/seed-documents/hanh-chinh (D-106) —
 * nội dung hành chính; chỉ đổi tên file mang tiền tố QA-AUTOTEST để dọn.
 *
 * Chạy độc lập:  node seed-batch-data.js
 * Được require từ run-all-real.js
 */
const path = require('path');
const fs = require('fs');

const BASE = 'https://hopkhonggiay.ddns.net';
const KEEP_SOURCE = 'QA-AUTOTEST-SEED-KEEP-SOURCE';
const SEED_PDFS = [
  '01_ToTrinh_KeHoachCCHC_2027.pdf',
  '02_BC_KetQuaCCHC_Quy3_2026.pdf',
  '03_BC_DichVuCongTrucTuyen.pdf',
];

function seedPdfDir(rootDir) {
  return path.join(rootDir, '..', '..', 'shared', 'seed-documents', 'hanh-chinh', 'tai-lieu-phien');
}

function loadAccounts(rootDir) {
  const map = {};
  for (const line of fs.readFileSync(path.join(rootDir, 'account.md'), 'utf8').split('\n')) {
    if (!line.includes('`') || !line.includes('|')) continue;
    const c = line.split('|').map((s) => s.trim()).filter(Boolean);
    if (c.length < 4 || !c[0].startsWith('`')) continue;
    map[c[0].replace(/`/g, '')] = {
      alias: c[0].replace(/`/g, ''),
      user: c[1].replace(/`/g, ''),
      pass: c[2].replace(/`/g, ''),
    };
  }
  return map;
}

/** Sao chép PDF hành chính từ shared; tên đích mang prefix dọn (D-106). */
function copySeedPdf(destPath, sourceIndex, rootDir) {
  const root = rootDir || path.join(__dirname);
  const srcName = SEED_PDFS[sourceIndex % SEED_PDFS.length];
  const src = path.join(seedPdfDir(root), srcName);
  if (!fs.existsSync(src)) throw new Error('Thiếu file seed hành chính: ' + src);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.copyFileSync(src, destPath);
  return destPath;
}

/** @deprecated D-106 — giữ tên cũ cho caller; luôn copy PDF hành chính, bỏ stub. */
function makePdf(filePath, _label, rootDir) {
  const n = Math.abs(String(_label || filePath).split('').reduce((a, c) => a + c.charCodeAt(0), 0));
  return copySeedPdf(filePath, n, rootDir || __dirname);
}

async function login(page, acc) {
  await page.goto(BASE + '/Account/Logout', { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null);
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type="submit"], button:has-text("Đăng nhập")'),
  ]);
  await page.waitForTimeout(900);
}

async function clickExact(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const all = [...document.querySelectorAll('button, a.btn, .btn')];
    const b = [...all]
      .reverse()
      .find((e) => rx.test((e.innerText || '').replace(/\s+/g, ' ').trim()) && e.offsetParent !== null);
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return (b.innerText || '').trim();
  }, re.source || String(re));
}

async function gotoMeetings(page) {
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  for (let i = 0; i < 25; i++) {
    if ((await page.locator('.e-gridcontent .e-row').count()) > 0) break;
    await page.waitForTimeout(400);
  }
  await page.waitForTimeout(500);
}

async function clearSearch(page) {
  const search = page.locator('#txt-search').first();
  if ((await search.count()) === 0) return;
  await search.fill('');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(800);
}

async function searchMeeting(page, title) {
  await gotoMeetings(page);
  await clearSearch(page);
  const search = page.locator('#txt-search').first();
  await search.fill(title);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1800);
  return page.locator('.e-gridcontent .e-row').filter({ hasText: title }).first();
}

async function readBadge(page, title) {
  const row = await searchMeeting(page, title);
  if ((await row.count()) === 0) return { found: false, badge: null, text: '' };
  const t = (await row.innerText()).replace(/\s+/g, ' ');
  const m = t.match(/Bản nháp|Chờ duyệt|Công bố|Đang diễn ra|Đã hủy|Bị từ chối|Đã kết thúc|Đã diễn ra/);
  return { found: true, text: t, badge: m ? m[0] : null };
}

/** Sao chép từ nguồn ưu tiên → đổi tiêu đề → Lưu */
async function createDraftByCopy(page, title, preferredSources = []) {
  await gotoMeetings(page);
  await clearSearch(page);
  const sources = [
    ...preferredSources,
    KEEP_SOURCE,
    'QA-AUTOTEST-REG-F01-life-20260828',
    'QA_QC2',
    'QA_Qc',
    'QA-AUTOTEST',
  ];
  let row = null;
  for (const src of sources) {
    const r = page.locator('.e-gridcontent .e-row').filter({ hasText: src }).first();
    if ((await r.count()) > 0) {
      row = r;
      break;
    }
  }
  if (!row) {
    row = page.locator('.e-gridcontent .e-row').first();
    if ((await row.count()) === 0) throw new Error('Grid trống — không sao chép được (seed meetings trước)');
  }
  const copy = row.locator('button[title="Sao chép"]').first();
  if ((await copy.count()) === 0) throw new Error('Không thấy nút Sao chép trên dòng nguồn');
  await copy.click({ force: true });
  await page.waitForTimeout(2200);
  const inp = page
    .locator('.modal-dialog input[name="title"], .modal-dialog input[placeholder="Tiêu đề"]')
    .first();
  await inp.waitFor({ state: 'visible', timeout: 20000 });
  await inp.click({ clickCount: 3 });
  await inp.fill(title);
  await page.waitForTimeout(300);
  let saved = await clickExact(page, /^\s*Lưu\s*$/);
  if (!saved) {
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('.modal-dialog button, .modal.show button')].find((e) =>
        /^\s*Lưu\s*$/i.test((e.innerText || '').trim())
      );
      if (b) b.click();
    });
  }
  await page.waitForTimeout(3000);
  await clickExact(page, /^\s*Đóng\s*$/);
  await page.waitForTimeout(600);
  // retry đọc badge
  for (let i = 0; i < 4; i++) {
    const b = await readBadge(page, title);
    if (b.found) return b;
    await page.waitForTimeout(1000);
  }
  throw new Error('Sao chép xong nhưng không thấy phiên «' + title + '» trên lưới');
}

async function openEdit(page, title) {
  const row = await searchMeeting(page, title);
  if ((await row.count()) === 0) throw new Error('Không thấy phiên ' + title);
  await row.locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForSelector('text=/Cập nhật phiên họp|Thông tin phiên họp|Tạo mới phiên họp/i', {
    timeout: 15000,
  });
  await page.waitForTimeout(1000);
}

async function guiDuyet(page, title) {
  await openEdit(page, title);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((e) =>
      /^\s*Gửi\s*Duyệt\s*$/i.test((e.innerText || '').replace(/\s+/g, ' ').trim())
    );
    if (b) {
      b.scrollIntoView({ block: 'center' });
      b.click();
    }
  });
  await page.waitForTimeout(700);
  await clickExact(page, /^\s*(Đồng ý|Xác nhận)\s*$/);
  await page.waitForTimeout(2200);
  await clickExact(page, /^\s*Đóng\s*$/);
  return readBadge(page, title);
}

async function duyetCongBo(page, title) {
  await openEdit(page, title);
  let clicked = await clickExact(page, /^\s*Công bố\s*$/);
  if (!clicked) clicked = await clickExact(page, /^\s*Duyệt\s*$/);
  await page.waitForTimeout(700);
  await clickExact(page, /^\s*(Đồng ý|Xác nhận)\s*$/);
  await page.waitForTimeout(2500);
  await clickExact(page, /^\s*Đóng\s*$/);
  return { clicked, ...(await readBadge(page, title)) };
}

async function openDocLib(page) {
  await page.goto(BASE + '/DocumentLibrary', { waitUntil: 'domcontentloaded', timeout: 60000 });
  // chờ spinner / FileOperations
  for (let i = 0; i < 30; i++) {
    const ready = await page.evaluate(() => {
      const t = document.body.innerText || '';
      return /Thư viện cá nhân|Thư viện dùng chung|Tải lên/i.test(t) && !/e-spinner-pane.*display:\s*block/i.test(document.body.innerHTML);
    });
    if (ready) break;
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(800);
}

async function dblclickText(page, text) {
  const clicked = await page.evaluate((t) => {
    const nodes = [...document.querySelectorAll('.e-list-text, .e-list-item, td, span, a')];
    const el = nodes.find((e) => (e.innerText || '').trim() === t || (e.innerText || '').trim().startsWith(t));
    if (!el) return false;
    el.scrollIntoView({ block: 'center' });
    el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }));
    return true;
  }, text);
  if (!clicked) {
    const loc = page.locator(`text=${text}`).first();
    await loc.dblclick({ force: true }).catch(async () => loc.click({ force: true }));
  }
  await page.waitForTimeout(2000);
}

async function uploadPdfToCurrentFolder(page, pdfPath) {
  const fileInput = page.locator('#file_upload, input[type="file"][name="uploadFiles"]').first();
  await fileInput.waitFor({ state: 'attached', timeout: 10000 });
  await fileInput.setInputFiles(pdfPath);
  await page.waitForTimeout(4000);
  // toast «Tải lên tệp …» cũng tính là thành công
  await clickExact(page, /^\s*(Đồng ý|Xác nhận|OK|Lưu)\s*$/);
  await page.waitForTimeout(800);
  await page.locator('button, a').filter({ hasText: /Làm mới/i }).first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(1500);
}

async function bodyHasSeedName(page, name) {
  const body = await page.locator('body').innerText();
  const stem = name.replace(/\.pdf$/i, '');
  return body.includes(name) || body.includes(stem) || /Tải lên tệp/i.test(body);
}

async function seedDocumentLibrary(page, outDir, prefix, rootDir) {
  const result = { personal: [], shared: [], errors: [] };
  fs.mkdirSync(outDir, { recursive: true });

  await openDocLib(page);
  await page.screenshot({ path: path.join(outDir, 'doclib-00-root.png'), fullPage: true }).catch(() => null);

  // Personal library — phải vào đúng «Tài liệu của tôi» (không upload ở folder cha)
  try {
    await dblclickText(page, 'Thư viện cá nhân');
    await page.waitForTimeout(1500);
    // tree
    await page.evaluate(() => {
      const nodes = [...document.querySelectorAll('.e-list-text')];
      const el = nodes.find((e) => /Tài liệu của tôi/i.test((e.innerText || '').trim()));
      if (el) {
        el.scrollIntoView({ block: 'center' });
        el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }));
      }
    });
    await page.waitForTimeout(1500);
    // lưới (nếu vẫn thấy 4 folder con của cá nhân)
    await page.evaluate(() => {
      const row = [...document.querySelectorAll('.e-gridcontent .e-row')].find((r) =>
        /Tài liệu của tôi/i.test(r.innerText || '')
      );
      if (row) row.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }));
    });
    await page.waitForTimeout(2000);

    for (let i = 1; i <= 2; i++) {
      const name = `${prefix}-personal-${i}.pdf`;
      const p = copySeedPdf(path.join(outDir, name), i - 1, rootDir);
      await uploadPdfToCurrentFolder(page, p);
      // dialog trùng tên / canceled
      await clickExact(page, /^\s*(Giữ cả hai|Thay thế|Đồng ý|OK)\s*$/);
      await page.waitForTimeout(600);
      const ok = await bodyHasSeedName(page, name);
      result.personal.push({ name, ok });
    }
    // verify bằng search box nếu có
    const search = page.locator('#file_search').first();
    if ((await search.count()) > 0 && result.personal[0]) {
      await search.fill(result.personal[0].name.replace(/\.pdf$/i, ''));
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1200);
      if (await bodyHasSeedName(page, result.personal[0].name)) {
        result.personal = result.personal.map((x) => ({ ...x, ok: true }));
      }
    }
    await page.screenshot({ path: path.join(outDir, 'doclib-01-personal.png'), fullPage: true }).catch(() => null);
  } catch (e) {
    result.errors.push('personal: ' + String(e.message || e).slice(0, 200));
  }

  // Shared — root thường cấm upload → vào folder con
  try {
    await openDocLib(page);
    await dblclickText(page, 'Thư viện dùng chung');
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      const row = [...document.querySelectorAll('.e-gridcontent .e-row')].find((r) => {
        const t = (r.innerText || '').trim();
        return t && !/\.(pdf|docx?|xlsx?|pptx?|png|jpg)/i.test(t) && !/No records/i.test(t);
      });
      if (row) {
        row.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }));
      }
    });
    await page.waitForTimeout(2000);

    const name = `${prefix}-shared-1.pdf`;
    const p = copySeedPdf(path.join(outDir, name), 2, rootDir);
    await uploadPdfToCurrentFolder(page, p);
    const toast = await page.locator('body').innerText();
    const blocked = /Không thể tải lên tài liệu tại đây/i.test(toast);
    const ok = !blocked && (await bodyHasSeedName(page, name));
    result.shared.push({ name, ok, blocked });
    await page.screenshot({ path: path.join(outDir, 'doclib-02-shared.png'), fullPage: true }).catch(() => null);
  } catch (e) {
    result.errors.push('shared: ' + String(e.message || e).slice(0, 200));
  }

  return result;
}

async function ensureKeepSource(page) {
  const existing = await readBadge(page, KEEP_SOURCE);
  if (existing.found) return { ...existing, created: false };
  const created = await createDraftByCopy(page, KEEP_SOURCE, ['QA_QC2', 'QA_Qc', 'QA-AUTOTEST-REG-F01-life-20260828']);
  return { ...created, created: true };
}

async function seedMeetings(page, accounts, prefix) {
  const meetings = {};
  // KEEP source
  meetings.keepSource = await ensureKeepSource(page);

  const draftTitle = `${prefix}-draft`;
  meetings.draft = await createDraftByCopy(page, draftTitle, [KEEP_SOURCE]);

  const pendingTitle = `${prefix}-pending`;
  meetings.pending = await createDraftByCopy(page, pendingTitle, [KEEP_SOURCE]);
  if (meetings.pending.badge === 'Bản nháp') {
    meetings.pending = await guiDuyet(page, pendingTitle);
  }

  const pubTitle = `${prefix}-published`;
  meetings.published = await createDraftByCopy(page, pubTitle, [KEEP_SOURCE]);
  if (meetings.published.badge === 'Bản nháp') {
    meetings.published = await guiDuyet(page, pubTitle);
  }
  if (meetings.published.badge === 'Chờ duyệt') {
    await login(page, accounts.quan_ly || accounts.admin_A);
    meetings.published = await duyetCongBo(page, pubTitle);
    await login(page, accounts.admin_A);
  }

  return {
    keepSourceTitle: KEEP_SOURCE,
    draftTitle,
    pendingTitle,
    pubTitle,
    meetings,
  };
}

/**
 * @param {object} opts
 * @param {import('playwright').Page} opts.page
 * @param {string} opts.rootDir — projects/HKG
 * @param {string} [opts.outDir]
 * @param {string} [opts.prefix]
 * @param {object} [opts.accounts]
 */
async function seedBatchData(opts) {
  const rootDir = opts.rootDir;
  const accounts = opts.accounts || loadAccounts(rootDir);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const prefix = opts.prefix || `QA-AUTOTEST-SEED-${stamp.slice(0, 13).replace(/[-:T]/g, '')}`;
  const outDir = opts.outDir || path.join(rootDir, 'results', `seed-batch-${stamp}`);
  fs.mkdirSync(path.join(outDir, 'files'), { recursive: true });

  const page = opts.page;
  const report = {
    fingerprint: { url: BASE, time: new Date().toISOString(), prefix, keepSource: KEEP_SOURCE },
    doclib: null,
    meetings: null,
    ok: false,
    blockers: [],
  };

  await login(page, accounts.admin_A);

  // 1) Document library
  report.doclib = await seedDocumentLibrary(page, path.join(outDir, 'files'), prefix, rootDir);
  const personalOk = (report.doclib.personal || []).some((x) => x.ok);
  if (!personalOk) report.blockers.push('DOC_LIB_PERSONAL_EMPTY — upload thư viện cá nhân thất bại');

  // 2) Meetings
  try {
    report.meetings = await seedMeetings(page, accounts, prefix);
    if (!report.meetings.meetings.draft || !report.meetings.meetings.draft.found) {
      report.blockers.push('MEETING_DRAFT_MISSING');
    }
  } catch (e) {
    report.blockers.push('MEETING_SEED: ' + String(e.message || e).slice(0, 160));
  }

  report.ok = report.blockers.length === 0;
  fs.writeFileSync(path.join(outDir, 'SEED-MANIFEST.json'), JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(
    path.join(outDir, 'SEED-REPORT.md'),
    [
      `# Seed batch — ${stamp}`,
      '',
      `- URL: \`${BASE}\``,
      `- Prefix: \`${prefix}\``,
      `- KEEP source: \`${KEEP_SOURCE}\` (fixture giữ lâu — dọn bằng cờ riêng)`,
      `- OK: **${report.ok}**`,
      report.blockers.length ? `- Blockers: ${report.blockers.join(' · ')}` : '- Blockers: (không)',
      '',
      '## Thư viện tài liệu',
      '```json',
      JSON.stringify(report.doclib, null, 2),
      '```',
      '',
      '## Phiên họp',
      '```json',
      JSON.stringify(report.meetings, null, 2),
      '```',
    ].join('\n'),
    'utf8'
  );

  return report;
}

module.exports = {
  BASE,
  KEEP_SOURCE,
  loadAccounts,
  copySeedPdf,
  makePdf,
  login,
  seedBatchData,
  createDraftByCopy,
  readBadge,
  gotoMeetings,
  clearSearch,
  guiDuyet,
  duyetCongBo,
};

// CLI
if (require.main === module) {
  (async () => {
    let chromium;
    try {
      ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
    } catch (_) {
      ({ chromium } = require('playwright'));
    }
    const browser = await chromium.launch({ headless: true });
    const page = await (
      await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })
    ).newPage();
    const report = await seedBatchData({ rootDir: __dirname, page });
    console.log(JSON.stringify({ ok: report.ok, blockers: report.blockers, prefix: report.fingerprint.prefix, out: true }, null, 2));
    console.log(JSON.stringify(report, null, 2).slice(0, 4000));
    await browser.close();
    process.exit(report.ok ? 0 : 2);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
