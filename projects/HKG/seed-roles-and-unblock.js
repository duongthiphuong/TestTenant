/**
 * HKG — tự seed data theo từng account + thử gỡ BLOCKED bằng data/user tự tạo.
 *
 * Làm:
 *  1) Login từng alias → tạo phiên Bản nháp + (nếu được) mẫu phiếu riêng
 *  2) Admin → dò Quản lý người dùng → tạo user thiếu role (Q-HKG-01) nếu UI cho phép
 *  3) Thư viện: upload PDF + dò nút Chia sẻ / hết hạn
 *  4) Dựng phiên Công bố có chu_tri làm chủ trì → thử Bắt đầu (recheck L-02)
 *  5) Assert phân role: mỗi alias thấy/không thấy menu & phiên của mình
 *
 * Chạy: node projects/HKG/seed-roles-and-unblock.js
 * Cleanup: dọn prefix QA-AUTOTEST-ROLE-* (trừ KEEP) trừ khi SKIP_CLEANUP=1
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
const OUT = path.join(__dirname, 'results', `seed-roles-${STAMP}`);
const PREFIX = `QA-AUTOTEST-ROLE-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
const DEFAULT_PASS = 'Qc@123Aa!'; // mật khẩu user mới tạo (chỉ ghi alias trong báo cáo)

fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });

const MISSING_ROLES = [
  { alias: 'nguoi_duyet_tl', display: 'QA Duyệt TL', user: 'QA_duyetTL', roleHints: ['duyệt', 'duyet', 'tài liệu', 'document'] },
  { alias: 'nguoi_chuan_bi_tl', display: 'QA Chuẩn bị TL', user: 'QA_chuanbiTL', roleHints: ['chuẩn bị', 'chuan bi', 'tài liệu', 'document'] },
  { alias: 'khach_moi', display: 'QA Khách mời', user: 'QA_khachmoi', roleHints: ['khách', 'guest'] },
  { alias: 'nguoi_uy_quyen', display: 'QA Được ủy quyền', user: 'QA_uyquyen', roleHints: ['ủy quyền', 'uy quyen', 'delegate'] },
  { alias: 'quan_tri_phien', display: 'QA Quản trị phiên', user: 'QA_qtriPhien', roleHints: ['quản trị', 'super', 'admin cuộc'] },
];

const ROLE_ALIASES = ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'quan_ly', 'ho_tro'];

function log(line) {
  console.log(line);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), line + '\n');
}

async function shot(page, name) {
  const p = path.join(OUT, 'shots', `${String(name).replace(/[^\w.-]+/g, '_').slice(0, 80)}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(__dirname, p).replace(/\\/g, '/');
}

async function bodyText(page, n = 2500) {
  return (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, n);
}

async function clickExact(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const all = [...document.querySelectorAll('button, a.btn, .btn, a')];
    const b = [...all]
      .reverse()
      .find((e) => rx.test((e.innerText || '').replace(/\s+/g, ' ').trim()) && e.offsetParent !== null);
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return (b.innerText || '').trim();
  }, re.source || String(re));
}

async function openMenuByText(page, label) {
  const clicked = await page.evaluate((lab) => {
    const nodes = [...document.querySelectorAll('a, .lpx-menu-item-text, span, button')];
    const el = nodes.find((e) => {
      const t = (e.innerText || '').replace(/\s+/g, ' ').trim();
      return t === lab || new RegExp(lab, 'i').test(t);
    });
    if (!el) return null;
    el.scrollIntoView({ block: 'center' });
    el.click();
    return (el.innerText || '').trim();
  }, label);
  await page.waitForTimeout(1200);
  return clicked;
}

async function collectMenus(page) {
  return page.evaluate(() => {
    const items = [...document.querySelectorAll('a, .lpx-menu-item-text, .lpx-nav-menu span')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 80);
    return [...new Set(items)].slice(0, 120);
  });
}

async function createDraftForAccount(page, alias) {
  const title = `${PREFIX}-${alias}-meeting`;
  try {
    const created = await seed.createDraftByCopy(page, title, [seed.KEEP_SOURCE, 'QA_QC2']);
    return { ok: true, title, badge: created.badge, text: created.text };
  } catch (e) {
    return { ok: false, title, error: String(e.message || e).slice(0, 200) };
  }
}

async function tryCreateBallotTemplate(page, alias) {
  const name = `${PREFIX}-${alias}-mau-phieu`;
  const opened = await openMenuByText(page, 'Quản lý mẫu phiếu');
  if (!opened) {
    // thử URL phổ biến
    await page.goto(BASE + '/BallotTemplates', { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
    await page.waitForTimeout(1000);
  }
  await page.waitForTimeout(800);
  const body = await bodyText(page, 800);
  const add = await clickExact(page, /^\s*(Thêm mới|Tạo mới|Thêm)\s*$/);
  if (!add) {
    return { ok: false, name, reason: 'Không thấy nút Thêm mẫu phiếu', url: page.url(), bodyPreview: body.slice(0, 300) };
  }
  await page.waitForTimeout(1200);
  // điền tiêu đề nếu có
  const filled = await page.evaluate((n) => {
    const inp = document.querySelector(
      '.modal-dialog input[name="title"], .modal-dialog input[placeholder*="Tiêu đề"], .modal.show input[type="text"], form input[type="text"]'
    );
    if (!inp) return false;
    inp.focus();
    inp.value = n;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }, name);
  await page.waitForTimeout(400);
  await clickExact(page, /^\s*Lưu\s*$/);
  await page.waitForTimeout(2000);
  const after = await bodyText(page, 1200);
  const ok = after.includes(name) || /thành công|đã lưu|lưu thành công/i.test(after);
  return { ok, name, filled, url: page.url(), afterPreview: after.slice(0, 400) };
}

async function probeDocShareAndExpiry(page, alias) {
  const result = { alias, share: null, expiry: null, upload: null };
  await page.goto(BASE + '/DocumentLibrary', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(1500);
  // vào thư viện cá nhân
  await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('.e-list-text, .e-list-item, td, span')];
    const el = nodes.find((e) => /Thư viện cá nhân/i.test((e.innerText || '').trim()));
    if (el) {
      el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }));
    }
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('.e-list-text')];
    const el = nodes.find((e) => /Tài liệu của tôi/i.test((e.innerText || '').trim()));
    if (el) el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true, view: window }));
  });
  await page.waitForTimeout(1500);

  const pdfName = `${PREFIX}-${alias}-share.pdf`;
  const pdfPath = seed.makePdf(path.join(OUT, 'files', pdfName), `SHARE-${alias}`);
  const fileInput = page.locator('#file_upload, input[type="file"][name="uploadFiles"]').first();
  if ((await fileInput.count()) > 0) {
    await fileInput.setInputFiles(pdfPath);
    await page.waitForTimeout(3500);
    result.upload = { ok: true, name: pdfName };
  } else {
    result.upload = { ok: false, reason: 'Không thấy input upload' };
  }

  // context menu / toolbar: Chia sẻ, hết hạn
  const ui = await page.evaluate(() => {
    const texts = [...document.querySelectorAll('button, a, .e-toolbar-item, span, [title], .dropdown-item')]
      .map((e) => ((e.getAttribute('title') || '') + ' ' + (e.innerText || '')).replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const joined = texts.join(' | ');
    return {
      hasShare: /chia sẻ|share/i.test(joined),
      hasExpiry: /hết hạn|expire|ngày hết|hiệu lực/i.test(joined),
      sample: [...new Set(texts)].filter((t) => /chia|share|hạn|expire|hiệu lực|thư viện/i.test(t)).slice(0, 40),
    };
  });
  result.share = { present: ui.hasShare, samples: ui.sample };
  result.expiry = { present: ui.hasExpiry, samples: ui.sample };

  // thử mở context menu trên file vừa upload
  if (result.upload && result.upload.ok) {
    await page.evaluate((stem) => {
      const row = [...document.querySelectorAll('.e-row, .e-list-item, tr, .e-list-text')].find((r) =>
        (r.innerText || '').includes(stem)
      );
      if (row) {
        row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, view: window, button: 2 }));
        row.click();
      }
    }, pdfName.replace(/\.pdf$/i, ''));
    await page.waitForTimeout(800);
    const afterCtx = await page.evaluate(() => {
      const texts = [...document.querySelectorAll('.e-menu-item, .dropdown-item, .e-contextmenu, button, a')]
        .map((e) => (e.innerText || e.title || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      return {
        hasShare: texts.some((t) => /chia sẻ|share/i.test(t)),
        hasExpiry: texts.some((t) => /hết hạn|expire|ngày hết|hiệu lực/i.test(t)),
        items: [...new Set(texts)].slice(0, 50),
      };
    });
    result.share.contextMenu = afterCtx;
    result.expiry.contextMenu = afterCtx;
    if (afterCtx.hasShare) {
      await clickExact(page, /chia sẻ|share/i);
      await page.waitForTimeout(1000);
      result.share.clicked = true;
      result.share.modalPreview = (await bodyText(page, 600)).slice(0, 500);
      await shot(page, `${alias}-share-modal`);
    }
  }
  await shot(page, `${alias}-doclib`);
  return result;
}

async function tryCreateUsersViaAdmin(page) {
  const report = { opened: false, url: null, created: [], errors: [], menus: [] };
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  report.menus = await collectMenus(page);

  let opened =
    (await openMenuByText(page, 'Người dùng')) ||
    (await openMenuByText(page, 'Quản lý người dùng')) ||
    (await openMenuByText(page, 'Users'));
  if (!opened) {
    for (const u of ['/Identity/Users', '/Users', '/identity/users', '/Admin/Users']) {
      await page.goto(BASE + u, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null);
      await page.waitForTimeout(800);
      const t = await bodyText(page, 400);
      if (!/404|AccessDenied|không tìm thấy|not found/i.test(t) && /người dùng|user|thêm mới/i.test(t)) {
        opened = u;
        break;
      }
    }
  }
  report.url = page.url();
  report.opened = !!opened;
  await shot(page, 'admin-users');
  if (!opened) {
    report.errors.push('Không mở được màn Người dùng');
    return report;
  }

  for (const role of MISSING_ROLES) {
    const item = { alias: role.alias, user: role.user, ok: false };
    try {
      // search existing
      const search = page.locator('#txt-search, input[placeholder*="Tìm"], input[type="search"]').first();
      if ((await search.count()) > 0) {
        await search.fill(role.user);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1200);
        const has = (await bodyText(page, 1500)).includes(role.user);
        if (has) {
          item.ok = true;
          item.existed = true;
          report.created.push(item);
          continue;
        }
      }
      const add = await clickExact(page, /^\s*(Thêm mới|Tạo mới|New user|Thêm)\s*$/);
      if (!add) {
        item.error = 'Không thấy nút Thêm người dùng';
        report.created.push(item);
        continue;
      }
      await page.waitForTimeout(1500);
      await shot(page, `user-form-${role.alias}`);

      // điền các field phổ biến ABP Identity
      await page.evaluate(
        ({ user, display, pass }) => {
          const set = (sel, val) => {
            const el = document.querySelector(sel);
            if (!el) return false;
            el.focus();
            el.value = val;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
            return true;
          };
          set('input[name="userName"], #userName, input[name="UserName"]', user);
          set('input[name="name"], #name, input[name="Name"]', display);
          set('input[name="surname"], #surname', 'AUTOTEST');
          set('input[name="email"], #email, input[name="EmailAddress"], input[type="email"]', `${user.toLowerCase()}@qa.local`);
          set('input[name="password"], #password, input[type="password"]', pass);
          // tick roles nếu có checkbox
        },
        { user: role.user, display: role.display, pass: DEFAULT_PASS }
      );

      // tick role checkboxes matching hints
      await page.evaluate((hints) => {
        const labels = [...document.querySelectorAll('label, .form-check-label, td, span')];
        for (const lab of labels) {
          const t = (lab.innerText || '').toLowerCase();
          if (!hints.some((h) => t.includes(h.toLowerCase()))) continue;
          const inp = lab.querySelector('input[type="checkbox"]') || lab.previousElementSibling || lab.parentElement?.querySelector('input[type="checkbox"]');
          if (inp && !inp.checked) inp.click();
        }
      }, role.roleHints);

      await clickExact(page, /^\s*(Lưu|Save)\s*$/);
      await page.waitForTimeout(2500);
      const after = await bodyText(page, 1500);
      item.ok = after.includes(role.user) || /thành công|đã lưu/i.test(after);
      item.afterPreview = after.slice(0, 300);
      if (!item.ok) item.error = 'Lưu xong không thấy user trên lưới / không toast thành công';
    } catch (e) {
      item.error = String(e.message || e).slice(0, 200);
    }
    report.created.push(item);
    // đóng modal nếu còn
    await clickExact(page, /^\s*(Đóng|Cancel|Hủy)\s*$/);
    await page.waitForTimeout(500);
  }
  return report;
}

async function setupMeetingAndTryStart(page, accounts) {
  const title = `${PREFIX}-L02-recheck`;
  const out = { title, steps: [] };
  await seed.login(page, accounts.admin_A);
  try {
    out.create = await seed.createDraftByCopy(page, title, [seed.KEEP_SOURCE, 'QA_QC2']);
    out.steps.push('created ' + out.create.badge);
  } catch (e) {
    out.error = 'create: ' + String(e.message || e).slice(0, 160);
    return out;
  }

  // Gửi duyệt + Công bố
  try {
    if (out.create.badge === 'Bản nháp') {
      out.afterGui = await seed.guiDuyet(page, title);
      out.steps.push('guiDuyet ' + out.afterGui.badge);
    }
    let badge = (out.afterGui || out.create).badge;
    if (badge === 'Chờ duyệt' || badge === 'Bản nháp') {
      await seed.login(page, accounts.quan_ly || accounts.admin_A);
      out.afterPub = await seed.duyetCongBo(page, title);
      out.steps.push('congBo ' + out.afterPub.badge + ' clicked=' + out.afterPub.clicked);
      badge = out.afterPub.badge;
    }
    out.badgeBeforeStart = badge;
  } catch (e) {
    out.steps.push('publish err: ' + String(e.message || e).slice(0, 120));
  }

  // Thử Bắt đầu với chu_tri
  await seed.login(page, accounts.chu_tri);
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  // tìm phiên trên home hoặc /meetings
  let found = await page.locator(`text=${title}`).first().isVisible().catch(() => false);
  if (!found) {
    await seed.gotoMeetings(page);
    await seed.clearSearch(page);
    const search = page.locator('#txt-search').first();
    if ((await search.count()) > 0) {
      await search.fill(title);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
    }
    found = (await page.locator('.e-row').filter({ hasText: title }).count()) > 0;
  }
  out.foundForChuTri = found;
  if (!found) {
    out.start = { ok: false, reason: 'chu_tri không thấy phiên trên home/meetings' };
    await shot(page, 'l02-not-found');
    return out;
  }

  await page.locator(`text=${title}`).first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(2500);
  const join = await clickExact(page, /Tham gia phiên họp/i);
  out.joined = join;
  await page.waitForTimeout(3500);
  await shot(page, 'l02-in-room');
  const start = await clickExact(page, /Bắt đầu phiên họp|Bắt đầu cuộc họp|Bắt đầu phiên/i);
  out.startClicked = start;
  if (start) {
    await page.waitForTimeout(800);
    await clickExact(page, /^\s*(Đồng ý|Xác nhận)\s*$/);
    await page.waitForTimeout(3000);
  }
  const body = await bodyText(page, 1500);
  out.bodyAfter = body.slice(0, 500);
  out.start = {
    ok: /Đang diễn ra/i.test(body) && !/thất bại/i.test(body),
    toastFail: /Bắt đầu phiên họp thất bại|thất bại/i.test(body),
    hasDangDienRa: /Đang diễn ra/i.test(body),
  };
  await shot(page, 'l02-after-start');
  return out;
}

async function assertRoleViews(page, accounts) {
  const rows = [];
  for (const alias of ROLE_ALIASES) {
    const acc = accounts[alias];
    if (!acc) continue;
    await seed.login(page, acc);
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1000);
    const menus = await collectMenus(page);
    const ownTitle = `${PREFIX}-${alias}-meeting`;
    await seed.gotoMeetings(page).catch(() => null);
    await page.waitForTimeout(800);
    const search = page.locator('#txt-search').first();
    let seesOwn = false;
    if ((await search.count()) > 0) {
      await search.fill(ownTitle);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1200);
      seesOwn = (await page.locator('.e-row').filter({ hasText: ownTitle }).count()) > 0;
    }
    const body = await bodyText(page, 400);
    rows.push({
      alias,
      menuCount: menus.length,
      hasAdminMenus: menus.some((m) => /Người dùng|Cơ cấu tổ chức|Nhật ký bảo mật/i.test(m)),
      hasBallot: menus.some((m) => /mẫu phiếu|phiếu biểu quyết/i.test(m)),
      hasDocLib: menus.some((m) => /Thư viện tài liệu/i.test(m)),
      seesOwnMeeting: seesOwn,
      url: page.url(),
      shot: await shot(page, `role-${alias}`),
      bodyHint: body.slice(0, 200),
    });
  }
  return rows;
}

async function cleanup(page, accounts) {
  if (process.env.SKIP_CLEANUP === '1') return { skipped: true };
  await seed.login(page, accounts.admin_A);
  await seed.gotoMeetings(page);
  const deleted = [];
  // xóa phiên ROLE prefix (không đụng KEEP)
  for (let round = 0; round < 8; round++) {
    await seed.clearSearch(page);
    const search = page.locator('#txt-search').first();
    await search.fill(PREFIX);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
    const rows = page.locator('.e-gridcontent .e-row').filter({ hasText: PREFIX });
    const n = await rows.count();
    if (n === 0) break;
    const row = rows.first();
    const del = row.locator('button[title="Xóa"], button[title="Hủy"]').first();
    if ((await del.count()) === 0) break;
    await del.click({ force: true });
    await page.waitForTimeout(600);
    await clickExact(page, /^\s*(Đồng ý|Xác nhận)\s*$/);
    await page.waitForTimeout(1500);
    deleted.push(true);
  }
  return { deleted: deleted.length, prefix: PREFIX };
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const report = {
    fingerprint: {
      url: BASE,
      time: new Date().toISOString(),
      prefix: PREFIX,
      commitHint: 'seed-roles-and-unblock',
      accounts: ROLE_ALIASES.filter((a) => accounts[a]),
    },
    perAccount: {},
    users: null,
    docShare: {},
    l02: null,
    roleMatrix: null,
    cleanup: null,
    proposedCases: [
      {
        id: 'HKG_PROP_SHARE_01',
        name: '[Web] Thư viện — Chia sẻ tài liệu cá nhân cho user khác',
        note: 'Chạy exploratory trong batch này; gen vào Excel khi QA duyệt',
      },
      {
        id: 'HKG_PROP_EXPIRY_01',
        name: '[Web] Thư viện — Tài liệu hết hạn / sắp hết hạn badge',
        note: 'Figma có badge Đã hết hạn · Sắp hết hạn · Chưa đến hạn',
      },
      {
        id: 'HKG_PROP_ROLE_01',
        name: '[Web] Ma trận menu theo role (admin vs chu_tri vs thanh_vien…)',
        note: 'Assert từ roleMatrix trong báo cáo này',
      },
    ],
  };

  const browser = await chromium.launch({ headless: true });
  const page = await (
    await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })
  ).newPage();

  log(`[START] ${PREFIX} → ${OUT}`);

  // 0) đảm bảo KEEP source
  await seed.login(page, accounts.admin_A);
  try {
    await seed.createDraftByCopy(page, seed.KEEP_SOURCE, ['QA_QC2']).catch(() => null);
    const keep = await seed.readBadge(page, seed.KEEP_SOURCE);
    report.keepSource = keep;
    log(`[KEEP] found=${keep.found} badge=${keep.badge}`);
  } catch (e) {
    report.keepSource = { error: String(e.message || e) };
  }

  // 1) per-account seed
  for (const alias of ROLE_ALIASES) {
    const acc = accounts[alias];
    if (!acc) continue;
    log(`[ACC] ${alias}`);
    await seed.login(page, acc);
    const meeting = await createDraftForAccount(page, alias);
    await shot(page, `${alias}-meeting`);
    const ballot = await tryCreateBallotTemplate(page, alias);
    await shot(page, `${alias}-ballot`);
    const doc = await probeDocShareAndExpiry(page, alias);
    report.perAccount[alias] = { meeting, ballot };
    report.docShare[alias] = doc;
    log(
      `  meeting=${meeting.ok ? meeting.badge : 'FAIL'} ballot=${ballot.ok ? 'OK' : 'no'} shareUI=${doc.share && doc.share.present} expiryUI=${doc.expiry && doc.expiry.present}`
    );
  }

  // 2) admin tạo user thiếu
  log('[USERS] try create missing roles via admin');
  await seed.login(page, accounts.admin_A);
  report.users = await tryCreateUsersViaAdmin(page);
  log(`  opened=${report.users.opened} created=${report.users.created.filter((c) => c.ok).length}/${report.users.created.length}`);

  // append vào account.md local nếu tạo được (không commit)
  const createdOk = (report.users.created || []).filter((c) => c.ok && !c.existed);
  if (createdOk.length) {
    const accPath = path.join(__dirname, 'account.md');
    let extra = '\n\n## Alias tự tạo bởi seed-roles (máy local — không commit mật khẩu)\n\n| Alias | Tên đăng nhập | Mật khẩu | Vai trò |\n|---|---|---|---|\n';
    for (const c of createdOk) {
      extra += `| \`${c.alias}\` | \`${c.user}\` | \`(xem DEFAULT_PASS script — đổi sau)\` | tự tạo |\n`;
    }
    fs.appendFileSync(accPath, extra, 'utf8');
    // ghi mật khẩu ra file local gitignored
    fs.writeFileSync(
      path.join(__dirname, 'account.auto-created.local.md'),
      '# Auto-created — DO NOT COMMIT\n\n' +
        createdOk.map((c) => `- ${c.alias}: user=${c.user} pass=${DEFAULT_PASS}`).join('\n') +
        '\n',
      'utf8'
    );
    report.users.wroteLocalSecrets = true;
  }

  // 3) L-02 recheck với phiên tự dựng
  log('[L02] recheck start meeting');
  report.l02 = await setupMeetingAndTryStart(page, accounts);
  log(`  start.ok=${report.l02.start && report.l02.start.ok} failToast=${report.l02.start && report.l02.start.toastFail}`);

  // 4) role matrix
  log('[ROLES] matrix');
  report.roleMatrix = await assertRoleViews(page, accounts);

  // 5) cleanup
  log('[CLEANUP]');
  report.cleanup = await cleanup(page, accounts);
  log(`  cleanup=${JSON.stringify(report.cleanup)}`);

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2), 'utf8');

  const md = [];
  md.push('# Seed roles + unblock BLOCKED — HKG');
  md.push('');
  md.push('## Dấu vân tay');
  md.push(`- URL: \`${BASE}\``);
  md.push(`- Prefix: \`${PREFIX}\``);
  md.push(`- Thời điểm: ${report.fingerprint.time}`);
  md.push(`- Accounts: ${report.fingerprint.accounts.join(', ')}`);
  md.push('');
  md.push('## Per-account seed');
  for (const [alias, v] of Object.entries(report.perAccount)) {
    md.push(
      `- **${alias}**: meeting \`${v.meeting.title}\` → ${v.meeting.ok ? 'PASS (' + v.meeting.badge + ')' : 'FAIL ' + (v.meeting.error || '')} · mẫu phiếu: ${v.ballot.ok ? 'PASS' : 'SKIP/FAIL (' + (v.ballot.reason || '') + ')'}`
    );
  }
  md.push('');
  md.push('## Document share / hết hạn (probe UI)');
  for (const [alias, d] of Object.entries(report.docShare)) {
    md.push(
      `- **${alias}**: upload=${d.upload && d.upload.ok} · shareUI=${d.share && d.share.present} · expiryUI=${d.expiry && d.expiry.present}`
    );
  }
  md.push('');
  md.push('## Tạo user thiếu role (Q-HKG-01)');
  md.push(`- Mở màn Người dùng: **${report.users && report.users.opened}** · URL: \`${report.users && report.users.url}\``);
  for (const c of (report.users && report.users.created) || []) {
    md.push(`- \`${c.alias}\`: ${c.ok ? (c.existed ? 'đã có' : 'TẠO ĐƯỢC') : 'KHÔNG — ' + (c.error || '')}`);
  }
  md.push('');
  md.push('## Recheck L-02 (Bắt đầu phiên)');
  md.push('```json');
  md.push(JSON.stringify(report.l02, null, 2).slice(0, 3000));
  md.push('```');
  md.push('');
  md.push('## Ma trận role (menu)');
  md.push('| Alias | Admin menus | Ballot | DocLib | Sees own meeting |');
  md.push('|---|---|---|---|---|');
  for (const r of report.roleMatrix || []) {
    md.push(`| ${r.alias} | ${r.hasAdminMenus} | ${r.hasBallot} | ${r.hasDocLib} | ${r.seesOwnMeeting} |`);
  }
  md.push('');
  md.push('## Case đề xuất (chưa gen Excel — chờ QA nếu cần vào bộ chính)');
  for (const p of report.proposedCases) {
    md.push(`- \`${p.id}\` ${p.name} — ${p.note}`);
  }
  md.push('');
  md.push(`## Cleanup: ${JSON.stringify(report.cleanup)}`);
  md.push('');
  md.push(`Evidence: \`${path.relative(path.join(__dirname, '..', '..'), OUT).replace(/\\\\/g, '/')}\``);
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'), 'utf8');

  console.log('\n=== DONE ===');
  console.log(md.join('\n').slice(0, 3500));
  await browser.close();
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e), 'utf8');
  process.exit(1);
});
