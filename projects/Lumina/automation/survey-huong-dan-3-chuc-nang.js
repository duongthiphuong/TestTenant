'use strict';
/**
 * Khảo sát UI thật — chỉ 3 chức năng: Nhóm · Bộ dữ liệu · Trợ lý AI hỏi đáp.
 * Không mở AI Studio / Công cụ / Danh mục / Cấu hình.
 * Demo data dùng prefix QA-AUTOTEST-HD — dọn trước khi thoát.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me').replace(/\/$/, '');
const EMAIL = process.env.LUMINA_EMAIL || 'quantriqctech@gmail.com';
const PASSWORD = process.env.LUMINA_PASSWORD || '1q2w3E*';
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, '..', 'results', `hd-survey-${RUN_ID}`);
const PREFIX = `QA-AUTOTEST-HD-${Date.now()}`;

fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

const notes = [];
function note(section, text) {
  const line = typeof text === 'string' ? text : JSON.stringify(text, null, 2);
  notes.push(`### ${section}\n${line}\n`);
  console.log(`[${section}]`, typeof text === 'string' ? text.slice(0, 200) : text);
}

async function dumpUi(page, tag) {
  const shot = path.join(OUT, 'evidence', `${tag}.png`);
  await page.screenshot({ path: shot, fullPage: true }).catch(() => null);
  const info = await page.evaluate(() => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
    };
    const btns = [...document.querySelectorAll('button, a[href], [role="button"]')]
      .filter(visible)
      .map((el) => ({
        tag: el.tagName,
        text: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim(),
        href: el.getAttribute('href') || '',
        type: el.getAttribute('type') || '',
      }))
      .filter((x) => x.text)
      .slice(0, 80);
    const inputs = [...document.querySelectorAll('input, textarea, select')]
      .filter(visible)
      .map((el) => ({
        tag: el.tagName,
        type: el.getAttribute('type') || '',
        id: el.id || '',
        name: el.getAttribute('name') || '',
        placeholder: el.getAttribute('placeholder') || '',
        label:
          (el.id && document.querySelector(`label[for="${el.id}"]`)?.innerText) ||
          el.closest('label')?.innerText ||
          el.getAttribute('aria-label') ||
          '',
        value: (el.value || '').slice(0, 80),
      }))
      .slice(0, 40);
    const dialogs = [...document.querySelectorAll('[role="dialog"], .ant-modal, [class*="Modal"]')]
      .filter(visible)
      .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 1500));
    const body = (document.body?.innerText || '').replace(/\n{3,}/g, '\n\n').trim();
    return { url: location.href, title: document.title, btns, inputs, dialogs, body: body.slice(0, 4000) };
  });
  fs.writeFileSync(path.join(OUT, 'evidence', `${tag}.json`), JSON.stringify(info, null, 2), 'utf8');
  note(tag, {
    url: info.url,
    title: info.title,
    buttons: info.btns.map((b) => b.text),
    inputs: info.inputs,
    dialogs: info.dialogs,
    bodyHead: info.body.slice(0, 1200),
  });
  return info;
}

async function login(page) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.getByTestId('auth-email').fill(EMAIL);
  await page.getByTestId('auth-password').fill(PASSWORD);
  const [resp] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 30000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  const status = resp ? resp.status() : 'no-resp';
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('token') || sessionStorage.getItem('token') || '');
  note('login', { status, url: page.url(), hasToken: !!token, alias: 'admin' });
  if (!token && !/tro-chuyen|trang-chu|thu-muc|nhom/i.test(page.url())) {
    await dumpUi(page, '00_login_fail');
    throw new Error('Đăng nhập thất bại — cần user đăng nhập thủ công trước khi tiếp tục');
  }
  return token.startsWith('Bearer') ? token : token ? `Bearer ${token}` : '';
}

async function getAuth(page) {
  const raw = await page.evaluate(() => {
    for (const k of ['token', 'access_token', 'authToken', 'jwt']) {
      const v = localStorage.getItem(k) || sessionStorage.getItem(k);
      if (v) return v;
    }
    return '';
  });
  if (!raw) return '';
  return raw.startsWith('Bearer') ? raw : `Bearer ${raw}`;
}

async function api(page, auth, method, urlPath, data) {
  const opts = { headers: { Authorization: auth } };
  if (data !== undefined) {
    opts.data = data;
    opts.headers['Content-Type'] = 'application/json';
  }
  const res = await page.request[method.toLowerCase()](`${BASE}${urlPath}`, opts);
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status(), json };
}

async function collectNav(page) {
  return page.evaluate(() => {
    const links = [...document.querySelectorAll('a[href], nav button, aside button, [class*="sidebar"] button, [class*="Sidebar"] a')]
      .map((el) => ({
        text: (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim(),
        href: el.getAttribute('href') || '',
      }))
      .filter((x) => x.text && x.text.length < 80);
    const uniq = [];
    const seen = new Set();
    for (const l of links) {
      const k = `${l.text}|${l.href}`;
      if (seen.has(k)) continue;
      seen.add(k);
      uniq.push(l);
    }
    return uniq.slice(0, 60);
  });
}

async function surveyGroups(page, auth) {
  note('scope', 'Chỉ khảo sát Nhóm — không mở AI Studio / Công cụ');
  // Thử click menu Nhóm trước; fallback route /nhom
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  const nav = await collectNav(page);
  note('nav_after_login', nav);

  const nhomLink = page.getByRole('link', { name: /^Nhóm$/i }).or(page.getByRole('button', { name: /^Nhóm$/i })).first();
  if (await nhomLink.count()) {
    await nhomLink.click().catch(() => null);
    await page.waitForTimeout(2000);
  } else {
    await page.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2000);
  }
  // Nếu vẫn chưa đúng, thử /settings/teams
  if (!/nhom|team/i.test(page.url())) {
    await page.goto(`${BASE}/nhom`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1500);
  }
  const list = await dumpUi(page, '01_nhom_list');

  // Mở dialog tạo nhóm
  const createCandidates = [
    page.getByRole('button', { name: /Tạo nhóm/i }),
    page.getByRole('link', { name: /Tạo nhóm/i }),
    page.getByText(/Tạo nhóm/i),
    page.getByRole('button', { name: /Thêm nhóm|Tạo mới|New team|Create/i }),
  ];
  let opened = false;
  for (const c of createCandidates) {
    if ((await c.count()) > 0 && (await c.first().isVisible().catch(() => false))) {
      await c.first().click();
      await page.waitForTimeout(1200);
      opened = true;
      break;
    }
  }
  const createUi = await dumpUi(page, '02_nhom_create_dialog');
  note('nhom_create_opened', { opened, url: page.url() });

  // Thử tạo demo nếu có field tên
  const nameBox = page
    .locator('#team-name, #group-name, input[name*="name" i], input[placeholder*="tên" i], input[placeholder*="nhóm" i]')
    .or(page.getByRole('dialog').locator('input').first())
    .first();
  const groupName = `${PREFIX}-NHOM`;
  let created = false;
  if (opened && (await nameBox.count()) && (await nameBox.isVisible().catch(() => false))) {
    await nameBox.fill(groupName);
    // mô tả nếu có
    const desc = page
      .getByRole('dialog')
      .locator('textarea, input[placeholder*="mô tả" i], #team-desc, #group-desc')
      .first();
    if (await desc.count()) await desc.fill('Nhóm demo hướng dẫn video — sẽ dọn').catch(() => null);

    const saveBtn = page
      .getByRole('dialog')
      .getByRole('button', { name: /^(Tạo|Lưu|Xác nhận|Tạo nhóm)$/i })
      .first();
    if (await saveBtn.count()) {
      await saveBtn.click();
      await page.waitForTimeout(2000);
      created = true;
    }
  }
  await dumpUi(page, '03_nhom_after_create');
  note('nhom_create_attempt', { groupName, created });

  // Dọn nhóm demo qua API nếu có
  try {
    for (const p of ['/api/v1/teams?page=1&page_size=100', '/api/v1/groups?page=1&page_size=100']) {
      const r = await api(page, auth, 'GET', p);
      const data = r.json?.data;
      const arr = Array.isArray(data) ? data : data?.teams || data?.groups || data?.items || [];
      const mine = arr.filter((t) => (t.name || '').includes(PREFIX));
      note(`api_list_${p}`, { status: r.status, count: arr.length, mine: mine.map((t) => ({ id: t.id, name: t.name })) });
      for (const t of mine) {
        const del = await api(page, auth, 'DELETE', p.includes('teams') ? `/api/v1/teams/${t.id}` : `/api/v1/groups/${t.id}`);
        note('cleanup_group', { id: t.id, status: del.status });
      }
    }
  } catch (e) {
    note('cleanup_group_err', String(e.message || e));
  }

  return { list, createUi, created, groupName };
}

async function surveyDatasets(page, auth) {
  // Vào qua menu Bộ dữ liệu
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  const dsMenu = page.getByRole('link', { name: /Bộ dữ liệu/i }).or(page.getByRole('button', { name: /Bộ dữ liệu/i })).first();
  if (await dsMenu.count()) {
    await dsMenu.click().catch(() => null);
    await page.waitForTimeout(2000);
  }
  if (!/thu-muc|bo-du-lieu/i.test(page.url())) {
    await page.goto(`${BASE}/thu-muc`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1500);
  }
  await dumpUi(page, '10_dataset_list');

  const createBtn = page.getByRole('button', { name: /Tạo bộ dữ liệu/i }).first();
  await createBtn.click();
  await page.waitForTimeout(1000);
  await dumpUi(page, '11_dataset_create_dialog');

  const dsName = `${PREFIX}-DS`;
  const nameInput = page.locator('#ds-name').or(page.getByPlaceholder(/Ví dụ: Tài liệu|tên|bộ dữ liệu/i)).first();
  const descInput = page.locator('#ds-desc').or(page.getByPlaceholder(/Mô tả/i)).first();
  await nameInput.fill(dsName);
  if (await descInput.count()) await descInput.fill('Bộ dữ liệu demo hướng dẫn video').catch(() => null);
  await dumpUi(page, '12_dataset_create_filled');

  await page.getByRole('button', { name: /^Tạo$/ }).click();
  await page.waitForTimeout(2500);
  await dumpUi(page, '13_dataset_detail');

  // Upload file demo
  const demoTxt = path.join(OUT, 'demo-huong-dan.txt');
  fs.writeFileSync(
    demoTxt,
    [
      'Tài liệu demo hướng dẫn Lumina',
      'Công ty: QC Technology',
      'Mã bí mật demo: HD-SECRET-2026',
      'Địa chỉ trụ sở: Hà Nội',
      'Sản phẩm: Lumina — trợ lý AI trên tài liệu nội bộ',
    ].join('\n'),
    'utf8',
  );

  const fileInput = page.locator('input[type="file"]').first();
  let uploaded = false;
  if (await fileInput.count()) {
    await fileInput.setInputFiles(demoTxt);
    uploaded = true;
  } else {
    const uploadZone = page.getByText(/Kéo thả|Tải lên|Chưa có tài liệu/i).first();
    if (await uploadZone.count()) {
      const [chooser] = await Promise.all([
        page.waitForEvent('filechooser', { timeout: 10000 }).catch(() => null),
        uploadZone.click(),
      ]);
      if (chooser) {
        await chooser.setFiles(demoTxt);
        uploaded = true;
      }
    }
  }
  await page.waitForTimeout(3000);
  await dumpUi(page, '14_dataset_after_upload');

  // Chờ trạng thái nếu có
  let statusText = '';
  for (let i = 0; i < 40; i++) {
    statusText = await page
      .locator('body')
      .innerText()
      .then((t) => {
        const m = t.match(/Sẵn sàng|Đang phân tích|Đang xử lý|Lỗi|DONE|PENDING|FAIL/i);
        return m ? m[0] : '';
      })
      .catch(() => '');
    if (/Sẵn sàng|DONE/i.test(statusText)) break;
    await page.waitForTimeout(3000);
  }
  note('dataset_upload', { dsName, uploaded, statusText, url: page.url() });
  await dumpUi(page, '15_dataset_ready_or_status');

  // formats hint from UI
  const formats = await page
    .locator('body')
    .innerText()
    .then((t) => {
      const m = t.match(/(pdf|docx?|xlsx?|pptx?|txt|png|jpe?g)[^\n]{0,80}/gi);
      return m ? [...new Set(m)].slice(0, 20) : [];
    });
  note('dataset_formats_hint', formats);

  return { dsName, uploaded, statusText, detailUrl: page.url() };
}

async function surveyAssistant(page, auth, dsName) {
  await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);

  // Click menu Trợ lý AI nếu chưa ở list
  const asMenu = page.getByRole('link', { name: /Trợ lý AI/i }).or(page.getByRole('button', { name: /Trợ lý AI/i })).first();
  if (await asMenu.count()) {
    await asMenu.click().catch(() => null);
    await page.waitForTimeout(1500);
  }
  await dumpUi(page, '20_assistant_list');

  const createBtn = page
    .getByRole('button', { name: /Tạo trợ lý AI/i })
    .or(page.getByRole('link', { name: /Tạo trợ lý AI/i }))
    .first();
  await createBtn.click();
  await page.waitForTimeout(1200);
  await dumpUi(page, '21_assistant_create_dialog');

  const asName = `${PREFIX}-AI`;
  const dialog = page.getByRole('dialog');
  const nameInput = dialog
    .locator('input')
    .filter({ hasNot: page.locator('[type=checkbox],[type=radio],[type=hidden]') })
    .first()
    .or(page.locator('#chat-name, #assistant-name, input[placeholder*="tên" i]').first());

  if (await nameInput.count()) await nameInput.fill(asName);

  // Chọn bộ dữ liệu nếu có
  const dsPickers = [
    dialog.getByText(/Bộ dữ liệu|Chọn bộ dữ liệu|Gắn bộ dữ liệu/i).first(),
    dialog.locator('[class*="select"], [role="combobox"]').first(),
  ];
  for (const p of dsPickers) {
    if ((await p.count()) && (await p.isVisible().catch(() => false))) {
      await p.click().catch(() => null);
      await page.waitForTimeout(800);
      break;
    }
  }
  // thử chọn item chứa tên DS
  const option = page.getByText(new RegExp(dsName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')).first();
  if (await option.count()) {
    await option.click().catch(() => null);
    await page.waitForTimeout(500);
  } else {
    // fallback: chọn option đầu tiên trong dropdown nếu có
    const firstOpt = page.locator('[role="option"], .ant-select-item, [class*="option"]').first();
    if (await firstOpt.count()) await firstOpt.click().catch(() => null);
  }
  await dumpUi(page, '22_assistant_create_filled');

  const save = dialog.getByRole('button', { name: /^(Tạo|Lưu|Xác nhận|Tạo trợ lý)/i }).first();
  if (await save.count()) {
    await save.click();
    await page.waitForTimeout(2500);
  }
  await dumpUi(page, '23_assistant_after_create');

  // Mở trợ lý vừa tạo nếu chưa vào chat
  if (!/\/tro-chuyen\/[a-f0-9]/i.test(page.url())) {
    const card = page.getByText(asName, { exact: false }).first();
    if (await card.count()) {
      await card.click();
      await page.waitForTimeout(2000);
    }
  }
  await dumpUi(page, '24_assistant_chat');

  // Hỏi đáp
  const question = 'Mã bí mật demo trong tài liệu là gì?';
  const chatInput = page
    .locator('textarea, [contenteditable="true"], input[placeholder*="Hỏi" i], input[placeholder*="Nhập" i]')
    .last();
  let answer = '';
  if (await chatInput.count()) {
    await chatInput.click();
    await chatInput.fill(question).catch(async () => {
      await page.keyboard.type(question);
    });
    await page.waitForTimeout(400);
    const send = page.getByRole('button', { name: /Gửi|Send/i }).or(page.locator('button[type="submit"]')).last();
    if (await send.count()) await send.click();
    else await page.keyboard.press('Enter');

    // chờ trả lời
    for (let i = 0; i < 60; i++) {
      await page.waitForTimeout(2000);
      const body = await page.locator('body').innerText();
      if (/HD-SECRET-2026/i.test(body) || (body.includes(question) && body.length > question.length + 80)) {
        answer = body.slice(body.indexOf(question), body.indexOf(question) + 800);
        break;
      }
    }
  }
  await dumpUi(page, '25_assistant_qa_result');
  note('assistant_qa', { asName, question, answerHead: answer.slice(0, 500), url: page.url() });

  return { asName, question, answer };
}

async function cleanupAll(page, auth) {
  note('cleanup_start', PREFIX);
  // chats
  try {
    const chats = await api(page, auth, 'GET', '/api/v1/chats?page=1&page_size=100');
    const list = chats.json?.data?.chats || chats.json?.data || [];
    const mine = (Array.isArray(list) ? list : []).filter((c) => (c.name || '').includes(PREFIX));
    for (const c of mine) {
      const r = await api(page, auth, 'DELETE', `/api/v1/chats/${c.id}`);
      note('cleanup_chat', { id: c.id, name: c.name, status: r.status });
    }
  } catch (e) {
    note('cleanup_chat_err', String(e.message || e));
  }
  // datasets
  try {
    const ds = await api(page, auth, 'GET', '/api/v1/datasets?page=1&page_size=100');
    const list = Array.isArray(ds.json?.data) ? ds.json.data : ds.json?.data?.datasets || [];
    const mine = list.filter((d) => (d.name || '').includes(PREFIX));
    if (mine.length) {
      const r = await api(page, auth, 'DELETE', '/api/v1/datasets', { ids: mine.map((d) => d.id) });
      note('cleanup_datasets', { ids: mine.map((d) => d.id), status: r.status });
    }
  } catch (e) {
    note('cleanup_ds_err', String(e.message || e));
  }
}

(async () => {
  note('env', { BASE, alias: 'admin', RUN_ID, PREFIX, time: new Date().toISOString() });
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    let auth = await login(page);
    if (!auth) auth = await getAuth(page);
    await page.goto(`${BASE}/tro-chuyen`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1500);
    await dumpUi(page, '00_home_app');

    await surveyGroups(page, auth);
    const ds = await surveyDatasets(page, auth);
    await surveyAssistant(page, auth, ds.dsName);
    await cleanupAll(page, auth);
  } catch (e) {
    note('FATAL', String(e.stack || e));
    await dumpUi(page, '99_fatal').catch(() => null);
  } finally {
    const report = [
      `# Khảo sát UI hướng dẫn — 3 chức năng`,
      `- URL: ${BASE}`,
      `- Thời điểm: ${new Date().toISOString()}`,
      `- Prefix demo: ${PREFIX}`,
      `- Tài khoản: admin (alias)`,
      '',
      ...notes,
    ].join('\n');
    fs.writeFileSync(path.join(OUT, 'SURVEY.md'), report, 'utf8');
    console.log('REPORT', path.join(OUT, 'SURVEY.md'));
    await browser.close();
  }
})();
