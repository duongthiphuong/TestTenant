/**
 * Chạy bộ smoke Yêu cầu xóa tài khoản (ADR) trên UAT.
 * Env: MTTQ_CITIZEN_USER / MTTQ_CITIZEN_PASS (trang)
 * Cleanup: Reject YC Pending do mark tạo (không xóa TK).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/account-deletion/2026-09-24-run-adr');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE, isDenied } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const USER = process.env.MTTQ_CITIZEN_USER || 'trang';
const PASS = process.env.MTTQ_CITIZEN_PASS || '';
if (!PASS) {
  console.error('Thiếu MTTQ_CITIZEN_PASS');
  process.exit(1);
}

const STAMP = Date.now();
const MARK = `QA-AUTOTEST-ADR-${STAMP}`;
const cases = {};
const createdIds = [];

function set(id, status, note, evidence = []) {
  cases[id] = { status, note, evidence, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${String(note).slice(0, 200)}`);
}

async function shot(page, name) {
  const p = path.join(EV, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true });
  return `evidence/${name}.png`;
}

async function loginPage(page, user, pass) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(700);
}

async function ensureNoPending(admin) {
  const list = await admin.json(
    'GET',
    '/api/app/account-deletion-request?MaxResultCount=50&Sorting=creationTime desc',
  );
  for (const it of list.data?.items || []) {
    if (it.userName !== USER) continue;
    if (it.statusName === 'Pending' || it.status === 0) {
      await admin.json('PUT', `/api/app/account-deletion-request/${it.id}`, {
        status: 2,
        adminNotes: `${MARK} cleanup trước batch`,
      });
    }
  }
}

const browser = await chromium.launch({ headless: true });
const admin = new Client('adr-run-admin');
await admin.login('admin', ADMIN_PASS);
await ensureNoPending(admin);

try {
  // —— ADR_01: bước 1 anon ——
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const t = await page.locator('body').innerText();
    const ev = await shot(page, 'ADR_01');
    const ok =
      /Dữ liệu sẽ xóa/i.test(t) &&
      /Dữ liệu sẽ giữ/i.test(t) &&
      /Đăng nhập để tiếp tục/i.test(t) &&
      !/500|StackTrace/i.test(t);
    set('ADR_01', ok ? 'PASS' : 'FAIL', ok ? 'Bước 1 anon: xóa/giữ + CTA đăng nhập' : t.slice(0, 300), [ev]);
    await ctx.close();
  }

  // —— ADR_12: anon admin list ——
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const url = page.url();
    const ev = await shot(page, 'ADR_12');
    const ok = /Login/i.test(url) || /Đăng nhập/i.test(await page.locator('body').innerText());
    set('ADR_12', ok ? 'PASS' : 'FAIL', `Anon → ${url}`, [ev]);
    await ctx.close();
  }

  // —— ADR_19 / ADR_20 quyền ——
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, 'admin', ADMIN_PASS);
    await page.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    let t = await page.locator('body').innerText();
    const ev19 = await shot(page, 'ADR_19');
    const ok19 = /Yêu cầu xóa tài khoản/i.test(t) && /NGƯỜI DÙNG|Trạng thái/i.test(t) && !/AccessDenied/i.test(page.url());
    set('ADR_19', ok19 ? 'PASS' : 'FAIL', ok19 ? 'admin vào được list' : page.url(), [ev19]);
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, 'QA-AT-mttq-xa-a', QA_PASS);
    await page.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const url = page.url();
    const t = await page.locator('body').innerText();
    const ev = await shot(page, 'ADR_20');
    const blocked = /AccessDenied|Login|không có quyền|Từ chối truy cập/i.test(url + t);
    set('ADR_20', blocked ? 'PASS' : 'FAIL', blocked ? `MTTQ bị chặn: ${url}` : `MTTQ vào được: ${url}`, [ev]);
    await ctx.close();
  }

  // —— ADR_11 presence admin ——
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, 'admin', ADMIN_PASS);
    await page.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const t = await page.locator('body').innerText();
    const ev = await shot(page, 'ADR_11');
    const ok = /Tìm/i.test(t) && /Làm mới/i.test(t) && /Xem/i.test(t) && /Xóa YC/i.test(t);
    set('ADR_11', ok ? 'PASS' : 'FAIL', ok ? 'Có Tìm/Làm mới/Xem/Xóa YC' : t.slice(0, 200), [ev]);
    await ctx.close();
  }

  // —— ADR_02 + ADR_03: login trang → gửi YC ——
  let pendingId = null;
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, USER, PASS);
    await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    let t = await page.locator('body').innerText();
    const ev02a = await shot(page, 'ADR_02a-step1');
    const hasTiep = await page.locator('button, a').filter({ hasText: /^Tiếp tục$/i }).count();
    if (!hasTiep) {
      set('ADR_02', 'BLOCKED', 'Không thấy Tiếp tục (có thể còn YC Pending)', [ev02a]);
      set('ADR_03', 'BLOCKED', 'Phụ thuộc ADR_02', []);
    } else {
      await page.locator('button, a').filter({ hasText: /^Tiếp tục$/i }).first().click();
      await page.waitForTimeout(1000);
      t = await page.locator('body').innerText();
      const ev02b = await shot(page, 'ADR_02b-step2');
      const step2 = /Lý do xóa|Gửi yêu cầu xóa tài khoản/i.test(t);
      set(
        'ADR_02',
        step2 ? 'PASS' : 'FAIL',
        step2 ? 'Sau login vào bước 2 xác nhận' : t.slice(0, 250),
        [ev02a, ev02b],
      );

      // ADR_05-ish: gửi không tick
      await page.locator('button').filter({ hasText: /Gửi yêu cầu xóa tài khoản/i }).first().click();
      await page.waitForTimeout(1000);
      t = await page.locator('body').innerText();
      const ev05 = await shot(page, 'ADR_05-no-check');
      const blockedSend = /Vui lòng xác nhận bạn đã đọc/i.test(t) && /xoa-tai-khoan/i.test(page.url());
      set(
        'ADR_05',
        blockedSend ? 'PASS' : 'FAIL',
        blockedSend ? 'Không tick → chặn gửi' : `url=${page.url()} · ${t.slice(0, 200)}`,
        [ev05],
      );

      // ADR_03 gửi có tick + lý do
      const reason = page.locator('textarea').first();
      if (await reason.count()) await reason.fill(`${MARK} chạy ADR`);
      const cb = page.locator('input[type=checkbox]').first();
      if (await cb.count()) await cb.check({ force: true });
      else await page.locator('label').filter({ hasText: /Tôi đã đọc và hiểu/i }).click();
      await page.locator('button').filter({ hasText: /Gửi yêu cầu xóa tài khoản/i }).first().click();
      await page.waitForTimeout(2500);
      t = await page.locator('body').innerText();
      const ev03 = await shot(page, 'ADR_03-submit');
      const ok =
        /đã được gửi thành công|Chờ xử lý|đang được xử lý/i.test(t) && !/gui-phan-anh/i.test(page.url());
      set('ADR_03', ok ? 'PASS' : 'FAIL', ok ? 'Gửi YC OK → Pending UI' : t.slice(0, 300), [ev03]);

      const api = await admin.json(
        'GET',
        '/api/app/account-deletion-request?MaxResultCount=20&Sorting=creationTime desc',
      );
      const hit = (api.data?.items || []).find((i) => (i.reason || '').includes(MARK));
      if (hit) {
        pendingId = hit.id;
        createdIds.push(hit.id);
        set('ADR_03b', 'PASS', `API Pending id=${hit.id}`, []);
      } else {
        set('ADR_03b', cases.ADR_03?.status === 'PASS' ? 'FAIL' : 'BLOCKED', 'UI OK nhưng API không thấy mark', []);
      }
    }
    await ctx.close();
  }

  // —— ADR_06 tìm email/user ——
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, 'admin', ADMIN_PASS);
    await page.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const inp = page.locator('input[placeholder*="Email" i], input[type=search], .e-input-group input').first();
    if (await inp.count()) {
      await inp.fill(USER);
      await page.locator('button').filter({ hasText: /^Tìm$/i }).click();
      await page.waitForTimeout(1000);
    }
    const t = await page.locator('body').innerText();
    const ev = await shot(page, 'ADR_06');
    const ok = new RegExp(USER, 'i').test(t);
    set('ADR_06', ok ? 'PASS' : 'FAIL', ok ? `Tìm «${USER}» ra dòng` : t.slice(0, 200), [ev]);
    await ctx.close();
  }

  // —— ADR_09 lọc Chờ xử lý ——
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, 'admin', ADMIN_PASS);
    await page.goto(`${BASE}/AccountDeletionRequests`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    // chọn dropdown
    const ddl = page.locator('.e-ddl, select').first();
    await ddl.click().catch(() => {});
    await page.waitForTimeout(400);
    await page.locator('.e-list-item, option, li').filter({ hasText: /^Chờ xử lý$/i }).first().click().catch(() => {});
    await page.locator('button').filter({ hasText: /^Tìm$/i }).click();
    await page.waitForTimeout(1000);
    const t = await page.locator('body').innerText();
    const ev = await shot(page, 'ADR_09');
    const hasPending = /Chờ xử lý/i.test(t) && (pendingId ? t.includes(USER) : true);
    const emptyWrong = /Không có dữ liệu/i.test(t) && pendingId;
    set(
      'ADR_09',
      emptyWrong ? 'FAIL' : hasPending || /Chờ xử lý/i.test(t) ? 'PASS' : 'FAIL',
      emptyWrong ? 'Có Pending API nhưng lọc trống' : `Lọc Chờ xử lý · thấy user=${new RegExp(USER,'i').test(t)}`,
      [ev],
    );
    await ctx.close();
  }

  // —— ADR_18 hủy yêu cầu (dân) ——
  {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    await loginPage(page, USER, PASS);
    await page.goto(`${BASE}/xoa-tai-khoan`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const huy = page.locator('button, a').filter({ hasText: /Hủy yêu cầu/i }).first();
    const ev0 = await shot(page, 'ADR_18-before');
    if (!(await huy.count())) {
      set('ADR_18', 'BLOCKED', 'Không thấy nút Hủy yêu cầu', [ev0]);
    } else {
      await huy.click();
      await page.waitForTimeout(600);
      const conf = page.locator('button').filter({ hasText: /^Đồng ý$|^Xác nhận$/i });
      if (await conf.count()) await conf.last().click().catch(() => {});
      await page.waitForTimeout(2000);
      const ev1 = await shot(page, 'ADR_18-after');
      let apiStatus = null;
      if (pendingId) {
        const one = await admin.json('GET', `/api/app/account-deletion-request/${pendingId}`);
        apiStatus = one.data?.statusName;
      }
      const cancelled = /Cancelled|Canceled|Đã hủy|hủy thành công/i.test(await page.locator('body').innerText()) ||
        /Cancelled|Canceled/i.test(apiStatus || '');
      // D-ADR-01: hủy → không còn trong list mặc định
      let stillInDefaultList = null;
      if (pendingId) {
        const list = await admin.json(
          'GET',
          '/api/app/account-deletion-request?MaxResultCount=50&Sorting=creationTime desc',
        );
        stillInDefaultList = (list.data?.items || []).some((i) => i.id === pendingId);
      }
      const stillPending = apiStatus === 'Pending' || apiStatus === 0;
      let st18 = 'FAIL';
      let note18 = `Hủy không đổi trạng thái · API=${apiStatus}`;
      if (cancelled && stillInDefaultList === false) {
        st18 = 'PASS';
        note18 = `Hủy OK · ẩn khỏi list · API=${apiStatus}`;
      } else if (cancelled && stillInDefaultList === true) {
        st18 = 'FAIL';
        note18 = `Hủy → ${apiStatus} nhưng vẫn trong list mặc định (D-ADR-01)`;
      } else if (stillPending) {
        st18 = 'FAIL';
        note18 = `Hủy không đổi trạng thái · API=${apiStatus}`;
      }
      set('ADR_18', st18, note18, [ev0, ev1]);
    }
    await ctx.close();
  }

  // —— ADR_13 modal từ chối (nếu còn Pending) ——
  {
    if (pendingId) {
      const one = await admin.json('GET', `/api/app/account-deletion-request/${pendingId}`);
      if (one.data?.statusName === 'Pending' || one.data?.status === 0) {
        const put = await admin.json('PUT', `/api/app/account-deletion-request/${pendingId}`, {
          status: 2,
          adminNotes: `${MARK} ADR_13 reject`,
        });
        const after = await admin.json('GET', `/api/app/account-deletion-request/${pendingId}`);
        set(
          'ADR_13',
          after.data?.statusName === 'Rejected' ? 'PASS' : 'FAIL',
          `PUT reject → ${after.data?.statusName} (http ${put.status})`,
          [],
        );
      } else {
        set('ADR_13', 'BLOCKED', `YC không còn Pending (${one.data?.statusName}) — ADR_18 có thể đã hủy`, []);
      }
    } else {
      set('ADR_13', 'BLOCKED', 'Không có pendingId', []);
    }
  }
} catch (e) {
  console.error(e);
  set('RUN', 'BLOCKED', String(e?.message || e), []);
} finally {
  // Cleanup: Reject mọi YC Pending của trang có mark / còn Pending do batch
  const list = await admin.json(
    'GET',
    '/api/app/account-deletion-request?MaxResultCount=30&Sorting=creationTime desc',
  );
  const cleanup = [];
  for (const it of list.data?.items || []) {
    if (it.userName !== USER) continue;
    if (it.statusName === 'Pending' || it.status === 0 || (it.reason || '').includes('QA-AUTOTEST-ADR')) {
      if (it.statusName === 'Pending' || it.status === 0) {
        const r = await admin.json('PUT', `/api/app/account-deletion-request/${it.id}`, {
          status: 2,
          adminNotes: `${MARK} cleanup cuối batch`,
        });
        cleanup.push({ id: it.id, to: 'Rejected', http: r.status });
      }
    }
  }
  fs.writeFileSync(path.join(OUT, 'cleanup.json'), JSON.stringify(cleanup, null, 2));
  await browser.close();
}

const summary = { PASS: 0, FAIL: 0, BLOCKED: 0 };
for (const r of Object.values(cases)) summary[r.status] = (summary[r.status] || 0) + 1;

const report = {
  fingerprint: { at: new Date().toISOString(), base: BASE, mark: MARK, citizen: USER },
  summary,
  cases,
};
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(report, null, 2));

const lines = [
  `# Run ADR — Yêu cầu xóa tài khoản`,
  '',
  `| URL | \`${BASE}\` |`,
  `| Citizen | \`${USER}\` (alias) |`,
  `| Mark | \`${MARK}\` |`,
  `| Thời điểm | ${report.fingerprint.at} |`,
  `| **PASS ${summary.PASS} · FAIL ${summary.FAIL} · BLOCKED ${summary.BLOCKED}** | |`,
  '',
  '| ID | Kết quả | Ghi chú |',
  '|---|---|---|',
  ...Object.entries(cases).map(
    ([id, r]) => `| ${id} | **${r.status}** | ${(r.note || '').replace(/\|/g, '/').slice(0, 160)} |`,
  ),
  '',
  '## FAIL nghi bug (chờ QA xác nhận trước khi log ADO — H-02)',
  '',
];
const fails = Object.entries(cases).filter(([, r]) => r.status === 'FAIL');
if (!fails.length) lines.push('- (không có FAIL)');
else {
  for (const [id, r] of fails) {
    lines.push(`- **${id}**: ${r.note}`);
  }
}
lines.push('', 'Cleanup: Reject Pending QA-AUTOTEST / Pending của trang sau batch.');
fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
console.log('\n=== SUMMARY ===', summary);
if (summary.FAIL) process.exitCode = 1;
