/**
 * Recheck ADO #8694 — Tải lên file đính kèm có tiêu đề dài bị lỗi giao diện.
 * Ready For Test · commit 351a887 (dev: tên file dài rút gọn, giữ đuôi, không tràn khung).
 *
 * Case gốc (theo step ADO): Xử lý kiến nghị → form trả lời/kết quả → đính file tiêu đề dài → Lưu.
 * Gần TC formal: INT02_345 (tên ~200 ký tự, không tràn khung).
 *
 * Phase verify-bug: chứng nhân (file tên ngắn) → case gốc ×3.
 * Seed: 1 PDF tên dài tiếng Việt (QA-AUTOTEST…), dọn hồ sơ sau mỗi lượt (D-01/D-02).
 *
 *   node projects/MTTQ/testcases/_verify-8694-long-filename.mjs
 *
 * Bằng chứng: projects/MTTQ/results/recheck-buglist/<run>/
 * Alias: songanh_A / admin_A — không ghi mật khẩu (D-04).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
for (const line of fs.readFileSync(path.join(REPO, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE, extractToken, parseForm, isDenied } = require(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const { plain } = require(path.join(REPO, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));
const { chromium } = createRequire(path.join(REPO, 'package.json'))('playwright');

const MARK = 'QA-AUTOTEST';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN = `2026-11-25-verify-8694-${STAMP}`;
const OUT = path.join(REPO, 'projects/MTTQ/results/recheck-buglist', RUN);
const EV = path.join(OUT, 'evidence');
const TMP = path.join(os.tmpdir(), `qa-8694-${STAMP}`);
fs.mkdirSync(EV, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });

const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const adminRow = md
  .split('\n')
  .map((l) => l.split('|').map((c) => c.trim().replace(/`/g, '')))
  .find((c) => c[2] === 'admin');
const FIX = (md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/) || [])[1] || '';
const ADMIN_USER = (process.env.MTTQ_ADMIN_USER || adminRow?.[2] || 'admin').trim();
const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS || adminRow?.[3] || '';
/** Một số fixture lệch MK (đo 2026-11-25): songanh/ban/admin-super = Admin@123; mttq/hdnd/ubnd tỉnh = QaAtTest@2026 */
const PASS_BY_USER = {
  'QA-AT-mttq-tinh': process.env.MTTQ_QA_PASS || 'QaAtTest@2026',
  'QA-AUTOTEST-ban-tinh': process.env.MTTQ_QA_PASS || FIX || 'Admin@123',
  'QA-AT-hdnd-tinh': process.env.MTTQ_QA_PASS || 'QaAtTest@2026',
  'QA-AT-ubnd-tinh': process.env.MTTQ_QA_PASS || 'QaAtTest@2026',
  'QA-AT-songanh': process.env.MTTQ_QA_PASS || FIX || 'Admin@123',
};
if (!ADMIN_PASS) {
  console.error('BLOCKED: thiếu mật khẩu admin trong account.md hoặc env');
  process.exit(2);
}

const USERS = {
  MTTQ_TINH: 'QA-AT-mttq-tinh',
  BAN_TINH: 'QA-AUTOTEST-ban-tinh',
  HDND_TINH: 'QA-AT-hdnd-tinh',
  UBND_TINH: 'QA-AT-ubnd-tinh',
  SO: 'QA-AT-songanh',
};
const passOf = (user) => PASS_BY_USER[user] || FIX || 'Admin@123';
const UNIT = {
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i,
  MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  HDND_TINH: /HĐND tỉnh/i,
  UBND_TINH: /UBND tỉnh/i,
  SO: /Sở Nông nghiệp/i,
};
const FORM = 'form[action*="UpsertPetitionResult"]';
const MODAL = '#modalAddPetitionResultFiles';

const S = {};
const CTX = {};
let admin;
let browser;
const logLines = [];
const log = (...a) => {
  const line = a.map(String).join(' ');
  console.log(line);
  logLines.push(line);
};

const cut = (s, n = 400) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  const msg = r.data?.error?.message || r.data?.error?.code || '';
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(msg, 160) };
}
async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status,
    pv: d.positionVersion,
    step: d.currentStepCode,
    holder: d.assignedOrganizationUnitName || '',
    result: d.petitionResultContent || '',
    status: d.status,
    deleted: d.isDeleted === true,
    code: d.petitionId,
  };
}
function forward(actions) {
  return (actions || []).find(
    (a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''),
  );
}
async function chuyen(c, id, code, hint) {
  const s = await st(id);
  let primaryOrganizationUnitId;
  const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(code)}`);
  if (pv.ok && pv.data) {
    const cand = pv.data.candidates || [];
    const pick = (hint && cand.find((x) => hint.test(x.displayName))) || cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId);
    if (pv.data.requiresSelection || hint) primaryOrganizationUnitId = pick?.organizationUnitId;
  }
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
    actionCode: code,
    note: `${MARK} chuyen 8694`,
    expectedPositionVersion: s.pv,
    primaryOrganizationUnitId,
  });
}
async function tao(who, tag) {
  const c = S[who];
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) throw new Error(`form tạo bị chặn với ${who}`);
  const html = await page.text();
  const f = parseForm(html);
  const p = {};
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    if (x.type === 'select' && !p[n]) {
      const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim()));
      if (o) p[n] = o.value;
    }
  }
  const t = Date.now();
  const set = (n, v) => {
    if (n in p) p[n] = v;
  };
  set('Input.SenderFullName', `${MARK} Nguyen Van Test`);
  set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-autotest-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi`);
  set('Input.Content', `${MARK} 8694 ${tag} ${STAMP}`);
  set('Input.Proposal', `${MARK} 8694`);
  set('Input.SourceNote', `${MARK} verify-8694`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) {
    const o = lv.options.find((x) => String(x.value).toUpperCase() === 'TINH');
    if (o) p['Input.HandlingLevel'] = o.value;
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error(`không tạo được hồ sơ: ${cut(plain(await res.text()), 160)}`);
  return { id, code: (await st(id)).code, tag };
}
async function dua(rec) {
  for (let i = 0; i < 9; i++) {
    const s = await st(rec.id);
    if (UNIT.SO.test(s.holder)) return;
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder));
    if (!who || !S[who]) throw new Error(`không có phiên cho «${s.holder}»`);
    const v = (await api(S[who], 'GET', `/api/app/petition/${rec.id}`)).data || {};
    const f = forward(v.availableActions);
    if (!f) throw new Error(`«${s.holder}» không có nút chuyển bước`);
    const r = await chuyen(S[who], rec.id, f.code, who === 'UBND_TINH' ? UNIT.SO : null);
    const s2 = await st(rec.id);
    if (s2.holder === s.holder && s2.step === s.step) throw new Error(`chuyển ${f.code} không đổi (HTTP ${r.status} ${r.msg})`);
  }
  throw new Error('quá 9 bước');
}

function writePdf(filePath, tag, kb = 20) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const head = `%PDF-1.4\n% ${MARK} ${tag}\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\n`;
  const tail = 'trailer<</Root 1 0 R>>\n%%EOF\n';
  const pad = Math.max(0, kb * 1024 - head.length - tail.length);
  fs.writeFileSync(filePath, head + `% ${tag} `.repeat(Math.ceil(pad / (tag.length + 3))).slice(0, pad) + tail);
  return fs.statSync(filePath).size;
}

/**
 * Seed file tên dài — mẫu gần ảnh ADO (Nghị quyết…pdf).
 * Tránh MAX_PATH Windows: ghi nội dung vào tên ngắn rồi rename trong thư mục seed ngắn dưới OUT.
 */
function seedLongPdf() {
  const stem =
    'Nghị quyết Quy định mức chi hỗ trợ hoạt động tiếp xúc cử tri và tiếp nhận ý kiến phản ánh kiến nghị của Nhân dân trên địa bàn tỉnh Cao Bằng năm 2026 kèm phụ lục hướng dẫn thực hiện chi tiết';
  const prefix = `${MARK}-8694-`;
  let base = prefix + stem;
  const max = 200 - 4;
  if (base.length > max) base = base.slice(0, max);
  const name = `${base}.pdf`;
  const seedDir = path.join(OUT, 'seed');
  fs.mkdirSync(seedDir, { recursive: true });
  const shortPath = path.join(seedDir, '_body.pdf');
  const size = writePdf(shortPath, '8694-long', 20);
  const longPath = path.join(seedDir, name);
  if (fs.existsSync(longPath)) fs.unlinkSync(longPath);
  fs.renameSync(shortPath, longPath);
  const st = fs.statSync(longPath);
  if (st.size < 100) throw new Error(`seed long file size bất thường: ${st.size} byte`);
  return { path: longPath, name, len: name.length, size: st.size };
}
function seedShortPdf() {
  const name = `${MARK}-8694-short.pdf`;
  const f = path.join(OUT, 'seed', name);
  const size = writePdf(f, '8694-short', 20);
  return { path: f, name, len: name.length, size };
}

async function ctxOf(who) {
  if (CTX[who]) return CTX[who];
  const ctx = await browser.newContext({
    locale: 'vi-VN',
    viewport: { width: 1440, height: 1000 },
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', USERS[who]);
  await p.fill('input[name="LoginInput.Password"]', passOf(USERS[who]));
  await Promise.all([
    p.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 40000 }).catch(() => {}),
    p.click('button[type="submit"]'),
  ]);
  if (/Login/i.test(p.url())) throw new Error(`UI không đăng nhập được ${who}`);
  await p.close();
  CTX[who] = ctx;
  return ctx;
}

async function openDetail(who, id) {
  const ctx = await ctxOf(who);
  const p = await ctx.newPage();
  await p.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2000);
  return p;
}

async function tiepNhan(p) {
  const tn = p.locator('button:visible, a:visible').filter({ hasText: /^\s*Tiếp nhận\s*$/ }).first();
  if (!(await tn.count())) return false;
  await tn.click();
  await p.waitForTimeout(1000);
  const xn = p.locator('.modal.show button:visible').filter({ hasText: /^\s*(Xác nhận|Đồng ý|Tiếp nhận)\s*$/ }).last();
  if (await xn.count()) await xn.click();
  await p.waitForLoadState('domcontentloaded');
  await p.waitForTimeout(2000);
  return true;
}

async function moForm(p) {
  const b = p.locator('button:visible, a:visible').filter({ hasText: /^\s*(Nhập kết quả|Sửa kết quả giải quyết)\s*$/ }).first();
  if (!(await b.count())) return null;
  await b.click();
  await p.locator('#PetitionResultContent').waitFor({ state: 'visible', timeout: 10000 });
  await p.waitForTimeout(400);
  return true;
}

async function moHop(p) {
  await p.locator(`${FORM} button:visible`).filter({ hasText: /Thêm file đính kèm/ }).first().click();
  await p.locator(`${MODAL} input[type=file]`).waitFor({ state: 'attached', timeout: 8000 });
  await p.waitForFunction((sel) => document.querySelector(sel)?.classList.contains('show'), MODAL, { timeout: 8000 });
  await p.waitForTimeout(300);
}

async function readSwal(p) {
  const swal = p.locator('.swal2-popup:visible');
  if (!(await swal.count())) return null;
  const text = cut((await swal.first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim(), 300);
  return text || '(swal trống)';
}

async function dismissSwal(p) {
  const swal = p.locator('.swal2-popup:visible');
  if (!(await swal.count())) return null;
  const text = await readSwal(p);
  await swal.first().locator('button.swal2-confirm').click({ timeout: 3000 }).catch(() => {});
  await p.waitForTimeout(400);
  return text;
}

async function taiLenVaLuu(p, file, noiDung) {
  await p.fill('#PetitionResultContent', noiDung);
  await moHop(p);
  // setInputFiles bằng buffer + name — tránh MAX_PATH / Unicode path Windows làm file 0 byte
  const buf = fs.readFileSync(file.path);
  await p.setInputFiles(`${MODAL} input[type=file]`, {
    name: file.name,
    mimeType: 'application/pdf',
    buffer: buf,
  });
  await p.waitForTimeout(800);
  // Cảnh báo ngay khi chọn file (tên dài / định dạng) — bắt trước khi bấm Tải lên
  let swalAfterPick = await readSwal(p);
  if (swalAfterPick) {
    await p.screenshot({ path: path.join(EV, `swal-after-pick-${Date.now()}.png`) }).catch(() => {});
    await dismissSwal(p);
  }
  const btn = p.locator(`${MODAL} button[type=submit]`);
  const disabled = await btn.isDisabled().catch(() => null);
  if (disabled) {
    const loi = await p.evaluate((sel) => {
      const e = document.querySelector(`${sel} [data-cv-file-upload-error]`);
      return e && !e.hidden ? e.innerText.trim() : '';
    }, MODAL);
    return {
      upStatus: null,
      luSent: false,
      luStatus: null,
      swalAfterPick,
      blockedUpload: true,
      loi,
      started: false,
    };
  }
  const respP = p.waitForResponse((r) => /petition-result-files/.test(r.url()) && r.request().method() === 'POST', { timeout: 90000 }).catch(() => null);
  // Nếu swal che nút lại — dismiss rồi click
  const intercept = await readSwal(p);
  if (intercept) {
    swalAfterPick = swalAfterPick || intercept;
    await dismissSwal(p);
  }
  try {
    await btn.click({ timeout: 10000 });
  } catch (e) {
    const again = await dismissSwal(p);
    swalAfterPick = swalAfterPick || again;
    await btn.click({ timeout: 10000, force: true }).catch(() => {
      throw e;
    });
  }
  const up = await respP;
  await p.waitForTimeout(1200);
  const swalAfterUp = await dismissSwal(p);
  const listed = await p.evaluate((sel) => {
    const f = document.querySelector(sel);
    if (!f) return [];
    return [...f.querySelectorAll('.cv-petition-result-file-row .cv-file-item__name')]
      .filter((e) => e.offsetParent)
      .map((e) => e.getAttribute('title') || e.innerText.trim());
  }, FORM);
  if (!listed.length && !(up && up.status() >= 200 && up.status() < 300)) {
    return {
      upStatus: up?.status() ?? null,
      luSent: false,
      luStatus: null,
      swalAfterPick,
      swalAfterUp,
      blockedUpload: true,
      started: Boolean(up),
      listed,
    };
  }
  const luP = p.waitForResponse((r) => /UpsertPetitionResult/.test(r.url()) && r.request().method() === 'POST', { timeout: 30000 }).catch(() => null);
  await p.locator(`${FORM} button:visible`).filter({ hasText: /^\s*Lưu nháp\s*$/ }).click();
  const lu = await luP;
  if (lu) {
    await p.waitForLoadState('domcontentloaded').catch(() => {});
    await p.waitForTimeout(2200);
  }
  return {
    upStatus: up?.status() ?? null,
    luSent: Boolean(lu),
    luStatus: lu?.status() ?? null,
    swalAfterPick,
    swalAfterUp,
    blockedUpload: false,
    started: Boolean(up),
    listed,
  };
}

/** Đo tên file trên form (sau tải lên) và/hoặc khối Kết quả giải quyết (sau lưu). */
async function measureFileUi(p, fullName) {
  return p.evaluate(
    ({ formSel, fullName }) => {
      const vis = (e) => e && e.offsetParent && e.getBoundingClientRect().width > 0;
      const pick = (root) =>
        [...root.querySelectorAll('.cv-file-item__name, .cv-file-upload__item-name')]
          .filter(vis)
          .map((el) => {
            const title = el.getAttribute('title') || '';
            const shown = (el.innerText || el.textContent || '').trim();
            const r = el.getBoundingClientRect();
            const card =
              el.closest('.cv-resolution-card, .card, form, .modal-body, .cv-file-item, .cv-petition-result-file-row') ||
              el.parentElement;
            const cr = card?.getBoundingClientRect();
            const style = getComputedStyle(el);
            return {
              title,
              shown,
              scrollW: el.scrollWidth,
              clientW: el.clientWidth,
              catChu: el.scrollWidth > el.clientWidth + 1,
              tran: cr ? r.right > cr.right + 2 : null,
              textOverflow: style.textOverflow,
              whiteSpace: style.whiteSpace,
              endsPdf: /\.pdf\s*$/i.test(shown) || /\.pdf\s*$/i.test(title),
              hasEllipsis: /…|\.{3}/.test(shown) || (el.scrollWidth > el.clientWidth + 1 && style.textOverflow === 'ellipsis'),
              matchFull: title === fullName || shown === fullName,
            };
          });

      const form = document.querySelector(formSel);
      const formItems = form ? pick(form) : [];

      const h = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].find((e) => /^\s*Kết quả giải quyết\s*$/.test(e.innerText || ''));
      let card = h ? h.closest('.cv-resolution-card') || h.parentElement : null;
      if (card) {
        while (card.parentElement && !/(^|\s)(card|cv-detail-card|cv-resolution-card)(\s|$)/.test(card.className || '')) {
          card = card.parentElement;
        }
      }
      const blockItems = card ? pick(card) : [];

      const bodyOverflowX = document.documentElement.scrollWidth > document.documentElement.clientWidth + 4;

      return {
        formItems,
        blockItems,
        bodyOverflowX,
        formShown: formItems.map((i) => i.shown),
        blockShown: blockItems.map((i) => i.shown),
      };
    },
    { formSel: FORM, fullName },
  );
}

function judgeLong(m, fullName) {
  const items = [...(m.blockItems || []), ...(m.formItems || [])];
  const hit = items.find((i) => i.title === fullName || i.shown === fullName || (i.title && fullName.startsWith(i.title.slice(0, 20)))) || items[0];
  if (!hit) return { ok: false, reason: 'không thấy tên file trên UI', hit: null };
  // Mong muốn ADO: cắt … + giữ đuôi .pdf; không tràn khung
  const keepExt = hit.endsPdf || /\.pdf/i.test(hit.shown) || /\.pdf/i.test(hit.title);
  const truncated =
    hit.hasEllipsis ||
    hit.catChu ||
    (hit.shown.length < fullName.length && hit.shown.length > 0) ||
    hit.textOverflow === 'ellipsis';
  const noOverflow = hit.tran !== true && !m.bodyOverflowX;
  const ok = keepExt && truncated && noOverflow && (hit.matchFull || hit.title === fullName || hit.shown.length > 0);
  return {
    ok,
    reason: ok
      ? 'rút gọn + giữ .pdf + không tràn'
      : `keepExt=${keepExt} truncated=${truncated} noOverflow=${noOverflow} shown=«${hit.shown}» title=«${cut(hit.title, 80)}» tran=${hit.tran}`,
    hit,
  };
}

function judgeShort(m, fullName) {
  const items = [...(m.blockItems || []), ...(m.formItems || [])];
  const hit = items.find((i) => i.title === fullName || i.shown === fullName || i.shown.includes('8694-short')) || items[0];
  if (!hit) return { ok: false, reason: 'không thấy file ngắn trên UI', hit: null };
  const ok = hit.tran !== true && !m.bodyOverflowX && (hit.matchFull || hit.shown.includes('short'));
  return { ok, reason: ok ? 'file ngắn hiện ổn, không tràn' : `tran=${hit.tran} overflowX=${m.bodyOverflowX} shown=«${hit.shown}»`, hit };
}

async function softDelete(rec) {
  if (!rec?.id) return { ok: false };
  await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} dọn 8694` });
  const s = await st(rec.id);
  const ds = await api(admin, 'GET', `/api/app/petition?Filter=${encodeURIComponent(rec.code)}&MaxResultCount=20`);
  const conDs = (ds.data?.items || []).some((x) => x.id === rec.id);
  return { ok: s.deleted && !conDs, isDeleted: s.deleted, conDanhSach: conDs, code: rec.code };
}

async function runOnce({ label, file, judge, shotPrefix }) {
  const rec = await tao('MTTQ_TINH', label);
  await dua(rec);
  const p = await openDetail('SO', rec.id);
  const tn = await tiepNhan(p);
  const opened = await moForm(p);
  if (!opened) {
    const nut = await p.evaluate(() =>
      [...document.querySelectorAll('button, a.btn')]
        .filter((el) => el.offsetParent)
        .map((el) => (el.innerText || '').trim())
        .filter(Boolean)
        .slice(0, 25),
    );
    await p.screenshot({ path: path.join(EV, `${shotPrefix}-no-form.png`), fullPage: true }).catch(() => {});
    await p.close();
    const cleanup = await softDelete(rec);
    return {
      status: 'BLOCKED',
      label,
      code: rec.code,
      reason: `Sở không có «Nhập kết quả». Nút: [${nut.join(', ')}]`,
      cleanup,
    };
  }
  const noiDung = `${MARK} kết quả 8694 ${label}`;
  let up;
  try {
    up = await taiLenVaLuu(p, file, noiDung);
  } catch (e) {
    await p.screenshot({ path: path.join(EV, `${shotPrefix}-upload-err.png`), fullPage: true }).catch(() => {});
    const swal = await readSwal(p);
    await p.close();
    const cleanup = await softDelete(rec);
    return {
      status: 'FAIL',
      label,
      code: rec.code,
      fileName: file.name,
      fileLen: file.len,
      up: { error: cut(e.message, 240), swal },
      tn,
      cleanup,
      reason: `upload lỗi: ${cut(e.message, 160)}${swal ? ` · swal «${swal}»` : ''}`,
    };
  }

  // Upload bị chặn ngay (cảnh báo tên dài / nút khóa) → đây là hành vi cần ghi; với #8694 mong muốn là RÚT GỌN hiển thị, không từ chối upload.
  if (up.blockedUpload) {
    await p.screenshot({ path: path.join(EV, `${shotPrefix}-blocked.png`), fullPage: true }).catch(() => {});
    await p.close();
    const cleanup = await softDelete(rec);
    const swalTxt = up.swalAfterPick || up.swalAfterUp || up.loi || '';
    return {
      status: 'FAIL',
      label,
      code: rec.code,
      fileName: file.name,
      fileLen: file.len,
      up,
      tn,
      cleanup,
      reason: `upload bị chặn — mong muốn #8694 là hiển thị rút gọn + giữ đuôi, không từ chối. swal/loi=«${cut(swalTxt, 200)}»`,
    };
  }

  await p.waitForTimeout(800);
  await p.goto(`${BASE}/admin/Petitions/Detail/${rec.id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2000);
  const m = await measureFileUi(p, file.name);
  await p.screenshot({ path: path.join(EV, `${shotPrefix}-after.png`), fullPage: true }).catch(() => {});
  const reopened = await moForm(p);
  let mForm = null;
  if (reopened) {
    mForm = await measureFileUi(p, file.name);
    await p.screenshot({ path: path.join(EV, `${shotPrefix}-form.png`), fullPage: true }).catch(() => {});
  }
  await p.close();
  const merged = {
    formItems: [...(m.formItems || []), ...(mForm?.formItems || [])],
    blockItems: [...(m.blockItems || []), ...(mForm?.blockItems || [])],
    bodyOverflowX: m.bodyOverflowX || mForm?.bodyOverflowX,
    formShown: m.formShown,
    blockShown: m.blockShown,
  };
  const j = judge(merged, file.name);
  const cleanup = await softDelete(rec);
  const pass = j.ok && up.upStatus === 200 && up.luSent && cleanup.ok;
  return {
    status: pass ? 'PASS' : 'FAIL',
    label,
    code: rec.code,
    fileName: file.name,
    fileLen: file.len,
    up,
    measure: merged,
    judge: j,
    tn,
    cleanup,
    reason: j.reason,
  };
}

// ---------- main ----------
const report = {
  bug: 8694,
  title: 'Tải lên file đính kèm có tiêu đề dài bị lỗi giao diện',
  base: BASE,
  sha: execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim(),
  t0: new Date().toISOString(),
  accounts: { admin: 'admin_A', so: 'songanh_A (QA-AT-songanh)', mttq: 'QA-AT-mttq-tinh' },
  selfTest: [],
  witness: null,
  runs: [],
  verdict: null,
};

try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  log(`BASE ${BASE} · commit ${report.sha} · OUT ${path.relative(REPO, OUT)}`);

  admin = new Client('admin');
  if (!(await admin.login(ADMIN_USER, ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  for (const [k, u] of Object.entries(USERS)) {
    const c = new Client(u);
    const r = await c.login(u, passOf(u));
    if (!r.ok) throw new Error(`login lỗi ${k}/${u}: ${r.reason || ''}`);
    S[k] = c;
  }
  report.selfTest.push({ ten: 'login admin + 5 vai chuyển bước', ok: true });

  const longFile = seedLongPdf();
  const shortFile = seedShortPdf();
  report.seed = {
    long: { name: longFile.name, len: longFile.len, size: longFile.size },
    short: { name: shortFile.name, len: shortFile.len, size: shortFile.size },
  };
  log(`SEED long: «${longFile.name}» (${longFile.len} ký tự, ${longFile.size} byte)`);
  log(`SEED short: «${shortFile.name}» (${shortFile.size} byte)`);
  report.selfTest.push({
    ten: 'seed file tên dài tồn tại, >0 byte',
    ok: fs.existsSync(longFile.path) && longFile.len >= 80 && longFile.size > 1000,
    giaTri: `${longFile.len} ký tự / ${longFile.size} byte`,
  });
  if (report.selfTest.some((t) => !t.ok)) throw new Error('Self-test hỏng — không chạy batch (E-01a)');

  browser = await chromium.launch({ headless: true });

  // 1) Chứng nhân
  log('--- CHỨNG NHÂN: file tên ngắn ---');
  report.witness = await runOnce({ label: 'witness-short', file: shortFile, judge: judgeShort, shotPrefix: 'witness' });
  log(`witness → ${report.witness.status}: ${report.witness.reason} · HS ${report.witness.code}`);
  if (report.witness.status !== 'PASS') {
    report.verdict = 'BLOCKED';
    report.verdictReason = 'Chứng nhân FAIL — môi trường/luồng form kết quả không ổn định; không kết luận fix #8694';
    throw new Error(report.verdictReason);
  }

  // 2–4) Case gốc ×3
  for (let i = 1; i <= 3; i++) {
    log(`--- CASE GỐC lần ${i}/3: file tên dài ---`);
    const r = await runOnce({ label: `goc-${i}`, file: longFile, judge: judgeLong, shotPrefix: `goc-${i}` });
    report.runs.push(r);
    log(`gốc ${i} → ${r.status}: ${r.reason} · HS ${r.code} · shown block=${JSON.stringify(r.measure?.blockShown)} form=${JSON.stringify(r.measure?.formShown)}`);
  }

  const passN = report.runs.filter((r) => r.status === 'PASS').length;
  const failN = report.runs.filter((r) => r.status === 'FAIL').length;
  const blkN = report.runs.filter((r) => r.status === 'BLOCKED').length;
  if (blkN === 3) {
    report.verdict = 'BLOCKED';
    report.verdictReason = 'Cả 3 lượt gốc BLOCKED';
  } else if (passN === 3) {
    report.verdict = 'VERIFIED';
    report.verdictReason = 'Case gốc PASS 3/3 + chứng nhân PASS';
  } else if (passN > 0 && failN > 0) {
    report.verdict = 'FLAKY';
    report.verdictReason = `Case gốc đổi kết quả: PASS=${passN} FAIL=${failN}`;
  } else {
    report.verdict = 'REOPEN';
    report.verdictReason = `Case gốc FAIL ${failN}/3 — fix chưa đứng`;
  }
} catch (e) {
  report.error = String(e.message || e);
  log(`DỪNG: ${report.error}`);
  if (!report.verdict) {
    report.verdict = 'BLOCKED';
    report.verdictReason = report.error;
  }
} finally {
  report.t1 = new Date().toISOString();
  if (browser) await browser.close().catch(() => {});
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.writeFileSync(path.join(OUT, 'run.log'), logLines.join('\n') + '\n');
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
  const mdOut = [
    `# Recheck ADO #8694 — ${report.verdict || '?'}`,
    '',
    `- URL: \`${BASE}\``,
    `- Commit kho: \`${report.sha}\``,
    `- Thời điểm: ${report.t0} → ${report.t1}`,
    `- Tài khoản: admin_A · songanh_A · QA-AT-mttq-tinh`,
    `- Seed long: \`${report.seed?.long?.name || '?'}\` (${report.seed?.long?.len || '?'} ký tự)`,
    '',
    `## Verdict: **${report.verdict}**`,
    report.verdictReason || '',
    '',
    '## Chứng nhân',
    report.witness ? `- ${report.witness.status} · ${report.witness.reason} · HS \`${report.witness.code}\`` : '- (chưa chạy)',
    '',
    '## Case gốc ×3',
    ...report.runs.map((r, i) => `- Lần ${i + 1}: **${r.status}** · ${r.reason} · HS \`${r.code}\``),
    '',
    '## Evidence',
    `- Thư mục: \`projects/MTTQ/results/recheck-buglist/${RUN}/evidence/\``,
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), mdOut);
  log(`Xong verdict=${report.verdict} → ${path.relative(REPO, OUT)}`);
}

process.exit(report.verdict === 'VERIFIED' ? 0 : report.verdict === 'REOPEN' || report.verdict === 'FLAKY' ? 1 : 2);
