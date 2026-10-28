/**
 * Chụp 26 màn MyMeeting — blur dữ liệu nghiệp vụ, giữ label/menu/nút.
 * node projects/MyMeeting/_capture-screens.js
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = __dirname;
const OUT = path.join(BASE, '_shots');
const BLUR = path.join(OUT, 'blur');
const RAW = path.join(OUT, 'raw');
fs.mkdirSync(BLUR, { recursive: true });
fs.mkdirSync(RAW, { recursive: true });

function readAccount() {
  const t = fs.readFileSync(path.join(BASE, 'account.md'), 'utf8');
  const email = (t.match(/`user_QC`\s*\|\s*`([^`]+)`/) || [])[1];
  const pass = (t.match(/\*\*Mật khẩu:\*\*\s*`([^`]+)`/) || t.match(/Mật khẩu:\s*`([^`]+)`/) || [])[1];
  if (!email || !pass) throw new Error('Thiếu credential user_QC trong account.md');
  return { email, pass };
}

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function settle(page, ms = 1000) {
  await page.waitForTimeout(ms);
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
}

async function clickAny(page, names, opts = {}) {
  for (const n of names) {
    const re = new RegExp(escapeRe(n), 'i');
    for (const loc of [
      page.getByRole('button', { name: re }),
      page.getByRole('link', { name: re }),
      page.getByRole('tab', { name: re }),
      page.getByRole('menuitem', { name: re }),
      page.getByText(n, { exact: true }),
      page.getByText(re),
    ]) {
      const el = loc.first();
      if (!(await el.count().catch(() => 0))) continue;
      try {
        await el.click({ timeout: opts.timeout || 3500 });
        return n;
      } catch (_) {}
    }
  }
  return null;
}

/** Blur dữ liệu: ô bảng, list item, số liệu, email, input đã điền — không blur nav/nút/label. */
async function applyBlur(page) {
  await page.evaluate(() => {
    document.querySelectorAll('[data-qa-blur]').forEach((el) => {
      el.style.filter = '';
      delete el.dataset.qaBlur;
    });
    const s = document.getElementById('__qa_blur_css');
    if (s) s.remove();

    const keep = (el) => {
      if (!el || !el.closest) return false;
      return !!(
        el.closest('aside, nav, header, [class*="sidebar" i], [class*="SideNav"], [class*="side-bar"]') ||
        el.closest('button, [role="button"], a.btn, .ant-btn, .MuiButton-root') ||
        el.closest('[role="tablist"], [role="navigation"]') ||
        el.tagName === 'LABEL' ||
        el.closest('label')
      );
    };

    const blur = (el, px = 5) => {
      if (!el || el.dataset.qaBlur || keep(el)) return;
      // không blur tiêu đề trang / tab label
      if (/^(H1|H2|H3)$/.test(el.tagName) && el.closest('main, [class*="content" i]')) {
        // blur nếu là số liệu thuần
        const t = (el.textContent || '').trim();
        if (!/^[\d.,]+%?h?$/i.test(t) && t.length < 40) return;
      }
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
      el.style.userSelect = 'none';
    };

    // bảng / danh sách
    document.querySelectorAll('tbody td, .ant-table-cell, .ant-list-item, [class*="ListItem"]').forEach((el) => {
      if (el.closest('thead') || el.tagName === 'TH') return;
      blur(el, 5);
    });

    // card nội dung (không gồm tiêu đề section)
    document
      .querySelectorAll(
        '[class*="CardContent"], [class*="card-body" i], [class*="meeting-card" i], [class*="task-card" i], [class*="StatValue"], [class*="stat-value" i], [class*="metric" i]'
      )
      .forEach((el) => blur(el, 5));

    // số lớn kiểu dashboard
    document.querySelectorAll('main *').forEach((el) => {
      if (el.children && el.children.length > 0) return;
      const t = (el.textContent || '').trim();
      if (/^(\d{1,4}([.,]\d+)?)(%|h|giờ)?$/i.test(t) && t.length <= 8) blur(el, 6);
    });

    // input/textarea có giá trị (không blur ô trống login)
    document.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), textarea').forEach((el) => {
      if ((el.value || '').trim()) blur(el, 5);
    });

    // email trên UI
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const v = walker.currentNode.nodeValue || '';
      if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(v)) {
        blur(walker.currentNode.parentElement, 6);
      }
    }

    // transcript / chat / waveform
    document
      .querySelectorAll(
        '[class*="transcript" i], [class*="message-list" i], [class*="chat" i], [class*="waveform" i], canvas, audio'
      )
      .forEach((el) => blur(el, 5));
  });
}

async function clearBlur(page) {
  await page.evaluate(() => {
    document.querySelectorAll('[data-qa-blur]').forEach((el) => {
      el.style.filter = '';
      delete el.dataset.qaBlur;
    });
  });
}

async function shot(page, file, meta) {
  await applyBlur(page);
  await page.waitForTimeout(250);
  const p = path.join(BLUR, file);
  await page.screenshot({ path: p, fullPage: false });
  await page.screenshot({ path: path.join(RAW, file), fullPage: false });
  // raw không blur — chụp lại không blur cho raw
  await clearBlur(page);
  await page.screenshot({ path: path.join(RAW, file), fullPage: false });
  // re-blur version already saved to BLUR before clear — wait, we cleared then overwrote raw only. Good.
  // But BLUR was taken WITH blur. RAW without. Perfect.
  meta.files.push({ file, url: page.url() });
  console.log('SHOT', file, page.url());
}

async function dumpNav(page, name) {
  const info = await page.evaluate(() => {
    const texts = [...document.querySelectorAll('a, button, [role="tab"], [role="menuitem"], aside *, nav *')]
      .map((el) => (el.innerText || '').trim().replace(/\s+/g, ' '))
      .filter((t) => t && t.length < 60);
    return { url: location.href, texts: [...new Set(texts)].slice(0, 150) };
  });
  fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify(info, null, 2));
  return info;
}

async function main() {
  const cred = readAccount();
  const meta = { started: new Date().toISOString(), status: {}, files: [], errors: [], notes: [] };
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  const set = (id, st, note) => {
    meta.status[id] = st;
    if (note) meta.notes.push({ id, note });
    console.log('STATUS', id, st, note || '');
  };

  try {
    // ===== 01 LOGIN =====
    await page.goto('https://mymeeting.vn/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await settle(page, 1200);
    await clickAny(page, ['Dùng thử ngay', 'Bắt đầu']);
    await page.waitForURL(/Account\/Login|account\/login/i, { timeout: 30000 });
    await settle(page, 1500);
    // Login form: chỉ blur mô tả marketing bên trái nếu muốn — giữ label form
    await page.evaluate(() => {
      // blur đoạn mô tả dài bên panel trái, giữ tiêu đề + form
      document.querySelectorAll('p').forEach((p) => {
        if ((p.innerText || '').length > 80) {
          p.dataset.qaBlur = '1';
          p.style.filter = 'blur(5px)';
        }
      });
    });
    await page.screenshot({ path: path.join(BLUR, '01-login.png'), fullPage: false });
    await clearBlur(page);
    await page.screenshot({ path: path.join(RAW, '01-login.png'), fullPage: false });
    meta.files.push({ file: '01-login.png', url: page.url() });
    set('01', 'captured', 'Chỉ màn đăng nhập (bỏ màn chọn tổ chức theo yêu cầu).');

    await page.fill('#LoginInput_UserNameOrEmailAddress', cred.email);
    await page.fill('#LoginInput_Password', cred.pass);
    await page.getByRole('button', { name: /Đăng nhập/i }).click();

    // chờ về SPA
    await page.waitForURL(/mymeeting\.vn(?!:8443)/i, { timeout: 90000 }).catch(() => {});
    await settle(page, 3000);
    // nếu vẫn ở 8443
    if (/8443/.test(page.url())) {
      await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
      await settle(page, 2500);
    }
    // returnUrl dashboard
    if (!/dashboard|home|meeting|task/i.test(page.url())) {
      await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
      await settle(page, 2500);
    }

    const nav = await dumpNav(page, 'nav-after-login');
    console.log('After login:', page.url(), 'nav items', nav.texts.length);

    // ===== 04 DASHBOARD =====
    await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
    await settle(page, 2000);
    if (/login/i.test(page.url())) throw new Error('Login thất bại — vẫn ở trang login: ' + page.url());
    await shot(page, '04-dashboard.png', meta);
    set('04', 'captured');

    // ===== 21 CREATE TASK =====
    const hit21 =
      (await clickAny(page, ['Bóc băng mới', 'Bắt đầu bóc băng'])) ||
      (await page.goto('https://mymeeting.vn/tasks/new', { waitUntil: 'domcontentloaded' }).then(() => 'url').catch(() => null));
    await settle(page, 1500);
    await shot(page, '21-create-task.png', meta);
    set('21', hit21 ? 'captured' : 'captured-best-effort');

    // ===== 22 SESSIONS =====
    const hit22 =
      (await clickAny(page, ['Trực tuyến', 'Phiên họp trực tuyến'])) ||
      (await page.goto('https://mymeeting.vn/sessions', { waitUntil: 'domcontentloaded' }).then(() => 'url').catch(() => null));
    await settle(page, 1500);
    await shot(page, '22-sessions.png', meta);
    set('22', 'captured');

    // ===== 23 LIVE SESSION =====
    let openedSession = false;
    const sRow = page.locator('table tbody tr').first();
    if (await sRow.count()) {
      await sRow.click({ timeout: 5000 }).catch(async () => {
        const a = page.locator('a[href*="session"]').first();
        if (await a.count()) await a.click();
      });
      await settle(page, 2000);
      openedSession = true;
      await shot(page, '23-live.png', meta);
      set('23', 'captured');
    } else {
      // thử URL
      await page.goto('https://mymeeting.vn/sessions', { waitUntil: 'domcontentloaded' }).catch(() => {});
      await settle(page, 1000);
      const a = page.locator('a[href*="/sessions/"]').first();
      if (await a.count()) {
        await a.click();
        await settle(page, 2000);
        await shot(page, '23-live.png', meta);
        set('23', 'captured');
        openedSession = true;
      } else {
        set('23', 'missing', 'Không có phiên để mở.');
      }
    }

    // ===== 06 TASK LIST =====
    await clickAny(page, ['Danh sách Bóc băng', 'Danh sách bóc băng']);
    await page.goto('https://mymeeting.vn/tasks', { waitUntil: 'domcontentloaded' }).catch(() => {});
    await settle(page, 2000);
    await shot(page, '06-tasks.png', meta);
    set('06', 'captured');

    // Open a completed task for detail screens
    let taskUrl = null;
    const done = page.locator('table tbody tr').filter({ hasText: /HOÀN THÀNH|Hoàn thành/i }).first();
    if (await done.count()) {
      await done.click({ timeout: 5000 }).catch(() => {});
      await settle(page, 2500);
      taskUrl = page.url();
    } else {
      const any = page.locator('a[href*="/tasks/"]').first();
      if (await any.count()) {
        await any.click();
        await settle(page, 2500);
        taskUrl = page.url();
      }
    }
    console.log('Task detail URL', taskUrl);

    async function tabShot(id, file, names) {
      const hit = await clickAny(page, names);
      await settle(page, 1200);
      if (!hit) {
        // thử đoán hash/path
        return false;
      }
      await shot(page, file, meta);
      set(id, 'captured');
      return true;
    }

    if (taskUrl && !/login|tasks\/?$/i.test(taskUrl)) {
      await dumpNav(page, 'nav-task-detail');

      if (!(await tabShot('24', '24-meeting.png', ['Hồ sơ', 'Thông tin', 'Cuộc họp', 'Meeting info', 'Tổng quan']))) {
        await shot(page, '24-meeting.png', meta);
        set('24', 'partial', 'Chụp màn task hiện tại — chưa chắc đúng tab hồ sơ.');
      }

      if (!(await tabShot('07', '07-summary.png', ['Tóm tắt', 'Summary']))) set('07', 'missing', 'Không bấm được tab Tóm tắt.');
      if (!(await tabShot('08', '08-speakers-detail.png', ['Người nói', 'Speakers']))) set('08', 'missing', 'Không bấm được tab Người nói.');
      if (!(await tabShot('09', '09-transcript.png', ['Bản ghi', 'Hội thoại', 'Transcript']))) set('09', 'missing', 'Không bấm được tab Bản ghi.');

      // player — cùng trang transcript nếu có canvas/audio
      const hasPlayer = await page.locator('canvas, audio, [class*="wave" i], [class*="player" i]').count();
      if (hasPlayer) {
        await shot(page, '10-player.png', meta);
        set('10', 'captured');
      } else if (meta.status['09'] === 'captured') {
        fs.copyFileSync(path.join(BLUR, '09-transcript.png'), path.join(BLUR, '10-player.png'));
        set('10', 'partial', 'Dùng chung khung với bản ghi (có/không waveform).');
      } else set('10', 'missing', 'Không thấy trình phát.');

      if (!(await tabShot('11', '11-minutes.png', ['Biên bản', 'Minutes', 'Xuất biên bản', 'Tải biên bản'])))
        set('11', 'missing', 'Không bấm được tab Biên bản.');
      if (!(await tabShot('12', '12-assistant.png', ['Trợ lý ảo', 'Trợ lý', 'Assistant'])))
        set('12', 'missing', 'Không bấm được Trợ lý ảo.');
      if (!(await tabShot('25', '25-review.png', ['Rà soát', 'Ý kiến', 'Kết luận', 'Đồ thị', 'Knowledge', 'Graph'])))
        set('25', 'missing', 'Không bấm được Rà soát/KG.');
    } else {
      ['07', '08', '09', '10', '11', '12', '24', '25'].forEach((id) => set(id, 'missing', 'Không mở được chi tiết task.'));
    }

    // ===== 05 TASK BOARD =====
    await clickAny(page, ['Bảng công việc']);
    await page.goto('https://mymeeting.vn/workboard', { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.goto('https://mymeeting.vn/task-board', { waitUntil: 'domcontentloaded' }).catch(() => {});
    // try from nav again
    await clickAny(page, ['Bảng công việc']);
    await settle(page, 1500);
    await shot(page, '05a-task-board.png', meta);

    // ===== SETTINGS / CONFIG =====
    await clickAny(page, ['Cấu hình']);
    await page.goto('https://mymeeting.vn/settings', { waitUntil: 'domcontentloaded' }).catch(() => {});
    await settle(page, 1500);
    await dumpNav(page, 'nav-settings');

    async function cfg(id, file, names) {
      const hit = await clickAny(page, names);
      await settle(page, 1000);
      if (!hit) {
        set(id, 'missing', 'Không có tab: ' + names.join('/'));
        return false;
      }
      await shot(page, file, meta);
      set(id, 'captured');
      return true;
    }

    await cfg('13', '13-speakers-cfg.png', ['Quản lý Người nói', 'Người nói']);
    await cfg('14', '14-templates.png', ['Quản lý Mẫu tóm tắt', 'Mẫu tóm tắt']);

    // 15 = branding + biên bản (2 ảnh phụ + 1 ảnh chính)
    const b1 = await clickAny(page, ['Nhận diện thương hiệu', 'Thương hiệu']);
    await settle(page, 800);
    if (b1) await shot(page, '15a-branding.png', meta);
    const b2 = await clickAny(page, ['Cấu hình biên bản', 'Biên bản cuộc họp', 'Biên bản']);
    await settle(page, 800);
    if (b2) await shot(page, '15b-bienban.png', meta);
    if (b1 || b2) {
      const src = b1 ? '15a-branding.png' : '15b-bienban.png';
      fs.copyFileSync(path.join(BLUR, src), path.join(BLUR, '15-branding.png'));
      // nếu có cả hai, ghép không — để 15a/15b trong doc
      set('15', 'captured');
    } else set('15', 'missing', 'Không có tab thương hiệu/biên bản.');

    await cfg('16', '16-meeting-type.png', ['Loại cuộc họp']);
    await cfg('26', '26-clients.png', ['Client tích hợp', 'Client', 'Ứng dụng kết nối']);

    // bảo trì + nhật ký cho mục 05
    const m = await clickAny(page, ['Bảo trì', 'Maintenance']);
    await settle(page, 1000);
    if (m) await shot(page, '05b-maintenance.png', meta);
    const audit = await clickAny(page, ['Nhật ký', 'Audit log', 'Tra cứu nhật ký', 'Logs']);
    await settle(page, 1000);
    if (audit) {
      await shot(page, '05c-audit.png', meta);
      fs.copyFileSync(path.join(BLUR, '05c-audit.png'), path.join(BLUR, '05-ops.png'));
      set('05', 'captured');
    } else if (m) {
      // ghép: dùng maintenance làm đại diện + giữ board
      fs.copyFileSync(path.join(BLUR, '05b-maintenance.png'), path.join(BLUR, '05-ops.png'));
      set('05', 'partial', 'Có bảng công việc + bảo trì; chưa thấy nhật ký.');
    } else if (fs.existsSync(path.join(BLUR, '05a-task-board.png'))) {
      fs.copyFileSync(path.join(BLUR, '05a-task-board.png'), path.join(BLUR, '05-ops.png'));
      set('05', 'partial', 'Chỉ có bảng công việc.');
    } else set('05', 'missing');

    await cfg('17', '17-kb.png', ['Cơ sở tri thức', 'Knowledge', 'KB', 'Tri thức']);
    await cfg('18', '18-diarization.png', ['Phân tách người nói', 'Diarization', 'Tham số phân tách']);

    // ===== 02 / 03 users & roles =====
    // Thử SPA rồi admin portal
    let gotUsers = false;
    for (const u of [
      'https://mymeeting.vn/users',
      'https://mymeeting.vn/identity/users',
      'https://mymeeting.vn/admin/users',
      'https://mymeeting.vn/settings/users',
    ]) {
      await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null);
      await settle(page, 1200);
      if (!/login|Account\/Login/i.test(page.url()) && /user/i.test(page.url() + (await page.content().catch(() => '')))) {
        const hasTable = await page.locator('table, [class*="user" i]').count();
        if (hasTable) {
          await shot(page, '02-users.png', meta);
          await clickAny(page, ['Thêm mới', 'Thêm', 'Create']);
          await settle(page, 800);
          await shot(page, '02b-user-form.png', meta);
          set('02', 'captured');
          gotUsers = true;
          break;
        }
      }
    }
    if (!gotUsers) {
      // admin portal trên 8443
      await page.goto('https://mymeeting.vn:8443/', { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
      await settle(page, 1500);
      await dumpNav(page, 'nav-admin-8443');
      const adminLogin = /login|sign in|Account/i.test(page.url() + (await page.locator('body').innerText().catch(() => '')));
      // thử link Admin Dashboard
      await clickAny(page, ['Admin Dashboard', 'Users', 'Identity', 'Người dùng']);
      await settle(page, 1500);
      await shot(page, '02-users.png', meta);
      // kiểm tra xem có table không
      if (await page.locator('table tbody tr, .ant-table').count()) {
        set('02', 'captured');
        gotUsers = true;
      } else {
        set('02', 'missing', 'Không vào được màn quản lý tài khoản.');
      }
    }

    let gotRoles = false;
    for (const u of [
      'https://mymeeting.vn/roles',
      'https://mymeeting.vn/identity/roles',
      'https://mymeeting.vn/admin/roles',
      'https://mymeeting.vn:8443/Identity/Roles',
    ]) {
      await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null);
      await settle(page, 1200);
      if (!/Account\/Login/i.test(page.url()) && (await page.locator('table, [class*="role" i], [class*="permission" i]').count())) {
        await shot(page, '03-roles.png', meta);
        set('03', 'captured');
        gotRoles = true;
        break;
      }
    }
    if (!gotRoles) set('03', 'missing', 'Không vào được màn vai trò / phân quyền.');

    // ===== 19 notifications =====
    await page.goto('https://mymeeting.vn/notifications', { waitUntil: 'domcontentloaded' }).catch(() => {});
    await clickAny(page, ['Thông báo']);
    await settle(page, 1500);
    await shot(page, '19-notifications.png', meta);
    set('19', 'captured');

    // ===== 20 guide =====
    await clickAny(page, ['Hướng dẫn', 'Hướng dẫn sử dụng']);
    await settle(page, 2000);
    const txt = await page.locator('body').innerText().catch(() => '');
    await shot(page, '20-guide.png', meta);
    if (/403|Forbidden/i.test(txt) || page.url().includes('403')) set('20', 'forbidden', 'Trang hướng dẫn 403.');
    else set('20', 'captured');

    // Ensure 05-ops exists
    if (!fs.existsSync(path.join(BLUR, '05-ops.png')) && fs.existsSync(path.join(BLUR, '05a-task-board.png'))) {
      fs.copyFileSync(path.join(BLUR, '05a-task-board.png'), path.join(BLUR, '05-ops.png'));
    }
  } catch (e) {
    meta.errors.push(String(e.stack || e));
    console.error('FATAL', e);
    await page.screenshot({ path: path.join(OUT, 'fatal.png'), fullPage: true }).catch(() => {});
  } finally {
    meta.finished = new Date().toISOString();
    fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta, null, 2));
    await browser.close();
    console.log('==== SUMMARY ====');
    console.log(JSON.stringify(meta.status, null, 2));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
