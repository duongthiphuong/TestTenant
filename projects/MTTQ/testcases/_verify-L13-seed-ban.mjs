/**
 * Verify L-13 (#8097): mỗi lần chạy TẠO HS mới vào Ban → đo toggle admin ×3 → cleanup.
 * Prefix: QA-AUTOTEST-L13-{stamp}
 * KEEP=1 để giữ HS (không dọn).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = Date.now();
const RUN = `2026-09-24-verify-L13-seeded-${STAMP}`;
const OUT = path.join(REPO, 'projects/MTTQ/results/recheck-buglist', RUN);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requirePw('playwright');
const { Client, isDenied, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const { docTrangThaiHoSo, plain, khaNangGhi } = requireCjs(
  path.join(REPO, 'projects/MTTQ/automation/phanquyen/lib/dom.js'),
);

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const KEEP = process.env.KEEP === '1';
const MARK = `QA-AUTOTEST-L13-${STAMP}`;

const log = (...a) => console.log(...a);

async function loginPw(page, user, pass) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(700);
}

async function ej2Pick(page, selectId, reSource) {
  return page.evaluate(
    ({ selectId, reSource }) => {
      const el = document.getElementById(selectId);
      if (!el) return { ok: false, reason: 'no-el' };
      const re = new RegExp(reSource, 'i');
      const hit = [...el.options].find((o) => re.test(o.textContent || ''));
      if (!hit) return { ok: false, reason: 'no-opt' };
      const inst = el.ej2_instances && el.ej2_instances[0];
      if (inst) {
        if (inst.getModuleName && /multi/i.test(inst.getModuleName())) {
          inst.value = [hit.value];
          inst.dataBind();
        } else {
          inst.value = hit.value;
          inst.dataBind();
        }
        return { ok: true, text: hit.textContent };
      }
      [...el.options].forEach((o) => {
        o.selected = o.value === hit.value;
      });
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { ok: true, text: hit.textContent, via: 'native' };
    },
    { selectId, reSource },
  );
}

async function seedBanHs(page) {
  await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('#Input_SenderFullName, input[name="Input.SenderFullName"]', { timeout: 45000 });
  await page.waitForTimeout(800);
  const content = `${MARK} seed Ban L-13 ${STAMP}`;
  const fill = async (sel, val) => page.locator(sel).first().fill(val);
  await fill('#Input_SenderFullName, input[name="Input.SenderFullName"]', `${MARK} Sender`);
  await fill('#Input_SenderPhone, input[name="Input.SenderPhone"]', `09${String(STAMP).slice(-8)}`);
  await fill('#Input_SenderEmail, input[name="Input.SenderEmail"]', `l13-${STAMP}@ex.com`);
  await fill('#Input_SenderAddress, input[name="Input.SenderAddress"]', MARK);
  await fill('#Input_Content, textarea[name="Input.Content"]', content);
  await fill('#Input_Proposal, textarea[name="Input.Proposal"]', MARK);
  await ej2Pick(page, 'Input_HandlingLevel', 'xã|phường');
  await ej2Pick(page, 'Input_AreaWardId', 'đình phong');
  await ej2Pick(page, 'CitizenAudienceIds', 'nông dân');
  await ej2Pick(page, 'Input_SituationStatus', 'mới tiếp nhận');
  await page.evaluate(() => {
    const force = document.querySelector('#ForceCreate, input[name="forceCreate"]');
    if (force) force.value = '1';
    const form = document.querySelector('form');
    if (form) {
      form.dataset.allowSubmit = '1';
      HTMLFormElement.prototype.submit.call(form);
    }
  });
  await page.waitForTimeout(2800);
  const forceBtn = page.locator('#PetitionDuplicateForceCreateBtn');
  if ((await forceBtn.count()) && (await forceBtn.isVisible().catch(() => false))) {
    await forceBtn.click();
    await page.waitForTimeout(2800);
  }
  await page.screenshot({ path: path.join(EV, 'seed-after.png'), fullPage: true });
  const url = page.url();
  const text = await page.locator('body').innerText();
  const id = (url.match(/Detail\/([a-f0-9-]{36})/i) || [])[1];
  const code = (text.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0];
  return { id, code, url, snippet: text.slice(0, 500) };
}

function tokenOf(html) {
  return (html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/) || [])[1];
}

async function measure(user, pass, id) {
  const c = new Client(`m-${user}`);
  const lg = await c.login(user, pass);
  if (!lg.ok) return { user, status: 'BLOCKED', note: `login ${lg.reason}` };
  const r = await c.get(`/admin/Petitions/Detail/${id}`);
  if (isDenied(r) || r.status === 404) return { user, status: 'BLOCKED', note: `HTTP ${r.status}` };
  const html = await r.text();
  const s = docTrangThaiHoSo(html);
  const kn = khaNangGhi(html);
  const hasToggle = !!kn.congKhaiHoSo && html.includes('VisibilityPublicToggle');
  const t = plain(html);
  const isBan = /ban dân chủ/i.test(s.giaiDoan || '') || /ban dân chủ/i.test(t);
  const donVi =
    (t.match(/Đơn vị đang xử lý\s+([^\n]+?)(?=\s+Giai đoạn)/) ||
      t.match(/Đơn vị đang giữ\s+([^\n]+?)(?=\s+Giai đoạn)/) ||
      [])[1] || null;

  let toggleOk = null;
  if (hasToggle) {
    let token = tokenOf(html);
    await c.postForm(`/admin/Petitions/Detail/${id}?handler=SetVisibilityPublic`, {
      __RequestVerificationToken: token,
      VisibilityPublic: 'true',
    });
    let html2 = await (await c.get(`/admin/Petitions/Detail/${id}`)).text();
    const on = /id="VisibilityPublicToggle"[^>]*\bchecked\b/i.test(html2);
    token = tokenOf(html2);
    await c.postForm(`/admin/Petitions/Detail/${id}?handler=SetVisibilityPublic`, {
      __RequestVerificationToken: token,
    });
    let html3 = await (await c.get(`/admin/Petitions/Detail/${id}`)).text();
    const off = !/id="VisibilityPublicToggle"[^>]*\bchecked\b/i.test(html3);
    toggleOk = on && off;
  }

  const passCase = hasToggle && toggleOk === true;
  return {
    user,
    status: !isBan ? 'BLOCKED' : passCase ? 'PASS' : hasToggle && toggleOk === false ? 'FAIL' : 'FAIL',
    hasToggle,
    toggleOk,
    isBan,
    giaiDoan: s.giaiDoan,
    donVi,
    congKhai: s.congKhai,
    note: !isBan
      ? `HS không ở Ban (giaiĐoạn=${s.giaiDoan})`
      : passCase
        ? `Ban + có toggle + bật/tắt OK · ĐV=${donVi}`
        : hasToggle
          ? `có toggle nhưng bật/tắt lệch · ĐV=${donVi}`
          : `THIẾU toggle trên Ban · ĐV=${donVi} · nhãn=${s.congKhai}`,
  };
}

const report = {
  fingerprint: {
    at: new Date().toISOString(),
    base: BASE,
    bug: 'L-13',
    ado: 8097,
    mark: MARK,
    note: 'Seed HS mới mỗi lần verify — không dùng HS cũ',
  },
  seed: null,
  witness: null,
  runs: [],
  cleanup: null,
};

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true });

try {
  log('=== SEED Ban HS', MARK);
  await loginPw(page, 'admin', ADMIN_PASS);
  const seeded = await seedBanHs(page);
  report.seed = seeded;
  log('seeded', seeded);

  if (!seeded.id) {
    report.conclusion = 'BLOCKED';
    report.reason = 'CreateManual không ra Detail — không có id để đo';
    throw new Error(report.reason);
  }

  // Xác nhận đang Ban qua API
  const admin = new Client('seed-check');
  await admin.login('admin', ADMIN_PASS);
  const api = await admin.json('GET', `/api/app/petition/${seeded.id}`);
  const stage = api.data?.workflowStageLabel || api.data?.currentStageName;
  const ou = api.data?.assignedOrganizationUnitName;
  report.seed.api = {
    stage,
    ou,
    status: api.data?.status,
    code: api.data?.petitionId || seeded.code,
  };
  log('API stage', stage, 'ou', ou);
  if (!/ban dân chủ/i.test(`${stage || ''} ${ou || ''}`)) {
    report.conclusion = 'BLOCKED';
    report.reason = `Seed không vào Ban — stage=${stage} ou=${ou}`;
    throw new Error(report.reason);
  }

  // Chứng nhân: cùng admin, vừa tạo xong đã login — đo 1 lần non-fail path = seed ở Ban có nghĩa
  report.witness = {
    id: 'seed-at-Ban',
    status: 'PASS',
    note: `${report.seed.api.code} @ ${stage} / ${ou}`,
  };

  for (let round = 1; round <= 3; round++) {
    log(`\n=== RUN ${round}/3 ===`);
    const roundRes = { round, byUser: {} };
    for (const user of ['admin', 'QA-AT-admin-super']) {
      const pass = user === 'admin' ? ADMIN_PASS : QA_PASS;
      const m = await measure(user, pass, seeded.id);
      roundRes.byUser[user] = m;
      log(user, m.status, m.note);
    }
    roundRes.verdictL13 = roundRes.byUser.admin?.status;
    report.runs.push(roundRes);
  }

  const series = report.runs.map((r) => r.verdictL13);
  const allPass = series.every((s) => s === 'PASS');
  const allFail = series.every((s) => s === 'FAIL');
  report.conclusion = allPass ? 'VERIFIED' : allFail ? 'REOPEN' : series.includes('BLOCKED') ? 'BLOCKED' : 'FLAKY';
  report.statusSeries = series;

  // Cleanup
  if (!KEEP) {
    const del = await admin.json('DELETE', `/api/app/petition/${seeded.id}`);
    const again = await admin.json(
      'GET',
      `/api/app/petition?accessMode=All&includeDeleted=true&filter=${encodeURIComponent(MARK)}&maxResultCount=10`,
    );
    const still = (again.data?.items || []).filter(
      (i) => (i.contentPreview || '').includes(MARK) || (i.senderDisplayName || '').includes(MARK),
    );
    // soft-deleted may still list with includeDeleted — hard check open list
    const open = await admin.json(
      'GET',
      `/api/app/petition?accessMode=Processing&filter=${encodeURIComponent(MARK)}&maxResultCount=10`,
    );
    const stillOpen = (open.data?.items || []).filter(
      (i) => (i.contentPreview || '').includes(MARK) || (i.senderDisplayName || '').includes(MARK),
    );
    report.cleanup = {
      deleteStatus: del.status,
      stillOpen: stillOpen.length,
      stillWithDeleted: still.length,
    };
    log('cleanup', report.cleanup);
  } else {
    report.cleanup = { skipped: true, keep: seeded };
    log('KEEP=1 — không dọn', seeded.code);
  }
} catch (e) {
  report.error = String(e?.stack || e);
  if (!report.conclusion) report.conclusion = 'BLOCKED';
  console.error(e);
  process.exitCode = 1;
} finally {
  await browser.close();
}

const lines = [
  `# Recheck L-13 · #8097 — **${report.conclusion}** (seed mới mỗi lần)`,
  '',
  `| | |`,
  `|---|---|`,
  `| URL | \`${BASE}\` |`,
  `| Thời điểm | ${report.fingerprint.at} |`,
  `| Mark | \`${MARK}\` |`,
  `| HS seed | \`${report.seed?.api?.code || report.seed?.code || '?'}\` · ${report.seed?.api?.stage || ''} · OU ${report.seed?.api?.ou || ''} |`,
  `| Series admin | ${(report.statusSeries || []).join(' · ') || '—'} |`,
  `| Cleanup | ${KEEP ? 'KEEP=1' : `DELETE ${report.cleanup?.deleteStatus} · stillOpen=${report.cleanup?.stillOpen}`} |`,
  '',
  '## Chi tiết',
  '',
];
for (const r of report.runs || []) {
  lines.push(`### Lượt ${r.round}`);
  for (const [u, v] of Object.entries(r.byUser || {})) {
    lines.push(`- **${u}**: **${v.status}** — ${v.note}`);
  }
  lines.push('');
}
if (report.conclusion === 'VERIFIED') {
  lines.push('HS gốc `C92DEF9B` không còn / không tìm được → verify bằng **seed Ban mới** (CreateManual cấp xã → Ban tỉnh).');
  lines.push('');
  lines.push('🚪 Regression: nếu chưa chạy «tất cả» trên seed này — QA chọn lại scope hoặc dùng kết quả reg trước (PQ-06.10 vẫn FAIL trên fixture cũ).');
}
if (report.error) lines.push('', '```', report.error, '```');

fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
// pointer mới nhất
const tip = path.join(REPO, 'projects/MTTQ/results/recheck-buglist/2026-09-24-verify-L13');
fs.mkdirSync(tip, { recursive: true });
fs.writeFileSync(
  path.join(tip, 'LATEST-SEEDED.md'),
  `# L-13 verify seed mới nhất\n\n→ \`${RUN}/REPORT.md\`\n\n${lines.join('\n')}\n`,
  'utf8',
);
log('\n===', report.conclusion, report.statusSeries);
if (report.conclusion === 'REOPEN' || report.conclusion === 'FLAKY') process.exitCode = 1;
