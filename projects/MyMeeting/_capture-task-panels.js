/**
 * Chụp các panel trên trang chi tiết task (UI gộp, không còn tab cũ).
 */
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

async function settle(page, ms = 1000) {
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
      !!(
        el?.closest?.(
          'aside, nav, [class*="sidebar" i], [role="navigation"], [role="tablist"], button, [role="button"], label'
        )
      );
    const blur = (el, px = 5) => {
      if (!el || el.dataset.qaBlur || keep(el)) return;
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
    };
    document.querySelectorAll('header *, [class*="toolbar" i] *').forEach((el) => {
      if (/@/.test(el.textContent || '') && (el.textContent || '').length < 80) blur(el, 7);
    });
    document.querySelectorAll('tbody td, .ant-table-cell, [class*="transcript" i], [class*="message" i], canvas, audio, textarea, [contenteditable="true"]').forEach((el) => blur(el, 5));
    document.querySelectorAll('main p, main li, main [class*="CardContent"], main [class*="segment" i], main [class*="speaker" i]').forEach((el) => {
      if ((el.innerText || '').length > 20) blur(el, 5);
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
  console.log('SHOT', file);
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

async function clickExact(page, name) {
  const btn = page.getByRole('button', { name: new RegExp('^' + name + '$', 'i') });
  if (await btn.count()) {
    await btn.first().click();
    return true;
  }
  const t = page.getByText(name, { exact: true });
  if (await t.count()) {
    await t.first().click();
    return true;
  }
  return false;
}

async function main() {
  const cred = readAccount();
  const status = {};
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' })).newPage();

  try {
    await login(page, cred);
    // task đã mở được trước đó
    await page.goto('https://mymeeting.vn/tasks/e845a402-1b2a-8658-1d24-3a246afbabcb', {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });
    await settle(page, 2500);

    // Dump cấu trúc panel
    const structure = await page.evaluate(() => {
      const headings = [...document.querySelectorAll('h1,h2,h3,h4,[class*="title" i], [role="tab"]')]
        .map((el) => (el.innerText || '').trim().replace(/\s+/g, ' '))
        .filter((t) => t && t.length < 80);
      const buttons = [...document.querySelectorAll('button')]
        .map((el) => (el.innerText || '').trim().replace(/\s+/g, ' '))
        .filter(Boolean);
      return { headings: [...new Set(headings)].slice(0, 80), buttons: [...new Set(buttons)].slice(0, 80), url: location.href };
    });
    fs.writeFileSync(path.join(OUT, 'task-structure.json'), JSON.stringify(structure, null, 2));
    console.log('HEADINGS', structure.headings.join(' | '));
    console.log('BUTTONS', structure.buttons.join(' | '));

    // 24 — thông tin / bố cục mặc định
    await clickExact(page, 'Thông tin');
    await settle(page, 800);
    await shot(page, '24-meeting.png');
    status['24'] = 'captured';

    // 07 — vùng tóm tắt: scroll tới nút Tạo lại tóm tắt / tiêu đề Tóm tắt
    const sum = page.getByText(/Tóm tắt|Summary/i).first();
    if (await sum.count()) {
      await sum.scrollIntoViewIfNeeded().catch(() => {});
      await settle(page, 500);
    }
    await shot(page, '07-summary.png');
    status['07'] = 'captured';

    // 08 — người nói / nhận dạng
    const sp = page.getByText(/Người nói|Speakers|Nhận dạng/i).first();
    if (await sp.count()) {
      await sp.scrollIntoViewIfNeeded().catch(() => {});
      await settle(page, 500);
      await shot(page, '08-speakers-detail.png');
      status['08'] = 'captured';
    } else {
      // thử Nhận dạng lại khu vực
      await page.getByText(/Nhận dạng lại/i).first().scrollIntoViewIfNeeded().catch(() => {});
      await shot(page, '08-speakers-detail.png');
      status['08'] = 'partial-best-effort';
    }

    // 09 — bản ghi / đoạn hội thoại
    const seg = page.getByText(/ĐOẠN|Bản ghi|hội thoại/i).first();
    if (await seg.count()) await seg.scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 500);
    await shot(page, '09-transcript.png');
    status['09'] = 'captured';

    // 10 — player: tìm audio/canvas gần transcript
    const player = page.locator('canvas, audio, [class*="wave" i], [class*="player" i]').first();
    if (await player.count()) {
      await player.scrollIntoViewIfNeeded().catch(() => {});
      await settle(page, 400);
      await shot(page, '10-player.png');
      status['10'] = 'captured';
    } else {
      fs.copyFileSync(path.join(BLUR, '09-transcript.png'), path.join(BLUR, '10-player.png'));
      status['10'] = 'partial-same-frame';
    }

    // 11 — biên bản: bấm Tạo biên bản Word (có thể mở dialog — chụp trước/sau)
    if (await clickExact(page, 'Tạo biên bản Word')) {
      await settle(page, 1500);
      await shot(page, '11-minutes.png');
      status['11'] = 'captured';
      await page.keyboard.press('Escape').catch(() => {});
    } else {
      await page.getByText(/biên bản/i).first().scrollIntoViewIfNeeded().catch(() => {});
      await shot(page, '11-minutes.png');
      status['11'] = 'partial';
    }

    // 12 — Trợ lý ảo
    if (await clickExact(page, 'Trợ lý ảo')) {
      await settle(page, 1500);
      await shot(page, '12-assistant.png');
      status['12'] = 'captured';
      await page.keyboard.press('Escape').catch(() => {});
    } else status['12'] = 'missing';

    // 25 — Nội dung KB / đồ thị
    if (await clickExact(page, 'Nội dung KB')) {
      await settle(page, 1500);
      await shot(page, '25-review.png');
      status['25'] = 'captured';
      // cũng dùng cho 17 nếu không có màn cấu hình KB riêng
      await shot(page, '17-kb.png');
      status['17'] = 'partial-task-kb-content';
    } else {
      status['25'] = 'missing';
      status['17'] = 'missing-no-tab';
    }

    // Bố cục nếu có
    await clickExact(page, 'Bố cục');
    await settle(page, 800);

    // ---- Sessions: lấy id từ DOM HTML ----
    await page.goto('https://mymeeting.vn/sessions', { waitUntil: 'domcontentloaded' });
    await settle(page, 2000);
    const sessInfo = await page.evaluate(() => {
      const html = document.body.innerHTML;
      const m = html.match(/\/sessions\/([0-9a-f-]{20,})/i);
      const rows = [...document.querySelectorAll('table tbody tr')].map((tr) => tr.innerText.slice(0, 120));
      return { m: m && m[1], rows: rows.slice(0, 5), buttons: [...document.querySelectorAll('button')].map((b) => b.innerText.trim()).filter(Boolean).slice(0, 30) };
    });
    fs.writeFileSync(path.join(OUT, 'sessions-probe.json'), JSON.stringify(sessInfo, null, 2));
    console.log('SESS', sessInfo);
    if (sessInfo.m) {
      await page.goto('https://mymeeting.vn/sessions/' + sessInfo.m, { waitUntil: 'domcontentloaded' });
      await settle(page, 2000);
      await shot(page, '23-live.png');
      status['23'] = 'captured';
    } else {
      // thử nút mắt
      const eye = page.locator('table tbody tr button, table tbody tr a').first();
      if (await eye.count()) {
        await eye.click();
        await settle(page, 2000);
        if (!/\/sessions\/?$/i.test(page.url())) {
          await shot(page, '23-live.png');
          status['23'] = 'captured';
        } else {
          await shot(page, '23-live.png');
          status['23'] = 'partial-list-only';
        }
      } else {
        await shot(page, '23-live.png');
        status['23'] = 'partial-list-only';
      }
    }

    // Users form: mở modal Create nếu có
    await page.goto('https://mymeeting.vn:8443/Identity/Users', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await settle(page, 2000);
    await shot(page, '02-users.png');
    // ABP thường có nút New user
    const nu = page.getByRole('button', { name: /New user|Create|Thêm/i });
    if (await nu.count()) {
      await nu.first().click();
      await settle(page, 1000);
      await shot(page, '02b-user-form.png');
    }
    status['02'] = 'captured';

    await page.goto('https://mymeeting.vn:8443/Identity/Roles', { waitUntil: 'domcontentloaded' });
    await settle(page, 2000);
    await shot(page, '03-roles.png');
    // thử Permissions trên role đầu
    const actions = page.locator('table tbody tr button, table tbody tr .dropdown').first();
    if (await actions.count()) {
      await actions.click().catch(() => {});
      await settle(page, 500);
      const perm = page.getByText(/Permission|Phân quyền/i).first();
      if (await perm.count()) {
        await perm.click();
        await settle(page, 1500);
        await shot(page, '03b-permissions.png');
      }
    }
    status['03'] = 'captured';
  } catch (e) {
    console.error(e);
    status.error = String(e.stack || e);
  } finally {
    fs.writeFileSync(path.join(OUT, 'panels-meta.json'), JSON.stringify(status, null, 2));
    await browser.close();
    console.log(JSON.stringify(status, null, 2));
  }
}

main();
