'use strict';
/**
 * Mở EverAI headed — nếu đã đăng nhập thì lưu storage state.
 * Nếu chưa, chờ bạn đăng nhập trên cửa sổ vừa mở (tối đa 3 phút).
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const STATE = path.join(__dirname, 'everai-auth.json');
const PROFILE = path.join(__dirname, 'everai-profile');

async function isLoggedIn(page) {
  const url = page.url();
  if (/\/login/i.test(url)) return false;
  const txt = await page.locator('body').innerText().catch(() => '');
  // đã login thường thấy Đăng xuất / tài khoản / credits, không còn nút Đăng nhập nổi bật ở khu vực user
  const hasLogout = /Đăng xuất|Log out|Tài khoản|Credits|số dư/i.test(txt);
  const loginCount = await page.getByRole('link', { name: /^Đăng nhập$/i }).count();
  // thử create-request ngắn
  return hasLogout || loginCount === 0;
}

async function canCreate(page) {
  const csrf = await page.locator('input[name=csrfmiddlewaretoken]').inputValue().catch(() => '');
  const res = await page.request.post('https://www.everai.vn/text-to-speech/create-request', {
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': csrf,
      'X-Requested-With': 'XMLHttpRequest',
      Referer: 'https://www.everai.vn/text-to-speech',
      Origin: 'https://www.everai.vn',
    },
    data: {
      input_text: 'Xin chào.',
      audio_type: 'mp3',
      speed: '1.0',
      pitch: '1.0',
      volume: '100',
      bitrate: '128 kbps',
      speaker_id: 'vi_female_thuytrang_mb',
    },
  });
  const raw = await res.text();
  let j = null;
  try {
    j = JSON.parse(raw);
  } catch {}
  console.log('CREATE_PROBE', res.status(), raw.slice(0, 300));
  return { ok: j && j.status === 1 && j.result && j.result.request_id, json: j, raw };
}

(async () => {
  fs.mkdirSync(PROFILE, { recursive: true });
  const context = await chromium.launchPersistentContext(PROFILE, {
    headless: false,
    channel: 'chrome',
    ignoreHTTPSErrors: true,
    viewport: { width: 1280, height: 900 },
    args: ['--disable-blink-features=AutomationControlled'],
  }).catch(async (e) => {
    console.log('chrome channel fail, fallback chromium', e.message);
    return chromium.launchPersistentContext(PROFILE, {
      headless: false,
      ignoreHTTPSErrors: true,
      viewport: { width: 1280, height: 900 },
    });
  });

  const page = context.pages()[0] || (await context.newPage());
  await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(2000);

  console.log('URL', page.url());
  console.log('Vui lòng đăng nhập EverAI trên cửa sổ vừa mở nếu chưa đăng nhập...');

  const deadline = Date.now() + 3 * 60 * 1000;
  let ready = false;
  while (Date.now() < deadline) {
    // nếu bị redirect login, chờ user
    if (/\/login/i.test(page.url())) {
      console.log('Đang ở trang login — chờ bạn đăng nhập...');
      await page.waitForTimeout(3000);
      continue;
    }
    if (!/text-to-speech/i.test(page.url())) {
      await page.goto('https://www.everai.vn/text-to-speech', { waitUntil: 'domcontentloaded' }).catch(() => null);
      await page.waitForTimeout(1500);
    }
    const probe = await canCreate(page);
    if (probe.ok) {
      ready = true;
      console.log('READY request_id', probe.json.result.request_id);
      break;
    }
    if (probe.json && probe.json.error_code === 429) {
      console.log('Vẫn bị giới hạn / chưa login đủ — tiếp tục chờ...');
    }
    await page.waitForTimeout(4000);
  }

  if (!ready) {
    console.log('FAIL chưa lấy được phiên EverAI trong 3 phút');
    await context.close();
    process.exit(2);
  }

  await context.storageState({ path: STATE });
  console.log('SAVED', STATE);
  await context.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
