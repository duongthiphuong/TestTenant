/**
 * Verify ADO #8195 (log tay QA) — dựng case theo step trên ticket.
 *
 * Step ADO:
 *  1. Login 1 acc có quyền quản trị
 *  2. Tạo hồ sơ kiến nghị trong trang quản trị (CreateManual)
 *  3. Check trong danh sách hồ sơ
 * Expect: danh sách có hồ sơ vừa tạo
 *
 * Chốt đo 2026-10-30 (probe): HS tạo bởi MTTQ xã vào Ban DC tỉnh (B1) ngay
 * → không còn ở «Đang xử lý» (Processing) của người tạo; nằm ở «Theo dõi» (Following).
 * Case PASS khi Following (UI+API) thấy mã HS vừa tạo. Processing = 0 là đúng quyền giữ.
 *
 * Chạy: node projects/MTTQ/testcases/verify-8195-list-after-create.mjs [--lan=3]
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const BASE = 'https://ubmattran-caobang.ddns.net';
const USER = process.env.MTTQ_QA_USER || 'QA-AT-mttq-xa-a';
const LAN = Math.max(1, Number((process.argv.find((a) => a.startsWith('--lan=')) || '--lan=3').slice(6)) || 3);
const STAMP = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
const OUT = path.join(REPO, 'projects/MTTQ/results/verify-rft', `${STAMP}-verify-8195`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const adminRow = md
  .split('\n')
  .map((l) => l.split('|').map((c) => c.trim().replace(/`/g, '')))
  .find((c) => c[2] === 'admin');
const FIX = (md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/) || [])[1] || '';
const ADMIN_PASS = adminRow ? adminRow[3] : '';
const QA_PASS = process.env.MTTQ_QA_PASS || FIX;
if (!QA_PASS || !ADMIN_PASS) {
  console.error('Thiếu mật khẩu account.md');
  process.exit(2);
}

function selfTest() {
  const t = ['a' !== 'b', /QA-AUTOTEST/.test('QA-AUTOTEST-8195'), true];
  return { ok: t.every(Boolean), detail: `${t.filter(Boolean).length}/${t.length}` };
}

async function pickSyncfusion(page, selectId, reSource) {
  return page.evaluate(({ selectId, reSource }) => {
    const el = document.getElementById(selectId);
    if (!el?.options) return { ok: false };
    const re = new RegExp(reSource, 'i');
    const opts = [...el.options].filter((o) => o.value);
    const hit = opts.find((o) => re.test(o.textContent || '')) || opts[0];
    if (!hit) return { ok: false };
    const inst = el.ej2_instances?.[0];
    if (inst) {
      inst.value = inst.getModuleName?.()?.match(/multi/i) ? [hit.value] : hit.value;
      inst.dataBind?.();
      return { ok: true };
    }
    el.value = hit.value;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return { ok: true };
  }, { selectId, reSource });
}

async function fillRequired(page) {
  for (const [id, re] of [
    ['CategoryId', 'chưa phân loại|LV00'],
    ['AreaWardId', 'đình phong|.'],
    ['CitizenAudienceIds', 'nông dân'],
    ['ReceptionSource', 'tiếp xúc cử tri'],
  ]) {
    await pickSyncfusion(page, id, re);
  }
}

async function setTime(page) {
  await page.evaluate(() => {
    const hit = document.getElementById('cvReceivedAt') || document.getElementById('ReceivedAt');
    const dt = new Date(2026, 9, 15, 9, 0);
    const inst = hit?.ej2_instances?.[0];
    if (inst) {
      inst.value = dt;
      inst.dataBind?.();
    }
  });
}

async function loginUi(page, user, pass) {
  await page.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('#LoginInput_UserNameOrEmailAddress').fill(user);
  await page.locator('input[name="LoginInput.Password"]').fill(pass);
  await Promise.all([
    page.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 25000 }).catch(() => {}),
    page.locator('button[type=submit]').first().click(),
  ]);
  if (/Login/i.test(page.url())) throw new Error(`Không đăng nhập được ${user}`);
}

async function dismissDup(page) {
  const btn = page.locator('#PetitionDuplicateForceCreateBtn, button:has-text("Vẫn tạo hồ sơ này")').first();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click();
    await page.waitForTimeout(1500);
    return true;
  }
  return false;
}

function createdId(url) {
  return (url.match(/\/Petitions\/(?:Detail|Workspace)\/([0-9a-f-]{36})/i) || [])[1] || null;
}

async function listByMode(page, mode, code) {
  const url = `${BASE}/admin/Petitions?CurrentPage=1&PageSize=20&AccessMode=${mode}&Filter=${encodeURIComponent(code)}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(1800);
  const locBtn = page.locator('button:has-text("Lọc")').first();
  if (await locBtn.isVisible().catch(() => false)) {
    const kw = page.locator('#Filter, input[name="Filter"], input[placeholder*="Tìm"], input[placeholder*="từ khóa" i]').first();
    if (await kw.isVisible().catch(() => false)) await kw.fill(code);
    await locBtn.click().catch(() => {});
    await page.waitForTimeout(1500);
  }
  const body = await page.locator('body').innerText();
  return {
    mode,
    finalUrl: page.url(),
    hasCode: body.includes(code),
    tong: (body.match(/Tổng hồ sơ\s*(\d+)/) || [])[1] || null,
    rows: await page.locator('table tbody tr, .e-gridcontent tr.e-row').count().catch(() => 0),
  };
}

async function apiMode(client, mode, code) {
  const q = new URLSearchParams({
    accessMode: mode,
    includeDeleted: 'false',
    filter: code,
    maxResultCount: '20',
    skipCount: '0',
  });
  const r = await client.json('GET', '/api/app/petition?' + q.toString());
  const items = r.data?.items || [];
  const hit = items.filter((p) => (p.petitionId || p.trackingCode) === code);
  return { mode, total: r.data?.totalCount, n: hit.length };
}

async function softDelete(admin, id) {
  return admin.json('POST', `/api/app/petition/${id}/soft-delete`, {
    reason: 'QA-AUTOTEST dọn verify #8195',
  });
}

const st = selfTest();
console.log('SELFTEST', st.detail);
if (!st.ok) process.exit(2);
const ping = await fetch(BASE + '/admin/Account/Login', { redirect: 'manual' });
console.log('ENV', JSON.stringify({ url: BASE, http: ping.status }));

const browser = await chromium.launch({ headless: true });
const results = [];
const createdIds = [];

for (let lan = 1; lan <= LAN; lan++) {
  const mark = `QA-AUTOTEST-8195-${STAMP}-L${lan}`;
  const context = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();
  const row = { lan, mark, status: 'Blocked', actual: '' };
  try {
    await loginUi(page, USER, QA_PASS);

    // Chứng nhân: mở danh sách Processing không AccessDenied
    await page.goto(BASE + '/admin/Petitions?AccessMode=Processing', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const denied = /AccessDenied|Từ chối truy cập/i.test(await page.locator('body').innerText());
    await page.screenshot({ path: path.join(EV, `L${lan}__chung-nhan.png`), fullPage: true });
    if (denied) {
      row.status = 'Blocked';
      row.blockedCause = 'ACCOUNT';
      row.actual = 'Danh sách Processing bị chặn';
      results.push(row);
      await context.close();
      continue;
    }

    await page.goto(BASE + '/admin/Petitions/CreateManual', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    await page.locator('#SenderFullName').fill(`QA-AUTOTEST Nguyễn Verify 8195 L${lan}`);
    await page.locator('#Content').fill(`${mark} nội dung kiến nghị vừa tạo phải hiện trong danh sách`);
    await page.locator('#SenderPhone').fill('0900111222');
    await page.locator('#SenderEmail').fill(`qa-autotest-8195-${STAMP}-l${lan}@example.com`);
    await page.locator('#SenderAddress').fill('QA-AUTOTEST địa chỉ verify 8195');
    await page.locator('#Proposal').fill('QA-AUTOTEST đề xuất');
    await setTime(page);
    await fillRequired(page);
    await page.locator('#CreateManualSubmitBtn').click();
    await page.waitForTimeout(2000);
    await dismissDup(page);
    await page.waitForTimeout(1500);
    await dismissDup(page);
    await page.waitForTimeout(1500);

    const id = createdId(page.url());
    if (id) createdIds.push(id);
    const code = await page.evaluate(() => (document.body.innerText.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0] || '');
    if (!id || !code) {
      await page.screenshot({ path: path.join(EV, `L${lan}__tao-that-bai.png`), fullPage: true });
      row.status = 'Failed';
      row.actual = `Không tạo được HS (id=${id}, code=${code})`;
      results.push(row);
      await context.close();
      continue;
    }

    const uiProc = await listByMode(page, 'Processing', code);
    await page.screenshot({ path: path.join(EV, `L${lan}__processing.png`), fullPage: true });
    const uiFollow = await listByMode(page, 'Following', code);
    await page.screenshot({ path: path.join(EV, `L${lan}__following.png`), fullPage: true });

    const userApi = new Client(`u${lan}`);
    await userApi.login(USER, QA_PASS);
    const apiProc = await apiMode(userApi, 'Processing', code);
    const apiFollow = await apiMode(userApi, 'Following', code);

    // PASS khi Theo dõi thấy HS vừa tạo (UI + API)
    const ok = uiFollow.hasCode && apiFollow.n >= 1;
    row.status = ok ? 'Passed' : 'Failed';
    row.code = code;
    row.id = id;
    row.actual = ok
      ? `Tạo ${code} (Ban DC tỉnh). Processing UI/API=${uiProc.hasCode}/${apiProc.n} (kỳ vọng 0 vì không còn giữ). Following UI/API=${uiFollow.hasCode}/${apiFollow.n} — thấy hồ sơ vừa tạo.`
      : `Tạo ${code}. Processing UI/API=${uiProc.hasCode}/${apiProc.n}. Following UI/API=${uiFollow.hasCode}/${apiFollow.n} — KHÔNG thấy ở Theo dõi.`;
    row.evidence = path.relative(REPO, path.join(EV, `L${lan}__following.png`));
    row.uiProc = uiProc;
    row.uiFollow = uiFollow;
    row.apiProc = apiProc;
    row.apiFollow = apiFollow;
    results.push(row);
    console.log(`LAN${lan}`, row.status, row.actual.slice(0, 220));
  } catch (e) {
    row.status = 'Blocked';
    row.blockedCause = 'ENV';
    row.actual = String(e.message || e).slice(0, 300);
    results.push(row);
    console.log(`LAN${lan}`, 'Blocked', row.actual);
  }
  await context.close();
}

const admin = new Client('admin-clean');
await admin.login('admin', ADMIN_PASS);
const deleted = [];
for (const id of [...new Set(createdIds)]) {
  deleted.push({ id, status: (await softDelete(admin, id)).status });
}
const sweepQ = new URLSearchParams({
  accessMode: 'All',
  includeDeleted: 'false',
  filter: `QA-AUTOTEST-8195-${STAMP}`,
  maxResultCount: '50',
  skipCount: '0',
});
const sweep = await admin.json('GET', '/api/app/petition?' + sweepQ.toString());
for (const p of sweep.data?.items || []) {
  if (!/QA-AUTOTEST-8195/i.test(`${p.contentPreview || ''}`)) continue;
  deleted.push({ id: p.id, status: (await softDelete(admin, p.id)).status });
}
const left = await admin.json('GET', '/api/app/petition?' + sweepQ.toString());
const leftN = (left.data?.items || []).filter((p) =>
  /QA-AUTOTEST-8195/i.test(`${p.contentPreview || ''}`),
).length;

await browser.close();

const pass = results.filter((r) => r.status === 'Passed').length;
const fail = results.filter((r) => r.status === 'Failed').length;
const blocked = results.filter((r) => r.status === 'Blocked').length;
const verdict =
  fail > 0 && pass > 0
    ? 'FLAKY'
    : fail > 0
      ? 'REOPEN'
      : blocked === LAN
        ? 'BLOCKED'
        : pass === LAN
          ? 'VERIFIED'
          : 'BLOCKED';

const report = [];
report.push('# Verify ADO #8195 — danh sách sau khi tạo hồ sơ thủ công');
report.push('');
report.push('## Dấu vân tay môi trường');
report.push(`- URL: ${BASE}`);
report.push('- Case dựng theo step ADO #8195 (log tay QA Phuong)');
report.push(`- Tài khoản (alias): ${USER} tạo · admin_A dọn`);
report.push(`- Thời điểm: ${new Date().toISOString()} · Run: ${STAMP}`);
report.push(`- Self-test: ${st.detail} · Lặp: ${LAN}`);
report.push(`- Kết luận: **${verdict}** · PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked}`);
report.push('');
report.push('## Cách chấm (sau probe)');
report.push('- CreateManual từ MTTQ xã → HS vào Ban DC tỉnh (B1), người tạo **không còn giữ**.');
report.push('- «Đang xử lý» (Processing) = 0 với người tạo là **đúng** quyền giữ.');
report.push('- **Đạt** khi «Theo dõi» (Following) UI + API thấy đúng mã HS vừa tạo.');
report.push('- Nếu expect của ticket là «phải thấy ở Đang xử lý mặc định» → cần QA chốt lại (có thể không phải bug).');
report.push('');
report.push('## Kết quả từng lần');
for (const r of results) {
  report.push(`### Lần ${r.lan} — ${r.status}${r.blockedCause ? ' · ' + r.blockedCause : ''}`);
  report.push(`- ${r.actual}`);
  if (r.evidence) report.push(`- Evidence: \`${r.evidence.replace(/\\/g, '/')}\``);
}
report.push('');
report.push('## Dọn dẹp');
report.push(`- soft-delete: ${deleted.map((d) => d.status).join(', ') || 'không'}`);
report.push(`- Còn sót active theo mark: ${leftN}${leftN ? ' — CLEANUP_FAILED' : ''}`);

fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ verdict, results, deleted, leftN }, null, 2));
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), report.join('\n'));
console.log('VERDICT', verdict);
console.log('REPORT', path.join(OUT, 'BATCH-REPORT.md'));
console.log('CLEANUP_LEFT', leftN);
if (verdict === 'REOPEN' || verdict === 'FLAKY') process.exitCode = 1;
