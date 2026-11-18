'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_VIDEO_EMAIL || 'admin.video.hd@lumina.local';
const PASSWORD = process.env.LUMINA_VIDEO_PASSWORD || 'VideoHd@2026';
const OUT = path.join(__dirname, '..', 'results', `_probe-v3-share-done-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

async function api(page, method, urlPath, data) {
  const opts = { headers: { 'Content-Type': 'application/json' } };
  if (data !== undefined) opts.data = data;
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), json };
}

(async () => {
  const b = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(BASE + '/login-next', { waitUntil: 'domcontentloaded' });
  await p.getByTestId('auth-email').fill(EMAIL);
  await p.getByTestId('auth-password').fill(PASSWORD);
  await Promise.all([
    p.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    p.getByTestId('auth-submit').click(),
  ]);
  await p.waitForTimeout(1200);

  // Discover team APIs
  for (const u of [
    '/api/v1/teams?page=1&page_size=100',
    '/api/v1/team?page=1&page_size=100',
    '/api/v1/user/teams',
    '/api/v1/me/teams',
    '/api/v1/tenants/teams',
  ]) {
    const r = await api(p, 'GET', u);
    console.log('TEAM_API', u, r.status, JSON.stringify(r.json).slice(0, 300));
  }

  // Capture network while opening /nhom
  const teamResponses = [];
  p.on('response', async (res) => {
    const u = res.url();
    if (/team/i.test(u) && u.includes('/api/')) {
      let body = null;
      try {
        body = await res.json();
      } catch {}
      teamResponses.push({ url: u, status: res.status(), body });
    }
  });
  await p.goto(BASE + '/nhom', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  fs.writeFileSync(path.join(OUT, 'team-network.json'), JSON.stringify(teamResponses, null, 2));
  console.log('TEAM_NET', teamResponses.map((x) => `${x.status} ${x.url}`));
  const nhomText = (await p.locator('body').innerText()).slice(0, 1500);
  fs.writeFileSync(path.join(OUT, 'nhom.txt'), nhomText);
  console.log('NHOM', nhomText.replace(/\n+/g, ' | ').slice(0, 800));

  // Share complete flow
  const chats = await api(p, 'GET', '/api/v1/chats?page=1&page_size=20');
  const list = chats.json?.data?.chats || [];
  const chatId = list[0]?.id;
  console.log('CHAT', chatId, list[0]?.name);
  await p.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1200);

  await p.getByRole('button', { name: /Chia sẻ liên kết hội thoại/i }).click();
  await p.getByText(/Chia sẻ hội thoại/i).first().waitFor({ state: 'visible', timeout: 8000 });
  await p.screenshot({ path: path.join(OUT, '01-share-private.png') });

  // Select public option
  const publicOpt = p.getByRole('button', { name: /Tạo liên kết công khai/i }).first();
  await publicOpt.click();
  await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(OUT, '02-share-public-selected.png') });
  console.log('AFTER_PUBLIC_SELECT', (await p.getByRole('dialog').innerText()).replace(/\n+/g, ' | ').slice(0, 900));

  // Capture API when creating share link
  const shareResPromise = p
    .waitForResponse((r) => /share|public|link/i.test(r.url()) && r.request().method() !== 'GET', { timeout: 15000 })
    .catch(() => null);
  await p.getByRole('button', { name: /Tạo liên kết chia sẻ/i }).click();
  const shareRes = await shareResPromise;
  if (shareRes) {
    let j = null;
    try {
      j = await shareRes.json();
    } catch {}
    console.log('SHARE_CREATE', shareRes.status(), shareRes.url(), JSON.stringify(j).slice(0, 500));
    fs.writeFileSync(path.join(OUT, 'share-create.json'), JSON.stringify({ status: shareRes.status(), url: shareRes.url(), json: j }, null, 2));
  } else {
    console.log('SHARE_CREATE no matching response');
  }
  await p.waitForTimeout(1200);
  await p.screenshot({ path: path.join(OUT, '03-share-created.png') });
  const after = await p.getByRole('dialog').innerText().catch(() => p.locator('body').innerText());
  fs.writeFileSync(path.join(OUT, 'share-created.txt'), after);
  console.log('CREATED_UI', String(after).replace(/\n+/g, ' | ').slice(0, 1200));

  const ctrls = await p.evaluate(() =>
    [...document.querySelectorAll('button,input,a')]
      .filter((e) => e.offsetParent || e.getClientRects().length)
      .map((e) => ({
        tag: e.tagName,
        text: ((e.getAttribute('aria-label') || '') + ' ' + (e.innerText || '') + ' ' + (e.value || '')).trim().slice(0, 100),
      }))
      .filter((x) => /sao chép|copy|liên kết|đóng|thu hồi|xóa|hủy|http|riêng tư|công khai/i.test(x.text))
      .slice(0, 40),
  );
  console.log('CREATED_CTRLS', ctrls);
  fs.writeFileSync(path.join(OUT, 'share-created-controls.json'), JSON.stringify(ctrls, null, 2));

  // Try copy
  const copy = p.getByRole('button', { name: /Sao chép|Copy/i }).first();
  if (await copy.isVisible().catch(() => false)) {
    await copy.click();
    await p.waitForTimeout(500);
    console.log('COPIED');
  }

  // Switch back to private / revoke if present
  const revoke = p.getByRole('button', { name: /Thu hồi|Xóa liên kết|Giữ riêng tư|Ngừng chia sẻ/i }).first();
  if (await revoke.isVisible().catch(() => false)) {
    console.log('REVOKE_BTN', await revoke.innerText());
    await revoke.click().catch(() => null);
    await p.waitForTimeout(800);
    await p.screenshot({ path: path.join(OUT, '04-share-revoked.png') });
  }

  console.log('OUT', OUT);
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
