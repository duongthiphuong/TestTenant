/**
 * Recheck L-69 / ADO #8583 — ô Từ khóa/Filter không phân biệt hoa thường.
 * Phase verify-bug: chứng nhân (màn đã PASS) → case gốc Provinces → lặp 3 lần;
 * quét thêm các màn FAIL đã ghi BUG-LIST.
 *
 * Bằng chứng: projects/MTTQ/results/recheck-buglist/<run>/
 * Alias tài khoản: admin_A — không ghi mật khẩu (`D-04`).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN = `2026-11-23-verify-L69-8583-${STAMP}`;
const OUT = path.join(REPO, 'projects/MTTQ/results/recheck-buglist', RUN);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const { chromium } = requirePw('playwright');

const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const ADMIN_USER = (accountMd.match(/\|\s*`admin_A`\s*\|\s*`([^`]+)`/) || [])[1] || 'admin';
const ADMIN_PASS = (accountMd.match(/\|\s*`admin_A`\s*\|\s*`[^`]+`\s*\|\s*`([^`]+)`/) || [])[1];
if (!ADMIN_PASS) {
  console.error('BLOCKED: không đọc được mật khẩu admin_A từ account.md');
  process.exit(2);
}

const log = (...a) => {
  const line = a.map(String).join(' ');
  console.log(line);
  fs.appendFileSync(path.join(OUT, 'run.log'), line + '\n');
};

function parseCount(text) {
  const t = String(text || '').replace(/\s+/g, ' ');
  const m =
    t.match(/(\d+)\s*\/\s*(\d+)\s*mục/i) ||
    t.match(/Hiển thị\s+(\d+)\s*[-–]\s*(\d+)\s*\/\s*(\d+)/i) ||
    t.match(/(\d+)\s*mục/i) ||
    t.match(/Tổng[:\s]+(\d+)/i);
  if (!m) return { raw: t.slice(0, 120), n: null };
  if (m[3] != null) return { raw: m[0], n: Number(m[3]) };
  if (m[2] != null && /mục/i.test(m[0])) return { raw: m[0], n: Number(m[2]) };
  return { raw: m[0], n: Number(m[1]) };
}

async function login(page) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', ADMIN_USER);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', ADMIN_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(800);
  const url = page.url();
  if (/Login/i.test(url)) throw new Error('Login FAIL — vẫn ở trang Login');
  return url;
}

async function measureFilter(page, { name, pathTpl, filter, shot }) {
  const url = `${BASE}${pathTpl.replace('{FILTER}', encodeURIComponent(filter))}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const body = await page.locator('body').innerText();
  const count = parseCount(body);
  const tableRows = await page.locator('table tbody tr').count().catch(() => -1);
  const emptyHints = /không có|không tìm|0\s*\/\s*0|không có dữ liệu/i.test(body.slice(0, 2500));
  if (shot) {
    await page.screenshot({ path: path.join(EV, shot), fullPage: true });
  }
  return {
    name,
    filter,
    url,
    count,
    tableRows,
    emptyHints,
    bodyHead: body.replace(/\s+/g, ' ').slice(0, 220),
  };
}

/** Case gốc L-69: Provinces IsActive=false — chữ thường phải ra cùng kết quả chữ hoa */
async function caseGocProvinces(page, attempt) {
  const pathTpl =
    '/admin/Catalog/Provinces?CurrentPage=1&PageSize=10&Filter={FILTER}&IsActive=false';
  const lower = await measureFilter(page, {
    name: 'Provinces',
    pathTpl,
    filter: 'qa',
    shot: `goc-a${attempt}-qa-lower.png`,
  });
  const upper = await measureFilter(page, {
    name: 'Provinces',
    pathTpl,
    filter: 'QA',
    shot: `goc-a${attempt}-QA-upper.png`,
  });
  const kLower = await measureFilter(page, {
    name: 'Provinces',
    pathTpl,
    filter: 'k',
    shot: `goc-a${attempt}-k-lower.png`,
  });
  const kUpper = await measureFilter(page, {
    name: 'Provinces',
    pathTpl,
    filter: 'K',
    shot: `goc-a${attempt}-K-upper.png`,
  });

  const qaOk =
    lower.count.n != null &&
    upper.count.n != null &&
    lower.count.n === upper.count.n &&
    lower.count.n > 0;
  const kOk =
    kLower.count.n != null &&
    kUpper.count.n != null &&
    kLower.count.n === kUpper.count.n &&
    // nếu cả hai = 0 thì không chứng minh được (thiếu data) → không PASS
    (kLower.count.n > 0 || kUpper.count.n > 0
      ? kLower.count.n === kUpper.count.n && kLower.count.n > 0
      : false);

  // Pattern bug cũ: lower=0, upper>0
  const oldBugPattern =
    (lower.count.n === 0 && upper.count.n > 0) || (kLower.count.n === 0 && kUpper.count.n > 0);

  let verdict = 'FAIL';
  if (oldBugPattern) verdict = 'FAIL';
  else if (qaOk || kOk) verdict = 'PASS';
  else if (lower.count.n == null || upper.count.n == null) verdict = 'BLOCKED';
  else verdict = 'FAIL';

  return {
    attempt,
    verdict,
    qaOk,
    kOk,
    oldBugPattern,
    lower,
    upper,
    kLower,
    kUpper,
  };
}

/** Chứng nhân: Báo cáo — BUG-LIST ghi đã PASS (không phân biệt hoa thường) */
async function witnessReports(page) {
  const pathTpl = '/admin/Reports?CurrentPage=1&PageSize=10&Filter={FILTER}';
  // thử vài token phổ biến
  const tokens = ['mttq', 'MTTQ', 'bao', 'BAO'];
  const measures = [];
  for (const t of tokens) {
    measures.push(
      await measureFilter(page, {
        name: 'Reports',
        pathTpl,
        filter: t,
        shot: `witness-Reports-${t}.png`,
      }),
    );
  }
  const mttqL = measures.find((m) => m.filter === 'mttq');
  const mttqU = measures.find((m) => m.filter === 'MTTQ');
  let verdict = 'BLOCKED';
  if (mttqL && mttqU && mttqL.count.n != null && mttqU.count.n != null) {
    if (mttqL.count.n === mttqU.count.n) verdict = 'PASS';
    else verdict = 'FAIL';
  }
  return { verdict, measures };
}

const FAIL_SCREENS = [
  {
    id: 'Provinces',
    pathTpl: '/admin/Catalog/Provinces?CurrentPage=1&PageSize=10&Filter={FILTER}&IsActive=false',
    low: 'qa',
    high: 'QA',
  },
  {
    id: 'Wards',
    pathTpl: '/admin/Catalog/Wards?CurrentPage=1&PageSize=10&Filter={FILTER}&IsActive=false',
    low: 'qa',
    high: 'QA',
  },
  {
    id: 'PetitionCategories',
    pathTpl: '/admin/Catalog/PetitionCategories?CurrentPage=1&PageSize=10&Filter={FILTER}&Status=Inactive',
    low: 'qa',
    high: 'QA',
  },
  {
    id: 'Petitions',
    pathTpl: '/admin/Petitions?CurrentPage=1&PageSize=10&Filter={FILTER}',
    low: 'kn-202',
    high: 'KN-202',
  },
  {
    id: 'Home',
    pathTpl: '/admin/Home?Filter={FILTER}',
    low: 'ubnd',
    high: 'UBND',
  },
  {
    id: 'NotificationManagement',
    pathTpl: '/admin/NotificationManagement?CurrentPage=1&PageSize=10&Filter={FILTER}',
    low: 'hđnd',
    high: 'HĐND',
  },
];

async function sweepScreens(page) {
  const rows = [];
  for (const s of FAIL_SCREENS) {
    const low = await measureFilter(page, {
      name: s.id,
      pathTpl: s.pathTpl,
      filter: s.low,
      shot: `sweep-${s.id}-${s.low}.png`,
    });
    const high = await measureFilter(page, {
      name: s.id,
      pathTpl: s.pathTpl,
      filter: s.high,
      shot: `sweep-${s.id}-${s.high}.png`,
    });
    const oldBug = low.count.n === 0 && high.count.n > 0;
    const equal =
      low.count.n != null && high.count.n != null && low.count.n === high.count.n;
    let verdict = 'BLOCKED';
    if (oldBug) verdict = 'FAIL';
    else if (equal && (low.count.n > 0 || high.count.n > 0)) verdict = 'PASS';
    else if (equal && low.count.n === 0) verdict = 'BLOCKED'; // thiếu data đối chứng
    else if (low.count.n != null && high.count.n != null) verdict = 'FAIL';
    rows.push({ id: s.id, low: s.low, high: s.high, lowN: low.count.n, highN: high.count.n, verdict, low, high });
  }
  return rows;
}

async function main() {
  const report = {
    bug: 'L-69',
    ado: 8583,
    run: RUN,
    base: BASE,
    accountAlias: 'admin_A',
    startedAt: new Date().toISOString(),
    fingerprint: { url: BASE, account: 'admin_A', time: new Date().toISOString() },
  };

  log(`RUN ${RUN}`);
  log(`BASE ${BASE}`);
  log(`ACCOUNT alias=admin_A user=${ADMIN_USER}`);

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  try {
    const loginUrl = await login(page);
    log(`LOGIN ok → ${loginUrl}`);
    await page.screenshot({ path: path.join(EV, '00-after-login.png'), fullPage: true });

    log('--- CHỨNG NHÂN: Reports mttq vs MTTQ ---');
    const witness = await witnessReports(page);
    report.witness = witness;
    log(`WITNESS verdict=${witness.verdict}`);
    for (const m of witness.measures) {
      log(`  Reports filter=${m.filter} count=${m.count.n} raw=${m.count.raw} rows=${m.tableRows}`);
    }
    if (witness.verdict === 'FAIL') {
      report.conclusion = 'BLOCKED';
      report.reason = 'Chứng nhân FAIL — môi trường đổi, không kết luận fix (#8583)';
      log(report.reason);
      return finish(report);
    }

    log('--- CASE GỐC ×3: Provinces qa/QA + k/K ---');
    const attempts = [];
    for (let i = 1; i <= 3; i++) {
      const r = await caseGocProvinces(page, i);
      attempts.push(r);
      log(
        `ATTEMPT ${i}: verdict=${r.verdict} qa ${r.lower.count.n}/${r.upper.count.n} k ${r.kLower.count.n}/${r.kUpper.count.n} oldBug=${r.oldBugPattern}`,
      );
    }
    report.attempts = attempts;

    const passCount = attempts.filter((a) => a.verdict === 'PASS').length;
    const failCount = attempts.filter((a) => a.verdict === 'FAIL').length;
    const blockedCount = attempts.filter((a) => a.verdict === 'BLOCKED').length;

    if (failCount === 3) report.caseGoc = 'FAIL';
    else if (passCount === 3) report.caseGoc = 'PASS';
    else if (passCount > 0 && failCount > 0) report.caseGoc = 'FLAKY';
    else report.caseGoc = 'BLOCKED';

    log(`CASE_GOC aggregate=${report.caseGoc} PASS=${passCount} FAIL=${failCount} BLOCKED=${blockedCount}`);

    log('--- SWEEP màn FAIL BUG-LIST ---');
    const sweep = await sweepScreens(page);
    report.sweep = sweep.map(({ id, low, high, lowN, highN, verdict }) => ({
      id,
      low,
      high,
      lowN,
      highN,
      verdict,
    }));
    for (const s of report.sweep) {
      log(`  ${s.id}: ${s.low}=${s.lowN} ${s.high}=${s.highN} → ${s.verdict}`);
    }

    if (report.caseGoc === 'PASS') {
      report.conclusion = 'VERIFIED';
      report.reason = 'Case gốc Provinces PASS 3/3; chứng nhân không FAIL';
    } else if (report.caseGoc === 'FAIL') {
      report.conclusion = 'REOPEN';
      report.reason = 'Case gốc vẫn FAIL (pattern hoa/thường hoặc không khớp)';
    } else if (report.caseGoc === 'FLAKY') {
      report.conclusion = 'FLAKY';
      report.reason = `Case gốc đổi kết quả: PASS=${passCount} FAIL=${failCount}`;
    } else {
      report.conclusion = 'BLOCKED';
      report.reason = 'Không đo đủ số liệu count trên UI';
    }
  } catch (e) {
    report.conclusion = 'INVALIDATED';
    report.reason = String(e && e.stack ? e.stack : e);
    log('ERROR ' + report.reason);
  } finally {
    await browser.close();
  }

  return finish(report);
}

function finish(report) {
  report.finishedAt = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2), 'utf8');
  const md = [
    `# Recheck L-69 / ADO #8583`,
    ``,
    `- Run: \`${report.run}\``,
    `- Base: ${report.base}`,
    `- Account: \`${report.accountAlias}\``,
    `- Started: ${report.startedAt}`,
    `- Finished: ${report.finishedAt}`,
    `- Conclusion: **${report.conclusion}**`,
    `- Reason: ${report.reason || ''}`,
    ``,
    `## Chứng nhân`,
    `\`${report.witness?.verdict || 'n/a'}\``,
    ``,
    `## Case gốc (×3)`,
    `\`${report.caseGoc || 'n/a'}\``,
    ``,
    `## Sweep`,
    ...(report.sweep || []).map(
      (s) => `- ${s.id}: ${s.low}=${s.lowN} · ${s.high}=${s.highN} → **${s.verdict}**`,
    ),
    ``,
    `Evidence: \`${EV}\``,
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), md, 'utf8');
  log(`CONCLUSION ${report.conclusion}`);
  log(`OUT ${OUT}`);
  console.log(JSON.stringify({ conclusion: report.conclusion, out: OUT, caseGoc: report.caseGoc }, null, 2));
  return report;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
