/**
 * Pass 3 — fill Angular đúng cách + xử lý modal trùng file + join L-02 từ card home.
 * SKIP_CLEANUP=1 để giữ data xem role.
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
const OUT = path.join(__dirname, 'results', `seed-roles-pass3-${STAMP}`);
const PREFIX = `QA-AUTOTEST-R3-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
const NEW_PASS = 'Qc@123Aa!';
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
async function shot(page, n) {
  const p = path.join(OUT, 'shots', n + '.png');
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return p;
}
async function body(page, n = 1500) {
  return (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, n);
}

async function fillModalField(page, labelRe, value) {
  // ABP: label + following input
  const ok = await page.evaluate(
    ({ labelRe, value }) => {
      const rx = new RegExp(labelRe, 'i');
      const labels = [...document.querySelectorAll('label, .form-label, span')];
      for (const lab of labels) {
        if (!rx.test((lab.innerText || '').trim())) continue;
        let inp =
          lab.parentElement?.querySelector('input, textarea') ||
          lab.nextElementSibling?.querySelector?.('input, textarea') ||
          lab.nextElementSibling;
        if (inp && !/(INPUT|TEXTAREA)/.test(inp.tagName)) {
          inp = inp.querySelector?.('input, textarea') || null;
        }
        if (!inp || !/(INPUT|TEXTAREA)/.test(inp.tagName)) continue;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        const setter2 = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
        const set = inp.tagName === 'TEXTAREA' ? setter2 : setter;
        if (set) set.call(inp, value);
        else inp.value = value;
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
        inp.dispatchEvent(new Event('blur', { bubbles: true }));
        return true;
      }
      return false;
    },
    { labelRe, value }
  );
  if (!ok) {
    // Playwright fallback: getByLabel
    await page.getByLabel(new RegExp(labelRe, 'i')).fill(value).catch(() => null);
  }
  return ok;
}

async function createUserP3(page, spec) {
  await page.goto(BASE + '/Identity/Users', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /Người dùng mới|Tạo người dùng mới/i }).click({ timeout: 10000 });
  await page.waitForTimeout(1500);
  await shot(page, 'u-form-' + spec.alias);

  const modal = page.locator('.modal.show, .modal-dialog').last();
  // điền theo thứ tự field trong modal ABP (UserName, Name, Surname, Password, Email…)
  const fillSeq = async (locator, val) => {
    await locator.click({ force: true });
    await locator.fill('');
    await locator.fill(val);
  };
  const inputs = modal.locator('input:not([type="checkbox"]):not([type="hidden"]):not([type="file"])');
  const count = await inputs.count();
  // Heuristic: tìm theo placeholder/name
  for (let i = 0; i < count; i++) {
    const el = inputs.nth(i);
    const meta = await el.evaluate((e) => ({
      name: e.name || '',
      id: e.id || '',
      ph: e.placeholder || '',
      type: e.type || 'text',
    }));
    const key = (meta.name + meta.id + meta.ph).toLowerCase();
    if (/username|user-name|user_name/.test(key)) await fillSeq(el, spec.user);
    else if (/^name$|user-name-name|firstname|họ tên/.test(key) && !/user/.test(key)) await fillSeq(el, spec.display);
    else if (/surname|last/.test(key)) await fillSeq(el, 'AUTO');
    else if (meta.type === 'password') await fillSeq(el, NEW_PASS);
    else if (/email/.test(key) || meta.type === 'email') await fillSeq(el, `${spec.user.toLowerCase()}@qa.local`);
  }
  // fallback thứ tự nếu meta rỗng
  if (count >= 1) await fillSeq(inputs.nth(0), spec.user).catch(() => null);
  if (count >= 2) await fillSeq(inputs.nth(1), spec.display).catch(() => null);
  const pwds = modal.locator('input[type="password"]');
  for (let i = 0; i < (await pwds.count()); i++) await fillSeq(pwds.nth(i), NEW_PASS).catch(() => null);
  const email = modal.locator('input[type="email"]');
  if ((await email.count()) > 0) await fillSeq(email.first(), `${spec.user.toLowerCase()}@qa.local`);
  await shot(page, 'u-filled-' + spec.alias);

  await modal.getByText(/^Vai trò/i).click().catch(() => null);
  await page.waitForTimeout(800);
  const roleChecks = modal.locator('label, .form-check');
  const n = await roleChecks.count();
  for (let i = 0; i < Math.min(n, 40); i++) {
    const t = ((await roleChecks.nth(i).innerText().catch(() => '')) || '').toLowerCase();
    if (spec.roleHints.some((h) => t.includes(h.toLowerCase()))) {
      await roleChecks.nth(i).click().catch(() => null);
    }
  }
  await modal.getByText(/Đơn vị|Phòng ban/i).click().catch(() => null);
  await page.waitForTimeout(600);
  await modal.locator('input[type="checkbox"]').first().check({ force: true }).catch(() => null);

  await page.evaluate(() => {
    const b = [...document.querySelectorAll('.modal button, .modal-footer button')].find((e) =>
      /^\s*Lưu\s*$/i.test((e.innerText || '').trim())
    );
    if (b) b.click();
  });
  await page.waitForTimeout(3000);
  await shot(page, 'u-after-' + spec.alias);

  // search
  await page.goto(BASE + '/Identity/Users', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const search = page.locator('input[type="search"], input[placeholder*="Tìm"]').first();
  if ((await search.count()) > 0) {
    await search.fill(spec.user);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
  }
  const ok = (await body(page)).includes(spec.user);
  // try login
  let loginOk = false;
  if (ok) {
    await seed.login(page, { user: spec.user, pass: NEW_PASS });
    loginOk = !/không hợp lệ|invalid|AccessDenied|Đăng nhập/i.test(await body(page, 400)) ||
      /Trang chủ|Phiên họp/i.test(await body(page, 400));
    await shot(page, 'u-login-' + spec.alias);
    await seed.login(page, seed.loadAccounts(__dirname).admin_A);
  }
  return { ok, loginOk, user: spec.user, alias: spec.alias };
}

async function createBallotP3(page) {
  const name = `${PREFIX}-mau`;
  await page.goto(BASE + '/votings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: /Thêm mới/i }).click();
  await page.waitForTimeout(1500);
  await shot(page, 'ballot-open');
  // form không gắn label for= → điền theo thứ tự + native setter
  await page.evaluate((n) => {
    const modal = [...document.querySelectorAll('.modal, .modal-dialog')].pop() || document.body;
    const texts = [...modal.querySelectorAll('input[type="text"], input:not([type]), textarea')].filter(
      (e) => e.offsetParent !== null
    );
    const setNative = (el, val) => {
      const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) desc.set.call(el, val);
      else el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    // Tiêu đề = input text đầu; Nội dung = textarea đầu
    if (texts[0]) setNative(texts[0], n);
    if (texts[1]) setNative(texts[1], 'seed auto');
    const ta = texts.find((e) => e.tagName === 'TEXTAREA') || texts[2];
    if (ta) setNative(ta, 'Đồng ý thông qua nội dung seed?');
  }, name);
  // thêm type qua Playwright để Angular bắt
  const modal = page.locator('.modal.show, .modal-dialog').last();
  const firstInp = modal.locator('input[type="text"], input:not([type="hidden"])').first();
  await firstInp.click({ force: true }).catch(() => null);
  await firstInp.fill(name).catch(async () => {
    await firstInp.pressSequentially(name, { delay: 20 }).catch(() => null);
  });
  const ta = modal.locator('textarea').first();
  if ((await ta.count()) > 0) {
    await ta.click({ force: true });
    await ta.fill('Đồng ý thông qua nội dung seed?').catch(() => null);
  }
  await shot(page, 'ballot-filled');
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('.modal button, .modal-dialog button')].find((e) =>
      /^\s*Lưu\s*$/i.test((e.innerText || '').trim())
    );
    if (b) b.click();
  });
  await page.waitForTimeout(3000);
  await shot(page, 'ballot-after');
  const b = await body(page, 1200);
  return { ok: b.includes(name), name, body: b.slice(0, 400) };
}

async function shareP3(page, targetUser) {
  const pdfName = `${PREFIX}-share.pdf`;
  seed.makePdf(path.join(OUT, 'files', pdfName), 'R3SHARE');
  await page.goto(BASE + '/DocumentLibrary', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('.e-list-text')].find((e) => /Thư viện cá nhân/i.test(e.innerText || ''));
    if (el) el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, view: window }));
  });
  await page.waitForTimeout(1200);
  await page.locator('#file_upload, input[type="file"]').first().setInputFiles(path.join(OUT, 'files', pdfName));
  await page.waitForTimeout(2500);
  // conflict / overlay Syncfusion
  for (let i = 0; i < 3; i++) {
    const closed = await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((e) =>
        /Giữ cả hai|Thay thế|Bỏ qua|OK|Đồng ý/i.test((e.innerText || '').trim())
      );
      if (btn && btn.offsetParent !== null) {
        btn.click();
        return (btn.innerText || '').trim();
      }
      const overlay = document.querySelector('.e-dlg-overlay');
      if (overlay) {
        const d = overlay.parentElement?.querySelector('button');
        if (d) {
          d.click();
          return 'overlay-btn';
        }
      }
      return null;
    });
    if (!closed) break;
    await page.waitForTimeout(1000);
  }
  await page.evaluate((stem) => {
    const row = [...document.querySelectorAll('.e-row, tr')].find((r) => (r.innerText || '').includes(stem));
    if (!row) return;
    const cb = row.querySelector('input[type="checkbox"]');
    if (cb) cb.click();
    else row.click();
  }, PREFIX);
  await page.waitForTimeout(500);
  await page.locator('#file_tb_sharedocument').click({ force: true });
  await page.waitForTimeout(1500);
  await shot(page, 'share-modal');
  const dialog = page.locator('.modal.show, .e-dialog, [role="dialog"]').last();
  const dialogText = await dialog.innerText().catch(() => '');
  const inp = dialog.locator('input[type="text"], input[type="search"], input:not([type])').first();
  if ((await inp.count()) > 0) {
    await inp.fill(targetUser);
    await page.waitForTimeout(800);
    await page.keyboard.press('ArrowDown').catch(() => null);
    await page.keyboard.press('Enter').catch(() => null);
  }
  const hasExpiry = /hết hạn|expire|hiệu lực|đến ngày|Ngày/i.test(dialogText);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((e) =>
      /^\s*(Đồng ý|Xác nhận|Lưu|Chia sẻ)\s*$/i.test((e.innerText || '').trim())
    );
    if (b) b.click();
  });
  await page.waitForTimeout(2000);
  await shot(page, 'share-after');
  return { pdfName, dialogText: dialogText.slice(0, 600), hasExpiry };
}

async function l02FromHome(page, accounts, meetingTitle) {
  await seed.login(page, accounts.chu_tri);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  // click đúng dòng phiên trong list "Phiên họp hôm nay"
  const card = page.locator('div, li, a, tr').filter({ hasText: meetingTitle }).first();
  await card.click({ force: true });
  await page.waitForTimeout(3500);
  await shot(page, 'l02-after-card');
  let join = page.getByRole('button', { name: /Tham gia phiên họp/i });
  if (!(await join.isVisible().catch(() => false))) {
    // thử click lại title link
    await page.getByText(meetingTitle, { exact: false }).first().click({ force: true });
    await page.waitForTimeout(3000);
  }
  if (await join.isVisible().catch(() => false)) {
    await join.click();
    await page.waitForTimeout(4000);
  }
  await shot(page, 'l02-room');
  const startBtn = page.getByRole('button', { name: /Bắt đầu phiên họp|Bắt đầu cuộc họp/i });
  const hasStart = await startBtn.isVisible().catch(() => false);
  if (hasStart) {
    await startBtn.click();
    await page.waitForTimeout(800);
    await page.getByRole('button', { name: /Đồng ý|Xác nhận/i }).click().catch(() => null);
    await page.waitForTimeout(3500);
  }
  const b = await body(page, 1200);
  await shot(page, 'l02-final');
  return {
    meetingTitle,
    hasStart,
    ok: /Đang diễn ra/i.test(b) && !/thất bại/i.test(b),
    toastFail: /thất bại/i.test(b),
    body: b.slice(0, 500),
    url: page.url(),
  };
}

async function tryStartExisting(page, accounts) {
  // QA_QC2 đã Đang diễn ra trên home — thử join để xem L-02 còn fail không
  await seed.login(page, accounts.chu_tri);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.getByText('QA_QC2', { exact: false }).first().click({ force: true });
  await page.waitForTimeout(3000);
  await shot(page, 'qc2-detail');
  const join = page.getByRole('button', { name: /Tham gia phiên họp/i });
  if (await join.isVisible().catch(() => false)) {
    await join.click();
    await page.waitForTimeout(4000);
  }
  await shot(page, 'qc2-room');
  const b = await body(page, 1000);
  const startBtn = page.getByRole('button', { name: /Bắt đầu phiên họp/i });
  return {
    url: page.url(),
    hasJoinDone: /điểm danh|diễn biến|kết thúc phiên|Đang diễn ra/i.test(b),
    hasStart: await startBtn.isVisible().catch(() => false),
    body: b.slice(0, 500),
  };
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX }, users: [], ballot: null, share: null, l02: null, qc2: null, roleAccess: {} };
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();

  await seed.login(page, accounts.admin_A);

  log('[ballot]');
  try {
    report.ballot = await createBallotP3(page);
    log('  ' + JSON.stringify(report.ballot).slice(0, 180));
  } catch (e) {
    report.ballot = { ok: false, error: String(e.message || e).slice(0, 200) };
    log('  ballot FATAL ' + e.message);
    await page.keyboard.press('Escape').catch(() => null);
  }

  log('[users]');
  for (const s of [
    { alias: 'nguoi_duyet_tl', user: 'QA_duyetTL', display: 'QA DuyetTL', roleHints: ['thành viên', 'cán bộ'] },
    { alias: 'nguoi_uy_quyen', user: 'QA_uyquyen', display: 'QA UyQuyen', roleHints: ['thành viên'] },
  ]) {
    try {
      const r = await createUserP3(page, s);
      report.users.push(r);
      log(`  ${s.alias}: ok=${r.ok} login=${r.loginOk}`);
    } catch (e) {
      report.users.push({ alias: s.alias, ok: false, error: String(e.message || e).slice(0, 200) });
      log('  FAIL ' + e.message);
      await page.keyboard.press('Escape').catch(() => null);
    }
  }

  log('[share]');
  try {
    report.share = await shareP3(page, accounts.thanh_vien.user);
    log('  hasExpiry=' + report.share.hasExpiry);
  } catch (e) {
    report.share = { ok: false, error: String(e.message || e).slice(0, 200) };
    log('  share FAIL ' + e.message);
    await page.keyboard.press('Escape').catch(() => null);
    await page.evaluate(() => {
      document.querySelectorAll('.e-dlg-overlay, .modal').forEach((e) => {
        const b = e.parentElement?.querySelector('button');
        if (b) b.click();
      });
    });
  }

  // role access doclib
  for (const alias of ['chu_tri', 'thanh_vien', 'quan_ly', 'ho_tro']) {
    await seed.login(page, accounts[alias]);
    await page.goto(BASE + '/DocumentLibrary', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const b = await body(page, 400);
    report.roleAccess[alias] = {
      doclib: /Từ chối truy cập|AccessDenied|không có quyền/i.test(b) ? 'DENIED' : 'OK',
      body: b.slice(0, 200),
    };
    await shot(page, 'access-' + alias);
    log(`  ${alias} doclib=${report.roleAccess[alias].doclib}`);
  }

  log('[l02 new meeting]');
  await seed.login(page, accounts.admin_A);
  const title = `${PREFIX}-L02`;
  await seed.createDraftByCopy(page, title, [seed.KEEP_SOURCE]);
  await seed.guiDuyet(page, title);
  await seed.login(page, accounts.quan_ly);
  await seed.duyetCongBo(page, title);
  report.l02 = await l02FromHome(page, accounts, title);
  log('  l02=' + JSON.stringify({ ok: report.l02.ok, hasStart: report.l02.hasStart, fail: report.l02.toastFail }));

  log('[qc2 existing]');
  report.qc2 = await tryStartExisting(page, accounts);
  log('  qc2=' + JSON.stringify(report.qc2).slice(0, 250));

  // append secrets local
  const created = report.users.filter((u) => u.ok);
  if (created.length) {
    fs.writeFileSync(
      path.join(__dirname, 'account.auto-created.local.md'),
      '# DO NOT COMMIT\n' + created.map((c) => `- ${c.alias}: ${c.user} / ${NEW_PASS} loginOk=${c.loginOk}`).join('\n') + '\n'
    );
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Pass 3 — seed roles',
      `- ${report.fingerprint.time} · \`${PREFIX}\``,
      '',
      '## Ballot: ' + (report.ballot && report.ballot.ok),
      '## Users: ' + report.users.map((u) => `${u.alias}:${u.ok}/${u.loginOk}`).join(', '),
      '## Share hasExpiry: ' + (report.share && report.share.hasExpiry),
      '## Role × DocumentLibrary',
      ...Object.entries(report.roleAccess).map(([a, v]) => `- ${a}: ${v.doclib}`),
      '## L-02: ' + JSON.stringify(report.l02),
      '## QC2: ' + JSON.stringify(report.qc2),
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
