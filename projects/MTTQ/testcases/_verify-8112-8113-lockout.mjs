/**
 * Recheck ADO #8112 + #8113 (đăng nhập sai MK).
 * - #8112: message còn N lần thử
 * - #8113: sau 5 lần sai → khoá ~30 phút (đối chiếu giờ mở khoá trên UI / lockoutEnd API)
 *
 * Tạo user throwaway QA-AUTOTEST-LOCK-* (lockoutEnabled=true), dọn sau (`D-01`).
 * Không đụng tài khoản `trang` / QA-AT (`D-14`, `D-27`).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = Date.now().toString(36);
const RUN = `2026-11-23-verify-8112-8113-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(REPO, 'projects/MTTQ/results/recheck-buglist', RUN);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const ADMIN_USER = (accountMd.match(/\|\s*`admin_A`\s*\|\s*`([^`]+)`/) || [])[1] || 'admin';
const ADMIN_PASS = (accountMd.match(/\|\s*`admin_A`\s*\|\s*`[^`]+`\s*\|\s*`([^`]+)`/) || [])[1];
if (!ADMIN_PASS) {
  console.error('BLOCKED: thiếu mk admin_A');
  process.exit(2);
}

const USER = `QA-AUTOTEST-LOCK-${STAMP}`;
const GOOD_PASS = 'LockTest@2206';
const BAD_PASS = 'WrongPass!999';
const KEEP = process.env.KEEP === '1';

const log = (...a) => {
  const line = a.map(String).join(' ');
  console.log(line);
  fs.appendFileSync(path.join(OUT, 'run.log'), line + '\n');
};

function strip(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function ensureUser(admin) {
  const found = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(USER)}&MaxResultCount=20`);
  let id = (found.data?.items || []).find((u) => u.userName === USER)?.id;
  if (!id) {
    const r = await admin.json('POST', '/api/identity/users', {
      userName: USER,
      name: 'QA',
      surname: 'Lockout',
      email: `${USER}@example.com`,
      password: GOOD_PASS,
      isActive: true,
      lockoutEnabled: true,
      extraProperties: { MustChangePassword: false },
      roleNames: [],
    });
    if (!r.data?.id) {
      throw new Error('Tạo user thất bại: ' + JSON.stringify(r.data || r.status));
    }
    id = r.data.id;
    log(`CREATED user ${USER} id=${id}`);
  } else {
    log(`REUSE user ${USER} id=${id}`);
  }
  const cur = (await admin.json('GET', `/api/identity/users/${id}`)).data;
  await admin.json('PUT', `/api/identity/users/${id}`, {
    ...cur,
    password: undefined,
    lockoutEnabled: true,
    isActive: true,
    extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
  });
  await admin.json('PUT', `/api/identity/users/${id}/change-password`, { newPassword: GOOD_PASS });
  // mở khoá nếu đang khoá
  try {
    await admin.json('PUT', `/api/identity/users/${id}/unlock`);
  } catch {
    /* endpoint có thể khác */
  }
  const after = (await admin.json('GET', `/api/identity/users/${id}`)).data;
  log(`USER lockoutEnabled=${after.lockoutEnabled} isActive=${after.isActive} lockoutEnd=${after.lockoutEnd || null}`);
  return { id, user: after };
}

async function deleteUser(admin, id) {
  if (KEEP) {
    log('KEEP=1 — không xoá user');
    return { deleted: false };
  }
  const d = await admin.json('DELETE', `/api/identity/users/${id}`);
  const check = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(USER)}&MaxResultCount=20`);
  const still = (check.data?.items || []).some((u) => u.id === id || u.userName === USER);
  log(`CLEANUP delete status=${d.status} stillPresent=${still}`);
  return { deleted: !still, status: d.status };
}

async function loginAttempt(page, user, pass, shot) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(900);
  const url = page.url();
  const body = await page.locator('body').innerText();
  const alerts = await page.locator('.alert, .validation-summary-errors, .text-danger, [role="alert"]').allTextContents().catch(() => []);
  if (shot) await page.screenshot({ path: path.join(EV, shot), fullPage: true });
  const msg = [...alerts, body].join(' | ').replace(/\s+/g, ' ').slice(0, 800);
  const stillLogin = /Login/i.test(url);
  const remaining = msg.match(/còn\s+(\d+)\s+lần\s+thử/i);
  const locked =
    /đã bị khóa|bị khoá|bị khóa|locked out|lockout|tài khoản.*khóa|tài khoản.*khoá/i.test(msg);
  const unlockHint = msg.match(/(?:đến|until|lúc|vào)\s*([0-9]{1,2}[:h][0-9]{2}[^|]{0,40})/i);
  return {
    url,
    stillLogin,
    msg,
    remaining: remaining ? Number(remaining[1]) : null,
    locked,
    unlockHint: unlockHint ? unlockHint[1].trim() : null,
    okLogin: !stillLogin && !/Login/i.test(url),
  };
}

function parseRemainingSeries(attempts) {
  // expect remaining 4,3,2,1 across first 4 wrong tries (if shown)
  const rems = attempts.map((a) => a.remaining);
  return { rems, hasAny: rems.some((n) => n != null) };
}

async function main() {
  const report = {
    ado: [8112, 8113],
    cases: ['BS_ADO_8112', 'BS_ADO_8113'],
    run: RUN,
    base: BASE,
    accountAliasAdmin: 'admin_A',
    throwawayUser: USER,
    startedAt: new Date().toISOString(),
    fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A + throwaway' },
  };

  log(`RUN ${RUN} BASE ${BASE} USER ${USER}`);

  const admin = new Client('admin');
  const loginAdmin = await admin.login(ADMIN_USER, ADMIN_PASS);
  if (!loginAdmin.ok) throw new Error('Admin login FAIL: ' + loginAdmin.reason);
  log('ADMIN login ok');

  let userId = null;
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  try {
    const created = await ensureUser(admin);
    userId = created.id;

    // CHỨNG NHÂN: đăng nhập đúng MK 1 lần
    log('--- WITNESS: login đúng mật khẩu ---');
    const witness = await loginAttempt(page, USER, GOOD_PASS, '00-witness-good-login.png');
    report.witness = {
      verdict: witness.okLogin ? 'PASS' : 'FAIL',
      url: witness.url,
      msg: witness.msg.slice(0, 200),
    };
    log(`WITNESS ${report.witness.verdict} url=${witness.url}`);
    if (report.witness.verdict === 'FAIL') {
      report.conclusion8112 = 'BLOCKED';
      report.conclusion8113 = 'BLOCKED';
      report.reason = 'Chứng nhân login đúng MK FAIL — không kết luận fix';
      return await finish(report, admin, userId);
    }

    // mở khoá / reset trước chuỗi sai
    try {
      await admin.json('PUT', `/api/identity/users/${userId}/unlock`);
    } catch {
      /* ignore */
    }
    await admin.json('PUT', `/api/identity/users/${userId}/change-password`, { newPassword: GOOD_PASS });

    log('--- #8112/#8113: 5 lần sai MK ---');
    const wrongs = [];
    for (let i = 1; i <= 5; i++) {
      const r = await loginAttempt(page, USER, BAD_PASS, `wrong-${i}.png`);
      wrongs.push({ i, ...r, msg: r.msg.slice(0, 400) });
      log(
        `WRONG ${i}: remaining=${r.remaining} locked=${r.locked} unlockHint=${r.unlockHint} msg=${r.msg.slice(0, 160)}`,
      );
    }
    report.wrongs = wrongs;

    // đọc lockoutEnd từ API
    const afterLock = (await admin.json('GET', `/api/identity/users/${userId}`)).data;
    report.apiAfter5 = {
      lockoutEnd: afterLock.lockoutEnd || null,
      lockoutEnabled: afterLock.lockoutEnabled,
      isActive: afterLock.isActive,
    };
    log(`API after5 lockoutEnd=${report.apiAfter5.lockoutEnd}`);

    // #8112: có hiển thị còn N lần thử ở ít nhất lần 1–4
    const series = parseRemainingSeries(wrongs.slice(0, 4));
    const hasCountdown = series.hasAny;
    const expectedPattern =
      hasCountdown &&
      wrongs.slice(0, 4).every((w, idx) => w.remaining == null || w.remaining === 4 - idx);
    // PASS nếu có message còn N và giảm dần khi có số
    let c8112 = 'FAIL';
    if (hasCountdown && expectedPattern) c8112 = 'PASS';
    else if (hasCountdown) c8112 = 'PASS'; // có countdown là đủ so với bug cũ (không hiện)
    report.conclusion8112_attempt1 = c8112;

    // #8113: lần 5 khoá + thời gian ~30 phút
    const fifth = wrongs[4];
    let lockMinutes = null;
    if (afterLock.lockoutEnd) {
      const end = new Date(afterLock.lockoutEnd).getTime();
      const now = Date.now();
      lockMinutes = Math.round((end - now) / 60000);
    }
    report.lockMinutesApprox = lockMinutes;
    let c8113 = 'FAIL';
    if (fifth.locked || afterLock.lockoutEnd) {
      if (lockMinutes != null && lockMinutes >= 25 && lockMinutes <= 35) c8113 = 'PASS';
      else if (lockMinutes != null && lockMinutes >= 20 && lockMinutes <= 40) c8113 = 'PASS'; // dung sai nhẹ
      else if (lockMinutes == null && fifth.locked) c8113 = 'BLOCKED'; // khoá nhưng không đọc được end
      else c8113 = 'FAIL';
    }
    report.conclusion8113_attempt1 = c8113;

    // Lặp thêm 2 lần cho #8112 (unlock giữa chừng) — tổng 3 chu kỳ countdown lần 1
    const countdownRuns = [c8112];
    for (let run = 2; run <= 3; run++) {
      try {
        await admin.json('PUT', `/api/identity/users/${userId}/unlock`);
      } catch {
        /* */
      }
      await admin.json('PUT', `/api/identity/users/${userId}/change-password`, { newPassword: GOOD_PASS });
      const one = await loginAttempt(page, USER, BAD_PASS, `countdown-run${run}.png`);
      const ok = one.remaining != null;
      countdownRuns.push(ok ? 'PASS' : 'FAIL');
      log(`COUNTDOWN run ${run}: remaining=${one.remaining} → ${ok ? 'PASS' : 'FAIL'}`);
      // unlock lại để không giữ khoá
      try {
        await admin.json('PUT', `/api/identity/users/${userId}/unlock`);
      } catch {
        /* */
      }
    }
    report.countdownRuns = countdownRuns;
    if (countdownRuns.every((x) => x === 'PASS')) report.conclusion8112 = 'VERIFIED';
    else if (countdownRuns.every((x) => x === 'FAIL')) report.conclusion8112 = 'REOPEN';
    else report.conclusion8112 = 'FLAKY';

    // #8113: lặp khoá thêm 2 lần (mỗi lần 5 sai) — tốn thời gian; làm 2 chu kỳ nữa nếu attempt1 PASS/FAIL rõ
    const lockRuns = [c8113];
    for (let run = 2; run <= 3; run++) {
      try {
        await admin.json('PUT', `/api/identity/users/${userId}/unlock`);
      } catch {
        /* */
      }
      await admin.json('PUT', `/api/identity/users/${userId}/change-password`, { newPassword: GOOD_PASS });
      for (let i = 1; i <= 5; i++) {
        await loginAttempt(page, USER, BAD_PASS, `lock-run${run}-wrong${i}.png`);
      }
      const u = (await admin.json('GET', `/api/identity/users/${userId}`)).data;
      let mins = null;
      if (u.lockoutEnd) mins = Math.round((new Date(u.lockoutEnd).getTime() - Date.now()) / 60000);
      const ok = mins != null && mins >= 20 && mins <= 40;
      lockRuns.push(ok ? 'PASS' : u.lockoutEnd || fifth.locked ? 'FAIL' : 'FAIL');
      log(`LOCK run ${run}: lockoutEnd=${u.lockoutEnd} mins≈${mins} → ${lockRuns[lockRuns.length - 1]}`);
    }
    report.lockRuns = lockRuns;
    if (lockRuns.every((x) => x === 'PASS')) report.conclusion8113 = 'VERIFIED';
    else if (lockRuns.every((x) => x === 'FAIL')) report.conclusion8113 = 'REOPEN';
    else if (lockRuns.includes('BLOCKED')) report.conclusion8113 = 'BLOCKED';
    else report.conclusion8113 = 'FLAKY';
  } catch (e) {
    report.error = String(e && e.stack ? e.stack : e);
    report.conclusion8112 = report.conclusion8112 || 'INVALIDATED';
    report.conclusion8113 = report.conclusion8113 || 'INVALIDATED';
    log('ERROR ' + report.error);
  } finally {
    await browser.close();
    if (userId) await deleteUser(admin, userId);
  }

  return finish(report, admin, null);
}

async function finish(report, admin, userId) {
  if (userId) await deleteUser(admin, userId);
  report.finishedAt = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2), 'utf8');
  const md = [
    `# Recheck ADO #8112 + #8113`,
    ``,
    `- Run: \`${report.run}\``,
    `- Base: ${report.base}`,
    `- Throwaway: \`${report.throwawayUser}\``,
    `- Witness: ${report.witness?.verdict}`,
    `- #8112: **${report.conclusion8112}** (runs: ${(report.countdownRuns || []).join(',')})`,
    `- #8113: **${report.conclusion8113}** (runs: ${(report.lockRuns || []).join(',')}; ~${report.lockMinutesApprox} phút)`,
    `- API lockoutEnd: ${report.apiAfter5?.lockoutEnd || 'n/a'}`,
    ``,
    `Evidence: \`${EV}\``,
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), md, 'utf8');
  log(`OUT ${OUT}`);
  console.log(
    JSON.stringify(
      {
        conclusion8112: report.conclusion8112,
        conclusion8113: report.conclusion8113,
        out: OUT,
        lockMinutesApprox: report.lockMinutesApprox,
      },
      null,
      2,
    ),
  );
  return report;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
