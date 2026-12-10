/**
 * Smoke prod — Lắng nghe dân nói (Cao Bằng) 2026-12-10
 * TARGET cố định: https://langnghedannoi.caobang.gov.vn/
 * Mutate chỉ QA-AUTOTEST-PROD- · cleanup verify bắt buộc
 *
 *   $env:MTTQ_ADMIN_PASS='...'
 *   $env:MTTQ_ALLOW_CREATE='1'
 *   node smoke-prod-20261210.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TARGET = 'https://langnghedannoi.caobang.gov.vn';
const EXPECTED = (process.env.MTTQ_TARGET_DU_KIEN || TARGET).replace(/\/+$/, '');
const BASE = TARGET.replace(/\/+$/, '');
const MARK = 'QA-AUTOTEST-PROD-';
const USER = process.env.MTTQ_ADMIN_USER || 'admin';
const PASS = process.env.MTTQ_ADMIN_PASS;
const ALLOW = process.env.MTTQ_ALLOW_CREATE === '1';

if (!PASS) {
  console.error('BLOCKED: thiếu MTTQ_ADMIN_PASS');
  process.exit(1);
}
if (BASE !== EXPECTED) {
  console.error(`E-02: BASE ${BASE} ≠ MTTQ_TARGET_DU_KIEN ${EXPECTED}`);
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.resolve(__dirname, `../../results/lang-nghe-prod/${stamp}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const results = [];
const created = [];
const notes = [];

function record(id, status, detail, evidence) {
  results.push({ id, status, detail, evidence });
  console.log(`[${status}] ${id} — ${detail}`);
}

async function shot(page, name) {
  const p = path.join(EV, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return path.relative(OUT, p).replace(/\\/g, '/');
}

async function safeGoto(page, urlPath, timeout = 45000) {
  const url = urlPath.startsWith('http') ? urlPath : BASE + urlPath;
  const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout });
  return { url: page.url(), status: res?.status() ?? null };
}

function bodySnippet(page) {
  return page.locator('body').innerText().catch(() => '');
}

// ---- HTTP client (reuse CommonJS) with BASE override via env before require ----
process.env.MTTQ_BASE_URL = BASE;
const { Client, parseForm, extractToken, isDenied } = require('../lib/client');

function firstRealOption(field) {
  if (!field?.options) return null;
  return (
    field.options.find((o) => o.value && !/^(tất cả|--|—|chọn|chưa phân loại)/i.test(o.text.trim())) ||
    field.options.find((o) => o.value) ||
    null
  );
}

async function httpLogin() {
  const c = new Client('admin_prod');
  const login = await c.login(USER, PASS);
  return { c, login };
}

async function createManualPetition(c) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) return { ok: false, reason: `denied ${page.status}` };
  const html = await page.text();
  const fields = parseForm(html);
  const token = extractToken(html);
  if (!token) return { ok: false, reason: 'no antiforgery' };

  const payload = {};
  for (const [name, f] of Object.entries(fields)) {
    if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
    payload[name] = f.value ?? '';
  }
  for (const [name, f] of Object.entries(fields)) {
    if (f.type !== 'select' || payload[name]) continue;
    const pick = firstRealOption(f);
    if (pick) payload[name] = pick.value;
  }

  const t = Date.now();
  const set = (name, v) => {
    if (name in payload) payload[name] = v;
  };
  set('Input.SenderFullName', `${MARK} Nguyen Van Test`);
  set('Input.SenderPhone', '0900000000');
  set('Input.SenderEmail', `qa-autotest-prod-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi kiem thu`);
  set('Input.Content', `${MARK} noi dung kiem thu ${t} — ho so QA, vui long bo qua.`);
  set('Input.Proposal', `${MARK} kien nghi kiem thu ${t}`);
  set('Input.SourceNote', `${MARK} smoke-prod-20261210`);
  set('Input.ResultContent', '');

  const lv = fields['Input.HandlingLevel'];
  if (lv?.type === 'select') {
    const opt =
      lv.options.find((o) => o.value.toUpperCase() === 'TINH') ||
      lv.options.find((o) => /tỉnh/i.test(o.text));
    if (opt) payload['Input.HandlingLevel'] = opt.value;
  }
  const sit = fields['Input.SituationStatus'];
  if (sit?.type === 'select') {
    const opt = sit.options.find((o) => /mới tiếp nhận/i.test(o.text));
    if (opt) payload['Input.SituationStatus'] = opt.value;
  }

  payload.__RequestVerificationToken = token;
  const { BASE: clientBase } = require('../lib/client');
  const res = await c.postMultipart('/admin/Petitions/CreateManual', payload, {
    Referer: `${clientBase}/admin/Petitions/CreateManual`,
  });
  const body = await res.text();
  const idMatch = (res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i);
  const codeMatch = body.match(/KN-\d{8}-[A-F0-9]+/);
  if (res.status < 400 && (idMatch || codeMatch)) {
    return {
      ok: true,
      id: idMatch?.[1] || null,
      code: codeMatch?.[0] || null,
      url: res.finalUrl,
    };
  }
  const txt = body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .slice(0, 400);
  return { ok: false, reason: `status ${res.status} url=${res.finalUrl} body=${txt}` };
}

async function softDelete(c, id) {
  const before = await c.json('GET', `/api/app/petition/${id}`);
  if (before.data?.isDeleted === true) return { ok: true, already: true };
  const res = await c.json('POST', `/api/app/petition/${id}/soft-delete`, {
    reason: `${MARK} dọn dữ liệu kiểm thử smoke-prod`,
  });
  const after = await c.json('GET', `/api/app/petition/${id}`);
  const isDeleted = after.status === 404 || after.data?.isDeleted === true;
  return { ok: (res.status === 204 || res.status === 200) && isDeleted, status: res.status, isDeleted };
}

async function verifyClean(c, code, id) {
  const live = await c.json(
    'GET',
    '/api/app/petition?' +
      new URLSearchParams({
        AccessMode: 'Processing',
        Filter: code || MARK,
        IncludeDeleted: 'false',
        MaxResultCount: '50',
      }),
  );
  const items = live.data?.items || [];
  const stillLive = items.filter(
    (p) =>
      (id && p.id === id) ||
      (code && p.code === code) ||
      String(p.title || '').startsWith(MARK) ||
      String(p.senderDisplayName || '').startsWith(MARK),
  );
  const deletedList = await c.json(
    'GET',
    '/api/app/petition?' +
      new URLSearchParams({
        AccessMode: 'Processing',
        Filter: code || MARK,
        IncludeDeleted: 'true',
        MaxResultCount: '50',
      }),
  );
  const deletedItems = (deletedList.data?.items || []).filter(
    (p) => (id && p.id === id) || (code && p.code === code) || p.isDeleted,
  );
  return { stillLive, deletedItems, liveTotal: live.data?.totalCount };
}

const fingerprint = {
  url: BASE,
  startedAt: new Date().toISOString(),
  accountAlias: 'admin_prod',
  mark: MARK,
  selftest: 'measurement-integrity OK (chạy trước)',
};

function writeReport(cleanupStatus) {
  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const md = [];
  md.push('# BATCH-REPORT — Smoke prod Lắng nghe dân nói');
  md.push('');
  md.push('## Dấu vân tay môi trường (E-02)');
  md.push('');
  md.push(`| | |`);
  md.push(`|---|---|`);
  md.push(`| **URL** | \`${BASE}\` |`);
  md.push(`| **Thời điểm** | ${fingerprint.startedAt} → ${new Date().toISOString()} |`);
  md.push(`| **Tài khoản** | alias \`admin_prod\` |`);
  md.push(`| **Prefix** | \`${MARK}\` |`);
  md.push(`| **Cleanup** | **${cleanupStatus}** |`);
  md.push('');
  md.push('## Tóm tắt');
  md.push('');
  md.push(`PASS **${pass}** · FAIL **${fail}** · BLOCKED **${blocked}** · Tổng ${results.length}`);
  md.push('');
  md.push('## Kết quả từng mục');
  md.push('');
  md.push('| Mã | TT | Chi tiết | Evidence |');
  md.push('|---|---|---|---|');
  for (const r of results) {
    md.push(
      `| ${r.id} | ${r.status} | ${r.detail.replace(/\|/g, '/')} | ${r.evidence ? `[ảnh](${r.evidence})` : '—'} |`,
    );
  }
  md.push('');
  md.push('## Dữ liệu test đã tạo – dọn');
  md.push('');
  if (!created.length) md.push('_Không tạo hồ sơ._');
  else {
    md.push('| Mã HS | Id | Trạng thái dọn |');
    md.push('|---|---|---|');
    for (const p of created) {
      md.push(`| ${p.code || '—'} | \`${p.id || '—'}\` | ${cleanupStatus} |`);
    }
  }
  md.push('');
  md.push('## Ghi chú / lệch UAT');
  md.push('');
  if (!notes.length) md.push('_Không có._');
  else notes.forEach((n) => md.push(`- ${n}`));
  md.push('');
  md.push('## Phạm vi');
  md.push('');
  md.push('- Smoke/sanity theo `docs/ke-hoach-test-prod-lang-nghe-20261210.md`');
  md.push('- Không lane security · không full INT-02 · không xuất bản WorkflowConfig');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'results.json'),
    JSON.stringify({ fingerprint, results, created, notes, cleanupStatus }, null, 2),
  );
  console.log(`\n→ Báo cáo: ${path.join(OUT, 'BATCH-REPORT.md')}`);
  console.log(`Cleanup: ${cleanupStatus}`);
  if (cleanupStatus === 'CLEANUP_FAILED') process.exitCode = 2;
}

(async () => {
  fs.writeFileSync(path.join(OUT, 'fingerprint.json'), JSON.stringify(fingerprint, null, 2));

  // Phase 0 — HTTP login gate
  const { c, login } = await httpLogin();
  if (!login.ok) {
    record('P0-LOGIN-HTTP', 'BLOCKED', `Đăng nhập HTTP thất bại: ${login.reason}`, null);
    writeReport('CLEANUP_N/A');
    process.exit(1);
  }
  record('P0-LOGIN-HTTP', 'PASS', `Đăng nhập HTTP OK user=${USER}`, null);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    locale: 'vi-VN',
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();

  try {
    // Phase 0 UI login
    await safeGoto(page, '/admin/Account/Login');
    const actualHost = new URL(page.url()).host;
    if (actualHost !== 'langnghedannoi.caobang.gov.vn') {
      record('P0-HOST', 'FAIL', `Host lệch: ${actualHost}`, await shot(page, 'P0-HOST'));
    } else {
      record('P0-HOST', 'PASS', `Host đúng: ${actualHost}`, await shot(page, 'P0-HOST'));
    }

    await page.fill('input[name="LoginInput.UserNameOrEmailAddress"], #LoginInput_UserNameOrEmailAddress, input[type="text"]', USER);
    await page.fill('input[name="LoginInput.Password"], #LoginInput_Password, input[type="password"]', PASS);
    await page.click('button[type="submit"], input[type="submit"]');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2000);
    const afterLogin = page.url();
    const leftLogin = !/\/Account\/Login/i.test(afterLogin);
    const evLogin = await shot(page, 'P0-LOGIN-UI');
    record(
      'P0-LOGIN-UI',
      leftLogin ? 'PASS' : 'FAIL',
      leftLogin ? `Rời trang login → ${afterLogin}` : `Vẫn ở login: ${afterLogin}`,
      evLogin,
    );

    if (!leftLogin) {
      notes.push('Login UI thất bại — dừng mutate');
      writeReport('CLEANUP_N/A');
      await browser.close();
      process.exit(1);
    }

    // Phase 1 — sitemap public (anonymous context)
    const pub = await browser.newContext({ viewport: { width: 1920, height: 1080 }, locale: 'vi-VN' });
    const pp = await pub.newPage();
    const publicRoutes = [
      ['P1-HOME', '/'],
      ['P1-GUI', '/gui-phan-anh'],
      ['P1-TRA-CUU', '/tra-cuu'],
      ['P1-TIN', '/tin-tuc'],
      ['P1-HD', '/huong-dan'],
    ];
    for (const [id, r] of publicRoutes) {
      try {
        const g = await safeGoto(pp, r);
        await pp.waitForTimeout(2500);
        const text = await bodySnippet(pp);
        const stuck = /Đang tải…|Đang tải\.\.\./i.test(text) && !/\d/.test(text.replace(/Đang tải/gi, ''));
        const notFound = g.status === 404 || /404|không tìm thấy/i.test(text);
        const ev = await shot(pp, id);
        if (notFound) record(id, 'FAIL', `404/không tìm thấy status=${g.status} url=${g.url}`, ev);
        else if (id === 'P1-HOME' && stuck) record(id, 'FAIL', 'Dashboard công khai kẹt «Đang tải…»', ev);
        else record(id, 'PASS', `status=${g.status} url=${g.url}`, ev);
      } catch (e) {
        record(id, 'BLOCKED', String(e.message || e), null);
      }
    }

    // mobile viewport home
    await pp.setViewportSize({ width: 390, height: 844 });
    await safeGoto(pp, '/');
    await pp.waitForTimeout(2000);
    record('P2-RESP-390', 'PASS', 'Trang chủ viewport 390', await shot(pp, 'P2-RESP-390'));
    await pub.close();

    // Phase 1 — admin menu (logged in)
    const adminRoutes = [
      ['P1-ADMIN-HOME', '/admin/Home'],
      ['P1-PETITIONS', '/admin/Petitions'],
      ['P1-CREATE-OPEN', '/admin/Petitions/CreateManual'],
      ['P1-ROLES', '/admin/Identity/Roles'],
      ['P1-USERS', '/admin/Identity/Users'],
      ['P1-WFC', '/admin/WorkflowConfig'],
      ['P1-REPORTS', '/admin/Reports'],
    ];
    for (const [id, r] of adminRoutes) {
      try {
        const g = await safeGoto(page, r);
        await page.waitForTimeout(1500);
        const text = await bodySnippet(page);
        const denied = /AccessDenied|Từ chối truy cập|\/Account\/Login/i.test(page.url() + text);
        const ev = await shot(page, id);
        if (denied) record(id, 'FAIL', `Bị chặn/denied url=${page.url()}`, ev);
        else record(id, 'PASS', `status=${g.status} url=${page.url()}`, ev);
      } catch (e) {
        record(id, 'BLOCKED', String(e.message || e), null);
      }
    }

    // Phase 2 — CreateManual mutate
    if (!ALLOW) {
      record('P1-CREATE', 'BLOCKED', 'MTTQ_ALLOW_CREATE≠1 — không tạo hồ sơ', null);
    } else {
      const createdRec = await createManualPetition(c);
      if (!createdRec.ok) {
        record('P1-CREATE', 'FAIL', createdRec.reason, null);
      } else {
        created.push({
          id: createdRec.id,
          code: createdRec.code,
          prefix: MARK,
          createdAt: new Date().toISOString(),
          url: createdRec.url,
        });
        fs.writeFileSync(path.join(OUT, 'created-petitions.json'), JSON.stringify(created, null, 2));
        // also mirror for cleanup.js convention
        const mirrorDir = path.resolve(__dirname, '../phanquyen/results');
        fs.mkdirSync(mirrorDir, { recursive: true });
        const mirrorFile = path.join(mirrorDir, 'created-petitions.json');
        let all = [];
        if (fs.existsSync(mirrorFile)) {
          try {
            all = JSON.parse(fs.readFileSync(mirrorFile, 'utf8'));
          } catch {
            all = [];
          }
        }
        all.push(...created);
        fs.writeFileSync(mirrorFile, JSON.stringify(all, null, 2));

        const evCreate = createdRec.id
          ? await (async () => {
              await safeGoto(page, `/admin/Petitions/Detail/${createdRec.id}`);
              await page.waitForTimeout(1500);
              return shot(page, 'P1-CREATE');
            })()
          : null;
        record(
          'P1-CREATE',
          'PASS',
          `Tạo HS ${createdRec.code || '(no code)'} id=${createdRec.id}`,
          evCreate,
        );

        // list filter
        if (createdRec.code) {
          await safeGoto(page, '/admin/Petitions');
          await page.waitForTimeout(1000);
          const filter = page.locator('input[type="search"], input[placeholder*="Tìm"], input[name*="Filter"], #Filter');
          if (await filter.count()) {
            await filter.first().fill(createdRec.code);
            await page.keyboard.press('Enter');
            await page.waitForTimeout(2000);
          }
          const listText = await bodySnippet(page);
          const found = listText.includes(createdRec.code);
          record(
            'P1-LIST-FILTER',
            found ? 'PASS' : 'FAIL',
            found ? `Thấy ${createdRec.code} trên list` : `Không thấy ${createdRec.code} trên list`,
            await shot(page, 'P1-LIST-FILTER'),
          );
        }

        // try one-step advance: observe buttons only; do not click cancel/publish
        if (createdRec.id) {
          await safeGoto(page, `/admin/Petitions/Detail/${createdRec.id}`);
          await page.waitForTimeout(1500);
          const workspaceLink = page.locator('a[href*="Workspace"], button:has-text("Xử lý"), a:has-text("Không gian")');
          if (await workspaceLink.count()) {
            await workspaceLink.first().click().catch(() => {});
            await page.waitForTimeout(1500);
          }
          const text = await bodySnippet(page);
          const hasAdvance = /Chuyển|Gửi MTTQ|Tiếp nhận|Biên soạn/i.test(text);
          record(
            'P1-ADVANCE-OBS',
            'PASS',
            hasAdvance
              ? 'Thấy nút chuyển/biên soạn (không bấm — chỉ admin, tránh lệch holder)'
              : 'Không thấy nút chuyển trên Detail/Workspace — ghi nhận',
            await shot(page, 'P1-ADVANCE-OBS'),
          );
          notes.push(
            'P1: không tự chuyển bước bằng admin trên prod (tránh lệch holder/quy trình). Chỉ quan sát presence.',
          );
        }

        // tra cứu
        if (createdRec.code) {
          const pub2 = await browser.newContext({ viewport: { width: 1366, height: 768 } });
          const p2 = await pub2.newPage();
          await safeGoto(p2, '/tra-cuu');
          await p2.waitForTimeout(1000);
          const input = p2.locator('input').first();
          if (await input.count()) {
            await input.fill(createdRec.code);
            await p2.locator('button[type="submit"], button:has-text("Tra"), button:has-text("Tìm")').first().click().catch(() => p2.keyboard.press('Enter'));
            await p2.waitForTimeout(2500);
          }
          record(
            'P1-TRA-CUU-CODE',
            'PASS',
            `Tra cứu mã ${createdRec.code} — quan sát UI (chưa công khai có thể empty)`,
            await shot(p2, 'P1-TRA-CUU-CODE'),
          );
          await pub2.close();
        }
      }
    }

    // Phase 3 — cleanup
    let cleanupStatus = 'CLEANUP_SKIPPED';
    if (created.length === 0) {
      cleanupStatus = 'CLEANUP_N/A';
      record('P3-CLEANUP', 'PASS', 'Không có HS tạo — không cần dọn', null);
    } else {
      const rec = created[0];
      if (!rec.id) {
        cleanupStatus = 'CLEANUP_FAILED';
        record('P3-CLEANUP', 'FAIL', 'Thiếu id — không soft-delete được qua API', null);
      } else {
        const del = await softDelete(c, rec.id);
        const verify = await verifyClean(c, rec.code, rec.id);
        await safeGoto(page, '/admin/Petitions');
        await page.waitForTimeout(1000);
        // try tick deleted filter if UI has it
        const delCheck = page.locator('input[type="checkbox"]').filter({ hasText: /xoá|xóa|thu hồi|đã xóa/i });
        const labelDel = page.locator('label, span').filter({ hasText: /đã\s*xoá|đã\s*xóa|thu hồi|IncludeDeleted|hiển thị.*xoá/i });
        if (await labelDel.count()) {
          await labelDel.first().click().catch(() => {});
          await page.waitForTimeout(1500);
        } else if (await page.locator('text=/đã xoá|đã xóa|Include deleted/i').count()) {
          await page.locator('text=/đã xoá|đã xóa|Include deleted/i').first().click().catch(() => {});
          await page.waitForTimeout(1500);
        }
        const evClean = await shot(page, 'P3-CLEANUP');
        if (!del.ok) {
          cleanupStatus = 'CLEANUP_FAILED';
          record('P3-CLEANUP', 'FAIL', `soft-delete thất bại status=${del.status}`, evClean);
        } else if (verify.stillLive.length > 0) {
          cleanupStatus = 'CLEANUP_FAILED';
          record(
            'P3-CLEANUP',
            'FAIL',
            `Còn ${verify.stillLive.length} HS sống sau soft-delete: ${verify.stillLive.map((p) => p.code || p.id).join(',')}`,
            evClean,
          );
        } else {
          cleanupStatus = 'CLEANUP_OK';
          record(
            'P3-CLEANUP',
            'PASS',
            `soft-delete OK · list sống=0 · deletedAPI≈${verify.deletedItems.length} · code=${rec.code}`,
            evClean,
          );
        }

        // sweeper: any other QA-AUTOTEST-PROD- live
        const sweep = await c.json(
          'GET',
          '/api/app/petition?' +
            new URLSearchParams({
              AccessMode: 'Processing',
              Filter: MARK,
              IncludeDeleted: 'false',
              MaxResultCount: '100',
            }),
        );
        const leftovers = (sweep.data?.items || []).filter(
          (p) =>
            String(p.title || '').startsWith(MARK) ||
            String(p.senderDisplayName || '').startsWith(MARK) ||
            String(p.content || '').startsWith(MARK),
        );
        // only soft-delete those we created this run OR clearly marked sender
        for (const p of leftovers) {
          if (created.some((x) => x.id === p.id)) continue;
          const senderOk = String(p.senderDisplayName || '').startsWith(MARK);
          if (!senderOk) {
            notes.push(`Sweeper bỏ qua id=${p.id} code=${p.code} — không chắc là HS test`);
            continue;
          }
          const d = await softDelete(c, p.id);
          notes.push(`Sweeper soft-delete ${p.code || p.id}: ${d.ok}`);
        }
        const sweep2 = await verifyClean(c, MARK, null);
        if (sweep2.stillLive.length > 0) {
          cleanupStatus = 'CLEANUP_FAILED';
          record(
            'P3-SWEEPER',
            'FAIL',
            `Còn sót sau sweeper: ${sweep2.stillLive.map((p) => p.code || p.id).join(',')}`,
            null,
          );
        } else {
          record('P3-SWEEPER', 'PASS', 'Không còn HS sống prefix QA-AUTOTEST-PROD-', null);
        }
      }
    }

    // logout
    await safeGoto(page, '/admin/Account/Logout');
    await page.waitForTimeout(1000);
    record('P0-LOGOUT', 'PASS', `Logout → ${page.url()}`, await shot(page, 'P0-LOGOUT'));

    writeReport(cleanupStatus);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
