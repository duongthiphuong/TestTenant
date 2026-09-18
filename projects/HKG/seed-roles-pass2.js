/**
 * Pass 2 — sửa selector theo dig UI thật:
 *  - Users: nút «Người dùng mới»
 *  - Mẫu phiếu: /votings + «Thêm mới»
 *  - Acc yếu: admin tạo phiên rồi mời (không bắt họ Sao chép)
 *  - Share TL: admin chia sẻ cho thanh_vien
 *  - Khách mời: menu Quản lý khách mời
 *  - L-02: mở chi tiết lịch → Tham gia → Bắt đầu
 *
 * node projects/HKG/seed-roles-pass2.js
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
const OUT = path.join(__dirname, 'results', `seed-roles-pass2-${STAMP}`);
const PREFIX = `QA-AUTOTEST-R2-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
const NEW_PASS = 'Qc@123Aa!';

fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}
async function body(page, n = 2000) {
  return (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, n);
}
async function clickRe(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const all = [...document.querySelectorAll('button, a, .btn, span.btn, [role="button"]')];
    const b = [...all]
      .reverse()
      .find((e) => {
        const t = ((e.innerText || '') + ' ' + (e.getAttribute('title') || '')).replace(/\s+/g, ' ').trim();
        return rx.test(t) && e.offsetParent !== null;
      });
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return ((b.innerText || b.getAttribute('title') || '') + '').trim();
  }, re.source || String(re));
}

async function createBallotAdmin(page) {
  const name = `${PREFIX}-mau-phieu`;
  await page.goto(BASE + '/votings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  await shot(page, 'votings-list');
  const add = await clickRe(page, /Thêm mới/);
  if (!add) return { ok: false, reason: 'no Thêm mới', url: page.url(), body: await body(page, 400) };
  await page.waitForTimeout(1500);
  await shot(page, 'votings-form');
  const filled = await page.evaluate((n) => {
    const inputs = [...document.querySelectorAll('input[type="text"], input:not([type]), textarea')].filter(
      (e) => e.offsetParent !== null
    );
    const title =
      inputs.find((e) => /title|tiêu đề|name/i.test((e.name || '') + (e.placeholder || '') + (e.id || ''))) ||
      inputs[0];
    if (!title) return { ok: false, inputs: inputs.length };
    title.focus();
    title.value = n;
    title.dispatchEvent(new Event('input', { bubbles: true }));
    title.dispatchEvent(new Event('change', { bubbles: true }));
    return { ok: true, inputs: inputs.length };
  }, name);
  await page.waitForTimeout(400);
  await clickRe(page, /^\s*Lưu\s*$/);
  await page.waitForTimeout(2500);
  const after = await body(page, 1200);
  return { ok: after.includes(name) || /thành công/i.test(after), name, filled, after: after.slice(0, 400) };
}

async function createUser(page, spec) {
  await page.goto(BASE + '/Identity/Users', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  // search existing
  const search = page.locator('input[type="search"], input[placeholder*="Tìm"], .lpx-content input[type="text"]').first();
  if ((await search.count()) > 0) {
    await search.fill(spec.user);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
    if ((await body(page, 2000)).includes(spec.user)) {
      return { ok: true, existed: true, user: spec.user, alias: spec.alias };
    }
  }
  const add = (await clickRe(page, /Người dùng mới/)) || (await clickRe(page, /New user|Tạo mới/));
  if (!add) {
    await shot(page, 'users-no-add');
    return { ok: false, error: 'Không click được Người dùng mới', body: await body(page, 500) };
  }
  await page.waitForTimeout(2000);
  await shot(page, `user-form-${spec.alias}`);

  // ABP modal fields
  await page.fill('#user-user-name, input[name="userName"], #userName', spec.user).catch(() => null);
  await page.evaluate(
    ({ user, name, email, pass }) => {
      const set = (sels, val) => {
        for (const s of sels) {
          const el = document.querySelector(s);
          if (el && el.offsetParent !== null) {
            el.focus();
            el.value = val;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
            return true;
          }
        }
        return false;
      };
      const r = {};
      r.user = set(['#user-user-name', 'input[name="userName"]', '#userName', 'input[formcontrolname="userName"]'], user);
      r.name = set(['#user-name', 'input[name="name"]', '#name', 'input[formcontrolname="name"]'], name);
      r.surname = set(['#user-surname', 'input[name="surname"]', 'input[formcontrolname="surname"]'], 'AUTO');
      r.email = set(
        ['#user-email', 'input[name="email"]', 'input[type="email"]', 'input[formcontrolname="email"]'],
        email
      );
      r.pass = set(
        ['#user-password', 'input[name="password"]', 'input[type="password"]', 'input[formcontrolname="password"]'],
        pass
      );
      // password confirm
      const pwds = [...document.querySelectorAll('input[type="password"]')].filter((e) => e.offsetParent !== null);
      if (pwds.length >= 2) {
        pwds[1].value = pass;
        pwds[1].dispatchEvent(new Event('input', { bubbles: true }));
      }
      return r;
    },
    { user: spec.user, name: spec.display, email: `${spec.user.toLowerCase()}@qa.local`, pass: NEW_PASS }
  );

  // Roles tab
  await clickRe(page, /^\s*Vai trò\s*$/);
  await page.waitForTimeout(800);
  await page.evaluate((hints) => {
    const checks = [...document.querySelectorAll('input[type="checkbox"]')];
    for (const c of checks) {
      const lab =
        (c.closest('label') || c.parentElement)?.innerText ||
        document.querySelector(`label[for="${c.id}"]`)?.innerText ||
        '';
      const t = (lab || '').toLowerCase();
      if (hints.some((h) => t.includes(h.toLowerCase()))) {
        if (!c.checked) c.click();
      }
    }
  }, spec.roleHints);
  await shot(page, `user-roles-${spec.alias}`);

  await clickRe(page, /^\s*(Lưu|Save)\s*$/);
  await page.waitForTimeout(3000);
  await page.goto(BASE + '/Identity/Users', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  if ((await search.count()) > 0) {
    await search.fill(spec.user);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
  }
  const ok = (await body(page, 2500)).includes(spec.user);
  await shot(page, `user-after-${spec.alias}`);
  return { ok, user: spec.user, alias: spec.alias, existed: false };
}

async function createGuest(page) {
  const name = `${PREFIX}-khach`;
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('a, .lpx-menu-item-text')].find((e) =>
      /Quản lý khách mời/i.test(e.innerText || '')
    );
    if (el) el.click();
  });
  await page.waitForTimeout(2000);
  await shot(page, 'guests');
  const add = (await clickRe(page, /Thêm mới/)) || (await clickRe(page, /Thêm/));
  if (!add) return { ok: false, reason: 'no add guest', body: await body(page, 400), url: page.url() };
  await page.waitForTimeout(1200);
  await page.evaluate((n) => {
    const inputs = [...document.querySelectorAll('.modal-dialog input, .modal.show input, form input')].filter(
      (e) => e.offsetParent !== null && e.type !== 'hidden'
    );
    if (inputs[0]) {
      inputs[0].value = n;
      inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
    }
    const email = inputs.find((e) => e.type === 'email' || /email/i.test(e.name + e.placeholder));
    if (email) {
      email.value = n.toLowerCase().replace(/[^a-z0-9]/g, '') + '@qa.local';
      email.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, name);
  await clickRe(page, /^\s*Lưu\s*$/);
  await page.waitForTimeout(2000);
  return { ok: (await body(page, 1200)).includes(name) || /thành công/i.test(await body(page, 400)), name };
}

async function adminCreateMeetingFor(page, alias, inviteUsers = []) {
  const title = `${PREFIX}-${alias}-mtg`;
  const created = await seed.createDraftByCopy(page, title, [seed.KEEP_SOURCE, 'QA_QC2']);
  let invite = { tried: false };
  try {
    const row = await seed.readBadge(page, title);
    const r = page.locator('.e-row').filter({ hasText: title }).first();
    await r.locator('button[title="Chỉnh sửa"]').click({ force: true });
    await page.waitForTimeout(2000);
    // tab thành phần
    await clickRe(page, /Thành phần|Người tham dự|Tham dự/);
    await page.waitForTimeout(1000);
    invite.tried = true;
    invite.shot = await shot(page, `invite-${alias}`);
    invite.body = (await body(page, 600)).slice(0, 400);
    // thử Thêm
    const add = await clickRe(page, /Thêm/);
    invite.addClicked = add;
    await page.waitForTimeout(800);
    for (const u of inviteUsers) {
      await page.keyboard.type(u).catch(() => null);
      await page.waitForTimeout(500);
    }
    await clickRe(page, /^\s*Lưu\s*$/);
    await page.waitForTimeout(1000);
    await clickRe(page, /^\s*Đóng\s*$/);
  } catch (e) {
    invite.error = String(e.message || e).slice(0, 160);
    await clickRe(page, /^\s*Đóng\s*$/);
  }
  return { title, created, invite };
}

async function shareDocToUser(page, targetUserHint) {
  const pdfName = `${PREFIX}-share-to-tv.pdf`;
  const pdfPath = seed.makePdf(path.join(OUT, 'files', pdfName), 'SHARE2');
  await page.goto(BASE + '/DocumentLibrary', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('.e-list-text')].find((e) => /Thư viện cá nhân/i.test(e.innerText || ''));
    if (el) el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, view: window }));
  });
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('.e-list-text')].find((e) => /Tài liệu của tôi/i.test(e.innerText || ''));
    if (el) el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, view: window }));
  });
  await page.waitForTimeout(1200);
  const fi = page.locator('#file_upload, input[type="file"]').first();
  await fi.setInputFiles(pdfPath);
  await page.waitForTimeout(4000);
  // chọn file + Chia sẻ
  await page.evaluate((stem) => {
    const row = [...document.querySelectorAll('.e-row, .e-list-item, tr')].find((r) => (r.innerText || '').includes(stem));
    if (row) {
      const cb = row.querySelector('input[type="checkbox"]');
      if (cb && !cb.checked) cb.click();
      else row.click();
    }
  }, pdfName.replace(/\.pdf$/i, ''));
  await page.waitForTimeout(500);
  const shareBtn = await clickRe(page, /Chia sẻ tài liệu/);
  await page.waitForTimeout(1500);
  await shot(page, 'share-modal');
  const modal = await body(page, 800);
  // tìm input người nhận + hết hạn trong modal
  const fields = await page.evaluate(() => {
    const modal = document.querySelector('.modal.show, .modal.d-block, .e-dialog, [role="dialog"]') || document.body;
    const texts = (modal.innerText || '').replace(/\s+/g, ' ').slice(0, 800);
    const inputs = [...modal.querySelectorAll('input, select, textarea')].map((e) => ({
      type: e.type,
      name: e.name,
      placeholder: e.placeholder,
      id: e.id,
    }));
    return { texts, inputs, hasExpiry: /hết hạn|expire|hiệu lực|đến ngày/i.test(texts) };
  });
  // gõ user nhận
  await page.evaluate((hint) => {
    const modal = document.querySelector('.modal.show, .modal.d-block, .e-dialog, [role="dialog"]') || document.body;
    const inp = [...modal.querySelectorAll('input')].find(
      (e) => e.offsetParent !== null && (e.type === 'text' || e.type === 'search' || !e.type)
    );
    if (inp) {
      inp.focus();
      inp.value = hint;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, targetUserHint);
  await page.waitForTimeout(1000);
  await page.keyboard.press('Enter').catch(() => null);
  await page.waitForTimeout(500);
  await clickRe(page, /^\s*(Đồng ý|Xác nhận|Lưu|Chia sẻ)\s*$/);
  await page.waitForTimeout(2000);
  return { pdfName, shareBtn, modalPreview: modal.slice(0, 500), fields };
}

async function l02Recheck(page, accounts) {
  const title = `${PREFIX}-L02`;
  const out = { title, steps: [] };
  await seed.login(page, accounts.admin_A);
  out.create = await seed.createDraftByCopy(page, title, [seed.KEEP_SOURCE]);
  out.afterGui = await seed.guiDuyet(page, title);
  await seed.login(page, accounts.quan_ly || accounts.admin_A);
  out.afterPub = await seed.duyetCongBo(page, title);
  out.steps.push(out.create.badge, out.afterGui.badge, out.afterPub.badge);

  await seed.login(page, accounts.chu_tri);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  // click đúng card lịch có title
  const clicked = await page.evaluate((t) => {
    const el = [...document.querySelectorAll('a, div, span, td, li')].find((e) => (e.innerText || '').includes(t));
    if (!el) return false;
    el.scrollIntoView({ block: 'center' });
    el.click();
    return true;
  }, title);
  out.clickedCard = clicked;
  await page.waitForTimeout(3000);
  await shot(page, 'l02-detail');
  // nếu chưa có nút, thử /meetings → mở
  let join = await clickRe(page, /Tham gia phiên họp/);
  if (!join) {
    await seed.gotoMeetings(page);
    const search = page.locator('#txt-search').first();
    await search.fill(title);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
    const row = page.locator('.e-row').filter({ hasText: title }).first();
    if ((await row.count()) > 0) {
      // thử nút tham gia trên row hoặc double click
      await row.dblclick({ force: true }).catch(() => row.click({ force: true }));
      await page.waitForTimeout(2500);
      join = await clickRe(page, /Tham gia phiên họp/);
    }
  }
  out.join = join;
  await page.waitForTimeout(3000);
  await shot(page, 'l02-room');
  const start = await clickRe(page, /Bắt đầu phiên họp|Bắt đầu cuộc họp/);
  out.startClicked = start;
  if (start) {
    await page.waitForTimeout(600);
    await clickRe(page, /^\s*(Đồng ý|Xác nhận)\s*$/);
    await page.waitForTimeout(3500);
  }
  const b = await body(page, 1200);
  out.body = b.slice(0, 500);
  out.ok = /Đang diễn ra/i.test(b) && !/thất bại/i.test(b);
  out.toastFail = /thất bại/i.test(b);
  await shot(page, 'l02-after');
  return out;
}

async function listExistingUsefulUsers(page) {
  await page.goto(BASE + '/Identity/Users', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  return page.evaluate(() => {
    const rows = [...document.querySelectorAll('table tbody tr, .e-row')].map((r) =>
      (r.innerText || '').replace(/\s+/g, ' ').trim()
    );
    return rows.filter(Boolean).slice(0, 40);
  });
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const report = {
    fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX },
    ballot: null,
    users: [],
    guest: null,
    meetingsForRoles: {},
    share: null,
    l02: null,
    existingUsers: [],
    proposedCases: [
      { id: 'HKG_PROP_SHARE_01', name: 'Chia sẻ tài liệu cá nhân cho user khác — kiểm người nhận thấy file' },
      { id: 'HKG_PROP_SHARE_02', name: 'Đưa vào thư viện dùng chung — quyền thấy theo role' },
      { id: 'HKG_PROP_EXPIRY_01', name: 'Badge hết hạn tài liệu/công việc (Figma) — nếu có field trên form share/chi tiết' },
      { id: 'HKG_PROP_ROLE_MENU', name: 'Ma trận menu: admin có Users; thanh_vien không' },
      { id: 'HKG_PROP_ROLE_MEETING', name: 'Phiên do admin tạo + mời — từng role thấy đúng quyền thao tác' },
    ],
  };

  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();

  log('[1] ballot template');
  await seed.login(page, accounts.admin_A);
  report.ballot = await createBallotAdmin(page);
  log('  ballot=' + JSON.stringify(report.ballot).slice(0, 200));

  log('[2] existing users snapshot');
  report.existingUsers = await listExistingUsefulUsers(page);
  log('  users rows=' + report.existingUsers.length);

  log('[3] create missing users');
  const specs = [
    { alias: 'nguoi_duyet_tl', user: 'QA_duyetTL', display: 'QA Duyệt TL', roleHints: ['duyệt', 'tài liệu', 'document', 'thành viên'] },
    { alias: 'nguoi_chuan_bi_tl', user: 'QA_chuanbiTL', display: 'QA Chuẩn bị TL', roleHints: ['chuẩn bị', 'tài liệu', 'thành viên'] },
    { alias: 'nguoi_uy_quyen', user: 'QA_uyquyen', display: 'QA Ủy quyền', roleHints: ['thành viên', 'cán bộ'] },
    { alias: 'quan_tri_phien', user: 'QA_qtriPhien', display: 'QA Quản trị phiên', roleHints: ['admin', 'quản trị', 'chủ trì'] },
  ];
  for (const s of specs) {
    const r = await createUser(page, s);
    report.users.push(r);
    log(`  ${s.alias}: ${r.ok ? (r.existed ? 'existed' : 'CREATED') : 'FAIL ' + (r.error || '')}`);
  }

  log('[4] guest');
  report.guest = await createGuest(page);
  log('  guest=' + JSON.stringify(report.guest).slice(0, 200));

  log('[5] meetings for weak roles (admin creates)');
  for (const alias of ['thanh_vien', 'quan_ly', 'ho_tro', 'chu_tri']) {
    const invite =
      alias === 'chu_tri'
        ? [accounts.chu_tri.user]
        : alias === 'thanh_vien'
          ? [accounts.thanh_vien.user]
          : alias === 'ho_tro'
            ? [accounts.ho_tro.user]
            : [accounts.quan_ly.user];
    report.meetingsForRoles[alias] = await adminCreateMeetingFor(page, alias, invite);
    log(`  ${alias}: ${report.meetingsForRoles[alias].title} badge=${report.meetingsForRoles[alias].created.badge}`);
  }

  log('[6] share doc');
  report.share = await shareDocToUser(page, accounts.thanh_vien.user);
  log('  share fields hasExpiry=' + (report.share.fields && report.share.fields.hasExpiry));

  // verify thanh_vien thấy share?
  await seed.login(page, accounts.thanh_vien);
  await page.goto(BASE + '/DocumentLibrary', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  report.share.receiverBody = (await body(page, 800)).slice(0, 500);
  report.share.receiverSeesFile = (report.share.receiverBody || '').includes(PREFIX);
  await shot(page, 'tv-doclib');

  log('[7] L-02');
  report.l02 = await l02Recheck(page, accounts);
  log('  l02.ok=' + report.l02.ok + ' join=' + report.l02.join + ' fail=' + report.l02.toastFail);

  // ghi account local nếu tạo được
  const created = report.users.filter((u) => u.ok && !u.existed);
  if (created.length) {
    fs.writeFileSync(
      path.join(__dirname, 'account.auto-created.local.md'),
      '# Auto-created — DO NOT COMMIT\n\n' +
        created.map((c) => `- ${c.alias}: ${c.user} / (pass in script NEW_PASS)`).join('\n') +
        '\n',
      'utf8'
    );
  }

  // cleanup meetings R2 (giữ user mới)
  if (process.env.SKIP_CLEANUP !== '1') {
    await seed.login(page, accounts.admin_A);
    await seed.gotoMeetings(page);
    let deleted = 0;
    for (let i = 0; i < 10; i++) {
      await seed.clearSearch(page);
      const search = page.locator('#txt-search').first();
      await search.fill(PREFIX);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1200);
      const row = page.locator('.e-row').filter({ hasText: PREFIX }).first();
      if ((await row.count()) === 0) break;
      const del = row.locator('button[title="Xóa"], button[title="Hủy"]').first();
      if ((await del.count()) === 0) break;
      await del.click({ force: true });
      await page.waitForTimeout(500);
      await clickRe(page, /^\s*(Đồng ý|Xác nhận)\s*$/);
      await page.waitForTimeout(1200);
      deleted++;
    }
    report.cleanup = { deleted, prefix: PREFIX };
  } else report.cleanup = { skipped: true };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  const md = [
    '# Seed roles pass 2',
    '',
    `- URL: \`${BASE}\` · Prefix \`${PREFIX}\` · ${report.fingerprint.time}`,
    '',
    '## Mẫu phiếu',
    '```json',
    JSON.stringify(report.ballot, null, 2).slice(0, 800),
    '```',
    '',
    '## User tạo mới',
    ...report.users.map((u) => `- ${u.alias}: ${u.ok ? (u.existed ? 'đã có' : 'TẠO ĐƯỢC') : 'FAIL ' + (u.error || '')}`),
    '',
    '## Khách mời',
    '```json',
    JSON.stringify(report.guest, null, 2).slice(0, 500),
    '```',
    '',
    '## Share TL',
    `- shareBtn: ${report.share && report.share.shareBtn}`,
    `- hasExpiry on modal: ${report.share && report.share.fields && report.share.fields.hasExpiry}`,
    `- thanh_vien thấy file: ${report.share && report.share.receiverSeesFile}`,
    '',
    '## L-02',
    '```json',
    JSON.stringify(report.l02, null, 2).slice(0, 1500),
    '```',
    '',
    '## Case đề xuất',
    ...report.proposedCases.map((p) => `- \`${p.id}\` ${p.name}`),
    '',
    `Cleanup: ${JSON.stringify(report.cleanup)}`,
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
