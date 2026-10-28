/**
 * Chụp lần cuối — khớp web thật:
 * - Viewport 1920×1080 (sidebar không chiếm quá nhiều)
 * - Không ép mở/đóng sidebar — để layout mặc định
 * - Màu #b40006 (đã lưu)
 * - Blur mờ chỉ DATA
 * - Guide: click «Hướng dẫn» (không page.goto /guide — nginx 403)
 * - 03b: không blur tên chức năng
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = __dirname;
const DIR = path.join(BASE, '_shots', 'blur');
fs.mkdirSync(DIR, { recursive: true });

function readAccount() {
  const t = fs.readFileSync(path.join(BASE, 'account.md'), 'utf8');
  return {
    email: (t.match(/`user_QC`\s*\|\s*`([^`]+)`/) || [])[1],
    pass: (t.match(/\*\*Mật khẩu:\*\*\s*`([^`]+)`/) || t.match(/Mật khẩu:\s*`([^`]+)`/) || [])[1],
  };
}

async function settle(page, ms = 900) {
  await page.waitForTimeout(ms);
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
}

async function softBlur(page) {
  await page.evaluate(() => {
    document.querySelectorAll('[data-qa-blur]').forEach((el) => {
      el.style.filter = '';
      delete el.dataset.qaBlur;
    });
    const isUi = (el) => {
      if (!el?.closest) return true;
      return !!(
        el.closest(
          'aside, nav, [role="navigation"], [role="tablist"], .ant-tabs-nav, .ant-segmented, .ant-menu, .ant-pagination, .ant-breadcrumb'
        ) ||
        el.closest(
          'button, [role="button"], .ant-btn, .ant-input-affix-wrapper, .ant-select, .ant-picker, input, select, label, th, thead, .ant-table-thead'
        ) ||
        el.closest('.ant-tree, [class*="permission" i], .ant-checkbox-wrapper, .ant-modal-title')
      );
    };
    const soft = (el, px = 5) => {
      if (!el || el.dataset.qaBlur || isUi(el)) return;
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
    };

    // email
    document.querySelectorAll('body *').forEach((el) => {
      if (el.children?.length) return;
      const t = (el.textContent || '').trim();
      if (/@[a-z0-9.-]+\.[a-z]{2,}/i.test(t) && t.length < 90) {
        el.dataset.qaBlur = '1';
        el.style.filter = 'blur(6px)';
      }
    });

    // bảng: data thôi
    document.querySelectorAll('tbody td, .abp-table tbody td, .dataTable tbody td').forEach((td) => {
      if (td.querySelector('button, .btn, .dropdown, .ant-btn')) return;
      td.querySelectorAll('*').forEach((ch) => {
        if (ch.children?.length) return;
        if ((ch.textContent || '').trim()) soft(ch, 5);
      });
      [...td.childNodes].forEach((n) => {
        if (n.nodeType === 3 && n.textContent.trim()) {
          const s = document.createElement('span');
          s.textContent = n.textContent;
          s.dataset.qaBlur = '1';
          s.style.filter = 'blur(5px)';
          n.replaceWith(s);
        }
      });
    });

    // KPI số
    document.querySelectorAll('main *').forEach((el) => {
      if (el.children?.length || isUi(el)) return;
      const t = (el.textContent || '').trim();
      if (/^[\d.,]+%?h?$/i.test(t) || /^\+\d+%/.test(t)) soft(el, 6);
    });

    // list/card titles
    document.querySelectorAll('main [class*="card" i] *, main [class*="Card"] *, main li *, main a').forEach((el) => {
      if (isUi(el) || el.children?.length) return;
      const t = (el.textContent || '').trim();
      if (!t || /^(ĐÃ TẠO|HOÀN THÀNH|KHÔNG HOẠT ĐỘNG|Ready|Draft)$/i.test(t)) return;
      soft(el, 5);
    });

    // transcript / chat / summary / kb
    document
      .querySelectorAll(
        '[class*="transcript" i], [class*="segment" i], [class*="message" i], [class*="chat" i], .ant-collapse-header, main p, main li'
      )
      .forEach((el) => {
        if (isUi(el)) return;
        el.querySelectorAll('*').forEach((ch) => {
          if (ch.closest('button, .ant-btn')) return;
          if (ch.children?.length) return;
          if ((ch.textContent || '').trim().length > 1) soft(ch, 5);
        });
        if (!el.children?.length && (el.textContent || '').trim().length > 1) soft(el, 5);
      });

    document.querySelectorAll('.ant-drawer-body .ant-form-item-control, .ant-descriptions-item-content').forEach((el) => soft(el, 5));
    document.querySelectorAll('main canvas').forEach((el) => soft(el, 4));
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
  await softBlur(page);
  await page.waitForTimeout(180);
  await page.screenshot({ path: path.join(DIR, file), fullPage: false });
  await clearBlur(page);
  console.log('SHOT', file, '←', page.url());
}

async function login(page, cred) {
  await page.goto('https://mymeeting.vn/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(page, 700);
  await page.getByRole('button', { name: /Dùng thử ngay/i }).click();
  await page.waitForURL(/Account\/Login/i, { timeout: 30000 });
  await settle(page, 900);
  await page.evaluate(() => {
    document.querySelectorAll('p').forEach((p) => {
      if ((p.innerText || '').length > 80) p.style.filter = 'blur(5px)';
    });
  });
  await page.screenshot({ path: path.join(DIR, '01-login.png'), fullPage: false });
  await page.evaluate(() => document.querySelectorAll('p').forEach((p) => (p.style.filter = '')));
  await page.fill('#LoginInput_UserNameOrEmailAddress', cred.email);
  await page.fill('#LoginInput_Password', cred.pass);
  await page.getByRole('button', { name: /Đăng nhập/i }).click();
  await page.waitForURL(/mymeeting\.vn(?!:8443)/, { timeout: 90000 });
  await settle(page, 2500);
  const c = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim());
  console.log('color', c);
}

async function main() {
  const cred = readAccount();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    locale: 'vi-VN',
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    extraHTTPHeaders: { 'Accept-Language': 'vi-VN,vi;q=0.9' },
  });
  await context.addCookies([
    { name: '.AspNetCore.Culture', value: 'c=vi|uic=vi', domain: 'mymeeting.vn', path: '/' },
  ]);
  const page = await context.newPage();
  page.setDefaultTimeout(20000);

  try {
    await login(page, cred);

    // Dashboard — layout mặc định
    await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded' });
    await settle(page, 1800);
    await shot(page, '04-dashboard.png');

    await page.goto('https://mymeeting.vn/main');
    await settle(page, 1200);
    await shot(page, '21-create-task.png');

    await page.goto('https://mymeeting.vn/sessions');
    await settle(page, 1200);
    await shot(page, '22-sessions.png');
    const sid = await page.evaluate(() => {
      const tr = [...document.querySelectorAll('table tbody tr')].find((r) => r.getAttribute('data-row-key'));
      return tr?.getAttribute('data-row-key');
    });
    if (sid) {
      await page.goto('https://mymeeting.vn/sessions/' + sid);
      await settle(page, 2000);
    }
    await shot(page, '23-live.png');

    await page.goto('https://mymeeting.vn/tasks');
    await settle(page, 1500);
    await shot(page, '06-tasks.png');

    const TASK = 'https://mymeeting.vn/tasks/e845a402-1b2a-8658-1d24-3a246afbabcb';
    await page.goto(TASK);
    await settle(page, 2200);
    for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');

    await page.getByText(/Nội dung tóm tắt|Các quyết định/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 350);
    await shot(page, '07-summary.png');

    await page.getByText(/NGƯỜI PHÁT BIỂU|Người phát biểu/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 350);
    await shot(page, '08-speakers-detail.png');

    await page.getByText(/ĐOẠN 1/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 350);
    await shot(page, '09-transcript.png');
    await shot(page, '10-player.png');

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('button[aria-label="Tạo biên bản Word"]').click({ force: true }).catch(() => {});
    await settle(page, 900);
    await shot(page, '11-minutes.png');
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: /Trợ lý ảo/i }).click({ force: true });
    await settle(page, 900);
    await shot(page, '12-assistant.png');
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Thông tin cuộc họp' }).click({ force: true });
    await settle(page, 800);
    await shot(page, '24-meeting.png');
    await page.keyboard.press('Escape');

    // review via SPA path (client)
    await page.goto(TASK);
    await settle(page, 1000);
    await page.getByRole('button', { name: /Nội dung KB/i }).click({ force: true }).catch(() => {});
    await settle(page, 2000);
    if (!/review/i.test(page.url())) {
      await page.evaluate((url) => {
        history.pushState({}, '', url);
        window.dispatchEvent(new PopStateEvent('popstate'));
      }, TASK + '/meeting/review');
      await settle(page, 2000);
    }
    await shot(page, '25-review.png');
    fs.copyFileSync(path.join(DIR, '25-review.png'), path.join(DIR, '17-kb.png'));

    await page.goto('https://mymeeting.vn/task-board');
    await settle(page, 1400);
    await shot(page, '05a-task-board.png');

    // settings
    await page.goto('https://mymeeting.vn/settings');
    await settle(page, 1400);
    for (const [file, re] of [
      ['13-speakers-cfg.png', /Quản lý Người nói/i],
      ['14-templates.png', /Mẫu tóm tắt/i],
      ['15a-branding.png', /thương hiệu/i],
      ['15b-bienban.png', /biên bản/i],
      ['16-meeting-type.png', /Loại cuộc họp/i],
      ['26-clients.png', /Client/i],
      ['05b-maintenance.png', /Bảo trì/i],
    ]) {
      await page.locator('.ant-tabs-tab').filter({ hasText: re }).click({ force: true });
      await settle(page, 800);
      await shot(page, file);
    }
    fs.copyFileSync(path.join(DIR, '15a-branding.png'), path.join(DIR, '15-branding.png'));
    fs.copyFileSync(path.join(DIR, '05b-maintenance.png'), path.join(DIR, '05-ops.png'));
    fs.copyFileSync(path.join(DIR, '05b-maintenance.png'), path.join(DIR, '18-diarization.png'));

    await page.goto('https://mymeeting.vn/notifications');
    await settle(page, 1200);
    await shot(page, '19-notifications.png');

    // GUIDE — click menu, KHÔNG goto /guide
    await page.goto('https://mymeeting.vn/dashboard');
    await settle(page, 1000);
    await page.locator('aside').getByText(/^Hướng dẫn$/).click({ force: true });
    await settle(page, 2500);
    console.log('guide url', page.url(), 'has403', /403 Forbidden/i.test(await page.locator('body').innerText()));
    await shot(page, '20-guide.png');

    // admin
    await page.goto('https://mymeeting.vn:8443/Identity/Users?culture=vi&ui-culture=vi');
    await settle(page, 2200);
    await shot(page, '02-users.png');
    await page.getByRole('button', { name: /Tạo người dùng mới/i }).click({ force: true });
    await settle(page, 900);
    await shot(page, '02b-user-form.png');
    await page.keyboard.press('Escape');

    await page.goto('https://mymeeting.vn:8443/Identity/Roles?culture=vi&ui-culture=vi');
    await settle(page, 1800);
    await shot(page, '03-roles.png');
    await page.getByRole('button', { name: /Hành động/i }).first().click({ force: true });
    await settle(page, 400);
    await page.getByText(/^Quyền$/).first().click({ force: true });
    await settle(page, 1200);
    // không blur chức năng
    await page.screenshot({ path: path.join(DIR, '03b-permissions.png'), fullPage: false });
    console.log('SHOT 03b-permissions.png');
  } catch (e) {
    console.error(e);
    await page.screenshot({ path: path.join(BASE, '_shots', 'accurate-fatal.png'), fullPage: true }).catch(() => {});
  } finally {
    await browser.close();
    console.log('DONE');
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
