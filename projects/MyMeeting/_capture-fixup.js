/**
 * Bổ sung: chi tiết task (07-12,24,25), users/roles thật, phiên live, blur email header mạnh hơn.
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

function readAccount() {
  const t = fs.readFileSync(path.join(BASE, 'account.md'), 'utf8');
  const email = (t.match(/`user_QC`\s*\|\s*`([^`]+)`/) || [])[1];
  const pass = (t.match(/\*\*Mật khẩu:\*\*\s*`([^`]+)`/) || t.match(/Mật khẩu:\s*`([^`]+)`/) || [])[1];
  return { email, pass };
}

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function settle(page, ms = 1000) {
  await page.waitForTimeout(ms);
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
}

async function clickAny(page, names) {
  for (const n of names) {
    const re = new RegExp(escapeRe(n), 'i');
    for (const loc of [
      page.getByRole('tab', { name: re }),
      page.getByRole('button', { name: re }),
      page.getByRole('link', { name: re }),
      page.getByText(n, { exact: true }),
      page.getByText(re),
    ]) {
      const el = loc.first();
      if (!(await el.count().catch(() => 0))) continue;
      try {
        await el.click({ timeout: 4000 });
        return n;
      } catch (_) {}
    }
  }
  return null;
}

async function applyBlur(page) {
  await page.evaluate(() => {
    document.querySelectorAll('[data-qa-blur]').forEach((el) => {
      el.style.filter = '';
      delete el.dataset.qaBlur;
    });
    const keep = (el) => {
      if (!el?.closest) return false;
      if (el.closest('aside, nav, [class*="sidebar" i], [role="navigation"], [role="tablist"]')) return true;
      if (el.closest('button, [role="button"], .ant-btn, a.btn')) return true;
      if (el.tagName === 'LABEL' || el.closest('label')) return true;
      return false;
    };
    const blur = (el, px = 5) => {
      if (!el || el.dataset.qaBlur || keep(el)) return;
      el.dataset.qaBlur = '1';
      el.style.filter = `blur(${px}px)`;
    };

    // luôn che email / avatar user góc phải
    document.querySelectorAll('header *, [class*="toolbar" i] *, [class*="AppBar"] *').forEach((el) => {
      const t = (el.textContent || '').trim();
      if (/@/.test(t) && t.length < 80) blur(el, 7);
    });

    document.querySelectorAll('tbody td, .ant-table-cell, .ant-list-item').forEach((el) => {
      if (el.closest('thead')) return;
      blur(el, 5);
    });
    document
      .querySelectorAll(
        '[class*="CardContent"], [class*="card-body" i], [class*="transcript" i], [class*="message" i], canvas, audio, textarea'
      )
      .forEach((el) => blur(el, 5));

    document.querySelectorAll('main *').forEach((el) => {
      if (el.children?.length) return;
      const t = (el.textContent || '').trim();
      if (/^(\d{1,4}([.,]\d+)?)(%|h)?$/i.test(t)) blur(el, 6);
      if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(t)) blur(el, 7);
    });

    document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden])').forEach((el) => {
      if ((el.value || '').trim()) blur(el, 5);
    });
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
  await applyBlur(page);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(BLUR, file), fullPage: false });
  await clearBlur(page);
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
  await settle(page, 2500);
}

async function main() {
  const cred = readAccount();
  const status = {};
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);

  try {
    await login(page, cred);

    // ---- TASKS: mở bằng nút mắt / href ----
    await page.goto('https://mymeeting.vn/tasks', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await settle(page, 2000);

    // lọc hoàn thành nếu có
    await clickAny(page, ['Hoàn thành']);
    await settle(page, 1000);

    const opened = await page.evaluate(() => {
      // ưu tiên link chi tiết
      const links = [...document.querySelectorAll('a[href*="/tasks/"]')].filter((a) =>
        /\/tasks\/[0-9a-f-]{8,}/i.test(a.getAttribute('href') || '')
      );
      if (links[0]) {
        links[0].click();
        return links[0].href;
      }
      // nút mắt / visibility icon
      const btns = [...document.querySelectorAll('button, a, [role="button"]')];
      const eye = btns.find((b) => /visibility|visibility_outlined|eye|xem/i.test(b.innerHTML + b.className));
      if (eye) {
        eye.click();
        return 'eye-click';
      }
      // click hàng đầu
      const row = document.querySelector('table tbody tr');
      if (row) {
        row.click();
        return 'row-click';
      }
      return null;
    });
    console.log('Open task via', opened);
    await settle(page, 2500);
    console.log('Now at', page.url());

    // Nếu vẫn /tasks — thử lấy task id từ API trong localStorage / network
    if (/\/tasks\/?$/i.test(page.url())) {
      const href = await page.locator('table tbody tr a, table tbody tr button').first();
      if (await href.count()) {
        await href.click({ force: true }).catch(() => {});
        await settle(page, 2000);
      }
      // double-click row
      const row = page.locator('table tbody tr').first();
      if (await row.count()) {
        await row.dblclick().catch(() => {});
        await settle(page, 2000);
      }
    }

    // dump task page
    const taskProbe = await page.evaluate(() => ({
      url: location.href,
      tabs: [...document.querySelectorAll('[role="tab"], button, a')]
        .map((el) => (el.innerText || '').trim())
        .filter((t) => t && t.length < 40)
        .slice(0, 80),
    }));
    fs.writeFileSync(path.join(OUT, 'nav-task-try.json'), JSON.stringify(taskProbe, null, 2));
    console.log('Task probe', taskProbe.url, taskProbe.tabs.slice(0, 40));

    if (!/\/tasks\/?$/i.test(page.url()) && /task/i.test(page.url())) {
      await shot(page, '24-meeting.png');
      status['24'] = 'captured';

      const tabs = [
        ['07', '07-summary.png', ['Tóm tắt', 'Summary']],
        ['08', '08-speakers-detail.png', ['Người nói', 'Speakers']],
        ['09', '09-transcript.png', ['Bản ghi', 'Hội thoại', 'Transcript']],
        ['11', '11-minutes.png', ['Biên bản', 'Minutes']],
        ['12', '12-assistant.png', ['Trợ lý ảo', 'Trợ lý', 'Assistant']],
        ['25', '25-review.png', ['Rà soát', 'Ý kiến', 'Kết luận', 'Đồ thị', 'Graph']],
      ];
      for (const [id, file, names] of tabs) {
        const hit = await clickAny(page, names);
        await settle(page, 1200);
        if (hit) {
          await shot(page, file);
          status[id] = 'captured';
        } else status[id] = 'missing-tab:' + names[0];
      }
      // player
      if (await page.locator('canvas, audio, [class*="wave" i]').count()) {
        await shot(page, '10-player.png');
        status['10'] = 'captured';
      } else if (status['09'] === 'captured') {
        fs.copyFileSync(path.join(BLUR, '09-transcript.png'), path.join(BLUR, '10-player.png'));
        status['10'] = 'partial-with-09';
      } else status['10'] = 'missing';
    } else {
      // fallback: gọi API list tasks lấy id
      const ids = await page.evaluate(async () => {
        try {
          const keys = Object.keys(localStorage);
          const oidc = keys.find((k) => k.startsWith('oidc.user'));
          const token = oidc ? JSON.parse(localStorage.getItem(oidc)).access_token : null;
          const res = await fetch('https://mymeeting.vn:8443/api/app/stt-audio-processing-submission?MaxResultCount=10', {
            headers: token ? { Authorization: 'Bearer ' + token } : {},
          });
          const j = await res.json();
          return (j.items || j.Items || []).map((x) => x.id || x.Id).filter(Boolean);
        } catch (e) {
          return { err: String(e) };
        }
      });
      console.log('API task ids', ids);
      const list = Array.isArray(ids) ? ids : [];
      if (list[0]) {
        await page.goto('https://mymeeting.vn/tasks/' + list[0], { waitUntil: 'domcontentloaded', timeout: 60000 });
        await settle(page, 2500);
        console.log('Goto task', page.url());
        fs.writeFileSync(
          path.join(OUT, 'nav-task-api.json'),
          JSON.stringify(
            await page.evaluate(() => ({
              url: location.href,
              text: document.body.innerText.slice(0, 1500),
              tabs: [...document.querySelectorAll('[role="tab"], button')]
                .map((el) => (el.innerText || '').trim())
                .filter(Boolean)
                .slice(0, 60),
            })),
            null,
            2
          )
        );
        await shot(page, '24-meeting.png');
        status['24'] = 'captured-via-api';

        for (const [id, file, names] of [
          ['07', '07-summary.png', ['Tóm tắt', 'Summary']],
          ['08', '08-speakers-detail.png', ['Người nói', 'Speakers']],
          ['09', '09-transcript.png', ['Bản ghi', 'Hội thoại', 'Transcript']],
          ['11', '11-minutes.png', ['Biên bản', 'Minutes']],
          ['12', '12-assistant.png', ['Trợ lý ảo', 'Trợ lý']],
          ['25', '25-review.png', ['Rà soát', 'Ý kiến', 'Kết luận', 'Đồ thị', 'Graph']],
        ]) {
          const hit = await clickAny(page, names);
          await settle(page, 1200);
          if (hit) {
            await shot(page, file);
            status[id] = 'captured';
          } else {
            // thử click text trong page content tabs area
            const alt = await page.locator(`text=${names[0]}`).first();
            if (await alt.count()) {
              await alt.click().catch(() => {});
              await settle(page, 1000);
              await shot(page, file);
              status[id] = 'captured-text';
            } else status[id] = 'missing-tab';
          }
        }
        if (await page.locator('canvas, audio, [class*="wave" i]').count()) {
          await shot(page, '10-player.png');
          status['10'] = 'captured';
        } else if (fs.existsSync(path.join(BLUR, '09-transcript.png'))) {
          fs.copyFileSync(path.join(BLUR, '09-transcript.png'), path.join(BLUR, '10-player.png'));
          status['10'] = 'partial-with-09';
        }
      } else {
        status.taskDetail = 'no-task-id';
      }
    }

    // ---- SESSIONS live ----
    await page.goto('https://mymeeting.vn/sessions', { waitUntil: 'domcontentloaded' });
    await settle(page, 1500);
    const sess = await page.evaluate(() => {
      const a = [...document.querySelectorAll('a[href*="/sessions/"]')].find((x) =>
        /\/sessions\/[^/]+/.test(x.getAttribute('href') || '')
      );
      if (a) {
        a.click();
        return a.href;
      }
      const row = document.querySelector('table tbody tr');
      if (row) {
        row.click();
        return 'row';
      }
      return null;
    });
    await settle(page, 2000);
    console.log('Session open', sess, page.url());
    if (!/\/sessions\/?$/i.test(page.url())) {
      await shot(page, '23-live.png');
      status['23'] = 'captured';
    } else {
      // API
      const sid = await page.evaluate(async () => {
        try {
          const keys = Object.keys(localStorage);
          const oidc = keys.find((k) => k.startsWith('oidc.user'));
          const token = oidc ? JSON.parse(localStorage.getItem(oidc)).access_token : null;
          const res = await fetch('https://mymeeting.vn:8443/api/app/meeting-session?MaxResultCount=5', {
            headers: token ? { Authorization: 'Bearer ' + token } : {},
          });
          const j = await res.json();
          const items = j.items || j.Items || [];
          return (items[0] && (items[0].id || items[0].Id)) || null;
        } catch (e) {
          return null;
        }
      });
      console.log('session id', sid);
      if (sid) {
        await page.goto('https://mymeeting.vn/sessions/' + sid, { waitUntil: 'domcontentloaded' });
        await settle(page, 2000);
        await shot(page, '23-live.png');
        status['23'] = 'captured-api';
      } else status['23'] = 'missing';
    }

    // ---- USERS / ROLES trên admin 8443 (đã login OIDC cookie?) ----
    // Dùng token SPA gọi UI ABP
    await page.goto('https://mymeeting.vn:8443/Identity/Users', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await settle(page, 2500);
    console.log('Users page', page.url());
    await page.screenshot({ path: path.join(OUT, 'probe-users.png'), fullPage: false });
    const usersText = await page.locator('body').innerText().catch(() => '');
    if (/Login|Sign in|Đăng nhập/i.test(usersText) && !/New user|Create|User name|Email/i.test(usersText)) {
      // cần login admin portal riêng?
      status['02'] = 'needs-admin-login';
      fs.writeFileSync(path.join(OUT, 'users-body.txt'), usersText.slice(0, 2000));
    } else {
      await shot(page, '02-users.png');
      await clickAny(page, ['New user', 'Create', '+', 'Thêm mới', 'Add new']);
      await settle(page, 1000);
      await shot(page, '02b-user-form.png');
      status['02'] = 'captured';
    }

    await page.goto('https://mymeeting.vn:8443/Identity/Roles', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await settle(page, 2000);
    await shot(page, '03-roles.png');
    status['03'] = 'captured';

    // Permissions matrix nếu có
    await clickAny(page, ['Permissions', 'Phân quyền', 'Actions']);
    await settle(page, 1000);

    // ---- 17 KB: xác nhận không có ----
    await page.goto('https://mymeeting.vn/settings', { waitUntil: 'domcontentloaded' });
    await settle(page, 1500);
    const settingsTabs = await page.evaluate(() =>
      [...document.querySelectorAll('[role="tab"], button, a')]
        .map((el) => (el.innerText || '').trim())
        .filter((t) => t && t.length < 50)
    );
    fs.writeFileSync(path.join(OUT, 'settings-tabs.json'), JSON.stringify([...new Set(settingsTabs)], null, 2));
    const hasKb = settingsTabs.some((t) => /tri thức|knowledge|KB/i.test(t));
    status['17'] = hasKb ? 'found' : 'missing-no-tab';
    if (hasKb) {
      await clickAny(page, ['Cơ sở tri thức', 'Knowledge', 'KB']);
      await settle(page, 1000);
      await shot(page, '17-kb.png');
      status['17'] = 'captured';
    }

    // Diarization — settings tabs list earlier didn't include it; verify 18
    const hasDia = settingsTabs.some((t) => /phân tách|diarization/i.test(t));
    status['18-check'] = hasDia ? 'tab-exists' : 'no-tab-in-list';

    // Re-blur email trên các ảnh chính đã có bằng cách re-shot vài màn quan trọng
    await page.goto('https://mymeeting.vn/dashboard', { waitUntil: 'domcontentloaded' });
    await settle(page, 1500);
    await shot(page, '04-dashboard.png');

    await page.goto('https://mymeeting.vn/tasks', { waitUntil: 'domcontentloaded' });
    await settle(page, 1500);
    await shot(page, '06-tasks.png');
  } catch (e) {
    console.error('FATAL', e);
    status.error = String(e.stack || e);
    await page.screenshot({ path: path.join(OUT, 'fixup-fatal.png'), fullPage: true }).catch(() => {});
  } finally {
    fs.writeFileSync(path.join(OUT, 'fixup-meta.json'), JSON.stringify(status, null, 2));
    await browser.close();
    console.log('FIXUP', JSON.stringify(status, null, 2));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
