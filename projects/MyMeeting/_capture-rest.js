const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = __dirname;
const BLUR = path.join(BASE, '_shots', 'blur');
const RAW = path.join(BASE, '_shots', 'raw');
const OUT = path.join(BASE, '_shots');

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

async function applyBlur(page) {
  await page.evaluate(() => {
    document.querySelectorAll('[data-qa-blur]').forEach((el) => {
      el.style.filter = '';
      delete el.dataset.qaBlur;
    });
    const keep = (el) =>
      !!(el?.closest?.('aside, nav, [class*="sidebar" i], [role="navigation"], button, [role="button"], label'));
    const blur = (el, px = 5) => {
      if (!el || el.dataset.qaBlur || keep(el)) return;
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
    };
    document.querySelectorAll('header *').forEach((el) => {
      if (/@/.test(el.textContent || '') && (el.textContent || '').length < 80) blur(el, 7);
    });
    document
      .querySelectorAll(
        'tbody td, .ant-table-cell, [class*="transcript" i], [class*="message" i], canvas, audio, textarea, main p, main li, [class*="segment" i]'
      )
      .forEach((el) => {
        if ((el.innerText || '').length > 8) blur(el, 5);
      });
    document.querySelectorAll('main *').forEach((el) => {
      if (el.children?.length) return;
      const t = (el.textContent || '').trim();
      if (/@/.test(t) || /^(\d{1,4}([.,]\d+)?)(%|h)?$/i.test(t)) blur(el, 6);
    });
  });
}

async function shot(page, file) {
  await applyBlur(page);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(BLUR, file), fullPage: false });
  await page.evaluate(() =>
    document.querySelectorAll('[data-qa-blur]').forEach((el) => {
      el.style.filter = '';
      delete el.dataset.qaBlur;
    })
  );
  await page.screenshot({ path: path.join(RAW, file), fullPage: false });
  console.log('SHOT', file, page.url());
}

async function login(page, cred) {
  await page.goto('https://mymeeting.vn/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(page, 800);
  await page.getByRole('button', { name: /Dùng thử ngay/i }).click();
  await page.waitForURL(/Account\/Login/i, { timeout: 30000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress', cred.email);
  await page.fill('#LoginInput_Password', cred.pass);
  await page.getByRole('button', { name: /Đăng nhập/i }).click();
  await page.waitForURL(/mymeeting\.vn(?!:8443)/, { timeout: 90000 });
  await settle(page, 2000);
}

async function closeOverlays(page) {
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
  // đóng drawer ant nếu còn
  await page.locator('.ant-drawer-close, .ant-modal-close').first().click({ timeout: 1000 }).catch(() => {});
  await page.waitForTimeout(300);
}

async function main() {
  const cred = readAccount();
  const status = {};
  const browser = await chromium.launch({ headless: true });
  const page = await (
    await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })
  ).newPage();

  try {
    await login(page, cred);
    await page.goto('https://mymeeting.vn/tasks/e845a402-1b2a-8658-1d24-3a246afbabcb', {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await settle(page, 2500);
    await closeOverlays(page);

    // 11 biên bản — force click
    await page.locator('button[aria-label="Tạo biên bản Word"]').click({ force: true, timeout: 5000 }).catch(async () => {
      await page.getByRole('button', { name: /Tạo biên bản Word/i }).click({ force: true });
    });
    await settle(page, 2000);
    await shot(page, '11-minutes.png');
    status['11'] = 'captured';
    await closeOverlays(page);

    // 12 trợ lý ảo
    await page.getByRole('button', { name: /Trợ lý ảo/i }).click({ force: true });
    await settle(page, 2000);
    await shot(page, '12-assistant.png');
    status['12'] = 'captured';
    await closeOverlays(page);

    // 25 / 17 Nội dung KB
    await page.getByRole('button', { name: /Nội dung KB/i }).click({ force: true });
    await settle(page, 2000);
    await shot(page, '25-review.png');
    status['25'] = 'captured';
    await shot(page, '17-kb.png');
    status['17'] = 'partial-from-task-kb';
    await closeOverlays(page);

    // Scroll speakers again for clean 08
    await page.getByText(/NGƯỜI PHÁT BIỂU/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 500);
    await shot(page, '08-speakers-detail.png');
    status['08'] = 'captured';

    // Summary area
    await page.getByText(/Nội dung tóm tắt|Tạo lại tóm tắt/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 500);
    await shot(page, '07-summary.png');
    status['07'] = 'captured';

    // Transcript + player
    await page.getByText(/ĐOẠN 1/i).first().scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 500);
    await shot(page, '09-transcript.png');
    status['09'] = 'captured';
    const player = page.locator('canvas, audio, [class*="wave" i]').first();
    if (await player.count()) {
      await player.scrollIntoViewIfNeeded().catch(() => {});
      await shot(page, '10-player.png');
      status['10'] = 'captured';
    } else {
      fs.copyFileSync(path.join(BLUR, '09-transcript.png'), path.join(BLUR, '10-player.png'));
      status['10'] = 'partial';
    }

    // 24 thông tin drawer
    await closeOverlays(page);
    await page.getByRole('button', { name: /^Thông tin$/i }).click({ force: true });
    await settle(page, 1200);
    await shot(page, '24-meeting.png');
    status['24'] = 'captured';
    await closeOverlays(page);

    // Sessions — click eye with force
    await page.goto('https://mymeeting.vn/sessions', { waitUntil: 'domcontentloaded' });
    await settle(page, 2000);
    // tìm nút trong hàng
    const eyeBtn = page.locator('table tbody tr').first().locator('button, a').last();
    if (await eyeBtn.count()) {
      await eyeBtn.click({ force: true });
      await settle(page, 2500);
    }
    console.log('session url', page.url());
    // nếu SPA route không đổi, thử parse từ network
    if (/\/sessions\/?$/i.test(page.url())) {
      // lấy từ ant table data
      const id = await page.evaluate(() => {
        const anchors = [...document.querySelectorAll('a')].map((a) => a.getAttribute('href') || '');
        const hit = anchors.find((h) => /sessions\/[0-9a-f-]+/i.test(h));
        if (hit) return hit;
        // data-row-key
        const tr = document.querySelector('table tbody tr');
        return tr?.getAttribute('data-row-key') || null;
      });
      console.log('session id candidate', id);
      if (id && /sessions\//.test(id)) {
        await page.goto('https://mymeeting.vn' + (id.startsWith('http') ? new URL(id).pathname : id), {
          waitUntil: 'domcontentloaded',
        });
        await settle(page, 2000);
      } else if (id && /^[0-9a-f-]{20,}$/i.test(id)) {
        await page.goto('https://mymeeting.vn/sessions/' + id, { waitUntil: 'domcontentloaded' });
        await settle(page, 2000);
      }
    }
    await shot(page, '23-live.png');
    status['23'] = /\/sessions\/.+/.test(page.url()) ? 'captured' : 'partial-list';

    // 05 ensure ops image
    if (!fs.existsSync(path.join(BLUR, '05-ops.png')) && fs.existsSync(path.join(BLUR, '05b-maintenance.png'))) {
      fs.copyFileSync(path.join(BLUR, '05b-maintenance.png'), path.join(BLUR, '05-ops.png'));
    }

    // 18: settings không có tab — đánh dấu; nếu ảnh 18 trùng maintenance thì ghi chú
    await page.goto('https://mymeeting.vn/settings', { waitUntil: 'domcontentloaded' });
    await settle(page, 1500);
    const tabs = await page.evaluate(() =>
      [...document.querySelectorAll('[role="tab"], .ant-tabs-tab')].map((el) => el.innerText.trim())
    );
    console.log('settings tabs', tabs);
    status['18'] = tabs.some((t) => /phân tách|diarization/i.test(t)) ? 'has-tab' : 'missing-no-ui';
    status['17-cfg'] = tabs.some((t) => /tri thức|knowledge|KB/i.test(t)) ? 'has-tab' : 'missing-no-ui';
  } catch (e) {
    console.error(e);
    status.error = String(e.stack || e);
  } finally {
    fs.writeFileSync(path.join(OUT, 'rest-meta.json'), JSON.stringify(status, null, 2));
    await browser.close();
    console.log(JSON.stringify(status, null, 2));
  }
}

main();
