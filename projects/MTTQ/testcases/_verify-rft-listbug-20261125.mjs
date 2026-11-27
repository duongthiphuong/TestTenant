/**
 * Recheck batch Ready For Test — query «Lắng nghe dân nói - ListBug»
 * (1a7f1167-e315-491d-ad01-f40904839f03) · 2026-11-25
 *
 * Web (chạy được trên UAT):
 *   #8196  Hủy tiếp nhận / Xóa hồ sơ — case gốc INT04_016 / L-51
 *   #8747  Ảnh bìa lặp trên chi tiết tin tức công khai
 *
 * Mobile (cần MuMu + build mới — dev ghi rõ): #8120 #8157 #8229 #8604 → BLOCKED nếu không có device
 * #8694 đã VERIFIED riêng (lượt trước).
 *
 *   node projects/MTTQ/testcases/_verify-rft-listbug-20261125.mjs
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync, spawnSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
for (const line of fs.readFileSync(path.join(REPO, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE, extractToken, parseForm, isDenied, decodeEntities } = require(
  path.join(REPO, 'projects/MTTQ/automation/lib/client.js'),
);
const { plain } = require(path.join(REPO, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));
const { chromium } = createRequire(path.join(REPO, 'package.json'))('playwright');

const MARK = 'QA-AUTOTEST';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN = `2026-11-25-verify-rft-listbug-${STAMP}`;
const OUT = path.join(REPO, 'projects/MTTQ/results/recheck-buglist', RUN);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const adminRow = md
  .split('\n')
  .map((l) => l.split('|').map((c) => c.trim().replace(/`/g, '')))
  .find((c) => c[2] === 'admin');
const FIX = (md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/) || [])[1] || 'Admin@123';
const ADMIN_USER = (process.env.MTTQ_ADMIN_USER || adminRow?.[2] || 'admin').trim();
const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS || adminRow?.[3] || '';
const PASS_BY_USER = {
  'QA-AT-mttq-tinh': 'QaAtTest@2026',
  'QA-AUTOTEST-ban-tinh': FIX,
  'QA-AT-hdnd-tinh': 'QaAtTest@2026',
  'QA-AT-ubnd-tinh': 'QaAtTest@2026',
  'QA-AT-songanh': FIX,
};
const passOf = (u) => process.env.MTTQ_QA_PASS || PASS_BY_USER[u] || FIX;

const USERS = {
  MTTQ_TINH: 'QA-AT-mttq-tinh',
  BAN_TINH: 'QA-AUTOTEST-ban-tinh',
  HDND_TINH: 'QA-AT-hdnd-tinh',
  UBND_TINH: 'QA-AT-ubnd-tinh',
  SO: 'QA-AT-songanh',
};
const UNIT = {
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i,
  MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  HDND_TINH: /HĐND tỉnh/i,
  UBND_TINH: /UBND tỉnh/i,
  SO: /Sở Nông nghiệp/i,
};

const S = {};
let admin;
let browser;
const logLines = [];
const log = (...a) => {
  const line = a.map(String).join(' ');
  console.log(line);
  logLines.push(line);
};
const cut = (s, n = 400) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const report = {
  query: '1a7f1167-e315-491d-ad01-f40904839f03',
  base: BASE,
  sha: execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim(),
  t0: new Date().toISOString(),
  tickets: {},
};

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return {
    status: r.status,
    ok: r.status >= 200 && r.status < 300,
    data: r.data,
    msg: cut(r.data?.error?.message || '', 160),
  };
}
async function st(id) {
  const d = (await api(admin, 'GET', `/api/app/petition/${id}`)).data || {};
  return {
    pv: d.positionVersion,
    step: d.currentStepCode,
    process: d.currentProcessCode,
    holder: d.assignedOrganizationUnitName || '',
    status: d.status,
    deleted: d.isDeleted === true,
    code: d.petitionId,
    stage: d.currentStepName || d.currentProcessName || '',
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
    note: `${MARK} chuyen rft`,
    expectedPositionVersion: s.pv,
    primaryOrganizationUnitId,
  });
}
async function tao(who, tag) {
  const c = S[who];
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) throw new Error(`form tạo bị chặn ${who}`);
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
  set('Input.Content', `${MARK} rft ${tag} ${STAMP}`);
  set('Input.Proposal', `${MARK} rft`);
  set('Input.SourceNote', `${MARK} verify-rft-listbug`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) {
    const o = lv.options.find((x) => String(x.value).toUpperCase() === 'TINH');
    if (o) p['Input.HandlingLevel'] = o.value;
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error(`không tạo HS: ${cut(plain(await res.text()), 120)}`);
  return { id, code: (await st(id)).code, tag };
}
async function duaTo(rec, dich, hint = null) {
  for (let i = 0; i < 9; i++) {
    const s = await st(rec.id);
    if (dich.test(s.holder)) return s;
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder));
    if (!who || !S[who]) throw new Error(`không phiên «${s.holder}»`);
    const v = (await api(S[who], 'GET', `/api/app/petition/${rec.id}`)).data || {};
    const f = forward(v.availableActions);
    if (!f) throw new Error(`«${s.holder}» hết nút chuyển`);
    const r = await chuyen(S[who], rec.id, f.code, who === 'UBND_TINH' ? hint || UNIT.SO : null);
    const s2 = await st(rec.id);
    if (s2.holder === s.holder && s2.step === s.step) throw new Error(`chuyển ${f.code} không đổi HTTP ${r.status}`);
  }
  throw new Error('quá 9 bước');
}
async function softDelete(rec) {
  if (!rec?.id) return { ok: false };
  await api(admin, 'POST', `/api/app/petition/${rec.id}/soft-delete`, { reason: `${MARK} dọn rft` });
  const s = await st(rec.id);
  return { ok: s.deleted, code: rec.code, isDeleted: s.deleted };
}

function parseButtons(html) {
  const d = decodeEntities(html);
  const labels = [...d.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)]
    .map((m) => plain(m[1]).replace(/\s+/g, ' ').trim())
    .filter((t) => t && t.length < 60);
  // Chỉ tính nút kích hoạt «Hủy tiếp nhận» — KHÔNG dùng handler=Cancel (modal luôn nằm trong HTML dù nút ẩn).
  const hasHuy = labels.some((t) => /^\s*Hủy tiếp nhận\s*$/i.test(t));
  const hasXoa = labels.some((t) => /^\s*Xóa hồ sơ\s*$/i.test(t));
  // Nút mở modal hủy thường data-bs-target="#modalCancel" kèm nhãn «Hủy tiếp nhận»
  const openCancelBtn = /data-bs-target=["']#modalCancel["'][^>]*>[\s\S]*?Hủy tiếp nhận|Hủy tiếp nhận[\s\S]*?data-bs-target=["']#modalCancel["']/i.test(d)
    || /data-bs-target=["']#modalCancel["'][^>]*aria-label=["'][^"']*Hủy/i.test(d);
  return {
    labels: [...new Set(labels)].slice(0, 40),
    hasHuy: hasHuy || openCancelBtn,
    hasXoa,
    hasCancelForm: /handler=Cancel/i.test(html),
  };
}

async function openDetailAs(who, id, shot) {
  const c = who === 'ADMIN' ? admin : S[who];
  const res = await c.get(`/admin/Petitions/Detail/${id}`);
  const html = await res.text();
  const denied = isDenied(res);
  const btns = parseButtons(html);
  const s = await st(id);
  if (shot) fs.writeFileSync(path.join(EV, `${shot}.html`), html.slice(0, 200_000));
  return { http: res.status, denied, btns, s, html };
}

async function uiShotButtons(whoUser, id, shotName) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 1000 }, ignoreHTTPSErrors: true });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', whoUser);
  await p.fill('input[name="LoginInput.Password"]', whoUser === ADMIN_USER ? ADMIN_PASS : passOf(whoUser));
  await Promise.all([
    p.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 40000 }).catch(() => {}),
    p.click('button[type="submit"]'),
  ]);
  await p.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(1500);
  const measured = await p.evaluate(() => {
    const els = [...document.querySelectorAll('button, a.btn')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && el.offsetParent;
    });
    const vis = els.map((el) => (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 50);
    const openCancel = els.some((el) => {
      const t = `${el.innerText || ''} ${el.getAttribute('aria-label') || ''} ${el.getAttribute('data-bs-target') || ''}`;
      return /Hủy tiếp nhận/i.test(t) || (el.getAttribute('data-bs-target') === '#modalCancel' && /hủy/i.test(t));
    });
    return {
      labels: [...new Set(vis)],
      hasHuy: vis.some((t) => /^\s*Hủy tiếp nhận\s*$/i.test(t)) || openCancel,
      hasXoa: vis.some((t) => /^\s*Xóa hồ sơ\s*$/i.test(t)),
    };
  });
  await p.screenshot({ path: path.join(EV, `${shotName}.png`), fullPage: true });
  await ctx.close();
  return measured;
}

// ---------- #8196 ----------
async function verify8196() {
  const ticket = {
    id: 8196,
    case: 'INT04_016',
    title: 'Hủy tiếp nhận / Xóa hồ sơ theo bước',
    witness: null,
    runs: [],
    verdict: null,
  };
  log('======== #8196 ========');

  // Chứng nhân: Ban DC ở B1 phải CÒN nút Hủy (luồng hủy hợp lệ)
  const recB1 = await tao('MTTQ_TINH', '8196-b1');
  // HS tỉnh mới vào Ban
  let s0 = await st(recB1.id);
  if (!UNIT.BAN_TINH.test(s0.holder)) {
    // một số luồng vào MTTQ trước — đẩy về Ban nếu cần đo; nếu không ở Ban thì ghi nhận
    log(`  B1 holder ban đầu: ${s0.holder}`);
  }
  // Đưa đúng tới Ban: nếu đã ở Ban OK; nếu ở MTTQ thì đây là B2-ish
  const wBan = await openDetailAs('BAN_TINH', recB1.id, '8196-witness-ban-html');
  const uiBan = await uiShotButtons(USERS.BAN_TINH, recB1.id, '8196-witness-ban');
  ticket.witness = {
    code: recB1.code,
    holder: wBan.s.holder,
    step: wBan.s.step,
    apiHasHuy: wBan.btns.hasHuy,
    uiHasHuy: uiBan.hasHuy,
    status: uiBan.hasHuy || wBan.btns.hasHuy ? 'PASS' : 'FAIL',
    reason: uiBan.hasHuy || wBan.btns.hasHuy ? 'B1/Ban còn «Hủy tiếp nhận» (chứng nhân dương)' : 'Ban không có «Hủy tiếp nhận» — môi trường lệch',
  };
  log(`  chứng nhân Ban: ${ticket.witness.status} · ${ticket.witness.reason} · ${recB1.code}`);
  await softDelete(recB1);
  if (ticket.witness.status !== 'PASS') {
    ticket.verdict = 'BLOCKED';
    ticket.verdictReason = 'Chứng nhân FAIL';
    report.tickets['8196'] = ticket;
    return ticket;
  }

  // Case gốc ×3: tại bước sau tiếp nhận (HĐND / Sở) — KHÔNG còn Hủy theo ADO (chỉ B1–B2) và theo L-51 (cờ hủy tắt ngoài B1)
  // Đo tại HĐND tỉnh (B3) và Sở (sau UBND) — cả hai ngoài phạm vi «B1–B2» của ADO.
  for (let i = 1; i <= 3; i++) {
    const rec = await tao('MTTQ_TINH', `8196-goc-${i}`);
    await duaTo(rec, UNIT.HDND_TINH);
    const atHdnd = await openDetailAs('HDND_TINH', rec.id, `8196-goc${i}-hdnd-html`);
    const uiHdnd = await uiShotButtons(USERS.HDND_TINH, rec.id, `8196-goc${i}-hdnd`);
    // Đưa tiếp tới Sở để đo bước muộn
    await duaTo(rec, UNIT.SO, UNIT.SO);
    const atSo = await openDetailAs('SO', rec.id, `8196-goc${i}-so-html`);
    const uiSo = await uiShotButtons(USERS.SO, rec.id, `8196-goc${i}-so`);
    // Admin xem cùng HS ở Sở — ProcessAll có thể vẫn thấy Xóa (comment Huy Hoàng); Hủy theo ADO không thuộc bước muộn
    const atAdmin = await openDetailAs('ADMIN', rec.id, `8196-goc${i}-admin-html`);
    const uiAdmin = await uiShotButtons(ADMIN_USER, rec.id, `8196-goc${i}-admin`);

    // Kỳ vọng cứng theo ADO mô tả: Hủy chỉ B1–B2 → HĐND/Sở không có Hủy
    // L-51/INT04_016: bước tắt cờ hủy không có nút
    const hdndNoHuy = !(uiHdnd.hasHuy || atHdnd.btns.hasHuy);
    const soNoHuy = !(uiSo.hasHuy || atSo.btns.hasHuy);
    const ok = hdndNoHuy && soNoHuy;
    const row = {
      lan: i,
      code: rec.code,
      hdnd: { holder: atHdnd.s.holder, step: atHdnd.s.step, hasHuy: uiHdnd.hasHuy || atHdnd.btns.hasHuy, hasXoa: uiHdnd.hasXoa || atHdnd.btns.hasXoa },
      so: { holder: atSo.s.holder, step: atSo.s.step, hasHuy: uiSo.hasHuy || atSo.btns.hasHuy, hasXoa: uiSo.hasXoa || atSo.btns.hasXoa },
      adminAtSo: { hasHuy: uiAdmin.hasHuy || atAdmin.btns.hasHuy, hasXoa: uiAdmin.hasXoa || atAdmin.btns.hasXoa },
      status: ok ? 'PASS' : 'FAIL',
      reason: ok
        ? `HĐND+Sở không có «Hủy tiếp nhận» (đúng ADO B1–B2 / L-51)`
        : `Còn Hủy ở bước muộn: HĐND=${!hdndNoHuy} Sở=${!soNoHuy}`,
    };
    ticket.runs.push(row);
    log(`  gốc ${i}: ${row.status} · ${row.reason} · ${rec.code}`);
    log(`    HĐND huy=${row.hdnd.hasHuy} xoa=${row.hdnd.hasXoa} | Sở huy=${row.so.hasHuy} xoa=${row.so.hasXoa} | admin huy=${row.adminAtSo.hasHuy} xoa=${row.adminAtSo.hasXoa}`);
    await softDelete(rec);
  }

  const passN = ticket.runs.filter((r) => r.status === 'PASS').length;
  const failN = ticket.runs.filter((r) => r.status === 'FAIL').length;
  if (passN === 3) {
    ticket.verdict = 'VERIFIED';
    ticket.verdictReason = 'INT04_016/#8196 PASS 3/3 + chứng nhân PASS';
  } else if (passN > 0 && failN > 0) ticket.verdict = 'FLAKY';
  else ticket.verdict = 'REOPEN';
  ticket.verdictReason = ticket.verdictReason || `PASS=${passN} FAIL=${failN}`;
  report.tickets['8196'] = ticket;
  return ticket;
}

// ---------- #8747 ----------
async function verify8747() {
  const ticket = {
    id: 8747,
    case: 'ADO-8747 (không có TC formal — recheck theo step ADO)',
    title: 'Không hiển thị ảnh bìa ở chi tiết tin tức công khai (tránh lặp ảnh)',
    witness: null,
    runs: [],
    verdict: null,
  };
  log('======== #8747 ========');

  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1280, height: 900 }, ignoreHTTPSErrors: true });
  const p = await ctx.newPage();

  // Chứng nhân: danh sách tin tức mở được
  await p.goto(`${BASE}/tin-tuc`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(1500);
  const listOk = /tin tức|bài viết/i.test(await p.locator('body').innerText()) && !/Exception:|StackTrace/i.test(await p.locator('body').innerText());
  await p.screenshot({ path: path.join(EV, '8747-witness-list.png'), fullPage: true });
  ticket.witness = {
    status: listOk ? 'PASS' : 'FAIL',
    reason: listOk ? 'Trang /tin-tuc mở được' : 'Trang /tin-tuc lỗi hoặc trống',
    url: p.url(),
  };
  log(`  chứng nhân list: ${ticket.witness.status}`);
  if (!listOk) {
    ticket.verdict = 'BLOCKED';
    await ctx.close();
    report.tickets['8747'] = ticket;
    return ticket;
  }

  // Tìm bài có ảnh — ưu tiên link chi tiết
  const links = await p.$$eval('a[href*="/tin-tuc/"], a[href*="/TinTuc/"], a[href*="blog"], a[href*="bai-viet"]', (as) =>
    [...new Set(as.map((a) => a.getAttribute('href')).filter(Boolean))].slice(0, 20),
  );
  let detailPath = links.find((h) => /\/tin-tuc\/[^/?]+/i.test(h) || /\/TinTuc\//i.test(h) || /slug|id=/i.test(h));
  if (!detailPath) {
    // click card đầu
    const card = p.locator('a').filter({ hasText: /./ }).first();
    const href = await card.getAttribute('href').catch(() => null);
    detailPath = href;
  }
  if (!detailPath) {
    ticket.verdict = 'BLOCKED';
    ticket.verdictReason = 'Không tìm được link chi tiết tin tức';
    await ctx.close();
    report.tickets['8747'] = ticket;
    return ticket;
  }

  const abs = detailPath.startsWith('http') ? detailPath : new URL(detailPath, BASE).toString();

  for (let i = 1; i <= 3; i++) {
    await p.goto(abs, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await p.waitForTimeout(1800);
    const m = await p.evaluate(() => {
      const body = document.body;
      const article =
        document.querySelector('article, .blog-detail, .news-detail, .cv-blog-detail, .post-detail, main') || body;
      const imgs = [...article.querySelectorAll('img')].filter((img) => {
        const r = img.getBoundingClientRect();
        return r.width > 40 && r.height > 40 && img.offsetParent;
      });
      const srcs = imgs.map((img) => ({
        src: img.currentSrc || img.src || '',
        alt: img.alt || '',
        w: Math.round(img.getBoundingClientRect().width),
        h: Math.round(img.getBoundingClientRect().height),
        className: (img.className || '').toString().slice(0, 80),
        inCover: /cover|thumbnail|anh-bia|featured|hero/i.test(
          `${img.className} ${img.parentElement?.className || ''} ${img.getAttribute('data-type') || ''}`,
        ),
      }));
      // Ảnh lặp: cùng basename xuất hiện ≥2 lần trong bài
      const bases = srcs.map((s) => (s.src.split('/').pop() || '').split('?')[0].toLowerCase()).filter(Boolean);
      const dup = bases.filter((b, i) => bases.indexOf(b) !== i);
      const coverNodes = [...document.querySelectorAll('[class*="cover"], [class*="thumbnail"], [class*="featured"], .blog-cover, .post-cover')].filter(
        (e) => e.offsetParent,
      );
      return {
        title: document.title,
        imgCount: srcs.length,
        srcs,
        dupBases: [...new Set(dup)],
        coverVisible: coverNodes.length,
        coverHtml: coverNodes.slice(0, 3).map((e) => (e.outerHTML || '').slice(0, 200)),
      };
    });
    await p.screenshot({ path: path.join(EV, `8747-goc-${i}.png`), fullPage: true });
    // Mong muốn ADO: không hiện ảnh bìa → không lặp với ảnh trong bài
    const noCoverDup = m.coverVisible === 0 || m.dupBases.length === 0;
    // Nếu có cover riêng VÀ cùng file với ảnh trong body → FAIL
    const failDup = m.dupBases.length > 0;
    const ok = !failDup && (m.coverVisible === 0 || m.imgCount <= 1 || noCoverDup);
    // Chặt hơn: nếu coverVisible > 0 và có ≥2 ảnh → nghi lặp
    const strictFail = m.coverVisible > 0 && m.imgCount >= 2 && m.dupBases.length > 0;
    const status = strictFail || failDup ? 'FAIL' : 'PASS';
    const row = {
      lan: i,
      url: p.url(),
      status,
      imgCount: m.imgCount,
      coverVisible: m.coverVisible,
      dupBases: m.dupBases,
      reason:
        status === 'PASS'
          ? `Không phát hiện ảnh bìa lặp (coverVisible=${m.coverVisible}, imgs=${m.imgCount}, dup=${m.dupBases.length})`
          : `Ảnh lặp/bìa còn: coverVisible=${m.coverVisible}, dup=${JSON.stringify(m.dupBases)}`,
    };
    ticket.runs.push(row);
    log(`  gốc ${i}: ${row.status} · ${row.reason}`);
  }
  await ctx.close();

  const passN = ticket.runs.filter((r) => r.status === 'PASS').length;
  const failN = ticket.runs.filter((r) => r.status === 'FAIL').length;
  if (passN === 3) {
    ticket.verdict = 'VERIFIED';
    ticket.verdictReason = 'PASS 3/3 — không còn ảnh bìa lặp trên chi tiết';
  } else if (passN > 0 && failN > 0) {
    ticket.verdict = 'FLAKY';
    ticket.verdictReason = `PASS=${passN} FAIL=${failN}`;
  } else {
    ticket.verdict = 'REOPEN';
    ticket.verdictReason = `FAIL ${failN}/3 — ảnh bìa/lặp còn`;
  }
  report.tickets['8747'] = ticket;
  return ticket;
}

// ---------- Mobile tickets ----------
function verifyMobileBlocked() {
  const ADB = process.env.MTTQ_ADB || 'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe';
  const SERIAL = process.env.MTTQ_MUMU_SERIAL || '127.0.0.1:16384';
  let devices = '';
  if (fs.existsSync(ADB)) {
    const r = spawnSync(ADB, ['devices'], { encoding: 'utf8', timeout: 15000 });
    devices = r.stdout || '';
  }
  const ready = /127\.0\.0\.1:16384\s+device/.test(devices) || /\tdevice\b/.test(devices);
  const ids = [8120, 8157, 8229, 8604];
  for (const id of ids) {
    const meta = {
      8120: { title: 'Mobile Đổi MK — message sai MK hiện tại', need: 'APK mới + MuMu' },
      8157: { title: 'Mobile Register — không validate SĐT trước khi tương tác', need: 'build a11b664 + MuMu' },
      8229: { title: 'Mobile tin tức — ảnh trong bài hiển thị', need: 'build 1c4b06a + MuMu' },
      8604: { title: 'App gửi kiến nghị — label/validation Nội dung', need: 'build 9df2d25 + MuMu' },
    }[id];
    report.tickets[String(id)] = {
      id,
      ...meta,
      verdict: 'BLOCKED',
      verdictReason: ready
        ? 'MuMu có device nhưng cần xác nhận APK đã chứa build fix — chưa chạy case gốc trong lượt này (thiếu kịch bản case gốc gắn build)'
        : `MuMu/ADB không sẵn sàng (devices: ${cut(devices.replace(/\s+/g, ' '), 120) || 'không có adb'}). Dev yêu cầu build app mới để test.`,
    };
    log(`======== #${id} BLOCKED — ${report.tickets[String(id)].verdictReason}`);
  }
}

// ---------- main ----------
try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  if (!ADMIN_PASS) throw new Error('thiếu admin pass');
  log(`BASE ${BASE} · ${report.sha} · OUT ${path.relative(REPO, OUT)}`);

  admin = new Client('admin');
  if (!(await admin.login(ADMIN_USER, ADMIN_PASS)).ok) throw new Error('admin login lỗi');
  for (const [k, u] of Object.entries(USERS)) {
    const c = new Client(u);
    if (!(await c.login(u, passOf(u))).ok) throw new Error(`login lỗi ${u}`);
    S[k] = c;
  }
  browser = await chromium.launch({ headless: true });

  const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
  if (!only || only.split(',').includes('8196')) await verify8196();
  if (!only || only.split(',').includes('8747')) await verify8747();
  if (!only) verifyMobileBlocked();

  report.tickets['8694'] = {
    id: 8694,
    verdict: 'VERIFIED',
    verdictReason: 'Đã verify lượt trước 2026-11-25 — không còn trong Ready For Test của query',
    evidence: 'results/recheck-buglist/2026-11-25-verify-8694-2026-11-25T03-56-58/',
  };
} catch (e) {
  report.error = String(e.message || e);
  log(`DỪNG: ${report.error}`);
} finally {
  report.t1 = new Date().toISOString();
  if (browser) await browser.close().catch(() => {});
  fs.writeFileSync(path.join(OUT, 'run.log'), logLines.join('\n') + '\n');
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
  const lines = [
    `# Recheck RFT — ListBug MTTQ · ${STAMP}`,
    '',
    `- URL: \`${BASE}\``,
    `- Commit: \`${report.sha}\``,
    `- Query: ListBug \`${report.query}\``,
    '',
    '| ADO | Verdict | Ghi chú |',
    '|---|---|---|',
  ];
  for (const [k, t] of Object.entries(report.tickets)) {
    lines.push(`| #${k} | **${t.verdict}** | ${cut(t.verdictReason || t.reason || '', 160)} |`);
  }
  lines.push('', `Evidence: \`projects/MTTQ/results/recheck-buglist/${RUN}/\``);
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'));
  log(`Xong → ${path.relative(REPO, OUT)}`);
}
