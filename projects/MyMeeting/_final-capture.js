/**
 * Lần cuối theo feedback:
 * - Màu chính #b40006 (lưu trong Nhận diện thương hiệu)
 * - Tiếng Việt
 * - Che bằng filter:blur (LÀM MỜ), tuyệt đối không bôi đen/█
 * - Chỉ che DATA; không che nút / search / filter / hành động / tên chức năng phân quyền
 * - Sidebar menu luôn MỞ (có chữ)
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = __dirname;
const BLUR_DIR = path.join(BASE, '_shots', 'blur');
const OUT = path.join(BASE, '_shots');
fs.mkdirSync(BLUR_DIR, { recursive: true });

const COLOR = '#b40006';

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

async function ensureSidebarOpen(page) {
  // nếu sidebar bị thu gọn (chỉ icon) → bấm mở
  await page.evaluate(() => {
    const aside = document.querySelector('aside');
    if (!aside) return;
    const w = aside.getBoundingClientRect().width;
    const hasLabel = /Trang chủ|Cấu hình|Danh sách/.test(aside.innerText || '');
    if (w < 120 || !hasLabel) {
      const btn =
        document.querySelector('[aria-label*="Hiện thanh" i], [aria-label*="Mở" i][aria-label*="điều hướng" i], [aria-label*="Expand" i]') ||
        [...document.querySelectorAll('button')].find((b) => /Hiện|Mở menu|Expand/i.test(b.getAttribute('aria-label') || ''));
      if (btn) btn.click();
    }
  });
  await page.waitForTimeout(400);
  // xác nhận
  const ok = await page.evaluate(() => {
    const aside = document.querySelector('aside');
    return !!(aside && aside.getBoundingClientRect().width >= 180 && /Trang chủ/.test(aside.innerText || ''));
  });
  if (!ok) {
    await page.getByRole('button', { name: /Hiện thanh|Mở.*điều hướng|Expand/i }).click({ force: true }).catch(() => {});
    await page.waitForTimeout(400);
  }
}

/** Blur mờ — chỉ data. */
async function applySoftBlur(page) {
  await page.evaluate(() => {
    // gỡ blur cũ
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
          'button, [role="button"], .ant-btn, a.ant-btn, .ant-input-affix-wrapper, .ant-input-search, .ant-select, .ant-picker, input, select, label, th, thead, .ant-table-thead'
        ) ||
        // cây phân quyền / tên chức năng — KHÔNG che
        el.closest(
          '.ant-tree, .ant-tree-list, [class*="permission" i], [class*="Permission" i], .ant-checkbox-wrapper, .ant-modal-title'
        )
      );
    };

    const soft = (el, px = 5) => {
      if (!el || el.dataset.qaBlur || isUi(el)) return;
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
    };

    // 1) Email trên header (kể cả trong button user) — đây là data
    document.querySelectorAll('header *, [class*="Header"] *').forEach((el) => {
      if (el.children?.length) return;
      const t = (el.textContent || '').trim();
      if (/@[a-z0-9.-]+\.[a-z]{2,}/i.test(t) && t.length < 80) {
        el.dataset.qaBlur = '1';
        el.style.filter = 'blur(6px)';
      }
    });

    // 2) Ô bảng: làm mờ text data, bỏ qua ô chỉ có nút
    document.querySelectorAll('tbody td, .ant-table-tbody .ant-table-cell').forEach((td) => {
      if (td.closest('thead')) return;
      const probe = td.cloneNode(true);
      probe.querySelectorAll('button, .ant-btn, [role="button"], a, svg, .anticon').forEach((n) => n.remove());
      if (!(probe.textContent || '').trim()) return; // chỉ nút hành động
      td.querySelectorAll('*').forEach((ch) => {
        if (ch.closest('button, .ant-btn, [role="button"], a.ant-btn')) return;
        if (ch.children?.length) return;
        if ((ch.textContent || '').trim()) soft(ch, 5);
      });
    });

    // 3) Số liệu KPI (chỉ số)
    document.querySelectorAll('main *').forEach((el) => {
      if (el.children?.length) return;
      if (isUi(el)) return;
      const t = (el.textContent || '').trim();
      if (/^[\d.,]+%?h?$/i.test(t) || /^\+\d+%/.test(t)) soft(el, 6);
    });

    // 4) Tiêu đề item trong list/card (cuộc họp, bóc băng, task board cards…)
    document
      .querySelectorAll(
        'main [class*="card" i] *, main [class*="Card"] *, main [class*="ListItem"] *, main .ant-list-item *, main li *'
      )
      .forEach((el) => {
        if (isUi(el) || el.children?.length) return;
        const t = (el.textContent || '').trim();
        if (!t) return;
        // giữ badge trạng thái ngắn
        if (/^(ĐÃ TẠO|HOÀN THÀNH|KHÔNG HOẠT ĐỘNG|Ready|Draft|THẤT BẠI|ĐANG XỬ LÝ|CHỜ)$/i.test(t)) return;
        if (t.length >= 2) soft(el, 5);
      });

    // 5) Transcript / đoạn hội thoại / chat trợ lý / tóm tắt nội dung
    document
      .querySelectorAll(
        '[class*="transcript" i], [class*="segment" i], [class*="message" i], [class*="chat" i], [class*="assistant" i] p, [class*="summary" i] p, [class*="summary" i] li'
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

    // 6) Collapse agenda KB titles (data)
    document.querySelectorAll('.ant-collapse-header').forEach((el) => {
      if (isUi(el)) return;
      el.querySelectorAll('*').forEach((ch) => {
        if (ch.children?.length) return;
        const t = (ch.textContent || '').trim();
        if (t && !/^\d+$/.test(t)) soft(ch, 5);
      });
    });

    // 7) Drawer thông tin cuộc họp — giá trị field
    document.querySelectorAll('.ant-drawer-body .ant-form-item-control, .ant-descriptions-item-content').forEach((el) => {
      soft(el, 5);
    });
    document
      .querySelectorAll('.ant-drawer-body input:not([type=checkbox]):not([type=radio]), .ant-drawer-body textarea')
      .forEach((el) => {
        if ((el.value || '').trim()) {
          el.dataset.qaBlur = '1';
          el.style.filter = 'blur(5px)';
        }
      });

    // 8) canvas waveform — mờ nhẹ
    document.querySelectorAll('main canvas, main audio').forEach((el) => soft(el, 4));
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
  await ensureSidebarOpen(page);
  await applySoftBlur(page);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(BLUR_DIR, file), fullPage: false });
  await clearBlur(page);
  console.log('SHOT', file, page.url());
}

async function login(page, cred) {
  await page.goto('https://mymeeting.vn/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(page, 800);
  await page.getByRole('button', { name: /Dùng thử ngay/i }).click();
  await page.waitForURL(/Account\/Login/i, { timeout: 30000 });
  await settle(page, 1000);
  // login: chỉ mờ đoạn mô tả dài bên trái, giữ label form
  await page.evaluate(() => {
    document.querySelectorAll('p').forEach((p) => {
      if ((p.innerText || '').length > 80) p.style.filter = 'blur(5px)';
    });
  });
  await page.screenshot({ path: path.join(BLUR_DIR, '01-login.png'), fullPage: false });
  await page.evaluate(() => document.querySelectorAll('p').forEach((p) => (p.style.filter = '')));

  await page.fill('#LoginInput_UserNameOrEmailAddress', cred.email);
  await page.fill('#LoginInput_Password', cred.pass);
  await page.getByRole('button', { name: /Đăng nhập/i }).click();
  await page.waitForURL(/mymeeting\.vn(?!:8443)/, { timeout: 90000 });
  await settle(page, 2500);
}

async function setBrandColor(page) {
  await page.goto('https://mymeeting.vn/settings', { waitUntil: 'domcontentloaded' });
  await settle(page, 1500);
  await ensureSidebarOpen(page);
  await page.getByRole('tab', { name: /Nhận diện thương hiệu/i }).click();
  await settle(page, 1500);

  // Ưu tiên nút "Đặt lại màu đỏ" (#b40006)
  const reset = page.getByRole('button', { name: /Đặt lại màu đỏ/i });
  if (await reset.count()) {
    await reset.click();
    await settle(page, 800);
  }

  // Điền ô Màu chính nếu còn lệch
  const colorBox = page.getByText(/^Màu chính$/i).locator('..').locator('input').first();
  if (await colorBox.count()) {
    await colorBox.fill(COLOR);
  } else {
    // tìm input chứa #hex gần label
    await page.evaluate((c) => {
      const labels = [...document.querySelectorAll('*')].filter((el) => (el.childNodes.length && el.childNodes[0].nodeType === 3 && /Màu chính/i.test(el.textContent || '') && (el.textContent || '').length < 40));
      for (const lab of labels) {
        const root = lab.closest('div') || lab.parentElement;
        const inp = root?.querySelector('input');
        if (inp) {
          inp.focus();
          inp.value = c;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      // fallback: mọi input text dạng #hex
      document.querySelectorAll('input[type="text"]').forEach((inp) => {
        if (/^#?[0-9a-fA-F]{6}$/.test((inp.value || '').trim()) || /màu|color/i.test(inp.getAttribute('aria-label') || '')) {
          inp.value = c;
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
    }, COLOR);
  }

  await page.getByRole('button', { name: /^Lưu cấu hình$/i }).click();
  await settle(page, 2000);

  const primary = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim()
  );
  console.log('PRIMARY after save:', primary);
  fs.writeFileSync(path.join(OUT, 'brand-color.txt'), primary + '\n');
  await shot(page, '15a-branding.png');
  return primary;
}

async function clickTab(page, name) {
  const tab = page.getByRole('tab', { name: new RegExp(name, 'i') });
  if (await tab.count()) {
    await tab.first().click();
    return true;
  }
  await page.getByText(new RegExp('^' + name + '$', 'i')).first().click({ force: true }).catch(() => {});
  return false;
}

async function main() {
  const cred = readAccount();
  const meta = { color: COLOR, status: {} };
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
    meta.status['01'] = 'ok';

    // === SET COLOR ===
    const saved = await setBrandColor(page);
    meta.savedPrimary = saved;

    // reload để theme áp dụng
    await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded' });
    await settle(page, 2000);
    await ensureSidebarOpen(page);
    await shot(page, '04-dashboard.png');
    meta.status['04'] = 'ok';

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
    await ensureSidebarOpen(page);

    await page.getByText(/Nội dung tóm tắt|Các quyết định/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 400);
    await shot(page, '07-summary.png');

    await page.getByText(/NGƯỜI PHÁT BIỂU|Người phát biểu/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 400);
    await shot(page, '08-speakers-detail.png');

    await page.getByText(/ĐOẠN 1/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 400);
    await shot(page, '09-transcript.png');
    await shot(page, '10-player.png');

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('button[aria-label="Tạo biên bản Word"]').click({ force: true }).catch(() => {});
    await settle(page, 1000);
    await shot(page, '11-minutes.png');
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: /Trợ lý ảo/i }).click({ force: true });
    await settle(page, 1000);
    await shot(page, '12-assistant.png');
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Thông tin cuộc họp' }).click({ force: true });
    await settle(page, 900);
    await shot(page, '24-meeting.png');
    await page.keyboard.press('Escape');

    await page.goto(TASK + '/meeting/review');
    await settle(page, 2000);
    await ensureSidebarOpen(page);
    await shot(page, '25-review.png');
    fs.copyFileSync(path.join(BLUR_DIR, '25-review.png'), path.join(BLUR_DIR, '17-kb.png'));

    await page.goto('https://mymeeting.vn/task-board');
    await settle(page, 1500);
    await shot(page, '05a-task-board.png');

    // settings tabs
    await page.goto('https://mymeeting.vn/settings');
    await settle(page, 1200);
    await ensureSidebarOpen(page);

    await clickTab(page, 'Quản lý Người nói');
    await settle(page, 800);
    await shot(page, '13-speakers-cfg.png');

    await clickTab(page, 'Quản lý Mẫu tóm tắt');
    await settle(page, 800);
    await shot(page, '14-templates.png');

    // branding đã chụp; biên bản
    await clickTab(page, 'Cấu hình biên bản');
    await settle(page, 800);
    await shot(page, '15b-bienban.png');
    fs.copyFileSync(path.join(BLUR_DIR, '15a-branding.png'), path.join(BLUR_DIR, '15-branding.png'));

    await clickTab(page, 'Loại cuộc họp');
    await settle(page, 800);
    await shot(page, '16-meeting-type.png');

    await clickTab(page, 'Client tích hợp');
    await settle(page, 800);
    await shot(page, '26-clients.png');

    await clickTab(page, 'Bảo trì');
    await settle(page, 800);
    await shot(page, '05b-maintenance.png');
    fs.copyFileSync(path.join(BLUR_DIR, '05b-maintenance.png'), path.join(BLUR_DIR, '05-ops.png'));
    fs.copyFileSync(path.join(BLUR_DIR, '05b-maintenance.png'), path.join(BLUR_DIR, '18-diarization.png'));

    await page.goto('https://mymeeting.vn/notifications');
    await settle(page, 1200);
    await shot(page, '19-notifications.png');

    await page.goto('https://mymeeting.vn/guide');
    await settle(page, 1500);
    await shot(page, '20-guide.png');

    // Admin VI — users: không che Filters/Search/Hành động
    await page.goto('https://mymeeting.vn:8443/Identity/Users?culture=vi&ui-culture=vi');
    await settle(page, 2200);
    await shot(page, '02-users.png');
    await page.getByRole('button', { name: /Tạo người dùng mới/i }).click({ force: true });
    await settle(page, 1000);
    await shot(page, '02b-user-form.png');
    await page.keyboard.press('Escape');

    await page.goto('https://mymeeting.vn:8443/Identity/Roles?culture=vi&ui-culture=vi');
    await settle(page, 1800);
    await shot(page, '03-roles.png');

    // 03b: mở Phân quyền — KHÔNG che tên chức năng
    await page.locator('table tbody tr').first().locator('button').first().click({ force: true }).catch(() => {});
    await settle(page, 500);
    await page.getByText(/Phân quyền|Permissions/i).first().click({ force: true });
    await settle(page, 1500);
    // chụp modal permissions KHÔNG blur (toàn bộ là tên chức năng)
    await ensureSidebarOpen(page).catch(() => {});
    await page.screenshot({ path: path.join(BLUR_DIR, '03b-permissions.png'), fullPage: false });
    console.log('SHOT 03b-permissions.png (no blur — chức năng)');
    meta.status['03b'] = 'no-blur-functions';
  } catch (e) {
    console.error(e);
    meta.error = String(e.stack || e);
    await page.screenshot({ path: path.join(OUT, 'final-fatal.png'), fullPage: true }).catch(() => {});
  } finally {
    fs.writeFileSync(path.join(OUT, 'final-meta.json'), JSON.stringify(meta, null, 2));
    await browser.close();
    console.log(JSON.stringify(meta, null, 2));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
