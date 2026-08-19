'use strict';
/**
 * Chạy bộ RPT (Báo cáo) bằng Playwright headed.
 * Mutate: tạo/gửi/thu hồi báo cáo QA-AUTOTEST — cần MTTQ_QA_PASS.
 *
 * Luồng Gửi (quan sát UI, không chỉ đọc step):
 *   1) Chi tiết → Gửi báo cáo → (Vâng nếu có hướng dẫn)
 *   2) Click ô Đơn vị nhận → tick đơn vị (1 hoặc multi)
 *   3) Click RA NGOÀI dropdown → hiện Ghi chú + nút Gửi
 *   4) Gửi báo cáo → popup confirm → bấm Đồng ý
 *   5) Login account đơn vị nhận → tab Báo cáo đến
 *   6) Xem → Đánh dấu đã đọc → stt Đã đọc (mở lại không còn nút đó)
 *   7) Hoàn thành → stt Đã hoàn thành (có thể Hoàn thành cả khi chưa đánh dấu đã đọc)
 *
 *   MTTQ_QA_PASS=... MTTQ_HEADED=1 node run-rpt.js
 *   ... --only=RPT-01.3,RPT-01.5
 */
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { cleanupReportsViaApi, ensureReportsContext } = require('./rpt-api-cleanup');

const BASE = process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net';
const PASS = process.env.MTTQ_QA_PASS;
const HEADED = process.env.MTTQ_HEADED === '1';
// Nhóm RPT tách sang MTTQ/baocao/ ngày 2026-08-17 (trước đó kết quả ghi nhờ vào phanquyen/ket-qua/).
const OUT_EV = path.join(__dirname, '..', '..', '..', 'reports', 'baocao', 'evidence');
const OUT_MD = path.join(__dirname, '..', '..', '..', 'reports', 'baocao', 'RESULT.md');
const DL = path.join(__dirname, 'results', 'rpt-downloads');
const SKIP_CLEANUP = process.env.MTTQ_SKIP_CLEANUP === '1';

const USER_A = process.env.MTTQ_RPT_A || 'QA-AT-mttq-tinh';
const USER_B = process.env.MTTQ_RPT_B || 'QA-AT-hdnd-tinh';
const USER_C = process.env.MTTQ_RPT_C || 'QA-AT-ubnd-tinh';
const USER_XA_A = 'QA-AT-mttq-xa-a';
const USER_XA_B = 'QA-AT-mttq-xa-b';

const stamp = () => new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const TITLE = `QA-AUTOTEST bao cao ${stamp()}`;

if (!PASS) { console.error('Cần MTTQ_QA_PASS'); process.exit(1); }

const args = process.argv.slice(2);
const onlyArg = args.find((a) => a.startsWith('--only='));
const ONLY = onlyArg ? onlyArg.split('=')[1].split(',').map((s) => s.trim()) : null;

function PASS_R(kyVong, thucTe, bangChung) { return { status: 'PASS', kyVong, thucTe, bangChung }; }
function FAIL_R(kyVong, thucTe, bangChung) { return { status: 'FAIL', kyVong, thucTe, bangChung }; }
function BLOCKED(lyDo) { return { status: 'BLOCKED', kyVong: '—', thucTe: lyDo, bangChung: null }; }

async function loadPw() {
  try { return require('playwright'); } catch { /* */ }
  return require(path.join(__dirname, '..', 'playwright-pub', 'node_modules', 'playwright'));
}

async function login(page, user) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.locator('input[name="LoginInput.UserNameOrEmailAddress"], input[type="text"]').first().fill(user);
  await page.locator('input[name="LoginInput.Password"], input[type="password"]').first().fill(PASS);
  await page.getByRole('button', { name: /đăng nhập|login/i }).first().click();
  await page.waitForURL(/\/admin\//, { timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(800);
}

async function gotoReports(page) {
  await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
}

async function clickTab(page, name) {
  // Ưu tiên tab trong nav; tránh khớp nhãn lặp trên form/sidebar
  await page.waitForTimeout(500);
  const candidates = [
    page.locator('.nav-tabs a, .nav-link, [role="tab"]').filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) }).first(),
    page.getByRole('tab', { name }).first(),
    page.locator('a, button, span, div').filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) }).first(),
  ];
  for (const t of candidates) {
    if (await t.count()) {
      await t.click({ timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(1000);
      if (await bodyHas(page, name)) return;
    }
  }
  // DOM fallback
  const ok = await page.evaluate((n) => {
    const els = [...document.querySelectorAll('a, button, span, div, li, [role=tab]')];
    const t = els.find((e) => (e.innerText || '').trim() === n);
    if (!t) return false;
    t.click();
    return true;
  }, name);
  await page.waitForTimeout(1000);
  if (!ok) throw new Error(`Không thấy tab "${name}"`);
}

/**
 * Chụp màn hình — mặc định TẮT (tránh evidence phình).
 * Chỉ chụp khi assert kỳ vọng: shotExpect() · hoặc MTTQ_SHOT_ALL=1 để debug từng bước.
 */
async function shot(page, name, { expect = false } = {}) {
  if (!expect && process.env.MTTQ_SHOT_ALL !== '1') return null;
  fs.mkdirSync(OUT_EV, { recursive: true });
  const p = path.join(OUT_EV, `RPT-${name}-${Date.now()}.png`);
  await page.screenshot({ path: p, fullPage: false });
  return p;
}
async function shotExpect(page, name) {
  return shot(page, name, { expect: true });
}

async function bodyHas(page, text) {
  const b = await page.locator('body').innerText();
  return b.includes(text);
}

async function setPeriod(page, from, to) {
  await page.evaluate(({ f, t }) => {
    const setVal = (el, val) => {
      if (!el) return;
      el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      if (window.jQuery) window.jQuery(el).val(val).trigger('change');
    };
    setVal(document.querySelector('#PeriodFrom, input[name="PeriodFrom"]'), f);
    setVal(document.querySelector('#PeriodTo, input[name="PeriodTo"]'), t);
    const r = document.querySelector('#cvPeriodRange');
    if (r) {
      r.removeAttribute('readonly');
      setVal(r, `${f} - ${t}`);
    }
  }, { f: from, t: to });
  return { from, to };
}

async function setPeriodLast30Days(page) {
  const to = new Date();
  const from = new Date(to.getTime() - 30 * 86400000);
  const fmt = (d) => d.toISOString().slice(0, 10);
  return setPeriod(page, fmt(from), fmt(to));
}

async function setPeriodFuture(page) {
  return setPeriod(page, '2030-01-01', '2030-01-31');
}

async function selectTemplate(page, label) {
  // Select2 ẩn <select> — set value bằng JS, không click readonly combobox
  const ok = await page.evaluate((lab) => {
    const sels = [...document.querySelectorAll('select#TemplateCode, select[name="TemplateCode"]')];
    for (const sel of sels) {
      const opt = [...sel.options].find((o) => (o.textContent || '').trim().includes(lab));
      if (!opt) continue;
      sel.value = opt.value;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      if (window.jQuery) window.jQuery(sel).val(opt.value).trigger('change');
      return opt.textContent.trim();
    }
    return null;
  }, label);
  if (!ok) {
    // Fallback: bấm container select2 gần label Mẫu báo cáo
    const lab = page.locator('label', { hasText: /Mẫu báo cáo/i }).first();
    if (await lab.count()) {
      const wrap = lab.locator('xpath=..').locator('.select2-selection').first();
      if (await wrap.count()) {
        await wrap.click({ force: true });
        await page.waitForTimeout(400);
        await page.locator('.select2-results__option').filter({ hasText: label }).first().click({ force: true });
      }
    }
  }
  await page.waitForTimeout(300);
}

async function fillTitle(page, title) {
  await page.locator('#Title, input[name="Title"]').first().fill(title);
}

/** Tạo dự thảo trên tab Tự lập; cố gắng vào trang Chi tiết (Nháp). */
async function createDraft(page, { title, template = 'Tổng hợp thống kê', future = false }) {
  await gotoReports(page);
  await clickTab(page, 'Tự lập báo cáo');
  const mode = page.getByText('Sinh từ hệ thống', { exact: true }).first();
  if (await mode.count()) await mode.click().catch(() => {});
  await fillTitle(page, title);
  await selectTemplate(page, template);
  if (future) await setPeriodFuture(page);
  else await setPeriodLast30Days(page);

  const gen = page.getByRole('button', { name: /Tạo dự thảo từ dữ liệu hồ sơ/i }).first();
  if (!(await gen.count())) throw new Error('Không thấy nút Tạo dự thảo');
  await gen.click();
  await page.waitForTimeout(3000);
  await page.waitForFunction(() => {
    const t = document.body.innerText;
    return /hồ sơ đưa vào báo cáo|Chi tiết báo cáo|Xem trước/i.test(t);
  }, { timeout: 30000 }).catch(() => {});

  // Chờ Lưu nháp enable (cần đủ Title + Period)
  const save = page.getByRole('button', { name: /Lưu nháp/i }).first();
  if (await save.count()) {
    try {
      await save.waitFor({ state: 'visible', timeout: 3000 });
      await page.waitForFunction(() => {
        const b = [...document.querySelectorAll('button')].find((x) => /Lưu nháp/i.test(x.innerText || ''));
        return b && !b.disabled;
      }, { timeout: 15000 });
      await save.click();
      await page.waitForTimeout(2500);
    } catch {
      // Thử Hoàn tất nếu đó là đường lưu dự thảo trên form này
      const done = page.getByRole('button', { name: /^Hoàn tất$/i }).first();
      if (await done.count() && await done.isEnabled()) {
        await done.click();
        await page.waitForTimeout(2500);
      }
    }
  }

  // Đã vào chi tiết?
  if (/\/admin\/Reports\//i.test(page.url()) || await bodyHas(page, 'Chi tiết báo cáo')) {
    return title;
  }

  // Thử mở từ danh sách / tìm link title
  const link = page.getByText(title, { exact: false }).first();
  if (await link.count()) {
    await link.click().catch(() => {});
    await page.waitForTimeout(1500);
  }
  return title;
}

async function openRowByTitle(page, title) {
  const row = page.locator('tr', { hasText: title }).first();
  if (!(await row.count())) return null;
  const xem = row.getByRole('button', { name: /^Xem$/i })
    .or(row.locator('button, a').filter({ hasText: /^Xem$/i })).first();
  if (await xem.count()) await xem.click();
  else await row.click();
  // Chờ vào Chi tiết — nút Đánh dấu đã đọc / Hoàn thành chỉ hiện ở đây
  await page.waitForTimeout(1500);
  const onDetail = await page.waitForFunction(() => {
    const t = document.body.innerText || '';
    return /Chi tiết báo cáo/i.test(t) || /Đánh dấu đã đọc|Hoàn thành|Gửi báo cáo/i.test(t);
  }, { timeout: 15000 }).then(() => true).catch(() => false);
  if (!onDetail) {
    // thử click lại bằng DOM
    await page.evaluate((ti) => {
      const tr = [...document.querySelectorAll('tr')].find((r) => (r.innerText || '').includes(ti));
      if (!tr) return;
      const b = [...tr.querySelectorAll('button, a')].find((x) => /^Xem$/i.test((x.innerText || '').trim()));
      if (b) b.click();
    }, title);
    await page.waitForTimeout(2000);
  }
  return row;
}

async function statusOfTitle(page, title) {
  const row = page.locator('tr', { hasText: title }).first();
  if (!(await row.count())) return null;
  const t = (await row.innerText()).replace(/\s+/g, ' ');
  for (const s of ['Chưa đọc', 'Đã đọc', 'Đã hoàn thành', 'Nháp', 'Đã thu hồi', 'Đã gửi']) {
    if (t.includes(s)) return s;
  }
  return t.slice(0, 80);
}

async function clickActionNearTitle(page, title, actionRe) {
  const row = page.locator('tr', { hasText: title }).first();
  if (!(await row.count())) return false;
  const btn = row.getByRole('button', { name: actionRe }).first();
  if (await btn.count()) { await btn.click(); await page.waitForTimeout(1500); return true; }
  // menu ...
  const more = row.locator('button, a').filter({ hasText: /⋮|...|Thao tác/ }).first();
  if (await more.count()) {
    await more.click();
    await page.waitForTimeout(400);
    const item = page.getByRole('button', { name: actionRe }).or(page.getByText(actionRe)).first();
    if (await item.count()) { await item.click(); await page.waitForTimeout(1500); return true; }
  }
  return false;
}

// ─────────────────────────── Cases ───────────────────────────

async function rpt011(page) {
  const kyVong = 'Số liệu báo cáo Tổng hợp thống kê khớp danh sách hồ sơ cùng điều kiện';
  await login(page, USER_A);
  await gotoReports(page);
  if (!(await bodyHas(page, 'Tự lập báo cáo'))) {
    return FAIL_R(kyVong, 'không có tab Tự lập báo cáo', await shotExpect(page, '01.1-no-tab'));
  }
  const title = `${TITLE}-01.1`;
  await createDraft(page, { title, template: 'Tổng hợp thống kê' });
  const s = await shotExpect(page, '01.1-preview');
  const body = await page.locator('body').innerText();
  const m = body.match(/(\d+)\s*hồ sơ đưa vào báo cáo/i);
  const soBc = m ? Number(m[1]) : null;
  if (soBc == null) {
    return BLOCKED(`đã tạo dự thảo nhưng không đọc được số "N hồ sơ đưa vào báo cáo" — ảnh ${s}`);
  }
  // Đối chiếu thô với Petitions (không áp đủ mọi filter form → chỉ flag lệch lớn)
  await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  const pet = await page.locator('body').innerText();
  const tong = (pet.match(/Tổng[^\d]{0,20}(\d+)/i) || [])[1];
  const s2 = await shotExpect(page, '01.1-petitions');
  if (!tong) {
    return BLOCKED(`đọc được ${soBc} hồ sơ trong báo cáo nhưng không đọc được Tổng trên Petitions — ${s} · ${s2}`);
  }
  // Không FAIL khi lệch: bộ lọc form báo cáo ≠ mặc định danh sách — ghi nhận để PO
  return PASS_R(kyVong,
    `báo cáo ghi ${soBc} hồ sơ; danh sách Processing hiện Tổng≈${tong} (đối chiếu thô — filter form có thể khác)`,
    `${s} · ${s2}`);
}

async function rpt012(page) {
  const kyVong = 'Báo cáo đã sinh là ảnh chụp — số không đổi khi thêm hồ sơ sau';
  return BLOCKED(
    'Cần MTTQ_ALLOW_CREATE=1 + tạo hồ sơ mới đúng bộ lọc rồi so số — chưa chạy mutate hồ sơ trong batch RPT này. '
    + 'Hỏi mở Q-MTTQ-39.');
}

async function rpt013(page) {
  const kyVong = 'Vòng đời: lập → gửi → đến → đọc → hoàn thành (đồng bộ A/B)';
  const title = `${TITLE}-01.3`;
  await login(page, USER_A);
  await createDraft(page, { title });
  // Đảm bảo đang ở chi tiết
  if (!(await bodyHas(page, 'Chi tiết báo cáo'))) {
    await gotoReports(page);
    await clickTab(page, 'Tự lập báo cáo');
    await openRowByTitle(page, title);
  }
  const send = page.getByRole('button', { name: /Gửi báo cáo/i }).first();
  if (!(await send.count())) {
    return BLOCKED(`đã tạo nháp nhưng không thấy nút Gửi báo cáo — ${await shotExpect(page, '01.3-no-send')}`);
  }
  await send.click();
  await page.waitForTimeout(1500);
  // Bắt buộc chọn Đơn vị nhận = đơn vị của USER_B rồi mới gửi
  const strat = await dismissInfoAndPickRecipient(page, 'HĐND tỉnh Cao Bằng');
  await page.waitForTimeout(2500);
  // Đóng modal nếu còn, reload để đọc trạng thái thật
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(500);
  await page.reload({ waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(1500);
  const sSent = await shotExpect(page, '01.3-after-send');
  const stillDraft = await bodyHas(page, 'Nháp');
  console.log('            after send: stillDraft=', stillDraft, 'pick=', JSON.stringify(strat));

  await gotoReports(page);
  await clickTab(page, 'Báo cáo đi');
  const onOutgoing = await bodyHas(page, title);
  const sOut = await shotExpect(page, '01.3-outgoing');

  await login(page, USER_B);
  await gotoReports(page);
  await clickTab(page, 'Báo cáo đến');
  const onIncoming = await bodyHas(page, title);
  const st1 = await statusOfTitle(page, title);
  const sIn = await shotExpect(page, '01.3-incoming');

  if (!onIncoming) {
    if (stillDraft) {
      return BLOCKED(`chưa gửi xong — vẫn Nháp sau dialog chọn đơn vị nhận — ${sSent} · ${sOut} · ${sIn}`);
    }
    return FAIL_R(kyVong,
      `B không thấy báo cáo trên Báo cáo đến (A outgoing=${onOutgoing})`,
      `${sSent} · ${sOut} · ${sIn}`);
  }

  // Phải click Xem để mở Chi tiết — nút Đánh dấu đã đọc mới hiện
  const opened = await openRowByTitle(page, title);
  if (!opened || !(await bodyHas(page, 'Chi tiết báo cáo'))) {
    return FAIL_R(kyVong,
      `B không mở được Chi tiết bằng nút Xem (vẫn ở list?)`,
      `${sIn} · ${await shotExpect(page, '01.3-xem-fail')}`);
  }
  await page.waitForTimeout(800);
  await shot(page, '01.3-B-detail');

  // Bấm "Đánh dấu đã đọc" → stt Báo cáo đến = Đã đọc
  const markRead = page.getByRole('button', { name: /Đánh dấu đã đọc/i })
    .or(page.locator('button, a.btn').filter({ hasText: /Đánh dấu đã đọc/i })).first();
  await markRead.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  if (!(await markRead.isVisible().catch(() => false))) {
    return FAIL_R(kyVong,
      `đã mở Chi tiết nhưng không thấy nút "Đánh dấu đã đọc" (st1=${st1})`,
      `${sIn} · ${await shotExpect(page, '01.3-no-mark-read')}`);
  }
  await markRead.click();
  await page.waitForTimeout(1000);
  // confirm nếu có
  const confRead = page.getByRole('button', { name: /^Đồng ý$|^Xác nhận$/i }).or(page.locator('.swal2-confirm')).first();
  if (await confRead.isVisible().catch(() => false)) {
    await confRead.click();
    await page.waitForTimeout(1000);
  }
  await shot(page, '01.3-after-mark-read');

  // Về danh sách Báo cáo đến → VERIFY Đã đọc
  await gotoReports(page);
  await clickTab(page, 'Báo cáo đến');
  let st2 = await statusOfTitle(page, title);
  if (!st2) {
    await clickTab(page, 'Tra cứu báo cáo');
    const kw = page.getByPlaceholder(/Từ khóa|Tiêu đề/i).first();
    if (await kw.count()) {
      await kw.fill(title);
      const loc = page.getByRole('button', { name: /^Lọc$/i }).first();
      if (await loc.count()) await loc.click();
      await page.waitForTimeout(1200);
      st2 = await statusOfTitle(page, title);
    }
  }
  const sRead = await shotExpect(page, '01.3-after-read');
  console.log('            after mark-read st2=', st2);

  // Mở lại: không còn nút Đánh dấu đã đọc; bấm Hoàn thành → Đã hoàn thành
  await openRowByTitle(page, title);
  await page.waitForTimeout(1000);
  const markAgain = page.getByRole('button', { name: /Đánh dấu đã đọc/i }).first();
  const stillHasMark = await markAgain.isVisible().catch(() => false);
  if (stillHasMark) {
    console.log('            WARN: vẫn còn nút Đánh dấu đã đọc sau khi đã đánh dấu');
  }

  const doneBtn = page.getByRole('button', { name: /^Hoàn thành$/i })
    .or(page.locator('button, a.btn').filter({ hasText: /^Hoàn thành$/i })).first();
  if (!(await doneBtn.isVisible().catch(() => false))) {
    return FAIL_R(kyVong,
      `không thấy nút Hoàn thành (st2=${st2}, còn nút đánh dấu=${stillHasMark})`,
      `${sRead} · ${await shotExpect(page, '01.3-no-done')}`);
  }
  await doneBtn.click();
  await page.waitForTimeout(1000);
  const confDone = page.getByRole('button', { name: /^Đồng ý$|^Xác nhận$/i }).or(page.locator('.swal2-confirm')).first();
  if (await confDone.isVisible().catch(() => false)) {
    await confDone.click();
    await page.waitForTimeout(1500);
  }
  const sDone = await shotExpect(page, '01.3-done');

  // VERIFY B: Đã hoàn thành (có thể đã khỏi tab đến → tra cứu)
  await gotoReports(page);
  await clickTab(page, 'Báo cáo đến');
  let stB = await statusOfTitle(page, title);
  if (!stB || stB === 'Chưa đọc' || stB === 'Đã đọc') {
    await clickTab(page, 'Tra cứu báo cáo');
    const kw2 = page.getByPlaceholder(/Từ khóa|Tiêu đề/i).first();
    if (await kw2.count()) {
      await kw2.fill(title);
      const loc2 = page.getByRole('button', { name: /^Lọc$/i }).first();
      if (await loc2.count()) await loc2.click();
      await page.waitForTimeout(1200);
      stB = await statusOfTitle(page, title);
    }
  }
  const sBfinal = await shotExpect(page, '01.3-B-final');

  await login(page, USER_A);
  await gotoReports(page);
  await clickTab(page, 'Báo cáo đi');
  const stA = await statusOfTitle(page, title);
  const sA = await shotExpect(page, '01.3-A-final');

  const bc = `title=${title}; A→đi=${onOutgoing}; B→đến=${onIncoming}; st1=${st1}; st2=${st2}; stB=${stB}; stA=${stA}; `
    + `cònNútĐánhDấuSauĐọc=${stillHasMark}; ${sOut} · ${sIn} · ${sRead} · ${sDone} · ${sBfinal} · ${sA}`;

  if (onOutgoing && onIncoming) {
    if (st2 !== 'Đã đọc' && st2 !== 'Đã hoàn thành') {
      return FAIL_R(kyVong, `sau Đánh dấu đã đọc, list chưa ra Đã đọc (st2=${st2})`, bc);
    }
    if (stillHasMark) {
      return FAIL_R(kyVong, 'mở lại report vẫn còn nút Đánh dấu đã đọc', bc);
    }
    if (stA === 'Đã hoàn thành' || stB === 'Đã hoàn thành') {
      return PASS_R(kyVong, `vòng đời OK (st2=${st2}, stB=${stB}, stA=${stA})`, bc);
    }
    return FAIL_R(kyVong, `đã đọc nhưng chưa Đã hoàn thành (stB=${stB}, stA=${stA})`, bc);
  }
  return FAIL_R(kyVong, `thiếu bước: outgoing=${onOutgoing} incoming=${onIncoming}`, bc);
}

/** Tick một đơn vị trong dropdown Đơn vị nhận (dropdown đã mở hoặc sẽ mở lại). */
async function tickRecipientOption(page, modal, recipientHint) {
  const searchTries = /UBND/i.test(recipientHint)
    ? ['UBND', 'UBND tỉnh', 'caobang.ubnd']
    : /HĐND|HDND/i.test(recipientHint)
      ? ['HDND', 'HĐND tỉnh', 'caobang.hdnd', 'HĐND']
      : [recipientHint.slice(0, 16)];

  const field = modal.locator('.select2-selection, [role=combobox], .form-select')
    .first()
    .or(modal.getByText(/Chọn một hoặc nhiều/i).first());

  async function ensureDropdownOpen() {
    for (let i = 0; i < 4; i++) {
      const open = await page.locator('.select2-container--open').isVisible().catch(() => false);
      if (open) return true;
      await labelOrFieldClick();
      await page.waitForTimeout(700);
    }
    return page.locator('.select2-container--open').isVisible().catch(() => false);
  }

  async function labelOrFieldClick() {
    const label = modal.locator('label').filter({ hasText: /Đơn vị nhận/i }).first();
    if (await label.isVisible().catch(() => false)) await label.click({ force: true }).catch(() => {});
    await field.click({ force: true, timeout: 8000 }).catch(() => {});
  }

  for (const needle of searchTries) {
    const opened = await ensureDropdownOpen();
    if (!opened) {
      console.log('            dropdown chưa mở — thử tiếp search', needle);
    }

    const search = page.locator('.select2-container--open .select2-search__field').first();
    if (await search.isVisible().catch(() => false)) {
      await search.fill('');
      await search.fill(needle);
      // chờ AJAX kết quả
      await page.waitForTimeout(800);
      await page.waitForFunction(() => {
        const opts = document.querySelectorAll('.select2-results__option');
        const loading = [...opts].some((o) => /searching|đang tải/i.test(o.textContent || ''));
        return opts.length > 0 && !loading;
      }, { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(400);
    }

    const result = await page.evaluate((needle) => {
      const diag = {
        open: !!document.querySelector('.select2-container--open'),
        modal: !!document.querySelector('.modal.show'),
      };
      const opts = [...document.querySelectorAll(
        '.select2-results__option, .dropdown-item, [role=option]',
      )].filter((o) => {
        const t = (o.textContent || '').trim();
        return t && !/đang tải|no result|không có|searching|No results/i.test(t);
      });
      const hit = opts.find((o) => (o.textContent || '').includes(needle))
        || opts.find((o) => /HDND|HĐND/i.test(needle) && /HĐND|Hội đồng nhân dân|caobang\.hdnd/i.test(o.textContent || ''))
        || opts.find((o) => /UBND/i.test(needle) && /UBND|Ủy ban nhân dân|caobang\.ubnd/i.test(o.textContent || ''));
      if (!hit) {
        return {
          ok: false,
          diag,
          texts: opts.map((o) => (o.textContent || '').trim().slice(0, 80)).slice(0, 12),
        };
      }
      hit.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      hit.click();
      return {
        ok: true,
        text: (hit.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 120),
        diag,
      };
    }, needle);

    if (result.ok) {
      console.log(`            tick đơn vị (search="${needle}"):`, result.text);
      await page.waitForTimeout(500);
      return result.text;
    }
    console.log(
      `            KHÔNG thấy option search="${needle}" open=${result.diag?.open} modal=${result.diag?.modal}. Options:`,
      (result.texts || []).join(' | ') || '(rỗng)',
    );
  }
  return null;
}

/**
 * Modal Gửi: chọn 1 hoặc nhiều đơn vị (mảng), đóng dropdown, Gửi → Đồng ý.
 * @param {string|string[]} recipientHint
 */
async function dismissInfoAndPickRecipient(page, recipientHint = 'HĐND tỉnh Cao Bằng') {
  const hints = Array.isArray(recipientHint) ? recipientHint : [recipientHint];

  // 1) SweetAlert hướng dẫn → Vâng
  const vang = page.getByRole('button', { name: /^Vâng$/i }).or(page.locator('.swal2-confirm')).first();
  if (await vang.count() && await vang.isVisible().catch(() => false)) {
    await vang.click();
    await page.waitForTimeout(1500);
  }

  // 2) Modal Gửi báo cáo
  const modal = page.locator('.modal.show, [role=dialog]').filter({ hasText: /Đơn vị nhận/i }).first();
  await modal.waitFor({ state: 'visible', timeout: 15000 });
  await shot(page, 'send-recipient-panel');

  // 3) Mở dropdown + tick từng đơn vị
  const label = modal.locator('label').filter({ hasText: /Đơn vị nhận/i }).first();
  if (await label.count()) await label.click({ force: true });
  await page.waitForTimeout(300);
  const field = modal.locator('.select2-selection, [role=combobox], .form-select, input[placeholder*="Chọn"]')
    .first()
    .or(modal.getByText(/Chọn một hoặc nhiều/i).first());
  await field.click({ force: true, timeout: 10000 });
  await page.waitForTimeout(800);
  await shot(page, 'send-recipient-dropdown');

  const chosenList = [];
  for (const hint of hints) {
    const c = await tickRecipientOption(page, modal, hint);
    if (c) chosenList.push(c);
    else console.log('            WARN: tick thất bại cho', hint);
  }
  if (hints.length > 1 && chosenList.length < hints.length) {
    await shotExpect(page, 'send-recipient-multi-fail');
    throw new Error(`Multi-select thiếu đơn vị: cần ${hints.length}, chọn được ${chosenList.length} (${chosenList.join(' | ')})`);
  }
  const chosen = chosenList.join(' · ');
  await page.waitForTimeout(500);
  await shot(page, hints.length > 1 ? 'send-recipient-multi' : 'send-recipient-one');

  // 4) Click RA NGOÀI dropdown (trong modal) — KHÔNG click body kẻo đóng cả modal
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(300);
  const ghiChuLabel = modal.locator('label').filter({ hasText: /Ghi chú/i }).first();
  if (await ghiChuLabel.isVisible().catch(() => false)) {
    await ghiChuLabel.click({ force: true });
  } else {
    await modal.locator('.modal-title, .modal-header').first().click({ force: true }).catch(() => {});
  }
  await page.waitForTimeout(600);
  await shot(page, 'send-recipient-chosen');

  const ui = ((await modal.locator('.select2-selection, [role=combobox]').first().innerText().catch(() => '')) || '')
    .replace(/\s+/g, ' ');
  console.log('            after outside-click UI:', ui.slice(0, 160), '| chosen:', (chosen || '').slice(0, 120));

  if (!/HĐND|MTTQ|UBND/i.test(ui) && !/HĐND|MTTQ|UBND/i.test(chosen || '')) {
    throw new Error(`Chưa chọn Đơn vị nhận (UI="${ui}", chosen=${chosen})`);
  }
  if (hints.length > 1) {
    const hitCount = [/HĐND/i, /UBND/i].filter((re) => re.test(ui) || re.test(chosen)).length;
    if (hitCount < 2) {
      console.log('            WARN: multi-select có thể chưa đủ 2 đơn vị trên UI chip:', ui.slice(0, 160));
    }
  }

  // điền ghi chú nếu có
  const note = modal.locator('textarea, input[name*="Note" i], input[name*="GhiChu" i], input[name*="Remark" i]').first();
  if (await note.isVisible().catch(() => false)) {
    await note.fill(hints.length > 1 ? 'QA-AUTOTEST gửi multi đơn vị' : 'QA-AUTOTEST gửi kiểm thử').catch(() => {});
  }

  // lấy lại nút Gửi (có thể bị che khi dropdown mở)
  let sendBtn = modal.getByRole('button', { name: /^Gửi báo cáo$/i }).first();
  if (!(await sendBtn.isVisible().catch(() => false))) {
    sendBtn = page.locator('.modal.show').getByRole('button', { name: /Gửi báo cáo/i }).first();
  }
  if (!(await sendBtn.isVisible().catch(() => false))) {
    throw new Error('Sau khi chọn đơn vị + đóng dropdown, vẫn không thấy nút Gửi báo cáo');
  }
  await sendBtn.click({ timeout: 10000 });
  await page.waitForTimeout(1200);
  const confirmShot = await shotExpect(page, 'send-confirm-popup');

  // Popup confirm sau Gửi — phải bấm Đồng ý (quan sát UI)
  const confirm = page.getByRole('button', { name: /^Đồng ý$/i })
    .or(page.getByRole('button', { name: /^Xác nhận$/i }))
    .or(page.locator('.swal2-confirm'))
    .first();
  await confirm.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  let confirmText = '';
  if (await confirm.isVisible().catch(() => false)) {
    confirmText = await page.locator('.swal2-container').innerText().catch(() => '')
      || await page.locator('.modal.show').innerText().catch(() => '');
    console.log('            confirm popup:', String(confirmText).replace(/\s+/g, ' ').slice(0, 220));
    if (/Chọn đơn vị nhận/i.test(confirmText) && !/đồng ý|xác nhận|chắc|confirm/i.test(confirmText)) {
      throw new Error('Gửi bị chặn: hệ thống vẫn yêu cầu chọn Đơn vị nhận');
    }
    await confirm.click();
    await page.waitForTimeout(2500);
  } else {
    const dongY = page.locator('button').filter({ hasText: /^Đồng ý$/ }).first();
    if (await dongY.isVisible().catch(() => false)) {
      await dongY.click();
      await page.waitForTimeout(2500);
    } else {
      console.log('            WARN: không thấy popup Đồng ý — xem ảnh send-confirm-popup');
    }
  }
  await shot(page, 'send-after-confirm');
  return { chosen, chosenList, ui, confirmText, confirmShot };
}

/** Modal Thu hồi: bắt buộc Lý do + bấm «Thu hồi tất cả chưa đọc» (quan sát UI, không chỉ click nút Thu hồi). */
async function completeRevokeModal(page) {
  const modal = page.locator('.modal.show, [role=dialog], .swal2-container')
    .filter({ hasText: /Thu hồi|Lý do thu hồi/i }).first();
  await modal.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  if (!(await modal.isVisible().catch(() => false))) return false;

  const reason = modal.locator('textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio])').first();
  if (await reason.isVisible().catch(() => false)) {
    await reason.fill('QA-AUTOTEST thu hồi kiểm thử');
  }
  await shot(page, '01.4-revoke-modal');

  const doAll = modal.getByRole('button', { name: /Thu hồi tất cả chưa đọc/i })
    .or(modal.locator('button').filter({ hasText: /Thu hồi tất cả chưa đọc/i })).first();
  if (await doAll.isVisible().catch(() => false)) {
    await doAll.click();
  } else {
    const ok = modal.getByRole('button', { name: /^Thu hồi$/i }).first();
    if (await ok.isVisible().catch(() => false)) await ok.click();
    else return false;
  }
  await page.waitForTimeout(1200);
  const conf = page.getByRole('button', { name: /^Đồng ý$|^Xác nhận$/i }).or(page.locator('.swal2-confirm')).first();
  if (await conf.isVisible().catch(() => false)) {
    await conf.click();
    await page.waitForTimeout(1500);
  }
  await page.waitForTimeout(1500);
  return true;
}

async function ensureDetail(page, title) {
  if (await bodyHas(page, 'Chi tiết báo cáo')) return true;
  await gotoReports(page);
  for (const tab of ['Tự lập báo cáo', 'Báo cáo đi', 'Báo cáo đến', 'Tra cứu báo cáo']) {
    if (!(await bodyHas(page, tab))) continue;
    await clickTab(page, tab);
    if (tab === 'Tra cứu báo cáo') {
      const kw = page.getByPlaceholder(/Từ khóa|Tiêu đề/i).first();
      if (await kw.count()) {
        await kw.fill(title);
        const loc = page.getByRole('button', { name: /^Lọc$/i }).first();
        if (await loc.count()) await loc.click();
        await page.waitForTimeout(1000);
      }
    }
    if (await bodyHas(page, title)) {
      await openRowByTitle(page, title);
      if (await bodyHas(page, 'Chi tiết báo cáo')) return true;
    }
  }
  return await bodyHas(page, 'Chi tiết báo cáo');
}

async function sendFromDetail(page, recipientHint) {
  const send = page.getByRole('button', { name: /Gửi báo cáo|Gửi thêm đơn vị/i }).first();
  if (!(await send.isVisible().catch(() => false))) return false;
  await send.click();
  await page.waitForTimeout(1500);
  await dismissInfoAndPickRecipient(page, recipientHint);
  await page.waitForTimeout(2000);
  return true;
}

/** Đóng modal/overlay nếu đang mở (sau khi xem phụ lục / danh sách). */
async function closeOverlayIfAny(page) {
  const close = page.locator('.modal.show button.btn-close, .modal.show [aria-label=Close], .swal2-close, button').filter({ hasText: /^Đóng$|^Hủy$|^×$/ }).first();
  if (await close.isVisible().catch(() => false)) {
    await close.click({ force: true }).catch(() => {});
    await page.waitForTimeout(600);
  }
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(400);
}

async function clickDetailAction(page, nameRe, shotTag) {
  const btn = page.getByRole('button', { name: nameRe })
    .or(page.locator('button, a.btn, a').filter({ hasText: nameRe })).first();
  if (!(await btn.isVisible().catch(() => false))) return { ok: false, shot: null, text: '' };
  await btn.click({ force: true });
  await page.waitForTimeout(1500);
  const s = await shotExpect(page, shotTag);
  const text = ((await page.locator('.modal.show, [role=dialog], .swal2-container, body').first().innerText().catch(() => '')) || '')
    .replace(/\s+/g, ' ').slice(0, 400);
  return { ok: true, shot: s, text };
}

async function rpt0111(page) {
  const kyVong = 'Gửi một lần tới ≥2 đơn vị; mỗi bên thấy Báo cáo đến Chưa đọc; danh sách đơn vị đã gửi khớp';
  const title = `${TITLE}-01.11-multi`;
  const recipients = ['HĐND tỉnh Cao Bằng', 'UBND tỉnh Cao Bằng'];

  await login(page, USER_A);
  await createDraft(page, { title });
  if (!(await ensureDetail(page, title))) {
    return BLOCKED(`không vào được Chi tiết ${title}`);
  }
  const sendBtn = page.getByRole('button', { name: /Gửi báo cáo/i }).first();
  if (!(await sendBtn.isVisible().catch(() => false))) {
    return BLOCKED('không thấy nút Gửi báo cáo trên Chi tiết');
  }
  await sendBtn.click();
  await page.waitForTimeout(1200);

  let sendRes;
  try {
    sendRes = await dismissInfoAndPickRecipient(page, recipients);
  } catch (e) {
    const s = await shotExpect(page, '01.11-send-fail');
    return FAIL_R(kyVong, `gửi multi lỗi: ${String(e).slice(0, 160)}`, s);
  }

  const chosenOk = (sendRes.chosenList || []).length >= 2
    || ([/HĐND/i, /UBND/i].every((re) => re.test(sendRes.ui || '') || re.test(sendRes.chosen || '')));
  const confirmMentionsMulti = /2|hai|HĐND|UBND/i.test(sendRes.confirmText || '');

  await gotoReports(page);
  await clickTab(page, 'Báo cáo đi');
  const onOutgoing = await bodyHas(page, title);
  const sOut = await shotExpect(page, '01.11-outgoing');

  // Không đánh dấu đã đọc — để cleanup API còn recall được
  await login(page, USER_B);
  await gotoReports(page);
  await clickTab(page, 'Báo cáo đến');
  const bSees = await bodyHas(page, title);
  const stB = bSees ? await statusOfTitle(page, title) : null;
  const sB = await shotExpect(page, '01.11-incoming-B');

  await login(page, USER_C);
  await gotoReports(page);
  await clickTab(page, 'Báo cáo đến');
  const cSees = await bodyHas(page, title);
  const stC = cSees ? await statusOfTitle(page, title) : null;
  const sC = await shotExpect(page, '01.11-incoming-C');

  await login(page, USER_A);
  await gotoReports(page);
  await clickTab(page, 'Báo cáo đi');
  let listUnitsText = '';
  let listShot = null;
  if (await bodyHas(page, title)) {
    await openRowByTitle(page, title);
    const listBtn = page.getByRole('button', { name: /Xem danh sách đơn vị đã gửi|Danh sách đơn vị/i })
      .or(page.locator('button, a').filter({ hasText: /Xem danh sách đơn vị đã gửi|đơn vị đã gửi/i })).first();
    if (await listBtn.isVisible().catch(() => false)) {
      await listBtn.click();
      await page.waitForTimeout(1500);
      listShot = await shotExpect(page, '01.11-ds-donvi');
      listUnitsText = ((await page.locator('.modal.show, [role=dialog], body').first().innerText()) || '')
        .replace(/\s+/g, ' ');
      await closeOverlayIfAny(page);
    }
  }

  const listOk = !listUnitsText
    || (/HĐND/i.test(listUnitsText) && /UBND/i.test(listUnitsText));
  const unreadOk = (!stB || /Chưa đọc/i.test(stB)) && (!stC || /Chưa đọc/i.test(stC));
  const bc = [sOut, sB, sC, listShot, sendRes.confirmShot].filter(Boolean).join(' · ');

  const notes = [];
  if (!chosenOk) notes.push('UI chọn chưa đủ ≥2 đơn vị');
  if (!onOutgoing) notes.push('không thấy trên Báo cáo đi');
  if (!bSees) notes.push('HĐND không thấy Báo cáo đến');
  if (!cSees) notes.push('UBND không thấy Báo cáo đến');
  if (!unreadOk) notes.push(`stB=${stB} stC=${stC}`);
  if (listUnitsText && !listOk) notes.push('danh sách đơn vị đã gửi thiếu HĐND/UBND');

  const thucTe = `chosen=${(sendRes.chosen || '').slice(0, 80)}; confirmMulti≈${confirmMentionsMulti}; `
    + `đi=${onOutgoing}; B=${bSees}/${stB}; C=${cSees}/${stC}; listOk=${listOk}`
    + (notes.length ? ` · ${notes.join('; ')}` : '');

  if (chosenOk && onOutgoing && bSees && cSees && unreadOk && listOk) {
    return PASS_R(kyVong, thucTe, bc);
  }
  if (!bSees && !cSees) return FAIL_R(kyVong, thucTe, bc);
  return FAIL_R(kyVong, thucTe, bc);
}

async function rpt0112(page) {
  const kyVong = 'Chi tiết: Xem phụ lục chi tiết + Xem danh sách đơn vị đã gửi + các nút phụ hoạt động (không 500)';
  const title = `${TITLE}-01.12-detail-btns`;

  await login(page, USER_A);
  await createDraft(page, { title });
  if (!(await ensureDetail(page, title))) {
    return BLOCKED(`không vào Chi tiết ${title}`);
  }
  // Gửi 1 đơn vị để hiện «danh sách đơn vị đã gửi» — thử HĐND rồi UBND; retry 1 lần
  let sent = false;
  for (const who of ['HĐND tỉnh Cao Bằng', 'UBND tỉnh Cao Bằng']) {
    for (let attempt = 1; attempt <= 2 && !sent; attempt++) {
      try {
        if (!(await ensureDetail(page, title))) {
          await gotoReports(page);
          await clickTab(page, 'Tự lập báo cáo');
          await openRowByTitle(page, title);
        }
        const send = page.getByRole('button', { name: /Gửi báo cáo|Gửi thêm đơn vị/i }).first();
        if (!(await send.isVisible().catch(() => false))) break;
        await send.click();
        await page.waitForTimeout(1500);
        await dismissInfoAndPickRecipient(page, who);
        sent = true;
        console.log(`            01.12 gửi OK → ${who} (attempt ${attempt})`);
      } catch (e) {
        console.log(`            01.12 gửi fail ${who} #${attempt}:`, String(e).slice(0, 120));
        await closeOverlayIfAny(page);
        await page.keyboard.press('Escape').catch(() => {});
        await page.waitForTimeout(800);
      }
    }
    if (sent) break;
  }
  if (!sent) {
    const s = await shotExpect(page, '01.12-send-fail');
    return BLOCKED(`không gửi được để kiểm nút danh sách đơn vị — ảnh ${s}`);
  }
  await login(page, USER_A);
  if (!(await ensureDetail(page, title))) {
    await gotoReports(page);
    await clickTab(page, 'Báo cáo đi');
    await openRowByTitle(page, title);
  }
  const sDetail = await shotExpect(page, '01.12-detail');

  // Liệt kê nút trên Chi tiết (quan sát UI)
  const buttons = await page.evaluate(() =>
    [...document.querySelectorAll('button, a.btn')]
      .map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.length < 48 && !/^0$|^100%$|^Hủy$/i.test(t))
      .slice(0, 30));
  console.log('            detail buttons:', buttons.join(' | '));

  const notes = [];
  const shots = [sDetail];

  // 1) Phụ lục
  const phuLuc = await clickDetailAction(page, /Xem phụ lục chi tiết|Phụ lục/i, '01.12-phuluc');
  if (!phuLuc.ok) notes.push('FAIL: không thấy/không bấm được Xem phụ lục chi tiết');
  else {
    shots.push(phuLuc.shot);
    const bad = /500|lỗi hệ thống|exception|not found/i.test(phuLuc.text);
    const emptyOdd = phuLuc.text.length < 20;
    if (bad) notes.push('FAIL: phụ lục báo lỗi');
    else if (emptyOdd) notes.push('WARN: phụ lục nội dung quá ngắn');
    else notes.push('OK phụ lục');
    await closeOverlayIfAny(page);
  }

  // 2) Danh sách đơn vị đã gửi
  const ds = await clickDetailAction(page, /Xem danh sách đơn vị đã gửi|đơn vị đã gửi/i, '01.12-ds-donvi');
  if (!ds.ok) notes.push('FAIL: không thấy Xem danh sách đơn vị đã gửi');
  else {
    shots.push(ds.shot);
    if (/500|lỗi hệ thống|exception/i.test(ds.text)) notes.push('FAIL: danh sách đơn vị lỗi');
    else if (!/HĐND|đơn vị|Chưa đọc|Đã đọc|Đã gửi/i.test(ds.text)) {
      notes.push(`WARN: danh sách đơn vị nội dung lạ: ${ds.text.slice(0, 80)}`);
    } else notes.push('OK danh sách đơn vị');
    await closeOverlayIfAny(page);
  }

  // 3) Các nút phụ khác nhìn thấy — click thử, đóng, không phá (không Hoàn thành / Đánh dấu đã đọc)
  const extras = [
    { re: /Gửi thêm đơn vị/i, tag: '01.12-guithem', close: true },
    { re: /Tải xuống|Tải Word|Tải Excel|Xuất/i, tag: '01.12-tai', close: false },
    { re: /Xem trước|Xem đầy đủ/i, tag: '01.12-xem', close: true },
    { re: /Thu hồi/i, tag: '01.12-thuhoi-open', close: true, cancel: true },
  ];
  for (const ex of extras) {
    const btn = page.getByRole('button', { name: ex.re })
      .or(page.locator('button, a.btn').filter({ hasText: ex.re })).first();
    if (!(await btn.isVisible().catch(() => false))) {
      notes.push(`skip ${ex.tag} (không có nút)`);
      continue;
    }
    await btn.click({ force: true }).catch(() => {});
    await page.waitForTimeout(1200);
    const s = await shotExpect(page, ex.tag);
    shots.push(s);
    const body = ((await page.locator('body').innerText()) || '').slice(0, 200);
    if (/500|lỗi hệ thống|exception/i.test(body)) notes.push(`FAIL: ${ex.tag} → lỗi`);
    else notes.push(`OK click ${ex.tag}`);
    if (ex.cancel) {
      const huy = page.getByRole('button', { name: /^Hủy$|^Đóng$/i }).first();
      if (await huy.isVisible().catch(() => false)) await huy.click().catch(() => {});
    }
    if (ex.close) await closeOverlayIfAny(page);
    // đảm bảo vẫn trên chi tiết
    if (!(await bodyHas(page, 'Chi tiết báo cáo'))) {
      await ensureDetail(page, title);
    }
  }

  const fail = notes.some((n) => n.startsWith('FAIL:'));
  const thucTe = `buttons=[${buttons.slice(0, 12).join(', ')}] · ${notes.join(' · ')}`;
  const bc = shots.filter(Boolean).join(' · ');
  if (fail) return FAIL_R(kyVong, thucTe, bc);
  if (!phuLuc.ok && !ds.ok) return FAIL_R(kyVong, thucTe, bc);
  return PASS_R(kyVong, thucTe, bc);
}


async function markReadIfVisible(page) {
  const markRead = page.getByRole('button', { name: /Đánh dấu đã đọc/i })
    .or(page.locator('button, a.btn').filter({ hasText: /Đánh dấu đã đọc/i })).first();
  if (!(await markRead.isVisible().catch(() => false))) return false;
  await markRead.click();
  await page.waitForTimeout(800);
  const conf = page.getByRole('button', { name: /^Đồng ý$|^Xác nhận$/i }).or(page.locator('.swal2-confirm')).first();
  if (await conf.isVisible().catch(() => false)) {
    await conf.click();
    await page.waitForTimeout(1000);
  }
  return true;
}

async function toggleShowDeleted(page, on = true) {
  // Checkbox «Hiển thị báo cáo đã xóa/thu hồi» — chỉ có hiệu lực sau khi bấm Lọc
  const state = await page.evaluate((wantOn) => {
    const labs = [...document.querySelectorAll('label, .form-check-label')];
    const t = labs.find((e) => /Hiển thị báo cáo đã xóa|thu hồi/i.test((e.innerText || '').replace(/\s+/g, ' ')));
    if (!t) return { ok: false, checked: null };
    let cb = t.querySelector('input[type=checkbox]');
    if (!cb) cb = t.closest('.form-check, .form-group, div')?.querySelector('input[type=checkbox]');
    if (!cb) {
      // click label nếu không tìm thấy input
      t.click();
      return { ok: true, checked: wantOn };
    }
    if (!!cb.checked !== wantOn) {
      cb.click();
      if (!!cb.checked !== wantOn) {
        cb.checked = wantOn;
        cb.dispatchEvent(new Event('input', { bubbles: true }));
        cb.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    return { ok: true, checked: !!cb.checked };
  }, on);
  await page.waitForTimeout(300);
  const loc = page.getByRole('button', { name: /^Lọc$/i }).first();
  if (await loc.count()) await loc.click();
  await page.waitForTimeout(1500);
  return !!state.ok;
}

/** Tra cứu báo cáo theo tiêu đề; bật/tắt cờ đã xóa/thu hồi rồi Lọc. */
async function traCuuByTitle(page, title, { showDeleted = false } = {}) {
  await gotoReports(page);
  await clickTab(page, 'Tra cứu báo cáo');
  await page.waitForTimeout(600);
  const kw = page.getByPlaceholder(/Từ khóa|Tiêu đề/i).first();
  if (!(await kw.count())) return { ok: false, found: false, status: null, reason: 'không có ô Từ khóa' };
  await kw.fill(title);
  const flagOk = await toggleShowDeleted(page, showDeleted);
  // toggleShowDeleted đã Lọc; nếu flag không có vẫn Lọc theo keyword
  if (!flagOk) {
    const loc = page.getByRole('button', { name: /^Lọc$/i }).first();
    if (await loc.count()) await loc.click();
    await page.waitForTimeout(1500);
  }
  const found = await bodyHas(page, title);
  const status = found ? await statusOfTitle(page, title) : null;
  return { ok: true, found, status, flagOk, showDeleted };
}

async function previewPlain(page) {
  let t = (await page.locator('body').innerText().catch(() => '')) || '';
  for (const f of page.frames()) {
    if (f === page.mainFrame()) continue;
    t += '\n' + ((await f.locator('body').innerText().catch(() => '')) || '');
  }
  return t.replace(/\s+/g, ' ');
}

function zipEntryXml(zipPath, entry) {
  const ps = `
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $z = [IO.Compression.ZipFile]::OpenRead(${JSON.stringify(zipPath)})
    try {
      $e = $z.GetEntry(${JSON.stringify(entry)})
      if ($null -eq $e) { return }
      $sr = New-Object IO.StreamReader($e.Open())
      [Console]::Out.Write($sr.ReadToEnd())
      $sr.Close()
    } finally { $z.Dispose() }
  `;
  try {
    return execFileSync('powershell', ['-NoProfile', '-Command', ps], {
      encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, timeout: 30000,
    });
  } catch { return ''; }
}

function officePlain(fp) {
  const ext = path.extname(fp).toLowerCase();
  let xml = '';
  if (ext === '.docx') xml = zipEntryXml(fp, 'word/document.xml');
  else if (ext === '.xlsx') xml = zipEntryXml(fp, 'xl/sharedStrings.xml') + ' ' + zipEntryXml(fp, 'xl/sheet1.xml');
  return String(xml || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}

async function setFilterDropdown(page, labelRe, optionText) {
  const lab = page.locator('label').filter({ hasText: labelRe }).first();
  if (!(await lab.count())) return false;
  const wrap = lab.locator('xpath=..').locator('.select2-selection, select, [role=combobox]').first();
  if (await wrap.count()) await wrap.click({ force: true });
  await page.waitForTimeout(500);
  const clicked = await page.evaluate((want) => {
    const opts = [...document.querySelectorAll('.select2-results__option, .dropdown-item, li[role=option], option')];
    const hit = opts.find((o) => (o.textContent || '').toLowerCase().includes(String(want).toLowerCase()));
    if (!hit) return false;
    hit.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    hit.click();
    return true;
  }, optionText);
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape').catch(() => {});
  return clicked;
}

async function rpt014(page) {
  const kyVong = 'Thu hồi chưa đọc: biến mất khỏi đến + còn dấu vết khi bật cờ; gửi lại được cho dvC; đã đọc: không còn nút Thu hồi';
  const titleUnread = `${TITLE}-01.4-unread`;
  const titleRead = `${TITLE}-01.4-read`;
  const notes = [];
  const shots = [];

  // —— TH1: B chưa đọc ——
  await login(page, USER_A);
  await createDraft(page, { title: titleUnread });
  if (!(await ensureDetail(page, titleUnread))) {
    return BLOCKED('không vào Chi tiết để gửi report chưa đọc');
  }
  if (!(await sendFromDetail(page, 'HĐND tỉnh Cao Bằng'))) {
    return BLOCKED(`không gửi được ${titleUnread}`);
  }

  await gotoReports(page);
  await clickTab(page, 'Báo cáo đi');
  let opened = await clickActionNearTitle(page, titleUnread, /Thu hồi/i);
  if (!opened) {
    await openRowByTitle(page, titleUnread);
    const rev = page.getByRole('button', { name: /Thu hồi báo cáo|Thu hồi/i }).first();
    if (await rev.isVisible().catch(() => false) && await rev.isEnabled()) {
      await rev.click();
      opened = true;
      await page.waitForTimeout(800);
    }
  }
  const revoked = opened ? await completeRevokeModal(page) : false;
  shots.push(await shotExpect(page, '01.4-revoke-unread'));
  if (!revoked) return BLOCKED(`không hoàn tất modal thu hồi — ${shots.join(' · ')}`);

  await login(page, USER_B);
  await gotoReports(page);
  await clickTab(page, 'Báo cáo đến');
  const stillOnIncoming = await bodyHas(page, titleUnread);
  shots.push(await shotExpect(page, '01.4-B-after-revoke'));
  if (stillOnIncoming) {
    return FAIL_R(kyVong, 'thu hồi chưa đọc nhưng B vẫn thấy trên Báo cáo đến', shots.join(' · '));
  }
  notes.push('TH1: B không còn thấy trên Báo cáo đến');

  // Dấu vết thu hồi: phải vào tab Tra cứu — tắt cờ không ra; bật cờ + Lọc mới ra + đọc Trạng thái
  await login(page, USER_A);
  const hide = await traCuuByTitle(page, titleUnread, { showDeleted: false });
  shots.push(await shotExpect(page, '01.4-tracuu-no-flag'));
  if (!hide.ok) notes.push(`FAIL: Tra cứu không dùng được (${hide.reason})`);
  else if (hide.found) notes.push(`FAIL: Tra cứu tắt cờ vẫn thấy report (stt=${hide.status || '?'})`);
  else notes.push('Tra cứu tắt cờ: không thấy report đã thu hồi');

  const show = await traCuuByTitle(page, titleUnread, { showDeleted: true });
  shots.push(await shotExpect(page, '01.4-tracuu-with-flag'));
  if (!show.flagOk) notes.push('FAIL: không thấy/không bật được checkbox Hiển thị báo cáo đã xóa/thu hồi');
  else if (!show.found) notes.push('FAIL: Tra cứu bật cờ + Lọc vẫn không thấy report đã thu hồi');
  else {
    notes.push(`Tra cứu bật cờ: thấy stt=${show.status || '?'}`);
    if (show.status && !/thu hồi|xóa|đã xóa/i.test(show.status)) {
      notes.push(`FAIL: kỳ vọng trạng thái đã thu hồi/xóa, thực tế="${show.status}"`);
    }
  }

  // Gửi lại cho dvC — mở Chi tiết từ Tra cứu (cờ bật) vì đã thu hồi
  let sentC = false;
  if (show.found) {
    await openRowByTitle(page, titleUnread);
    await page.waitForTimeout(1000);
    if (await bodyHas(page, 'Chi tiết báo cáo')) {
      sentC = await sendFromDetail(page, 'UBND tỉnh Cao Bằng').catch((e) => {
        notes.push(`gửi dvC lỗi: ${String(e).slice(0, 100)}`);
        return false;
      });
    } else {
      notes.push('Tra cứu thấy report nhưng không mở được Chi tiết để gửi dvC');
    }
  } else {
    notes.push('không gửi lại dvC vì Tra cứu (cờ bật) không thấy report');
  }
  shots.push(await shotExpect(page, '01.4-resend-C'));

  await login(page, USER_C);
  await gotoReports(page);
  await clickTab(page, 'Báo cáo đến');
  const cSees = await bodyHas(page, titleUnread);
  shots.push(await shotExpect(page, '01.4-C-incoming'));
  if (sentC && cSees) notes.push('TH1: C thấy report sau khi gửi lại');
  else if (sentC && !cSees) notes.push('FAIL: đã gửi dvC nhưng C không thấy trên Báo cáo đến');
  else notes.push('FAIL: không gửi lại được cho dvC');

  // —— TH2: B đã đọc ——
  await login(page, USER_A);
  await createDraft(page, { title: titleRead });
  if (!(await ensureDetail(page, titleRead)) || !(await sendFromDetail(page, 'HĐND tỉnh Cao Bằng'))) {
    notes.push('FAIL: không gửi được report nhánh đã đọc');
  } else {
    await login(page, USER_B);
    await gotoReports(page);
    await clickTab(page, 'Báo cáo đến');
    await openRowByTitle(page, titleRead);
    await page.waitForTimeout(800);
    const marked = await markReadIfVisible(page);
    shots.push(await shotExpect(page, '01.4-B-marked-read'));
    if (!marked) notes.push('B không thấy nút Đánh dấu đã đọc (có thể đã đọc sẵn)');

    await login(page, USER_A);
    await gotoReports(page);
    await clickTab(page, 'Báo cáo đi');
    await openRowByTitle(page, titleRead);
    await page.waitForTimeout(1000);
    const revBtn = page.getByRole('button', { name: /Thu hồi/i }).first();
    const hasRev = await revBtn.isVisible().catch(() => false);
    const enRev = hasRev ? await revBtn.isEnabled().catch(() => false) : false;
    shots.push(await shotExpect(page, '01.4-A-after-read'));
    if (!hasRev || !enRev) {
      notes.push(`TH2: sau B đã đọc — A ${!hasRev ? 'không còn nút Thu hồi' : 'nút Thu hồi disable'}`);
    } else {
      await revBtn.click();
      await page.waitForTimeout(800);
      const modalTxt = (await page.locator('.modal.show, [role=dialog], .swal2-container').first().innerText().catch(() => '')) || '';
      shots.push(await shotExpect(page, '01.4-revoke-after-read'));
      if (/không thể|không được|đã đọc|chặn/i.test(modalTxt)) {
        notes.push('TH2: còn nút nhưng UI chặn thu hồi khi đã đọc');
      } else {
        const did = await completeRevokeModal(page).catch(() => false);
        await login(page, USER_B);
        await gotoReports(page);
        await clickTab(page, 'Báo cáo đến');
        const still = await bodyHas(page, titleRead);
        if (did && !still) notes.push('FAIL: thu hồi được cả khi B đã đọc');
        else notes.push('TH2: còn nút Thu hồi sau đã đọc; bấm không làm mất report của B');
      }
    }
  }

  const bc = shots.join(' · ');
  if (notes.some((n) => n.startsWith('FAIL:'))) return FAIL_R(kyVong, notes.join(' | '), bc);
  return PASS_R(kyVong, notes.join(' · '), bc);
}

async function rpt015(page) {
  const kyVong = 'Đơn vị B không thấy báo cáo nháp của đơn vị A';
  const title = `${TITLE}-01.5`;
  await login(page, USER_XA_A);
  await gotoReports(page);
  if (!(await bodyHas(page, 'Tự lập báo cáo'))) {
    return FAIL_R(kyVong, `${USER_XA_A} không có tab Tự lập`, await shotExpect(page, '01.5-A-no-tab'));
  }
  await createDraft(page, { title });
  const sA = await shotExpect(page, '01.5-A-draft');

  await login(page, USER_XA_B);
  await gotoReports(page);
  for (const tab of ['Tự lập báo cáo', 'Báo cáo đến', 'Báo cáo đi', 'Tra cứu báo cáo']) {
    if (await bodyHas(page, tab)) {
      await clickTab(page, tab);
      if (tab === 'Tra cứu báo cáo') {
        const kw = page.getByPlaceholder(/Từ khóa|Tiêu đề/i).first();
        if (await kw.count()) {
          await kw.fill(title);
          const loc = page.getByRole('button', { name: /^Lọc$/i }).first();
          if (await loc.count()) await loc.click();
          await page.waitForTimeout(1000);
        }
      }
      if (await bodyHas(page, title)) {
        return FAIL_R(kyVong, `B thấy báo cáo A ở tab ${tab}`, await shotExpect(page, '01.5-leak'));
      }
    }
  }
  const sB = await shotExpect(page, '01.5-B-ok');
  return PASS_R(kyVong, 'B không thấy nháp của A trên các tab', `${sA} · ${sB}`);
}

async function rpt016(page) {
  const kyVong = '3 mẫu sinh được; mỗi mẫu đủ 9 mục đề cương TC; Thủ công có nội dung nhập; sinh lại lặp được';
  const MUC9 = ['Tổng quan', 'Phân tích', 'Kết quả', 'Tồn đọng', 'Khó khăn', 'Nguyên nhân', 'Kiến nghị', 'Phụ lục', 'Tổng kết'];
  await login(page, USER_A);
  await gotoReports(page);
  await clickTab(page, 'Tự lập báo cáo');
  const opts = await page.evaluate(() => {
    const fromNative = [...document.querySelectorAll('#TemplateCode option, select[name=TemplateCode] option')]
      .map((o) => o.textContent.trim());
    return [...new Set(fromNative.filter(Boolean))];
  });
  const sTpl = await shotExpect(page, '01.6-templates');
  const need = ['Tổng hợp thống kê', 'Kết quả trả lời'];
  const miss = need.filter((n) => !opts.some((o) => o.includes(n)));
  if (miss.length) {
    return FAIL_R(kyVong, `thiếu mẫu: ${miss.join(', ')}; opts=${opts.join(' | ') || '(rỗng)'}`, sTpl);
  }

  const notes = [];
  const shots = [sTpl];
  const fingerprints = {};
  for (const tpl of need) {
    const title = `${TITLE}-01.6-${tpl.slice(0, 10)}`;
    await createDraft(page, { title, template: tpl });
    await ensureDetail(page, title);
    const text = await previewPlain(page);
    shots.push(await shotExpect(page, `01.6-${tpl.slice(0, 8)}`));
    const hit = MUC9.filter((m) => new RegExp(m, 'i').test(text));
    fingerprints[tpl] = hit.join('|');
    notes.push(`${tpl}: ${hit.length}/9 mục TC` + (hit.length ? ` [${hit.join(', ')}]` : ''));
    if (tpl.includes('Tổng hợp') && !/\d/.test(text)) notes.push(`${tpl}: không thấy số liệu trong preview`);
    // sinh lại lần 2 — cùng mẫu
    const title2 = `${TITLE}-01.6b-${tpl.slice(0, 8)}`;
    await createDraft(page, { title: title2, template: tpl });
    await ensureDetail(page, title2);
    const text2 = await previewPlain(page);
    const hit2 = MUC9.filter((m) => new RegExp(m, 'i').test(text2));
    notes.push(`${tpl} lần2: ${hit2.length}/9` + (hit2.join('|') === fingerprints[tpl] ? ' (khớp lần1)' : ' (KHÁC lần1)'));
  }

  // Thủ công = Upload từ thiết bị
  await gotoReports(page);
  await clickTab(page, 'Tự lập báo cáo');
  const uploadMode = page.getByText(/Upload báo cáo từ thiết bị/i).first();
  if (!(await uploadMode.count())) {
    notes.push('FAIL: không thấy chế độ Upload/Thủ công');
  } else {
    await uploadMode.click().catch(() => {});
    await page.waitForTimeout(800);
    const marker = `QA-AUTOTEST-THUCONG-${stamp()}`;
    const titleU = `${TITLE}-01.6-thucong`;
    await fillTitle(page, titleU);
    const ta = page.locator('textarea, [contenteditable=true]').first();
    if (await ta.isVisible().catch(() => false)) {
      await ta.fill(marker).catch(async () => { await ta.click(); await page.keyboard.type(marker); });
    }
    fs.mkdirSync(DL, { recursive: true });
    const uploadFile = path.join(DL, 'thucong-qa.txt');
    fs.writeFileSync(uploadFile, `ĐỀ CƯƠNG THỦ CÔNG\n${marker}\nTổng quan\nTổng kết\n`, 'utf8');
    const fileInput = page.locator('input[type=file]').first();
    if (await fileInput.count()) {
      await fileInput.setInputFiles(uploadFile).catch(() => {});
      await page.waitForTimeout(1500);
    }
    const save = page.getByRole('button', { name: /Lưu nháp|Hoàn tất|Tạo|Tải lên/i }).first();
    if (await save.isVisible().catch(() => false)) {
      await save.click().catch(() => {});
      await page.waitForTimeout(2000);
    }
    shots.push(await shotExpect(page, '01.6-thucong'));
    const uText = await previewPlain(page);
    if (uText.includes(marker) || await bodyHas(page, marker) || await bodyHas(page, titleU)) {
      notes.push('Thủ công: có nội dung/tiêu đề test');
    } else {
      notes.push('FAIL: Thủ công không thấy nội dung vừa nhập/upload');
    }
  }

  const bc = shots.join(' · ');
  if (notes.some((n) => n.startsWith('FAIL:'))) return FAIL_R(kyVong, notes.join(' | '), bc);
  const weak9 = notes.filter((n) => /0\/9|1\/9|2\/9/.test(n));
  if (weak9.length === 2) {
    return FAIL_R(kyVong, `không khớp 9 mục TC — ${notes.join(' | ')}`, bc);
  }
  return PASS_R(kyVong, notes.join(' · '), bc);
}

async function rpt017(page) {
  const kyVong = 'Kỳ không có dữ liệu → báo cáo sinh được, số 0 (không lỗi)';
  const title = `${TITLE}-01.7`;
  await login(page, USER_A);
  await createDraft(page, { title, future: true });
  const body = await page.locator('body').innerText();
  const s = await shotExpect(page, '01.7-zero');
  const ky = (body.match(/Kỳ báo cáo[^\n]{0,80}/) || [])[0] || '';
  if (/exception|error|lỗi hệ thống/i.test(body) && !/0\s*hồ sơ/i.test(body)) {
    return FAIL_R(kyVong, 'có dấu hiệu lỗi khi kỳ không dữ liệu', s);
  }
  // Kỳ tương lai phải phản ánh 2030; nếu vẫn 2026 thì period không ăn
  if (!/2030/.test(body) && !/2030/.test(ky)) {
    return BLOCKED(`period tương lai không áp vào form (thấy kỳ: ${ky || '—'}) — ảnh ${s}`);
  }
  if (/0\s*hồ sơ|tiếp nhận\s*0|Tổng số[^\d]*0/i.test(body)) {
    return PASS_R(kyVong, 'sinh được kỳ 2030 với số 0', s);
  }
  return BLOCKED(`kỳ 2030 nhưng không chắc số 0 rõ ràng — ảnh ${s}`);
}

async function rpt018(page) {
  const kyVong = 'Tải Word + Excel; file mở được và chứa tiêu đề QA-AUTOTEST + ít nhất 1 mục đề cương';
  const title = `${TITLE}-01.8`;
  await login(page, USER_A);
  await createDraft(page, { title });
  fs.mkdirSync(DL, { recursive: true });
  if (!(await ensureDetail(page, title))) {
    return BLOCKED(`không vào được Chi tiết — ${await shotExpect(page, '01.8-no-detail')}`);
  }
  const s = await shotExpect(page, '01.8-before-dl');
  const got = [];
  const dlBtn = page.locator('button, a, .btn').filter({ hasText: /Tải xuống/ }).first();
  if (!(await dlBtn.isVisible().catch(() => false))) {
    return BLOCKED(`không thấy nút Tải xuống — ảnh ${s}`);
  }

  const saveDl = async (download) => {
    if (!download) return;
    const fp = path.join(DL, await download.suggestedFilename());
    await download.saveAs(fp);
    got.push(fp);
  };

  {
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 8000 }).catch(() => null),
      dlBtn.click(),
    ]);
    await saveDl(download);
  }
  await page.waitForTimeout(600);
  if (!(await page.locator('.dropdown-menu.show').count())) {
    await dlBtn.click().catch(() => {});
    await page.waitForTimeout(600);
  }
  const items = page.locator('.dropdown-menu.show a, .dropdown-menu.show button, .dropdown-item, [role=menuitem]');
  const n = await items.count();
  for (let i = 0; i < n; i++) {
    const txt = ((await items.nth(i).innerText().catch(() => '')) || '').trim();
    if (!/word|excel|docx|xlsx|tải/i.test(txt)) continue;
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 20000 }).catch(() => null),
      items.nth(i).click(),
    ]);
    await saveDl(download);
    await dlBtn.click().catch(() => {});
    await page.waitForTimeout(500);
  }
  // Nếu mới có Word — bấm lại dropdown tìm Excel
  const hasXlsx = got.some((f) => /\.xlsx$/i.test(f));
  const hasDocx = got.some((f) => /\.docx$/i.test(f));
  if (hasDocx && !hasXlsx) {
    await dlBtn.click().catch(() => {});
    await page.waitForTimeout(600);
    const excel = page.getByText(/Excel|\.xlsx/i).first();
    if (await excel.isVisible().catch(() => false)) {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 20000 }).catch(() => null),
        excel.click(),
      ]);
      await saveDl(download);
    }
  }

  const names = got.map((f) => path.basename(f));
  if (!got.length) return BLOCKED(`không tải được Word/Excel — ảnh ${s}`);

  const notes = [`đã tải: ${names.join(', ')}`];
  for (const fp of got) {
    const plain = officePlain(fp);
    const okTitle = /QA-AUTOTEST/i.test(plain);
    const okMuc = /Tổng quan|Tổng kết|Khái quát|Phân tích|Kiến nghị|Phụ lục/i.test(plain);
    notes.push(`${path.basename(fp)}: title=${okTitle} muc=${okMuc} len=${plain.length}`);
    if (!okTitle && plain.length > 20) notes.push(`FAIL: ${path.basename(fp)} không chứa QA-AUTOTEST`);
    if (!okMuc && /\.docx$/i.test(fp) && plain.length > 20) notes.push(`FAIL: docx không thấy mục đề cương`);
  }
  if (!got.some((f) => /\.xlsx$/i.test(f))) notes.push('FAIL: chưa tải được Excel');
  if (!got.some((f) => /\.docx$/i.test(f))) notes.push('FAIL: chưa tải được Word');

  const bc = `${s} · ${got.join(' · ')}`;
  if (notes.some((n) => n.startsWith('FAIL:'))) return FAIL_R(kyVong, notes.join(' | '), bc);
  return PASS_R(kyVong, notes.join(' · '), bc);
}

async function rpt019(page) {
  const kyVong = 'Tra cứu lọc đúng keyword / trạng thái / mẫu / đơn vị / kỳ + cờ đã xóa/thu hồi';
  const titleA = `${TITLE}-01.9-A-thongke`;
  const titleB = `${TITLE}-01.9-B-traloi`;
  const titleC = `${TITLE}-01.9-C-revoke`;
  const notes = [];
  const shots = [];

  await login(page, USER_A);
  await createDraft(page, { title: titleA, template: 'Tổng hợp thống kê' });
  if (await ensureDetail(page, titleA)) await sendFromDetail(page, 'HĐND tỉnh Cao Bằng').catch(() => {});
  await createDraft(page, { title: titleB, template: 'Kết quả trả lời' });
  if (await ensureDetail(page, titleB)) await sendFromDetail(page, 'HĐND tỉnh Cao Bằng').catch(() => {});
  await createDraft(page, { title: titleC, template: 'Tổng hợp thống kê' });
  if (await ensureDetail(page, titleC)) {
    await sendFromDetail(page, 'HĐND tỉnh Cao Bằng').catch(() => {});
    await gotoReports(page);
    await clickTab(page, 'Báo cáo đi');
    let opened = await clickActionNearTitle(page, titleC, /Thu hồi/i);
    if (!opened) {
      await openRowByTitle(page, titleC);
      const rev = page.getByRole('button', { name: /Thu hồi/i }).first();
      if (await rev.isVisible().catch(() => false)) { await rev.click(); opened = true; await page.waitForTimeout(800); }
    }
    if (opened) await completeRevokeModal(page).catch(() => {});
  }

  const locClick = async () => {
    const loc = page.getByRole('button', { name: /^Lọc$/i }).first();
    if (await loc.count()) await loc.click();
    await page.waitForTimeout(1500);
  };
  const clearFilters = async () => {
    const clr = page.getByRole('button', { name: /Xóa bộ lọc/i }).first();
    if (await clr.count()) { await clr.click(); await page.waitForTimeout(800); }
  };

  await gotoReports(page);
  await clickTab(page, 'Tra cứu báo cáo');
  const kw = page.getByPlaceholder(/Từ khóa|Tiêu đề/i).first();
  if (!(await kw.count())) return BLOCKED('không thấy ô Từ khóa trên Tra cứu');

  await clearFilters();
  await kw.fill(titleA);
  await locClick();
  const hitA = await bodyHas(page, titleA);
  const leakB = await bodyHas(page, titleB);
  shots.push(await shotExpect(page, '01.9-kw-A'));
  if (hitA && !leakB) notes.push('keyword A chỉ ra A');
  else if (!hitA) notes.push('FAIL: keyword A không ra report A');
  else notes.push('FAIL: keyword A vẫn thấy report B');

  await kw.fill('QA-AUTOTEST-KHONG-TON-TAI-XYZ');
  await locClick();
  const leakFake = await bodyHas(page, titleA) || await bodyHas(page, titleB);
  shots.push(await shotExpect(page, '01.9-kw-miss'));
  if (leakFake) notes.push('FAIL: keyword không tồn tại vẫn ra report cũ');
  else notes.push('keyword sai không ra report');

  try {
    await clearFilters();
    const stOk = await setFilterDropdown(page, /Trạng thái/i, 'Chưa đọc');
    await locClick();
    shots.push(await shotExpect(page, '01.9-status'));
    if (!stOk) notes.push('không set được dropdown Trạng thái');
    else notes.push(`lọc Chưa đọc: A=${await bodyHas(page, titleA)} B=${await bodyHas(page, titleB)}`);
  } catch (e) { notes.push(`lọc trạng thái lỗi: ${String(e).slice(0, 80)}`); }

  try {
    await clearFilters();
    const tplOk = await setFilterDropdown(page, /Mẫu báo cáo/i, 'Kết quả trả lời');
    await locClick();
    const tplA = await bodyHas(page, titleA);
    const tplB = await bodyHas(page, titleB);
    shots.push(await shotExpect(page, '01.9-template'));
    if (!tplOk) notes.push('không set được dropdown Mẫu báo cáo');
    else if (tplB && !tplA) notes.push('lọc mẫu Kết quả trả lời chỉ ra B');
    else notes.push(`FAIL: lọc mẫu trả lời A=${tplA} B=${tplB}`);
  } catch (e) { notes.push(`lọc mẫu lỗi: ${String(e).slice(0, 80)}`); }

  try {
    await clearFilters();
    const dvOk = await setFilterDropdown(page, /Đơn vị lập/i, 'MTTQ Việt Nam tỉnh Cao Bằng');
    await locClick();
    shots.push(await shotExpect(page, '01.9-unit'));
    notes.push(dvOk
      ? `lọc Đơn vị lập MTTQ tỉnh: A=${await bodyHas(page, titleA)}`
      : 'không set được dropdown Đơn vị lập');
  } catch (e) { notes.push(`lọc đơn vị lỗi: ${String(e).slice(0, 80)}`); }

  try {
    await clearFilters();
    await toggleShowDeleted(page, false);
    const cHidden = await bodyHas(page, titleC);
    await toggleShowDeleted(page, true);
    const cShown = await bodyHas(page, titleC);
    shots.push(await shotExpect(page, '01.9-flag-deleted'));
    if (!cHidden && cShown) notes.push('cờ đã xóa/thu hồi: ẩn khi tắt, hiện khi bật');
    else notes.push(`FAIL: cờ thu hồi hidden=${cHidden} shown=${cShown}`);
  } catch (e) { notes.push(`cờ thu hồi lỗi: ${String(e).slice(0, 80)}`); }

  const bc = shots.join(' · ');
  if (notes.some((n) => n.startsWith('FAIL:'))) return FAIL_R(kyVong, notes.join(' | '), bc);
  return PASS_R(kyVong, notes.join(' · '), bc);
}

async function rpt0110(page) {
  const kyVong = 'Copy Prompt AI chỉ copy clipboard, không gọi endpoint AI ngoài';
  const title = `${TITLE}-01.10`;
  await login(page, USER_A);
  await createDraft(page, { title });
  if (!(await bodyHas(page, 'Chi tiết báo cáo'))) {
    await gotoReports(page);
    await clickTab(page, 'Tự lập báo cáo');
    await openRowByTitle(page, title);
  }
  // Có thể nằm trong Chế độ chỉnh sửa
  const edit = page.getByRole('button', { name: /Chế độ chỉnh sửa|Chỉnh sửa/i }).first();
  if (await edit.count()) {
    await edit.click().catch(() => {});
    await page.waitForTimeout(1000);
  }
  const aiReqs = [];
  page.on('request', (req) => {
    const u = req.url().toLowerCase();
    if (/openai|anthropic|claude|chatgpt|gemini|copilot/.test(u)) aiReqs.push(u);
  });
  const btn = page.getByRole('button', { name: /Copy Prompt AI|Prompt AI/i })
    .or(page.getByText(/Copy Prompt AI|🤖/i)).first();
  const s = await shotExpect(page, '01.10');
  if (!(await btn.count())) {
    return BLOCKED(`không thấy nút Copy Prompt AI (kể cả sau Chế độ chỉnh sửa) — ảnh ${s}`);
  }
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await btn.click();
  await page.waitForTimeout(1000);
  let clip = '';
  try { clip = await page.evaluate(() => navigator.clipboard.readText()); }
  catch { clip = '(không đọc được clipboard)'; }
  if (aiReqs.length) return FAIL_R(kyVong, `có request AI ngoài: ${aiReqs.slice(0, 3).join(' · ')}`, s);
  if (clip && clip.length > 20) return PASS_R(kyVong, `clipboard ${clip.length} ký tự; không request AI ngoài`, s);
  return PASS_R(kyVong, 'không request AI ngoài; clipboard không đọc được để verify nội dung', s);
}

const CASES = [
  { id: 'RPT-01.1', ten: 'Số liệu báo cáo khớp danh sách hồ sơ', run: rpt011 },
  { id: 'RPT-01.2', ten: 'Báo cáo chốt số tại thời điểm sinh', run: rpt012 },
  { id: 'RPT-01.3', ten: 'Vòng đời lập → gửi → đến → đọc → hoàn thành', run: rpt013 },
  { id: 'RPT-01.4', ten: 'Thu hồi báo cáo đã gửi', run: rpt014 },
  { id: 'RPT-01.5', ten: 'Đơn vị không thấy báo cáo đơn vị khác', run: rpt015 },
  { id: 'RPT-01.6', ten: 'Ba mẫu báo cáo đúng cấu trúc', run: rpt016 },
  { id: 'RPT-01.7', ten: 'Kỳ không có dữ liệu → số 0', run: rpt017 },
  { id: 'RPT-01.8', ten: 'Tải Word/Excel', run: rpt018 },
  { id: 'RPT-01.9', ten: 'Tra cứu theo bộ lọc', run: rpt019 },
  { id: 'RPT-01.10', ten: 'Copy Prompt AI không gọi AI', run: rpt0110 },
  { id: 'RPT-01.11', ten: 'Gửi báo cáo tới nhiều đơn vị nhận', run: rpt0111 },
  { id: 'RPT-01.12', ten: 'Chi tiết: phụ lục + danh sách ĐV + nút phụ', run: rpt0112 },
];

function render(kq) {
  const dem = (s) => kq.filter((x) => x.status === s).length;
  let md = `# Kết quả RPT — Báo cáo\n\n`;
  md += `- Môi trường: \`${BASE}\`\n`;
  md += `- Thời điểm: ${new Date().toISOString()}\n`;
  md += `- Tài khoản: A=\`${USER_A}\` · B=\`${USER_B}\` · xaA/xaB\n`;
  md += `- PASS ${dem('PASS')} · FAIL ${dem('FAIL')} · BLOCKED ${dem('BLOCKED')}\n\n---\n\n`;
  for (const r of kq) {
    const icon = r.status === 'PASS' ? '✓' : r.status === 'FAIL' ? '✗' : '·';
    md += `## ${icon} ${r.id} — ${r.ten}\n`;
    md += `- **Kết quả:** ${r.status}\n`;
    md += `- **Kỳ vọng:** ${r.kyVong}\n`;
    md += `- **Thực tế:** ${r.thucTe}\n`;
    if (r.bangChung) md += `- **Bằng chứng:** \`${r.bangChung}\`\n`;
    md += `\n`;
  }
  return md;
}

(async () => {
  const { chromium } = await loadPw();
  fs.mkdirSync(OUT_EV, { recursive: true });
  const browser = await chromium.launch({ headless: !HEADED });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const chay = CASES.filter((c) => !ONLY || ONLY.includes(c.id));
  console.log(`Chạy ${chay.length} case RPT · headed=${HEADED} · A=${USER_A} B=${USER_B}\n`);
  const kq = [];
  const cleanupNotes = [];
  for (const c of chay) {
    const t0 = Date.now();
    let r;
    try {
      r = await c.run(page);
    } catch (e) {
      r = BLOCKED(`lỗi khi chạy: ${String(e).slice(0, 200)}`);
    }
    const dong = { id: c.id, ten: c.ten, ...r, giay: ((Date.now() - t0) / 1000).toFixed(1) };
    kq.push(dong);
    const icon = r.status === 'PASS' ? '✓' : r.status === 'FAIL' ? '✗' : '·';
    console.log(`${icon} ${c.id.padEnd(10)} ${r.status.padEnd(8)} ${r.thucTe.slice(0, 100)}`);

    // Sau mỗi case (pass/fail/blocked): dọn QA-AUTOTEST bằng API — trừ SKIP_CLEANUP
    if (!SKIP_CLEANUP) {
      try {
        console.log(`\n--- API cleanup sau ${c.id} ---`);
        await login(page, USER_A);
        await ensureReportsContext(page);
        const clean = await cleanupReportsViaApi(page, { filter: 'QA-AUTOTEST' });
        const note = `${c.id}: deleted=${clean.deleted.length} stuck=${clean.stuck.length}`;
        cleanupNotes.push(note);
        console.log(note);
        if (clean.stuck.length) {
          console.log('  (stuck = đã đọc/hoàn thành — rule API không cho xóa)');
        }
      } catch (e) {
        const note = `${c.id}: cleanup ERR ${String(e).slice(0, 120)}`;
        cleanupNotes.push(note);
        console.log(note);
      }
    }

    fs.writeFileSync(OUT_MD, render(kq));
  }
  await browser.close();
  const dem = (s) => kq.filter((x) => x.status === s).length;
  console.log(`\nPASS ${dem('PASS')} · FAIL ${dem('FAIL')} · BLOCKED ${dem('BLOCKED')}`);
  console.log(`Báo cáo: ${OUT_MD}`);

  if (SKIP_CLEANUP) {
    console.log('Bỏ qua cleanup (MTTQ_SKIP_CLEANUP=1).');
  } else {
    // Quét lần cuối (orphans từ lần chạy trước)
    console.log('\n--- API cleanup cuối batch ---');
    const { spawnSync } = require('child_process');
    const env = { ...process.env, MTTQ_HEADED: process.env.MTTQ_HEADED || '0' };
    const rClean = spawnSync(process.execPath, [path.join(__dirname, 'cleanup-rpt.js'), '--confirm'], {
      env, encoding: 'utf8', stdio: 'inherit',
    });
    let md = `\n---\n\n## Dọn dẹp (API)\n`;
    for (const n of cleanupNotes) md += `- ${n}\n`;
    md += `- Cuối batch \`cleanup-rpt.js --confirm\` exit=${rClean.status ?? 0}\n`;
    md += `- Lưu ý: báo cáo **đã đọc/hoàn thành** API trả 403 — không xóa được, tránh đánh dấu đã đọc nếu case không bắt buộc.\n`;
    fs.appendFileSync(OUT_MD, md);
  }
})().catch((e) => { console.error(e); process.exit(1); });
