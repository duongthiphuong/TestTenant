'use strict';
/**
 * Probe sâu: Phạm vi Nhóm (modal tạo trợ lý) + Chia sẻ hội thoại (full UI + controls).
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_VIDEO_EMAIL || 'admin.video.hd@lumina.local';
const PASSWORD = process.env.LUMINA_VIDEO_PASSWORD || 'VideoHd@2026';
const OUT = path.join(__dirname, '..', 'results', `_probe-v3-deep-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

async function api(page, method, urlPath, data) {
  const opts = { headers: { 'Content-Type': 'application/json' } };
  if (data !== undefined) opts.data = data;
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), json, ok: res.ok() };
}

function dumpControls(root) {
  return root.evaluate((el) => {
    const pick = (e) => {
      const tag = e.tagName.toLowerCase();
      const role = e.getAttribute('role') || '';
      const type = e.getAttribute('type') || '';
      const label =
        e.getAttribute('aria-label') ||
        e.getAttribute('title') ||
        e.getAttribute('placeholder') ||
        (e.innerText || '').trim().slice(0, 120);
      return { tag, role, type, label: label.replace(/\s+/g, ' ').slice(0, 120) };
    };
    return [...el.querySelectorAll('button,a,input,textarea,select,[role=button],[role=checkbox],[role=switch],[role=combobox],[role=option],[role=menuitem]')]
      .filter((e) => !!e.offsetParent || e.getClientRects().length)
      .map(pick)
      .slice(0, 80);
  });
}

(async () => {
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded' });
  await page.getByTestId('auth-email').fill(EMAIL);
  await page.getByTestId('auth-password').fill(PASSWORD);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(1200);

  const teams = await api(page, 'GET', '/api/v1/teams?page=1&page_size=100');
  const teamList = Array.isArray(teams.json?.data) ? teams.json.data : teams.json?.data?.teams || [];
  console.log(
    'TEAMS',
    teamList.map((t) => ({ id: t.id, name: t.name, members: t.member_count || t.members?.length })),
  );
  fs.writeFileSync(path.join(OUT, 'teams.json'), JSON.stringify(teamList, null, 2));

  // --- Modal tạo trợ lý: Phạm vi Nhóm ---
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const close = page.getByRole('button', { name: /^Đóng$/i }).first();
  if (await close.isVisible().catch(() => false)) await close.click().catch(() => null);

  await page.getByRole('button', { name: /Tạo trợ lý AI/i }).first().click();
  const dlg = page.getByRole('dialog');
  await dlg.waitFor({ state: 'visible' });
  await dlg.getByText(/^Nhóm$/).first().click();
  await page.waitForTimeout(800);
  const modalText = await dlg.innerText();
  fs.writeFileSync(path.join(OUT, 'modal-group.txt'), modalText);
  const modalCtrls = await dumpControls(dlg);
  fs.writeFileSync(path.join(OUT, 'modal-group-controls.json'), JSON.stringify(modalCtrls, null, 2));
  await page.screenshot({ path: path.join(OUT, '01-modal-group.png') });
  console.log('MODAL_GROUP_TEXT', modalText.replace(/\n+/g, ' | ').slice(0, 1200));
  console.log('MODAL_CONTROLS', modalCtrls);

  // try open Chọn nhóm dropdown
  const pickLabel = dlg.getByText(/Chọn nhóm/i).first();
  if (await pickLabel.isVisible().catch(() => false)) {
    await pickLabel.click().catch(() => null);
    await page.waitForTimeout(500);
  }
  const combo = dlg.locator('[role=combobox], select, button').filter({ hasText: /Chọn|nhóm|Nhóm/i }).first();
  if (await combo.count()) {
    await combo.click({ force: true }).catch(() => null);
    await page.waitForTimeout(600);
  }
  // click any select-like near Chọn nhóm
  const near = dlg.locator('div,button').filter({ hasText: /Chọn nhóm|Chọn/i }).last();
  if (await near.count()) await near.click({ force: true }).catch(() => null);
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, '02-chon-nhom-open.png') });
  const afterPick = await dlg.innerText();
  fs.writeFileSync(path.join(OUT, 'modal-group-after-pick.txt'), afterPick);
  const bodyOpts = await page.evaluate(() =>
    [...document.querySelectorAll('[role=option], [role=menuitem], li, .ant-select-item')]
      .map((e) => (e.innerText || '').trim())
      .filter(Boolean)
      .slice(0, 40),
  );
  console.log('GROUP_OPTIONS', bodyOpts);
  fs.writeFileSync(path.join(OUT, 'group-options.json'), JSON.stringify(bodyOpts, null, 2));

  // select first real team option if any
  const opt = page.getByRole('option').first().or(page.locator('.ant-select-item-option').first());
  if (await opt.count()) {
    const optText = await opt.innerText().catch(() => '');
    await opt.click().catch(() => null);
    await page.waitForTimeout(500);
    console.log('SELECTED_OPT', optText);
  }
  await page.screenshot({ path: path.join(OUT, '03-after-select-team.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // --- Share flow on existing chat ---
  const chats = await api(page, 'GET', '/api/v1/chats?page=1&page_size=50');
  const chatList = chats.json?.data?.chats || chats.json?.data || [];
  console.log(
    'CHATS',
    (Array.isArray(chatList) ? chatList : []).slice(0, 10).map((c) => ({ id: c.id, name: c.name })),
  );
  let chatId = (Array.isArray(chatList) ? chatList : [])[0]?.id;
  if (!chatId) {
    // create quick chat
    const cr = await api(page, 'POST', '/api/v1/chats', { name: 'Probe share V3', datasets: [] });
    chatId = cr.json?.data?.id || cr.json?.id;
    console.log('CREATED_CHAT', cr.status, chatId);
  }
  if (!chatId) throw new Error('No chat to probe share');

  await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, '04-chat.png') });

  // list share-related buttons
  const shareBtns = await page.evaluate(() =>
    [...document.querySelectorAll('button,a,[role=button]')]
      .map((e) => ({
        aria: e.getAttribute('aria-label') || '',
        title: e.getAttribute('title') || '',
        text: (e.innerText || '').trim().slice(0, 80),
        visible: !!(e.offsetParent || e.getClientRects().length),
      }))
      .filter((x) => /chia sẻ|share|liên kết|công khai/i.test(`${x.aria} ${x.title} ${x.text}`)),
  );
  console.log('SHARE_BTNS', shareBtns);
  fs.writeFileSync(path.join(OUT, 'share-buttons.json'), JSON.stringify(shareBtns, null, 2));

  const share = page
    .getByRole('button', { name: /Chia sẻ liên kết hội thoại|Chia sẻ/i })
    .or(page.locator('[aria-label*="Chia sẻ" i]'))
    .first();
  await share.click({ force: true });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT, '05-share-open.png') });

  const shareDlg = page.getByRole('dialog').or(page.locator('[role=dialog], .modal, [class*=share]').first());
  let shareRoot = page.locator('body');
  if (await page.getByRole('dialog').count()) shareRoot = page.getByRole('dialog').last();
  const shareText = await shareRoot.innerText().catch(() => page.locator('body').innerText());
  fs.writeFileSync(path.join(OUT, 'share-ui.txt'), shareText);
  const shareCtrls = await dumpControls(shareRoot).catch(() => dumpControls(page.locator('body')));
  fs.writeFileSync(path.join(OUT, 'share-controls.json'), JSON.stringify(shareCtrls, null, 2));
  console.log('SHARE_UI', String(shareText).replace(/\n+/g, ' | ').slice(0, 1500));
  console.log('SHARE_CONTROLS', shareCtrls);

  // try toggle public / copy link / generate
  for (const label of [
    /Tạo liên kết|Tạo link|Bật|Công khai|Cho phép|Sao chép|Copy|Chia sẻ công khai/i,
  ]) {
    const b = page.getByRole('button', { name: label }).or(page.getByText(label)).first();
    if (await b.isVisible().catch(() => false)) {
      console.log('CLICK_SHARE_ACTION', await b.innerText().catch(() => label.toString()));
      await b.click().catch(() => null);
      await page.waitForTimeout(800);
    }
  }
  // switches
  const sw = page.getByRole('switch').first();
  if (await sw.count()) {
    await sw.click().catch(() => null);
    await page.waitForTimeout(800);
    console.log('CLICKED_SWITCH');
  }
  await page.screenshot({ path: path.join(OUT, '06-share-after-action.png') });
  const afterShare = await page.locator('body').innerText();
  fs.writeFileSync(path.join(OUT, 'share-after.txt'), afterShare);
  console.log('SHARE_AFTER', afterShare.replace(/\n+/g, ' | ').slice(0, 1200));

  // API probe share endpoints
  for (const pathTry of [
    `/api/v1/chats/${chatId}/share`,
    `/api/v1/chats/${chatId}/shared`,
    `/api/v1/chats/${chatId}/public`,
    `/api/v1/chat/${chatId}/share`,
  ]) {
    const g = await api(page, 'GET', pathTry);
    console.log('API_GET', pathTry, g.status, JSON.stringify(g.json).slice(0, 200));
  }

  fs.writeFileSync(
    path.join(OUT, 'PROBE.md'),
    [`# Probe V3 deep`, `- out: ${OUT}`, `- teams: ${teamList.length}`, `- chat: ${chatId}`].join('\n'),
  );
  console.log('OUT', OUT);
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
