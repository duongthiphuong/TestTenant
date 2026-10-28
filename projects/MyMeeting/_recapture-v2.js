/**
 * Chụp lại theo feedback:
 * - Theme đỏ (override --color-primary)
 * - Tiếng Việt (SPA + Admin culture=vi)
 * - Blur CHỈ dữ liệu; không che nút / search / filter / hành động / menu / label
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = __dirname;
const BLUR = path.join(BASE, '_shots', 'blur');
const RAW = path.join(BASE, '_shots', 'raw');
const OUT = path.join(BASE, '_shots');
fs.mkdirSync(BLUR, { recursive: true });
fs.mkdirSync(RAW, { recursive: true });

const RED = '#e53935';
const RED_HOVER = '#c62828';

function readAccount() {
  const t = fs.readFileSync(path.join(BASE, 'account.md'), 'utf8');
  return {
    email: (t.match(/`user_QC`\s*\|\s*`([^`]+)`/) || [])[1],
    pass: (t.match(/\*\*Mật khẩu:\*\*\s*`([^`]+)`/) || t.match(/Mật khẩu:\s*`([^`]+)`/) || [])[1],
  };
}

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function settle(page, ms = 900) {
  await page.waitForTimeout(ms);
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
}

async function forceRedTheme(page) {
  await page.addStyleTag({
    content: `
      :root, html, html.light, html[data-theme="light"] {
        --color-primary: ${RED} !important;
        --color-primary-hover: ${RED_HOVER} !important;
        --ant-color-primary: ${RED} !important;
        --ant-color-primary-hover: ${RED_HOVER} !important;
        --ant-color-primary-active: ${RED_HOVER} !important;
      }
      .ant-btn-primary, button.bg-primary, .bg-primary, [class*="bg-primary"] {
        background-color: ${RED} !important;
        border-color: ${RED} !important;
      }
      .text-primary, a.text-primary, .ant-tabs-tab-active .ant-tabs-tab-btn,
      .ant-menu-item-selected, [class*="text-primary"] {
        color: ${RED} !important;
      }
      .ant-tabs-ink-bar { background: ${RED} !important; }
      aside a[class*="active"], aside [aria-current="page"],
      nav a[aria-current="page"] {
        color: ${RED} !important;
        border-color: ${RED} !important;
      }
    `,
  });
  await page.evaluate((red) => {
    const root = document.documentElement;
    const style = root.getAttribute('style') || '';
    root.setAttribute(
      'style',
      style
        .replace(/--color-primary:\s*[^;]+;?/g, '')
        .replace(/--color-primary-hover:\s*[^;]+;?/g, '') +
        `--color-primary: ${red}; --color-primary-hover: #c62828;`
    );
  }, RED);
}

/** Blur chỉ dữ liệu — bỏ qua chrome UI. */
async function applyDataBlur(page) {
  await page.evaluate(() => {
    document.querySelectorAll('[data-qa-blur]').forEach((el) => {
      el.style.filter = '';
      delete el.dataset.qaBlur;
    });

    const isUiChrome = (el) => {
      if (!el || !el.closest) return true;
      return !!(
        el.closest(
          'aside, nav, [role="navigation"], [role="tablist"], .ant-tabs-nav, .ant-menu, .ant-pagination, .ant-breadcrumb'
        ) ||
        el.closest(
          'button, [role="button"], .ant-btn, a.ant-btn, .ant-input-affix-wrapper, .ant-input-search, .ant-select, .ant-picker, input, select, textarea[readonly]'
        ) ||
        el.closest('label, th, .ant-table-thead, thead, [class*="sidebar" i]') ||
        el.tagName === 'BUTTON' ||
        el.tagName === 'INPUT' ||
        el.tagName === 'SELECT'
      );
    };

    const blurEl = (el, px = 5) => {
      if (!el || el.dataset.qaBlur || isUiChrome(el)) return;
      // không blur nếu phần tử chỉ chứa nút
      const clone = el.cloneNode(true);
      if (clone.querySelectorAll) {
        clone.querySelectorAll('button, .ant-btn, [role="button"], svg, i, .anticon').forEach((n) => n.remove());
        if (!(clone.textContent || '').trim() && !/IMG|CANVAS|AUDIO|VIDEO/.test(el.tagName)) return;
      }
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
    };

    // 1) Ô bảng: blur text data, giữ nút hành động
    document.querySelectorAll('tbody td, .ant-table-tbody .ant-table-cell').forEach((td) => {
      if (td.closest('thead')) return;
      const onlyActions = (() => {
        const c = td.cloneNode(true);
        c.querySelectorAll('button, a, .ant-btn, [role="button"], .ant-dropdown-trigger, svg, .anticon').forEach((n) =>
          n.remove()
        );
        return !(c.textContent || '').trim();
      })();
      if (onlyActions) return;
      // blur từng node text / span data, không đụng button
      td.querySelectorAll('*').forEach((child) => {
        if (child.closest('button, .ant-btn, [role="button"], a.ant-btn')) return;
        if (child.children.length === 0 && (child.textContent || '').trim()) blurEl(child, 5);
      });
      [...td.childNodes].forEach((n) => {
        if (n.nodeType === 3 && n.textContent.trim()) {
          const span = document.createElement('span');
          span.textContent = n.textContent;
          span.dataset.qaBlur = '1';
          span.style.filter = 'blur(5px)';
          n.replaceWith(span);
        }
      });
    });

    // 2) Email trên header
    document.querySelectorAll('header *, [class*="AppBar"] *, [class*="toolbar" i] *').forEach((el) => {
      const t = (el.textContent || '').trim();
      if (el.children?.length) return;
      if (/@[a-z0-9.-]+\.[a-z]{2,}/i.test(t)) blurEl(el, 7);
    });

    // 3) Số liệu KPI / thẻ thống kê (chỉ số, không nhãn)
    document.querySelectorAll('main h1, main h2, main strong, main [class*="stat" i], main [class*="metric" i]').forEach((el) => {
      if (el.children?.length > 0 && el.querySelector('span,div')) {
        // blur child số
        el.querySelectorAll('*').forEach((c) => {
          if (c.children?.length) return;
          const t = (c.textContent || '').trim();
          if (/^[\d.,]+%?h?$/i.test(t) || /^\+?\d+%/.test(t)) blurEl(c, 6);
        });
        return;
      }
      const t = (el.textContent || '').trim();
      if (/^[\d.,]+%?h?$/i.test(t)) blurEl(el, 6);
    });

    // 4) Danh sách card (cuộc họp mới nhất, bóc băng, hoạt động, speaker cards…)
    document
      .querySelectorAll(
        '[class*="Card"] [class*="title" i], [class*="card" i] [class*="title" i], [class*="ListItem"], .ant-list-item, [class*="meeting" i], [class*="task-card" i]'
      )
      .forEach((el) => {
        if (isUiChrome(el)) return;
        // blur nội dung text dài / tiêu đề item
        el.querySelectorAll('*').forEach((c) => {
          if (c.closest('button, .ant-btn, [role="button"]')) return;
          if (c.children?.length) return;
          const t = (c.textContent || '').trim();
          if (t.length >= 2 && !/^(ĐÃ TẠO|HOÀN THÀNH|THẤT BẠI|ĐANG XỬ LÝ|CHỜ|Ready|Draft)$/i.test(t)) {
            // status badge có thể giữ; tên/ngày blur
            if (/^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(t) || t.length >= 3) blurEl(c, 5);
          }
        });
      });

    // 5) Transcript / đoạn hội thoại / chat trợ lý / KB agenda
    document
      .querySelectorAll(
        '[class*="transcript" i], [class*="segment" i], [class*="message" i], [class*="chat" i], .ant-collapse-header, [class*="assistant" i], [class*="speaker" i]'
      )
      .forEach((el) => {
        if (isUiChrome(el)) return;
        el.querySelectorAll('*').forEach((c) => {
          if (c.closest('button, .ant-btn, [role="button"]')) return;
          if (c.children?.length) return;
          if ((c.textContent || '').trim().length > 1) blurEl(c, 5);
        });
      });

    // 6) Canvas waveform — làm mờ nhẹ
    document.querySelectorAll('canvas, audio').forEach((el) => blurEl(el, 4));

    // 7) Drawer/panel thông tin: giá trị field (không blur label)
    document.querySelectorAll('.ant-form-item-control, .ant-descriptions-item-content, [class*="FormItem"] input').forEach((el) => {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        if ((el.value || '').trim()) {
          el.dataset.qaBlur = '1';
          el.style.filter = 'blur(5px)';
        }
        return;
      }
      blurEl(el, 5);
    });

    // 8) Bất kỳ text email còn sót
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const v = walker.currentNode.nodeValue || '';
      if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(v)) {
        const p = walker.currentNode.parentElement;
        if (p && !isUiChrome(p)) blurEl(p, 7);
      }
    }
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

async function shot(page, file) {
  await forceRedTheme(page);
  await applyDataBlur(page);
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(BLUR, file), fullPage: false });
  await clearBlur(page);
  await page.screenshot({ path: path.join(RAW, file), fullPage: false });
  console.log('SHOT', file, '←', page.url());
}

async function clickAny(page, names) {
  for (const n of names) {
    const re = new RegExp(escapeRe(n), 'i');
    for (const loc of [
      page.getByRole('tab', { name: re }),
      page.getByRole('button', { name: re }),
      page.getByRole('link', { name: re }),
      page.getByText(n, { exact: true }),
    ]) {
      const el = loc.first();
      if (!(await el.count().catch(() => 0))) continue;
      try {
        await el.click({ timeout: 3500, force: true });
        return n;
      } catch (_) {}
    }
  }
  return null;
}

async function closeOverlays(page) {
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
  }
  await page.locator('.ant-drawer-close, .ant-modal-close').first().click({ timeout: 800 }).catch(() => {});
}

async function login(page, cred) {
  await page.goto('https://mymeeting.vn/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(page, 800);
  await page.getByRole('button', { name: /Dùng thử ngay/i }).click();
  await page.waitForURL(/Account\/Login/i, { timeout: 30000 });
  await settle(page, 1000);
  // đảm bảo tiếng Việt trên login
  const eng = page.getByRole('button', { name: /^English$/i });
  // nếu đang English thì chuyển — nút hiện "English" nghĩa là có thể chuyển sang EN; giữ VI
  await forceRedTheme(page);
  await shot(page, '01-login.png');

  await page.fill('#LoginInput_UserNameOrEmailAddress', cred.email);
  await page.fill('#LoginInput_Password', cred.pass);
  await page.getByRole('button', { name: /Đăng nhập/i }).click();
  await page.waitForURL(/mymeeting\.vn(?!:8443)/, { timeout: 90000 });
  await settle(page, 2500);
  await forceRedTheme(page);
}

async function setAdminVietnamese(page) {
  // Cookie culture ABP
  await page.context().addCookies([
    {
      name: '.AspNetCore.Culture',
      value: 'c=vi|uic=vi',
      domain: 'mymeeting.vn',
      path: '/',
    },
    {
      name: 'Abp.Localization.CultureName',
      value: 'vi',
      domain: 'mymeeting.vn',
      path: '/',
    },
  ]);
}

async function main() {
  const cred = readAccount();
  const status = {};
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'vi-VN',
    extraHTTPHeaders: { 'Accept-Language': 'vi-VN,vi;q=0.9' },
  });
  await context.addCookies([
    { name: '.AspNetCore.Culture', value: 'c=vi|uic=vi', domain: 'mymeeting.vn', path: '/' },
    { name: 'Abp.Localization.CultureName', value: 'vi', domain: 'mymeeting.vn', path: '/' },
  ]);
  const page = await context.newPage();
  page.setDefaultTimeout(20000);

  try {
    await login(page, cred);
    status['01'] = 'ok';

    // 04 dashboard
    await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded' });
    await settle(page, 2000);
    await shot(page, '04-dashboard.png');
    status['04'] = 'ok';

    // 21 create
    await page.goto('https://mymeeting.vn/main', { waitUntil: 'domcontentloaded' });
    await settle(page, 1500);
    await shot(page, '21-create-task.png');
    status['21'] = 'ok';

    // 22 sessions list
    await page.goto('https://mymeeting.vn/sessions', { waitUntil: 'domcontentloaded' });
    await settle(page, 1500);
    await shot(page, '22-sessions.png');
    status['22'] = 'ok';

    // 23 session detail
    const sid = await page.evaluate(() => {
      const tr = [...document.querySelectorAll('table tbody tr')].find((r) => r.getAttribute('data-row-key'));
      return tr?.getAttribute('data-row-key') || null;
    });
    if (sid) {
      await page.goto('https://mymeeting.vn/sessions/' + sid, { waitUntil: 'domcontentloaded' });
      await settle(page, 2500);
    }
    await shot(page, '23-live.png');
    status['23'] = sid ? 'ok' : 'list-fallback';

    // 06 tasks
    await page.goto('https://mymeeting.vn/tasks', { waitUntil: 'domcontentloaded' });
    await settle(page, 2000);
    await shot(page, '06-tasks.png');
    status['06'] = 'ok';

    // Task detail panels
    const TASK = 'https://mymeeting.vn/tasks/e845a402-1b2a-8658-1d24-3a246afbabcb';
    await page.goto(TASK, { waitUntil: 'domcontentloaded' });
    await settle(page, 2500);
    await closeOverlays(page);

    // 07 summary
    await page.getByText(/Nội dung tóm tắt|Các quyết định/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 500);
    await shot(page, '07-summary.png');
    status['07'] = 'ok';

    // 08 speakers — blur cột người nói bên phải
    await page.getByText(/NGƯỜI PHÁT BIỂU/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 500);
    await shot(page, '08-speakers-detail.png');
    status['08'] = 'ok';

    // 09 transcript
    await page.getByText(/ĐOẠN 1/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 500);
    await shot(page, '09-transcript.png');
    status['09'] = 'ok';

    // 10 player
    const canvas = page.locator('canvas').first();
    if (await canvas.count()) {
      await canvas.scrollIntoViewIfNeeded();
      await settle(page, 400);
    }
    await shot(page, '10-player.png');
    status['10'] = 'ok';

    // 11 minutes
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('button[aria-label="Tạo biên bản Word"]').click({ force: true }).catch(() => {});
    await settle(page, 1500);
    await shot(page, '11-minutes.png');
    status['11'] = 'ok';
    await closeOverlays(page);

    // 12 assistant — che data bên phải
    await page.getByRole('button', { name: /Trợ lý ảo/i }).click({ force: true });
    await settle(page, 1500);
    await shot(page, '12-assistant.png');
    status['12'] = 'ok';
    await closeOverlays(page);

    // 24 meeting info
    await page.getByRole('button', { name: 'Thông tin cuộc họp' }).click({ force: true });
    await settle(page, 1200);
    await shot(page, '24-meeting.png');
    status['24'] = 'ok';
    await closeOverlays(page);

    // 25 + 17 review/KB
    await page.goto(TASK + '/meeting/review', { waitUntil: 'domcontentloaded' });
    await settle(page, 2500);
    await shot(page, '25-review.png');
    await shot(page, '17-kb.png');
    status['25'] = 'ok';
    status['17'] = 'partial-task-kb';

    // 05 task board + maintenance
    await page.goto('https://mymeeting.vn/task-board', { waitUntil: 'domcontentloaded' });
    await settle(page, 2000);
    await shot(page, '05a-task-board.png');
    status['05a'] = 'ok';

    // Settings tabs
    await page.goto('https://mymeeting.vn/settings', { waitUntil: 'domcontentloaded' });
    await settle(page, 1500);

    const tabs = [
      ['13', '13-speakers-cfg.png', ['Quản lý Người nói', 'Người nói']],
      ['14', '14-templates.png', ['Quản lý Mẫu tóm tắt', 'Mẫu tóm tắt']],
      ['15a', '15a-branding.png', ['Nhận diện thương hiệu', 'Thương hiệu']],
      ['15b', '15b-bienban.png', ['Cấu hình biên bản', 'Biên bản cuộc họp']],
      ['16', '16-meeting-type.png', ['Loại cuộc họp']],
      ['26', '26-clients.png', ['Client tích hợp', 'Client']],
      ['05b', '05b-maintenance.png', ['Bảo trì']],
      ['18', '18-diarization.png', ['Phân tách người nói', 'Diarization', 'Tham số phân tách']],
    ];
    for (const [id, file, names] of tabs) {
      const hit = await clickAny(page, names);
      await settle(page, 1000);
      if (hit || id === '05b') {
        await shot(page, file);
        status[id] = hit ? 'ok' : 'fallback';
      } else {
        status[id] = 'missing-tab';
        if (id === '18') {
          // giữ ảnh bảo trì làm placeholder đã ghi chú
          if (fs.existsSync(path.join(BLUR, '05b-maintenance.png'))) {
            fs.copyFileSync(path.join(BLUR, '05b-maintenance.png'), path.join(BLUR, file));
          }
        }
      }
    }
    if (fs.existsSync(path.join(BLUR, '05b-maintenance.png'))) {
      fs.copyFileSync(path.join(BLUR, '05b-maintenance.png'), path.join(BLUR, '05-ops.png'));
    }
    if (fs.existsSync(path.join(BLUR, '15a-branding.png'))) {
      fs.copyFileSync(path.join(BLUR, '15a-branding.png'), path.join(BLUR, '15-branding.png'));
    }

    // 19 notifications
    await page.goto('https://mymeeting.vn/notifications', { waitUntil: 'domcontentloaded' });
    await settle(page, 1500);
    await shot(page, '19-notifications.png');
    status['19'] = 'ok';

    // 20 guide
    await page.goto('https://mymeeting.vn/guide', { waitUntil: 'domcontentloaded' });
    await settle(page, 2000);
    await shot(page, '20-guide.png');
    status['20'] = 'ok';

    // 02 / 03 Admin VI
    await page.goto('https://mymeeting.vn:8443/Identity/Users?culture=vi&ui-culture=vi', {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await settle(page, 2500);
    // thử chọn ngôn ngữ VI trên UI
    const langBtn = page.getByText(/Tiếng Việt|English \/ EN|Language/i).first();
    if (await langBtn.count()) {
      await langBtn.click({ force: true }).catch(() => {});
      await settle(page, 500);
      await page.getByText(/Tiếng Việt/i).first().click({ force: true }).catch(() => {});
      await settle(page, 1500);
    }
    // xác nhận text
    const usersSample = await page.locator('body').innerText();
    fs.writeFileSync(path.join(OUT, 'admin-users-sample.txt'), usersSample.slice(0, 1500));
    await shot(page, '02-users.png');
    // form tạo mới
    await page.getByRole('button', { name: /Tạo người dùng mới|New user|Create/i }).click({ force: true });
    await settle(page, 1500);
    // nếu modal English — thử chuyển culture rồi reload modal
    const modalText = await page.locator('.ant-modal, .modal, [role="dialog"]').innerText().catch(() => '');
    if (/User name|Email address|Password/i.test(modalText) && !/Tên đăng nhập|Mật khẩu/i.test(modalText)) {
      await page.goto('https://mymeeting.vn:8443/AbpLocalization/ChangeCulture?cultureName=vi&returnUrl=/Identity/Users', {
        waitUntil: 'domcontentloaded',
      }).catch(() => {});
      await settle(page, 2000);
      await page.goto('https://mymeeting.vn:8443/Identity/Users?culture=vi&ui-culture=vi', {
        waitUntil: 'domcontentloaded',
      });
      await settle(page, 2000);
      await page.getByRole('button', { name: /Tạo người dùng mới|New user/i }).click({ force: true });
      await settle(page, 1500);
    }
    await shot(page, '02b-user-form.png');
    status['02'] = 'ok';
    await closeOverlays(page);

    await page.goto('https://mymeeting.vn:8443/Identity/Roles?culture=vi&ui-culture=vi', {
      waitUntil: 'domcontentloaded',
    });
    await settle(page, 2000);
    await shot(page, '03-roles.png');
    // permissions
    await page.locator('table tbody tr').first().locator('button').first().click({ force: true }).catch(() => {});
    await settle(page, 600);
    await page.getByText(/Phân quyền|Permissions/i).first().click({ force: true }).catch(() => {});
    await settle(page, 1500);
    await shot(page, '03b-permissions.png');
    status['03'] = 'ok';
  } catch (e) {
    console.error('FATAL', e);
    status.error = String(e.stack || e);
    await page.screenshot({ path: path.join(OUT, 'recapture-fatal.png'), fullPage: true }).catch(() => {});
  } finally {
    fs.writeFileSync(path.join(OUT, 'recapture-v2-meta.json'), JSON.stringify(status, null, 2));
    await browser.close();
    console.log('STATUS', JSON.stringify(status, null, 2));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
