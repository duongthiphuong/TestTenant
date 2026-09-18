/**
 * Seed + verify 2 picker mà user báo trống:
 *  1) Thư viện → Tài liệu của tôi (upload PDF, Duyệt nếu cần) → picker «Chọn từ thư viện»
 *  2) Tạo phiếu CHƯA gắn phiên (khác phiếu đã có Nơi sử dụng) → picker «Chọn từ danh sách phiếu»
 *
 * node projects/HKG/seed-fix-pickers.js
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
const OUT = path.join(__dirname, 'results', `seed-fix-pickers-${STAMP}`);
const PREFIX = `QA-AUTOTEST-PICK-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
async function shot(page, n) {
  const p = path.join(OUT, 'shots', n + '.png');
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return p;
}
async function body(page, n = 2000) {
  return (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, n);
}
async function clickRe(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const b = [...document.querySelectorAll('button, a, .btn')]
      .reverse()
      .find((e) => rx.test(((e.innerText || '') + ' ' + (e.title || '')).replace(/\s+/g, ' ').trim()) && e.offsetParent !== null);
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return ((b.innerText || b.title || '') + '').trim().slice(0, 80);
  }, re.source || String(re));
}

async function enterPersonalDocs(page) {
  await page.goto(BASE + '/DocumentLibrary', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  // tree dblclick cá nhân
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('.e-list-text')].find((e) => /Thư viện cá nhân/i.test((e.innerText || '').trim()));
    if (el) {
      el.click();
      el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, view: window }));
    }
  });
  await page.waitForTimeout(1500);
  // grid dblclick folder cá nhân nếu còn ở root
  await page.evaluate(() => {
    const row = [...document.querySelectorAll('.e-row')].find((r) => /Thư viện cá nhân/i.test(r.innerText || ''));
    if (row) row.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, view: window }));
  });
  await page.waitForTimeout(1500);
  // Tài liệu của tôi
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('.e-list-text, .e-row .e-list-text, td')]
      .find((e) => /Tài liệu của tôi/i.test((e.innerText || '').trim()));
    if (el) {
      el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, view: window }));
    }
  });
  await page.waitForTimeout(2000);
  // nếu vẫn thấy 2 folder lớn → chưa vào
  const t = await body(page, 500);
  return { ok: !/Thư viện dùng chung/i.test(t) || /Tài liệu của tôi|\.pdf|No records/i.test(t), snippet: t };
}

async function seedDocLib(page) {
  const result = { uploads: [], enter: null };
  result.enter = await enterPersonalDocs(page);
  await shot(page, 'doc-01-folder');

  for (let i = 1; i <= 3; i++) {
    const name = `${PREFIX}-lib-${i}.pdf`;
    const p = seed.makePdf(path.join(OUT, 'files', name), `PICK-LIB-${i}`);
    const fi = page.locator('#file_upload, input[type="file"]').first();
    if ((await fi.count()) === 0) {
      result.uploads.push({ name, ok: false, note: 'no file input' });
      continue;
    }
    await fi.setInputFiles(p);
    await page.waitForTimeout(3500);
    // conflict
    await clickRe(page, /Giữ cả hai|Thay thế|Đồng ý|OK/i);
    await page.waitForTimeout(1000);
    // tick row + Duyệt nếu có
    await page.evaluate((stem) => {
      const row = [...document.querySelectorAll('.e-row')].find((r) => (r.innerText || '').includes(stem));
      if (!row) return;
      const cb = row.querySelector('input[type="checkbox"]');
      if (cb && !cb.checked) cb.click();
      else row.click();
    }, PREFIX);
    await page.waitForTimeout(400);
    await clickRe(page, /^\s*Duyệt\s*$/);
    await page.waitForTimeout(1000);
    await clickRe(page, /Đồng ý|Xác nhận/i);
    await page.waitForTimeout(800);
    const b = await body(page, 1200);
    result.uploads.push({
      name,
      ok: b.includes(name.replace(/\.pdf$/i, '')) || /Tải lên tệp/i.test(b),
      blocked: /Không thể tải lên/i.test(b),
    });
  }
  await page.locator('button, a').filter({ hasText: /Làm mới/i }).first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(1500);
  await shot(page, 'doc-02-after-upload');
  result.after = (await body(page, 1000)).slice(0, 600);
  result.visibleSeed = (await body(page, 2000)).includes(PREFIX);
  return result;
}

async function createUnassignedBallot(page) {
  // Quản lý phiếu biểu quyết (không phải mẫu, không phải của tôi đã gắn)
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  let opened = await page.evaluate(() => {
    const el = [...document.querySelectorAll('a, .lpx-menu-item-text')].find((e) =>
      /Quản lý phiếu biểu quyết/i.test(e.innerText || '')
    );
    if (!el) return false;
    el.click();
    return true;
  });
  await page.waitForTimeout(2000);
  if (!opened) {
    await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' }).catch(() => null);
    await page.waitForTimeout(1000);
  }
  await shot(page, 'ballot-manage');
  const url = page.url();
  const add = await clickRe(page, /Thêm mới/);
  await page.waitForTimeout(2000);
  await shot(page, 'ballot-form');

  const title = `${PREFIX}-phieu-free`;
  // fill like pass3 ballot form
  await page.evaluate((t) => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const set = (el, v) => {
      if (!el) return;
      const d = Object.getOwnPropertyDescriptor(el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value');
      if (d?.set) d.set.call(el, v);
      else el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const labs = [...root.querySelectorAll('label, span, .e-float-text')];
    for (const lab of labs) {
      if (/^\s*Tiêu đề/i.test((lab.innerText || '').trim())) {
        const inp = lab.parentElement?.querySelector('input') || lab.closest('div')?.querySelector('input');
        set(inp, t);
      }
    }
    // giờ phút
    const numerics = [...root.querySelectorAll('.e-numerictextbox input, input[role="spinbutton"]')];
    if (numerics[0]) set(numerics[0], '1');
    if (numerics[1]) set(numerics[1], '0');
    const radio = [...root.querySelectorAll('label, span')].find((e) => /Chọn thời gian biểu quyết/i.test(e.innerText || ''));
    if (radio) radio.click();
  }, title);

  const spins = page.locator('.modal input[role="spinbutton"], .modal .e-numerictextbox input');
  if ((await spins.count()) >= 1) await spins.nth(0).fill('1').catch(() => null);
  if ((await spins.count()) >= 2) await spins.nth(1).fill('0').catch(() => null);

  // chọn mẫu nếu có dropdown
  await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const ddl = root.querySelector('.e-ddl .e-input-group, .e-dropdownlist, select');
    if (ddl) ddl.click();
  });
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    const opt = [...document.querySelectorAll('li.e-list-item, .e-popup li, option')].find((e) => (e.innerText || '').trim());
    if (opt) opt.click();
  });

  await shot(page, 'ballot-filled');
  const done = (await clickRe(page, /^\s*Hoàn thành\s*$/)) || (await clickRe(page, /^\s*Lưu nháp\s*$/)) || (await clickRe(page, /^\s*Lưu\s*$/));
  await page.waitForTimeout(2500);
  const toastFail = /Vui lòng điền đầy đủ/i.test(await body(page, 600));
  await shot(page, 'ballot-after');
  return { url, add, done, title, toastFail, snippet: (await body(page, 800)).slice(0, 400) };
}

async function alsoCreateFromMySurveysCopy(page) {
  // Copy một phiếu từ my-surveys? hoặc Thêm trên my-surveys
  await page.goto(BASE + '/my-surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await shot(page, 'my-surveys');
  const rows = await page.locator('.e-row').count();
  // Sao chép dòng đầu nếu có
  const copied = await page.evaluate((title) => {
    const row = document.querySelector('.e-row');
    if (!row) return null;
    const btn = row.querySelector('button[title="Sao chép"], button[title="Copy"]');
    if (!btn) return { hasRow: true, copied: false };
    btn.click();
    return { hasRow: true, copied: true };
  }, PREFIX);
  await page.waitForTimeout(2000);
  if (copied && copied.copied) {
    await page.evaluate((t) => {
      const inp = document.querySelector('.modal input[type="text"], .modal-dialog input');
      if (inp) {
        inp.value = t;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, `${PREFIX}-copy-free`);
    await clickRe(page, /^\s*Lưu\s*$/);
    await page.waitForTimeout(2000);
  }
  return { rows, copied };
}

async function openMeetingPicker(page, kind) {
  await seed.gotoMeetings(page);
  // tạo draft mới để picker sạch
  const title = `${PREFIX}-mtg`;
  await seed.createDraftByCopy(page, title, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: title }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(2500);
  await page.evaluate(() => {
    const m = document.querySelector('.modal-dialog');
    if (m) m.scrollTop = m.scrollHeight;
  });

  const apis = [];
  const onRes = async (res) => {
    const u = res.url();
    if (/survey|vot|ballot|Document|File|Library|phieu|Pick|available/i.test(u)) {
      let bodyText = '';
      try {
        bodyText = (await res.text()).slice(0, 500);
      } catch (_) {}
      apis.push({ status: res.status(), method: res.request().method(), url: u.slice(0, 250), body: bodyText });
    }
  };
  page.on('response', onRes);

  let clicked = null;
  if (kind === 'phieu') {
    clicked = await clickRe(page, /Chọn từ danh sách phiếu/i);
  } else {
    // mở form phiếu để có nút thư viện, hoặc section TL
    await clickRe(page, /Tạo phiếu mới|Thêm phiếu lấy ý kiến/i);
    await page.waitForTimeout(1500);
    clicked = await clickRe(page, /Chọn từ thư viện tài liệu|Chọn từ thư viện/i);
  }
  await page.waitForTimeout(3500);
  await shot(page, `picker-${kind}`);

  // đọc nội dung dialog phải (sidebar modal)
  const dialog = await page.evaluate(() => {
    const dlg =
      [...document.querySelectorAll('.modal, .e-dialog, [role="dialog"]')].find((e) =>
        /Chọn từ danh sách|thư viện|Tìm kiếm/i.test(e.innerText || '')
      ) || document.querySelector('.modal.show');
    if (!dlg) return { text: '', rows: 0 };
    const text = (dlg.innerText || '').replace(/\s+/g, ' ').slice(0, 1200);
    const rows = dlg.querySelectorAll('.e-row, tbody tr, .e-list-item, .e-list-text').length;
    return { text, rows, title: (dlg.querySelector('.modal-title, .e-dlg-header')?.innerText || '').trim() };
  });

  page.off('response', onRes);
  return { meetingTitle: title, clicked, dialog, apis: apis.slice(-15) };
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX } };

  await seed.login(page, accounts.admin_A);

  log('[1] seed doclib');
  report.doclib = await seedDocLib(page);
  log('  visibleSeed=' + report.doclib.visibleSeed + ' uploads=' + JSON.stringify(report.doclib.uploads));

  log('[2] create unassigned ballot');
  report.ballot = await createUnassignedBallot(page);
  log('  ballot=' + JSON.stringify(report.ballot).slice(0, 250));

  log('[2b] my-surveys copy');
  report.myCopy = await alsoCreateFromMySurveysCopy(page);

  log('[3] verify phieu picker');
  report.phieuPicker = await openMeetingPicker(page, 'phieu');
  log('  phieu rows=' + report.phieuPicker.dialog.rows + ' emptyText=' + /Không có|No records|^\s*$/i.test(report.phieuPicker.dialog.text));

  // đóng
  await clickRe(page, /^\s*(Hủy|Đóng|Cancel)\s*$/);
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(500);

  log('[4] verify doc picker');
  // reopen edit
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((e) => /^\s*Đóng\s*$/i.test((e.innerText || '').trim()));
    if (b) b.click();
  });
  await page.waitForTimeout(800);
  report.docPicker = await openMeetingPicker(page, 'doc');
  log('  doc rows=' + report.docPicker.dialog.rows);

  // Phân tích nguyên nhân
  report.diagnosis = {
    doclibSeeded: !!report.doclib.visibleSeed,
    mySurveysAlreadyBound:
      'Phiếu biểu quyết của tôi thường đã có Nơi sử dụng (gắn phiên cũ) — picker «Chọn từ danh sách phiếu» có thể chỉ lấy phiếu CHƯA gắn / khả dụng.',
    templatesVsSurveys:
      '/votings = Quản lý mẫu phiếu; /my-surveys = phiếu đã tạo (hay đã gắn phiên). Picker meeting ≠ list «của tôi».',
    phieuPickerHasSeed: (report.phieuPicker.dialog.text || '').includes(PREFIX),
    docPickerHasSeed: (report.docPicker.dialog.text || '').includes(PREFIX),
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  const md = [
    '# Seed + fix pickers',
    `- Prefix: \`${PREFIX}\``,
    '',
    '## 1. Thư viện tài liệu',
    `- Vào folder: ${JSON.stringify(report.doclib.enter)}`,
    `- Upload: ${JSON.stringify(report.doclib.uploads)}`,
    `- Thấy seed trên lưới: **${report.doclib.visibleSeed}**`,
    '',
    '## 2. Phiếu',
    `- Tạo phiếu manage: ${JSON.stringify(report.ballot)}`,
    `- my-surveys: ${JSON.stringify(report.myCopy)}`,
    '',
    '## 3. Picker trong form phiên',
    `- Phiếu picker rows=${report.phieuPicker.dialog.rows} text: ${(report.phieuPicker.dialog.text || '').slice(0, 300)}`,
    `- Doc picker rows=${report.docPicker.dialog.rows} text: ${(report.docPicker.dialog.text || '').slice(0, 300)}`,
    '',
    '## Chẩn đoán',
    '```json',
    JSON.stringify(report.diagnosis, null, 2),
    '```',
    '',
    `Evidence: ${OUT}`,
  ];
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'));
  console.log(md.join('\n'));
  await browser.close();
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
