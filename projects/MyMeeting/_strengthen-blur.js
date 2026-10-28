/**
 * Chụp lại với blur mạnh hơn: KPI, list items, email, cột phải — vẫn không che nút/search/filter.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = __dirname;
const BLUR = path.join(BASE, '_shots', 'blur');
const RED = '#e53935';

function readAccount() {
  const t = fs.readFileSync(path.join(BASE, 'account.md'), 'utf8');
  return {
    email: (t.match(/`user_QC`\s*\|\s*`([^`]+)`/) || [])[1],
    pass: (t.match(/\*\*Mật khẩu:\*\*\s*`([^`]+)`/) || t.match(/Mật khẩu:\s*`([^`]+)`/) || [])[1],
  };
}

async function settle(page, ms = 800) {
  await page.waitForTimeout(ms);
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
}

async function forceRed(page) {
  await page.addStyleTag({
    content: `
      :root, html {
        --color-primary: ${RED} !important;
        --color-primary-hover: #c62828 !important;
        --ant-color-primary: ${RED} !important;
      }
      .ant-btn-primary, .bg-primary { background-color: ${RED} !important; border-color: ${RED} !important; }
      .ant-tabs-ink-bar, .ant-segmented-item-selected { background: ${RED} !important; }
      .ant-segmented-item-selected { color: #fff !important; }
      .text-primary { color: ${RED} !important; }
    `,
  });
  await page.evaluate((red) => {
    const s = document.documentElement.getAttribute('style') || '';
    document.documentElement.setAttribute(
      'style',
      s.replace(/--color-primary:\s*[^;]+;?/g, '') + `--color-primary:${red};--color-primary-hover:#c62828;`
    );
  }, RED);
}

const KEEP_LABELS = new Set(
  [
    'Trang chủ',
    'Bóc băng mới',
    'Trực tuyến',
    'Danh sách Bóc băng',
    'Bảng công việc',
    'Thông báo',
    'Cấu hình',
    'Hướng dẫn',
    'Đăng xuất',
    'Bắt đầu bóc băng',
    'Phiên họp trực tuyến',
    'MyMeeting',
    'MYMEETING',
    'Tổng cuộc họp',
    'Thời gian xử lý',
    'Độ chính xác AI',
    'Cuộc họp mới nhất',
    'Bóc băng mới nhất',
    'Hoạt động hệ thống',
    'Xem tất cả',
    'Tổng',
    'Hoàn thành',
    'Đang xử lý',
    'Thất bại',
    'Chờ xử lý',
    'Tất cả',
    'Của tôi',
    'Chung',
    'Được chia sẻ',
    'Làm mới',
    'Chia sẻ',
    'Xóa',
    'Thông tin',
    'Thông tin cuộc họp',
    'Bố cục',
    'Trợ lý ảo',
    'Sao chép tất cả',
    'Tạo biên bản Word',
    'Quay lại',
    'Nội dung KB',
    'Tạo lại tóm tắt',
    'Nhận dạng lại',
    'Xem toàn bộ',
    'Sao chép',
    'Toàn màn hình',
    'ĐÃ TẠO',
    'HOÀN THÀNH',
    'KHÔNG HOẠT ĐỘNG',
    'Build KG',
    'Về task',
    'Sửa metadata',
    'Tải lại',
    'Filters',
    'Import',
    'Export',
    'Hành động',
    'Tạo người dùng mới',
    'Không có task đang xử lý',
    'Liên hệ hỗ trợ',
    'Điều khoản sử dụng',
    'vs last month',
    'vs tháng trước',
  ].map((s) => s.toLowerCase())
);

async function strongBlur(page) {
  await page.evaluate((keepList) => {
    const keep = new Set(keepList);
    const isChrome = (el) => {
      if (!el?.closest) return true;
      return !!(
        el.closest(
          'aside, nav, [role="navigation"], [role="tablist"], .ant-tabs-nav, .ant-menu, .ant-pagination, .ant-breadcrumb, .ant-segmented'
        ) ||
        el.closest(
          'button, [role="button"], .ant-btn, .ant-input-affix-wrapper, .ant-select, .ant-picker, input, select, label, th, thead, .ant-table-thead'
        )
      );
    };

    const blur = (el, px = 5.5) => {
      if (!el || el.dataset.qaBlur) return;
      if (isChrome(el)) return;
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
      el.style.userSelect = 'none';
    };

    // Mọi text node trong main/header (trừ chrome + label giữ)
    const roots = [document.querySelector('main'), document.querySelector('header'), document.body].filter(Boolean);
    const seen = new Set();
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const raw = (node.nodeValue || '').replace(/\s+/g, ' ').trim();
        if (!raw || raw.length < 1) continue;
        const parent = node.parentElement;
        if (!parent || seen.has(parent)) continue;
        if (isChrome(parent)) continue;
        if (keep.has(raw.toLowerCase())) continue;
        // giữ nhãn cột / heading ngắn thuộc UI
        if (/^(TÊN|MÃ|TRẠNG THÁI|TIẾN ĐỘ|BƯỚC|THỜI GIAN|THAO TÁC|HÀNH ĐỘNG|NAME|HỌ)/i.test(raw) && raw.length < 40)
          continue;
        // blur data
        seen.add(parent);
        blur(parent, /@/.test(raw) ? 7 : 5.5);
      }
    }

    // KPI: phần tử chỉ chứa số
    document.querySelectorAll('main *').forEach((el) => {
      if (el.children?.length) return;
      const t = (el.textContent || '').trim();
      if (/^[\d.,]+%?h?$/i.test(t) || /^\+\d+%/.test(t)) blur(el, 6);
    });

    // progress bar labels / percentages in table already handled via text walk
    document.querySelectorAll('canvas, audio').forEach((el) => blur(el, 4));
  }, [...KEEP_LABELS]);
}

async function shot(page, file) {
  await forceRed(page);
  await strongBlur(page);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(BLUR, file), fullPage: false });
  console.log('SHOT', file);
}

async function login(page, cred) {
  await page.goto('https://mymeeting.vn/');
  await settle(page, 700);
  await page.getByRole('button', { name: /Dùng thử ngay/i }).click();
  await page.waitForURL(/Account\/Login/);
  await settle(page, 800);
  await shot(page, '01-login.png');
  await page.fill('#LoginInput_UserNameOrEmailAddress', cred.email);
  await page.fill('#LoginInput_Password', cred.pass);
  await page.getByRole('button', { name: /Đăng nhập/i }).click();
  await page.waitForURL(/mymeeting\.vn(?!:8443)/, { timeout: 90000 });
  await settle(page, 2000);
}

(async () => {
  const cred = readAccount();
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

  try {
    await login(page, cred);

    const routes = [
      ['04-dashboard.png', 'https://mymeeting.vn/dashboard'],
      ['06-tasks.png', 'https://mymeeting.vn/tasks'],
      ['05a-task-board.png', 'https://mymeeting.vn/task-board'],
      ['21-create-task.png', 'https://mymeeting.vn/main'],
      ['22-sessions.png', 'https://mymeeting.vn/sessions'],
      ['19-notifications.png', 'https://mymeeting.vn/notifications'],
      ['20-guide.png', 'https://mymeeting.vn/guide'],
    ];
    for (const [file, url] of routes) {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await settle(page, 1500);
      await shot(page, file);
    }

    // session detail
    await page.goto('https://mymeeting.vn/sessions/6a444038-0313-8845-8203-3a246b1612e0');
    await settle(page, 2500);
    await shot(page, '23-live.png');

    const TASK = 'https://mymeeting.vn/tasks/e845a402-1b2a-8658-1d24-3a246afbabcb';
    await page.goto(TASK);
    await settle(page, 2500);
    for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');

    await page.getByText(/Nội dung tóm tắt|Các quyết định/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 400);
    await shot(page, '07-summary.png');

    await page.getByText(/NGƯỜI PHÁT BIỂU/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 400);
    await shot(page, '08-speakers-detail.png');

    await page.getByText(/ĐOẠN 1/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 400);
    await shot(page, '09-transcript.png');
    await shot(page, '10-player.png');

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('button[aria-label="Tạo biên bản Word"]').click({ force: true }).catch(() => {});
    await settle(page, 1200);
    await shot(page, '11-minutes.png');
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: /Trợ lý ảo/i }).click({ force: true });
    await settle(page, 1200);
    await shot(page, '12-assistant.png');
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Thông tin cuộc họp' }).click({ force: true });
    await settle(page, 1000);
    await shot(page, '24-meeting.png');
    await page.keyboard.press('Escape');

    await page.goto(TASK + '/meeting/review');
    await settle(page, 2000);
    await shot(page, '25-review.png');
    await shot(page, '17-kb.png');

    // settings
    await page.goto('https://mymeeting.vn/settings');
    await settle(page, 1200);
    const cfg = [
      ['13-speakers-cfg.png', /Quản lý Người nói/i],
      ['14-templates.png', /Mẫu tóm tắt/i],
      ['15a-branding.png', /thương hiệu/i],
      ['15b-bienban.png', /biên bản/i],
      ['16-meeting-type.png', /Loại cuộc họp/i],
      ['26-clients.png', /Client/i],
      ['05b-maintenance.png', /Bảo trì/i],
    ];
    for (const [file, re] of cfg) {
      await page.getByText(re).first().click({ force: true }).catch(() => {});
      await settle(page, 900);
      await shot(page, file);
    }
    fs.copyFileSync(path.join(BLUR, '05b-maintenance.png'), path.join(BLUR, '05-ops.png'));
    fs.copyFileSync(path.join(BLUR, '15a-branding.png'), path.join(BLUR, '15-branding.png'));
    if (fs.existsSync(path.join(BLUR, '05b-maintenance.png'))) {
      fs.copyFileSync(path.join(BLUR, '05b-maintenance.png'), path.join(BLUR, '18-diarization.png'));
    }

    // admin users/roles VI
    await page.goto('https://mymeeting.vn:8443/Identity/Users?culture=vi&ui-culture=vi');
    await settle(page, 2500);
    await shot(page, '02-users.png');
    await page.getByRole('button', { name: /Tạo người dùng mới/i }).click({ force: true });
    await settle(page, 1200);
    await shot(page, '02b-user-form.png');
    await page.keyboard.press('Escape');

    await page.goto('https://mymeeting.vn:8443/Identity/Roles?culture=vi&ui-culture=vi');
    await settle(page, 2000);
    await shot(page, '03-roles.png');
    await page.locator('table tbody tr button').first().click({ force: true }).catch(() => {});
    await settle(page, 500);
    await page.getByText(/Phân quyền|Permissions/i).first().click({ force: true }).catch(() => {});
    await settle(page, 1200);
    await shot(page, '03b-permissions.png');
  } catch (e) {
    console.error(e);
    await page.screenshot({ path: path.join(BASE, '_shots', 'strengthen-fatal.png') }).catch(() => {});
  } finally {
    await browser.close();
    console.log('done');
  }
})();
