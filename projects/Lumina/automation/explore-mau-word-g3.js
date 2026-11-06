'use strict';
/**
 * Giai đoạn 3 — Thêm / Sửa / Xóa mẫu tự tạo + Khôi phục mẫu mặc định (UAT)
 * Chỉ thu bằng chứng nguyên văn, không chấm Đạt/Không đạt.
 * Cleanup: xóa mẫu QA-AUTOTEST nếu còn sót (trừ khi đã xóa trong case).
 */
const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const ROOT = path.join(__dirname, '..');
const TPL = path.join(ROOT, 'testdata', 'mau-vb', 'QA-AUTOTEST-MAU-G3.docx');
const TPL2 = path.join(ROOT, 'testdata', 'mau-vb', 'QA-AUTOTEST-MAU-G3-EDIT.docx');
const RUN_ID = `mau-word-g3-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const NAME = 'QA-AUTOTEST-MAU-G3-Giấy mời thử';
const NAME2 = 'QA-AUTOTEST-MAU-G3-Giấy mời đã sửa';
const PREFIX = 'QA-AUTOTEST-MAU-G3';

const log = [];
const push = (m) => {
  console.log(m);
  log.push(m);
  fs.writeFileSync(path.join(OUT, 'G3-REPORT.md'), log.join('\n'), 'utf8');
};

function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const adminBlock = raw.split(/User:/i)[0] || raw;
  return {
    email: (adminBlock.match(/Email:\s*(\S+)/i) || [])[1],
    password: (adminBlock.match(/Password:\s*(\S+)/i) || [])[1],
    alias: 'admin',
  };
}

async function shot(page, name) {
  const p = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: p, fullPage: false }).catch(() => null);
  return p;
}

async function login(page, acc) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  if (!page.url().startsWith(BASE)) throw new Error('E-02 ' + page.url());
  await page.getByTestId('auth-email').fill(acc.email);
  await page.getByTestId('auth-password').fill(acc.password);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('login fail');
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

async function listTemplates(page, auth) {
  const res = await page.request.get(`${BASE}/api/v1/office-templates?format=docx&page=1&page_size=200`, {
    headers: { Authorization: auth },
  });
  const j = await res.json().catch(() => ({}));
  const d = j?.data;
  return Array.isArray(d?.items) ? d.items : Array.isArray(d) ? d : [];
}

async function findByName(page, auth, name) {
  const items = await listTemplates(page, auth);
  return items.filter((it) => (it.name || '').includes(name) || (it.name || '') === name);
}

async function deleteByIds(page, auth, ids) {
  const results = [];
  for (const id of ids) {
    const res = await page.request.delete(`${BASE}/api/v1/office-templates/${id}`, {
      headers: { Authorization: auth },
    });
    results.push({ id, status: res.status(), json: await res.json().catch(() => ({})) });
  }
  return results;
}

async function ensureChat(page, auth, name) {
  const list = await page.request.get(`${BASE}/api/v1/chats?page=1&page_size=100`, {
    headers: { Authorization: auth },
  });
  const j = await list.json().catch(() => ({}));
  const d = j?.data;
  const chats = Array.isArray(d?.chats) ? d.chats : Array.isArray(d) ? d : [];
  let hit = chats.find((c) => (c.name || '').includes(name));
  if (!hit) {
    const created = await page.request.post(`${BASE}/api/v1/chats`, {
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      data: { name },
    });
    const cj = await created.json().catch(() => ({}));
    hit = { id: cj?.data?.id, name: cj?.data?.name || name };
  }
  return hit;
}

async function openFresh(page, chatId) {
  await page.goto(`${BASE}/tro-chuyen/${chatId}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(800);
  const neu = page.locator('button:has-text("Trò chuyện mới")').first();
  if (await neu.count()) await neu.click({ timeout: 3000 }).catch(() => null);
  await page.waitForTimeout(600);
  const input = page.locator('form textarea:visible, textarea:visible').first();
  await input.waitFor({ state: 'visible', timeout: 20000 });
  return input;
}

async function typeCmd(input, page, text) {
  await input.click();
  await input.fill('');
  await input.pressSequentially(text, { delay: 50 });
  await page.waitForTimeout(1100);
}

async function listMau(page, input) {
  await typeCmd(input, page, '/mau');
  const all = new Map();
  for (let i = 0; i < 20; i++) {
    const items = await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      const root = roots.find((el) => /Biên bản|Giấy|QA-AUTOTEST/i.test(el.innerText || '')) || roots[0];
      if (!root) return [];
      return Array.from(root.querySelectorAll('li')).map((li) => {
        const t = (li.innerText || '').trim();
        const lines = t.split('\n').map((x) => x.trim()).filter(Boolean);
        return { title: lines[0], subtitle: lines[1] || '', full: t };
      });
    });
    for (const it of items) if (it.title && !all.has(it.title)) all.set(it.title, it);
    await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      const root = roots[0];
      if (root) root.scrollTop = Math.min(root.scrollTop + 100, root.scrollHeight);
    });
    await page.waitForTimeout(200);
  }
  return [...all.values()];
}

async function pickMau(page, input, title) {
  await typeCmd(input, page, '/mau');
  await page.waitForTimeout(500);
  for (let i = 0; i < 30; i++) {
    const candidates = page.locator('li').filter({ hasText: title });
    const n = await candidates.count();
    for (let j = 0; j < n; j++) {
      const el = candidates.nth(j);
      const t = ((await el.innerText().catch(() => '')) || '').trim();
      if (t.split('\n')[0].trim() !== title) continue;
      if (!(await el.isVisible().catch(() => false))) continue;
      const btn = el.locator('button').first();
      if (await btn.count()) await btn.click({ force: true }).catch(() => el.click({ force: true }));
      else await el.click({ force: true });
      await page.waitForTimeout(500);
      return t;
    }
    await page.evaluate(() => {
      const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
        (el.className || '').toString().includes('bottom-full')
      );
      if (roots[0]) roots[0].scrollTop += 110;
    });
    await page.waitForTimeout(200);
  }
  return null;
}

async function waitReply(page, timeoutMs = 120000) {
  const t0 = Date.now();
  let best = '';
  while (Date.now() - t0 < timeoutMs) {
    await page.waitForTimeout(2000);
    const body = await page.locator('body').innerText().catch(() => '');
    const slice = body.slice(-9000);
    const stopping = /Đang tải|Đang suy nghĩ|Đang tìm kiếm|Đang tạo/i.test(slice.slice(-350));
    if (slice.length > best.length) best = slice;
    if (best.length > 250 && !stopping && Date.now() - t0 > 8000) {
      await page.waitForTimeout(2500);
      return (await page.locator('body').innerText().catch(() => '')).slice(-12000);
    }
  }
  return best || 'THIẾU — hết thời gian chờ phản hồi';
}

async function makeEditDocx() {
  const { Document, Packer, Paragraph, TextRun } = require('docx');
  const lines = [
    'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
    'Độc lập - Tự do - Hạnh phúc',
    '[TÊN CƠ QUAN BAN HÀNH]',
    'Số: [Số và ký hiệu]',
    '[Địa danh], ngày [Ngày] tháng [Tháng] năm [Năm]',
    'GIẤY MỜI QA-AUTOTEST ĐÃ SỬA',
    'Kính gửi: [Người nhận]',
    'Trích yếu: [Trích yếu]',
    'Nội dung: [Nội dung]',
    'Ghi chú thêm: [Ghi chú mới]',
    'Nơi nhận: [Nơi nhận]',
    '[CHỨC VỤ NGƯỜI KÝ]',
    '[Họ và tên người ký]',
  ];
  const doc = new Document({
    sections: [{ children: lines.map((t) => new Paragraph({ children: [new TextRun(t)] })) }],
  });
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(TPL2, buf);
}

(async () => {
  if (!fs.existsSync(TPL)) throw new Error('Thiếu file mẫu ' + TPL);
  await makeEditDocx();

  const acc = loadAccount();
  push(`# Giai đoạn 3 — Mẫu tự tạo`);
  push(`## Dấu vân tay môi trường`);
  push(`- URL: ${BASE}`);
  push(`- Tài khoản: ${acc.alias}`);
  push(`- Thời điểm: ${new Date().toISOString()}`);
  push(`- Run ID: ${RUN_ID}`);
  push(`- File mẫu upload: ${path.basename(TPL)}`);

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const auth = await login(page, acc);
  await shot(page, '00_login');

  // Dọn mẫu QA-AUTOTEST-MAU-G3 cũ nếu sót
  const stale = await findByName(page, auth, PREFIX);
  if (stale.length) {
    push(`\n## Cleanup trước: xóa ${stale.length} mẫu cũ prefix ${PREFIX}`);
    const del = await deleteByIds(
      page,
      auth,
      stale.map((s) => s.id)
    );
    push(JSON.stringify(del.map((d) => ({ id: d.id, status: d.status, code: d.json?.code }))));
  }

  // ---- 3.1 Thêm mẫu qua UI ----
  push(`\n## 3.1 Thêm mới qua nút "Thêm mẫu"`);
  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1500);
  await shot(page, '01_catalog_before');

  const addBtn = page.locator('button:has-text("Thêm mẫu"), button:has-text("+ Thêm")').first();
  push(`- Nút Thêm mẫu visible: ${await addBtn.isVisible().catch(() => false)}`);
  await addBtn.click();
  await page.waitForTimeout(800);
  await shot(page, '02_add_dialog');

  // Điền tên nếu có ô
  const nameInput = page
    .locator('[role="dialog"] input, .ant-modal input, form input')
    .filter({ hasNot: page.locator('[type="file"]') })
    .first();
  if (await nameInput.count()) {
    await nameInput.fill(NAME).catch(() => null);
    push(`- Đã điền tên mẫu (ô input đầu): "${NAME}"`);
  } else {
    push(`- Ô tên mẫu: THIẾU trên dialog (sẽ đặt tên qua API/rename nếu upload chỉ nhận file)`);
  }

  // Loại / phạm vi nếu có
  const dialogText = await page.locator('[role="dialog"], .ant-modal, body').first().innerText().catch(() => '');
  push(`- Dialog/inner (rút 800): "${dialogText.replace(/\n/g, ' / ').slice(0, 800)}"`);

  const fileInput = page.locator('input[type="file"]').first();
  if (!(await fileInput.count())) {
    push(`- input[type=file]: THIẾU → thử upload API`);
    const buf = fs.readFileSync(TPL);
    const up = await page.request.post(`${BASE}/api/v1/office-templates`, {
      headers: { Authorization: auth },
      multipart: {
        file: {
          name: path.basename(TPL),
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          buffer: buf,
        },
        name: NAME,
        format: 'docx',
      },
    });
    const uj = await up.json().catch(() => ({}));
    push(`- API upload status=${up.status()} body=${JSON.stringify(uj).slice(0, 500)}`);
  } else {
    await fileInput.setInputFiles(TPL);
    await page.waitForTimeout(1500);
    await shot(page, '03_after_file');
    // submit nếu có
    const save = page.locator('button:has-text("Lưu"), button:has-text("Tải lên"), button:has-text("Xác nhận"), button:has-text("Thêm")').last();
    if (await save.count()) await save.click().catch(() => null);
    await page.waitForTimeout(2500);
    await shot(page, '04_after_submit');
  }

  // Đảm bảo đúng tên
  let created = (await findByName(page, auth, PREFIX))[0];
  if (created && created.name !== NAME) {
    const ren = await page.request.put(`${BASE}/api/v1/office-templates/${created.id}`, {
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      data: { name: NAME },
    });
    const alt = await page.request.patch(`${BASE}/api/v1/office-templates/${created.id}`, {
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      data: { name: NAME },
    });
    push(`- Rename PUT=${ren.status()} PATCH=${alt.status()}`);
    created = (await findByName(page, auth, PREFIX))[0] || created;
  }
  if (!created) {
    // upload API fallback
    const buf = fs.readFileSync(TPL);
    const up = await page.request.post(`${BASE}/api/v1/office-templates`, {
      headers: { Authorization: auth },
      multipart: {
        file: {
          name: path.basename(TPL),
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          buffer: buf,
        },
        name: NAME,
        format: 'docx',
      },
    });
    const uj = await up.json().catch(() => ({}));
    push(`- Fallback API upload: ${up.status()} ${JSON.stringify(uj).slice(0, 400)}`);
    created = uj?.data || (await findByName(page, auth, PREFIX))[0];
  }
  push(`- Mẫu sau thêm: id=${created?.id || 'THIẾU'} name="${created?.name || 'THIẾU'}" is_official=${created?.is_official} visibility=${created?.visibility}`);
  fs.writeFileSync(path.join(OUT, 'created.json'), JSON.stringify(created, null, 2));

  // ---- 3.2 Kiểm tra danh mục + / ----
  push(`\n## 3.2 Kiểm tra mẫu mới`);
  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  // lọc tất cả
  await page.getByText('Tất cả', { exact: true }).first().click({ timeout: 3000 }).catch(() => null);
  await page.waitForTimeout(800);
  await shot(page, '05_catalog_after_add');
  const bodyCat = await page.locator('body').innerText();
  const inCatalog = bodyCat.includes(NAME) || bodyCat.includes(PREFIX);
  push(`- Xuất hiện trong Danh mục (body chứa tên): ${inCatalog ? 'CÓ' : 'KHÔNG'}`);
  // dòng bảng
  const rowTxt = await page.evaluate((name) => {
    const rows = Array.from(document.querySelectorAll('table tbody tr'));
    for (const tr of rows) {
      const t = (tr.innerText || '').replace(/\s+/g, ' ').trim();
      if (t.includes(name) || t.includes('QA-AUTOTEST-MAU-G3')) return t;
    }
    return 'THIẾU';
  }, NAME);
  push(`- Dòng bảng nguyên văn: "${rowTxt}"`);
  const nguon = /Tự tạo/.test(rowTxt) ? 'Tự tạo' : /Hệ thống/.test(rowTxt) ? 'Hệ thống' : /—/.test(rowTxt) ? '—' : 'THIẾU';
  push(`- Nguồn quan sát trên dòng: "${nguon}"`);

  // /mau ngay — không reload chat page trước
  const chat = await ensureChat(page, auth, 'QA-AUTOTEST-MAU-WORD-G3');
  let input = await openFresh(page, chat.id);
  await shot(page, '06_chat_before_slash');
  let mau = await listMau(page, input);
  await shot(page, '07_slash_mau_immediate');
  const inSlashNow = mau.some((x) => x.title === (created?.name || NAME) || x.title.includes(PREFIX));
  push(`- Có trong /mau ngay (chưa F5 trang chat sau khi thêm): ${inSlashNow ? 'CÓ' : 'KHÔNG'}`);
  push(`- Các mục /mau chứa QA-AUTOTEST: ${mau.filter((x) => /QA-AUTOTEST/i.test(x.full)).map((x) => `"${x.full.replace(/\n/g, ' / ')}"`).join('; ') || 'THIẾU'}`);

  // reload trang chat rồi /mau lại
  input = await openFresh(page, chat.id);
  mau = await listMau(page, input);
  await shot(page, '08_slash_mau_after_reopen');
  const inSlashReload = mau.some((x) => x.title === (created?.name || NAME) || x.title.includes(PREFIX));
  push(`- Có trong /mau sau mở lại chat: ${inSlashReload ? 'CÓ' : 'KHÔNG'}`);
  mau.filter((x) => /QA-AUTOTEST/i.test(x.full)).forEach((x) => push(`  · "${x.full.replace(/\n/g, ' / ')}"`));

  // lọc một phần tên
  await typeCmd(input, page, '/mau');
  await page.waitForTimeout(400);
  // gõ thêm trong ô — một số UI lọc theo chuỗi sau /mau
  await input.pressSequentially(' QA', { delay: 40 }).catch(() => null);
  await page.waitForTimeout(800);
  await shot(page, '09_filter_partial');
  const popTxt = await page.evaluate(() => {
    const roots = Array.from(document.querySelectorAll('div')).filter((el) =>
      (el.className || '').toString().includes('bottom-full')
    );
    return roots[0]?.innerText || 'THIẾU';
  });
  push(`- Gõ "/mau" + " QA" — popup:\n"""\n${popTxt}\n"""`);

  // 2.1 hỏi trường nếu chọn được
  const pickName = mau.find((x) => x.title.includes(PREFIX))?.title || created?.name || NAME;
  input = await openFresh(page, chat.id);
  const picked = await pickMau(page, input, pickName);
  push(`\n### 2.1 trên mẫu mới — pick="${picked || 'THIẾU'}"`);
  if (picked) {
    await page.locator('form:has(textarea) button').last().click().catch(() => null);
    // gửi câu hỏi
    await input.fill(
      'Hãy liệt kê TẤT CẢ thông tin bạn cần tôi cung cấp để điền vào mẫu này, ghi rõ tên trường, bắt buộc hay không, ví dụ giá trị. Chưa soạn văn bản.'
    );
    await page.locator('form:has(textarea) button').last().click().catch(() => input.press('Enter'));
    await shot(page, '10_ask_fields');
    const ask = await waitReply(page, 150000);
    push(`- Trả lời:\n"""\n${ask}\n"""`);
    const mentions = ['[TÊN CƠ QUAN BAN HÀNH]', '[Số và ký hiệu]', '[Trích yếu]', '[Nội dung]', '[Ghi chú mới]'];
    mentions.forEach((p) => {
      const hit = ask.includes(p.replace(/[\[\]]/g, '')) || ask.includes(p);
      push(`- Placeholder "${p}" được nhắc: ${hit ? 'CÓ' : 'KHÔNG/THIẾU'}`);
    });
  } else {
    push(`- Không chọn được mẫu mới trong /mau → không chạy 2.1–2.4 qua "/"`);
  }

  // ---- 3.3 Sửa mẫu ----
  push(`\n## 3.3 Sửa mẫu (đổi tên + thêm placeholder)`);
  created = (await findByName(page, auth, PREFIX))[0] || created;
  if (!created?.id) {
    push(`- THIẾU id mẫu để sửa`);
  } else {
    // UI sửa
    await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    const editedUi = await page.evaluate((prefix) => {
      const rows = Array.from(document.querySelectorAll('table tbody tr'));
      for (const tr of rows) {
        if (!(tr.innerText || '').includes(prefix)) continue;
        const btns = Array.from(tr.querySelectorAll('button, a, [role="button"]'));
        const edit = btns.find((b) => /Sửa|Edit|chỉnh/i.test(b.innerText || b.getAttribute('aria-label') || ''));
        if (edit) {
          edit.click();
          return 'clicked-ui';
        }
        // icon-only: click button thứ 2 thường là edit
        if (btns[0]) {
          btns[0].click();
          return 'clicked-first-action';
        }
      }
      return 'THIẾU';
    }, PREFIX);
    push(`- Thao tác sửa UI: ${editedUi}`);
    await page.waitForTimeout(800);
    await shot(page, '11_edit_dialog');

    // API rename + replace file (đáng tin hơn)
    const ren = await page.request.put(`${BASE}/api/v1/office-templates/${created.id}`, {
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      data: { name: NAME2 },
    });
    let renJ = await ren.json().catch(() => ({}));
    if (ren.status() >= 400) {
      const ren2 = await page.request.patch(`${BASE}/api/v1/office-templates/${created.id}`, {
        headers: { Authorization: auth, 'Content-Type': 'application/json' },
        data: { name: NAME2 },
      });
      renJ = await ren2.json().catch(() => ({}));
      push(`- Đổi tên API PATCH status=${ren2.status()} code=${renJ?.code}`);
    } else push(`- Đổi tên API PUT status=${ren.status()} code=${renJ?.code}`);

    // upload lại file có placeholder mới — một số API dùng PUT multipart
    const buf2 = fs.readFileSync(TPL2);
    const reup = await page.request.post(`${BASE}/api/v1/office-templates`, {
      headers: { Authorization: auth },
      multipart: {
        file: {
          name: path.basename(TPL2),
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          buffer: buf2,
        },
        name: NAME2,
        format: 'docx',
      },
    });
    const reupJ = await reup.json().catch(() => ({}));
    push(`- Upload bản sửa (tạo mới nếu API không replace): status=${reup.status()} id=${reupJ?.data?.id || 'THIẾU'}`);
    // xóa bản tên cũ nếu còn
    const afterEdit = await findByName(page, auth, PREFIX);
    push(`- Danh sách API sau sửa: ${afterEdit.map((x) => `"${x.name}"(${x.id})`).join('; ') || 'THIẾU'}`);

    input = await openFresh(page, chat.id);
    mau = await listMau(page, input);
    await shot(page, '12_slash_after_edit');
    const hasNew = mau.some((x) => x.title.includes('đã sửa') || x.title === NAME2);
    const hasOld = mau.some((x) => x.title === NAME);
    push(`- /mau có tên mới "${NAME2}": ${hasNew ? 'CÓ' : 'KHÔNG'}`);
    push(`- /mau còn tên cũ "${NAME}": ${hasOld ? 'CÓ' : 'KHÔNG'}`);
    mau.filter((x) => /QA-AUTOTEST/i.test(x.full)).forEach((x) => push(`  · "${x.full.replace(/\n/g, ' / ')}"`));

    // hỏi field — xem có [Ghi chú mới]
    const pick2 = mau.find((x) => x.title.includes('đã sửa') || x.title === NAME2)?.title;
    if (pick2) {
      input = await openFresh(page, chat.id);
      const p2 = await pickMau(page, input, pick2);
      push(`- Pick bản sửa: "${p2 || 'THIẾU'}"`);
      if (p2) {
        await input.fill(
          'Hãy liệt kê TẤT CẢ thông tin cần điền cho mẫu này (tên trường). Chưa soạn văn bản. Đặc biệt nêu nếu có trường Ghi chú mới.'
        );
        await page.locator('form:has(textarea) button').last().click().catch(() => input.press('Enter'));
        const ask2 = await waitReply(page, 120000);
        await shot(page, '13_ask_after_edit');
        push(`- Trả lời sau sửa:\n"""\n${ask2}\n"""`);
        push(`- Có nhắc "Ghi chú mới": ${/Ghi chú mới/i.test(ask2) ? 'CÓ' : 'KHÔNG'}`);
      }
    }
  }

  // ---- 3.4 Xóa ----
  push(`\n## 3.4 Xóa mẫu Tự tạo vừa thêm`);
  const toDel = await findByName(page, auth, PREFIX);
  push(`- Trước xóa: ${toDel.map((x) => `"${x.name}"(${x.id})`).join('; ') || 'THIẾU'}`);

  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const delUi = await page.evaluate((prefix) => {
    const rows = Array.from(document.querySelectorAll('table tbody tr'));
    for (const tr of rows) {
      if (!(tr.innerText || '').includes(prefix)) continue;
      const btns = Array.from(tr.querySelectorAll('button, a'));
      const del = btns.find((b) => /Xóa|Delete|Remove/i.test(b.innerText || b.getAttribute('aria-label') || ''));
      if (del) {
        del.click();
        return 'clicked-delete';
      }
    }
    return 'THIẾU-UI';
  }, PREFIX);
  push(`- Click xóa UI: ${delUi}`);
  await page.waitForTimeout(500);
  const confirm = page.locator('button:has-text("Đồng ý"), button:has-text("Xác nhận"), button:has-text("Xóa")').last();
  if (await confirm.isVisible().catch(() => false)) await confirm.click().catch(() => null);
  await page.waitForTimeout(1000);
  await shot(page, '14_after_delete_ui');

  // API delete còn sót
  const still = await findByName(page, auth, PREFIX);
  if (still.length) {
    const dr = await deleteByIds(
      page,
      auth,
      still.map((s) => s.id)
    );
    push(`- API xóa sót: ${JSON.stringify(dr.map((d) => ({ id: d.id, status: d.status, code: d.json?.code })))}`);
  }
  const afterDel = await findByName(page, auth, PREFIX);
  push(`- API còn mẫu prefix sau xóa: ${afterDel.length}`);

  input = await openFresh(page, chat.id);
  mau = await listMau(page, input);
  await shot(page, '15_slash_after_delete');
  const stillSlash = mau.filter((x) => /QA-AUTOTEST-MAU-G3/i.test(x.full));
  push(`- /mau còn mẫu đã xóa: ${stillSlash.length ? stillSlash.map((x) => x.title).join(', ') : 'KHÔNG'}`);

  // gõ lại tên đã xóa
  await input.fill(`soạn văn bản theo mẫu ${NAME2}`);
  await page.locator('form:has(textarea) button').last().click().catch(() => input.press('Enter'));
  const replyDel = await waitReply(page, 100000);
  await shot(page, '16_ask_deleted_name');
  push(`- Gõ lại tên mẫu đã xóa — phản hồi:\n"""\n${replyDel}\n"""`);

  // ---- 3.5 Khôi phục mẫu mặc định ----
  push(`\n## 3.5 Nút "Khôi phục mẫu mặc định"`);
  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const beforeRestore = await listTemplates(page, auth);
  push(`- Số mẫu API trước khôi phục: ${beforeRestore.length}`);
  push(`- Tên trước: ${beforeRestore.map((x) => x.name).join(' | ')}`);

  const restoreBtn = page.locator('button:has-text("Khôi phục mẫu mặc định"), button:has-text("Khôi phục")').first();
  const hasRestore = await restoreBtn.isVisible().catch(() => false);
  push(`- Nút Khôi phục visible: ${hasRestore}`);
  await shot(page, '17_before_restore');
  if (hasRestore) {
    // Thêm tạm 1 mẫu QA để xem có bị mất không
    const buf = fs.readFileSync(TPL);
    const up = await page.request.post(`${BASE}/api/v1/office-templates`, {
      headers: { Authorization: auth },
      multipart: {
        file: {
          name: path.basename(TPL),
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          buffer: buf,
        },
        name: `${PREFIX}-BEFORE-RESTORE`,
        format: 'docx',
      },
    });
    const upJ = await up.json().catch(() => ({}));
    push(`- Seed mẫu trước restore: id=${upJ?.data?.id || 'THIẾU'} status=${up.status()}`);

    await restoreBtn.click();
    await page.waitForTimeout(600);
    await shot(page, '18_restore_confirm');
    const conf = page.locator('button:has-text("Đồng ý"), button:has-text("Xác nhận"), button:has-text("Khôi phục")').last();
    if (await conf.isVisible().catch(() => false)) await conf.click().catch(() => null);
    await page.waitForTimeout(3000);
    await shot(page, '19_after_restore');

    const afterRestore = await listTemplates(page, auth);
    push(`- Số mẫu API sau khôi phục: ${afterRestore.length}`);
    push(`- Tên sau: ${afterRestore.map((x) => x.name).join(' | ')}`);
    const customLeft = afterRestore.filter((x) => /QA-AUTOTEST-MAU-G3/i.test(x.name || ''));
    push(`- Mẫu Tự tạo QA-AUTOTEST-MAU-G3 còn lại: ${customLeft.length ? customLeft.map((x) => x.name).join(', ') : 'KHÔNG (0)'}`);

    input = await openFresh(page, chat.id);
    mau = await listMau(page, input);
    await shot(page, '20_slash_after_restore');
    push(`- /mau sau khôi phục (${mau.length} mục):`);
    mau.forEach((x, i) => push(`  ${i + 1}. "${x.full.replace(/\n/g, ' / ')}"`));

    // dọn nếu còn
    const left = await findByName(page, auth, PREFIX);
    if (left.length) {
      await deleteByIds(
        page,
        auth,
        left.map((x) => x.id)
      );
      push(`- Cleanup sau restore: đã gọi xóa ${left.length} mẫu`);
    }
  } else {
    push(`- THIẾU nút "Khôi phục mẫu mặc định" trên trang quan sát được`);
  }

  // cleanup cuối
  const finalLeft = await findByName(page, auth, PREFIX);
  if (finalLeft.length) {
    await deleteByIds(
      page,
      auth,
      finalLeft.map((x) => x.id)
    );
  }
  push(`\n## Dọn dẹp`);
  push(`- Còn sót prefix ${PREFIX} sau cleanup: ${(await findByName(page, auth, PREFIX)).length}`);

  await browser.close();
  push(`\nDONE ${new Date().toISOString()}`);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'ERROR.md'), String(e.stack || e), 'utf8');
  process.exit(1);
});
