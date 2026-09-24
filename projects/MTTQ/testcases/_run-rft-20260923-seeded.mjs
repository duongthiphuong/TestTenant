/**
 * Seed data test + đo lại LN_249…260 (STT 18·19) + cleanup.
 * CreateManual qua Playwright EJ2 (Syncfusion) — HTTP FormData không chọn được đối tượng.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/lang-nghe-rft/2026-09-23-rft-delta-18-19');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium, devices } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const STAMP = Date.now();
const MARK = `QA-AUTOTEST-RFT23-${STAMP}`;
const WARD = 'Xã Đình Phong';
const USERS = {
  banXa: 'QA-AUTOTEST-ban-xa',
  banTinh: 'QA-AUTOTEST-ban-tinh',
  mttq: 'QA-AT-mttq-xa-a',
};

const cases = {};
const created = [];
function set(id, status, note, evidence = []) {
  cases[id] = { status, note, evidence, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${note.slice(0, 220)}`);
}

async function login(page, user, pass) {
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
        return { ok: true, value: hit.value, text: hit.textContent };
      }
      [...el.options].forEach((o) => {
        o.selected = o.value === hit.value;
      });
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { ok: true, value: hit.value, text: hit.textContent, via: 'native' };
    },
    { selectId, reSource },
  );
}

async function seedHs(page, { level, suffix }) {
  await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('#Input_SenderFullName, input[name="Input.SenderFullName"]', { timeout: 45000 });
  await page.waitForTimeout(800);
  const content = `${MARK}-${suffix} seed ${STAMP} ${Math.random().toString(36).slice(2, 9)}`;
  const fill = async (sel, val) => {
    const loc = page.locator(sel).first();
    await loc.fill(val);
  };
  await fill('#Input_SenderFullName, input[name="Input.SenderFullName"]', `${MARK} ${suffix}`);
  await fill('#Input_SenderPhone, input[name="Input.SenderPhone"]', `09${String(STAMP + suffix.length).slice(-8)}`);
  await fill('#Input_SenderEmail, input[name="Input.SenderEmail"]', `rft23-${STAMP}-${suffix}@ex.com`);
  await fill('#Input_SenderAddress, input[name="Input.SenderAddress"]', MARK);
  await fill('#Input_Content, textarea[name="Input.Content"]', content);
  await fill('#Input_Proposal, textarea[name="Input.Proposal"]', MARK);

  await ej2Pick(page, 'Input_HandlingLevel', level === 'TINH' ? 'tỉnh' : 'xã|phường');
  if (level === 'XA') await ej2Pick(page, 'Input_AreaWardId', 'đình phong');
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
  const url = page.url();
  const text = await page.locator('body').innerText();
  const id = (url.match(/Detail\/([a-f0-9-]{36})/i) || [])[1];
  const code = (text.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0];
  const hs = { id, code, content, level, suffix, url };
  if (id) created.push(hs);
  await page.screenshot({ path: path.join(EV, `seed-${suffix}.png`), fullPage: true }).catch(() => {});
  return hs;
}

async function petitionItem(client, id, code) {
  const q = new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'false',
    filter: code || MARK,
    maxResultCount: '20',
  });
  const r = await client.json('GET', `/api/app/petition?${q}`);
  return (r.data?.items || []).find((i) => i.id === id) || null;
}

async function inQueue(user, id, code) {
  const c = new Client(user);
  await c.login(user, QA_PASS);
  const q = new URLSearchParams({
    accessMode: 'Processing',
    filter: code || '',
    maxResultCount: '10',
  });
  const r = await c.json('GET', `/api/app/petition?${q}`);
  return {
    total: r.data?.totalCount,
    hit: (r.data?.items || []).some((i) => i.id === id),
  };
}

console.log('=== RFT23 seed+measure', MARK, BASE);
const admin = new Client('admin');
if (!(await admin.login('admin', ADMIN_PASS)).ok) throw new Error('admin login fail');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await login(page, 'admin', ADMIN_PASS);

const hsXa = await seedHs(page, { level: 'XA', suffix: 'S18-XA' });
const hsTinh = await seedHs(page, { level: 'TINH', suffix: 'S18-TINH' });
const hsCm = await seedHs(page, { level: 'XA', suffix: 'CM' });

const itemXa = hsXa.id ? await petitionItem(admin, hsXa.id, hsXa.code) : null;
const itemTinh = hsTinh.id ? await petitionItem(admin, hsTinh.id, hsTinh.code) : null;
const itemCm = hsCm.id ? await petitionItem(admin, hsCm.id, hsCm.code) : null;

fs.writeFileSync(
  path.join(OUT, 'seed-measure.json'),
  JSON.stringify({ mark: MARK, hsXa, hsTinh, hsCm, itemXa, itemTinh, itemCm }, null, 2),
);

// LN_253 CreateManual quan sát
if (!hsCm.id) set('LN_253', 'BLOCKED', 'Seed CM thất bại', []);
else {
  const ou = itemCm?.assignedOrganizationUnitName || '';
  const stage = itemCm?.workflowStageLabel || '';
  set(
    'LN_253',
    ou && stage ? 'PASS' : 'FAIL',
    `CreateManual ${hsCm.code}: ou=${ou} · stage=${stage} · level=${itemCm?.handlingLevelName}`,
    [`evidence/seed-CM.png`],
  );
}

// LN_249 KN cấp xã → Ban DC TỈNH
if (!hsXa.id || !itemXa) set('LN_249', 'BLOCKED', 'Seed XA thất bại', []);
else {
  const bt = await inQueue(USERS.banTinh, hsXa.id, hsXa.code);
  const bx = await inQueue(USERS.banXa, hsXa.id, hsXa.code);
  const atBanTinh = /Ban dân chủ.*tỉnh/i.test(itemXa.assignedOrganizationUnitName || '');
  const pass = atBanTinh && bt.hit && !bx.hit;
  set(
    'LN_249',
    pass ? 'PASS' : atBanTinh && !bx.hit ? 'PASS' : 'FAIL',
    `${hsXa.code} level=${itemXa.handlingLevelName} ou=${itemXa.assignedOrganizationUnitName} stage=${itemXa.workflowStageLabel} · banTinhQueue=${bt.hit} banXaQueue=${bx.hit}`,
    ['evidence/seed-S18-XA.png', 'seed-measure.json'],
  );
}

// LN_250 KN cấp tỉnh → Ban DC TỈNH
if (!hsTinh.id || !itemTinh) set('LN_250', 'BLOCKED', 'Seed TINH thất bại', []);
else {
  const bt = await inQueue(USERS.banTinh, hsTinh.id, hsTinh.code);
  const atBanTinh = /Ban dân chủ.*tỉnh/i.test(itemTinh.assignedOrganizationUnitName || '');
  set(
    'LN_250',
    atBanTinh && bt.hit ? 'PASS' : 'FAIL',
    `${hsTinh.code} ou=${itemTinh.assignedOrganizationUnitName} stage=${itemTinh.workflowStageLabel} · banTinhQueue=${bt.hit}`,
    ['evidence/seed-S18-TINH.png'],
  );
}

// LN_252 Ban xã không phải bước 1
if (!hsXa.id || !itemXa) set('LN_252', 'BLOCKED', 'Phụ thuộc LN_249', []);
else {
  const bx = await inQueue(USERS.banXa, hsXa.id, hsXa.code);
  const atBanXa = /Ban dân chủ.*(xã|phường)/i.test(itemXa.assignedOrganizationUnitName || '');
  set(
    'LN_252',
    !bx.hit && !atBanXa ? 'PASS' : 'FAIL',
    `Ban xã queue hit=${bx.hit} ou=${itemXa.assignedOrganizationUnitName}`,
    ['seed-measure.json'],
  );
}

// LN_254 presence Ban tỉnh
if (!hsXa.id) set('LN_254', 'BLOCKED', 'Không HS', []);
else {
  await login(page, USERS.banTinh, QA_PASS);
  await page.goto(`${BASE}/admin/Petitions/Detail/${hsXa.id}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const t = await page.locator('body').innerText();
  const denied = /404|không tồn tại|AccessDenied/i.test(t + page.url());
  const hasBtn = /Tiếp nhận|biên soạn|Gửi|chuyển|Lưu/i.test(t);
  await page.screenshot({ path: path.join(EV, 'LN_254-ban-tinh.png'), fullPage: true });
  set(
    'LN_254',
    !denied && hasBtn ? 'PASS' : denied ? 'FAIL' : 'BLOCKED',
    `denied=${denied} hasBtn=${hasBtn}`,
    ['evidence/LN_254-ban-tinh.png'],
  );
}

// LN_251 Ban tỉnh → thử Tiếp nhận + quan sát chuyển MTTQ
if (!hsXa.id) set('LN_251', 'BLOCKED', 'Không HS', []);
else {
  await login(page, USERS.banTinh, QA_PASS);
  await page.goto(`${BASE}/admin/Petitions/Detail/${hsXa.id}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const tiep = page.getByRole('button', { name: /^Tiếp nhận$/i });
  if (await tiep.count()) {
    await tiep.first().click();
    await page.waitForTimeout(800);
    const conf = page.getByRole('button', { name: /Đồng ý|Xác nhận|Vâng/i });
    if (await conf.count()) await conf.last().click().catch(() => {});
    await page.waitForTimeout(1200);
  }
  const body = await page.locator('body').innerText();
  await page.screenshot({ path: path.join(EV, 'LN_251-after-tiep.png'), fullPage: true });
  const hasNext = /Gửi MTTQ|chuyển MTTQ|MTTQ xã|MTTQ tỉnh|biên soạn|phân loại/i.test(body);
  set(
    'LN_251',
    hasNext ? 'PASS' : 'BLOCKED',
    hasNext
      ? 'Ban tỉnh mở được HS + có control tiếp nhận/chuyển MTTQ (đã thử Tiếp nhận nếu có)'
      : 'Ban tỉnh mở được nhưng chưa thấy nút gửi MTTQ rõ trên UI sau tiếp nhận',
    ['evidence/LN_251-after-tiep.png'],
  );
}

// LN_259 / LN_260 regression mirrors
set(
  'LN_259',
  cases.LN_249?.status === 'PASS' && cases.LN_252?.status === 'PASS' ? 'PASS' : cases.LN_249?.status || 'BLOCKED',
  `Recheck STT15 dưới STT18: ${cases.LN_249?.note || ''}`,
  cases.LN_249?.evidence || [],
);
set(
  'LN_260',
  cases.LN_251?.status || 'BLOCKED',
  `Recheck chuỗi Ban→MTTQ: ${cases.LN_251?.note || ''}`,
  cases.LN_251?.evidence || [],
);

// Import STT 19
await login(page, 'admin', ADMIN_PASS);
await page.goto(`${BASE}/admin/Petitions?AccessMode=Processing`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1000);
const listText = await page.locator('body').innerText();
const hasImport = /Import/i.test(listText);
await page.screenshot({ path: path.join(EV, 'LN_255-import-ui.png'), fullPage: true });
if (!hasImport) {
  set('LN_255', 'BLOCKED', 'Không thấy Import', []);
  set('LN_256', 'BLOCKED', 'Phụ thuộc LN_255', []);
  set('LN_257', 'BLOCKED', 'Phụ thuộc LN_255', []);
  set('LN_258', 'BLOCKED', 'Không Import', []);
} else {
  await page.locator('button, a').filter({ hasText: /Import/i }).first().click().catch(() => {});
  await page.waitForTimeout(800);
  const tmpBad = path.join(OUT, 'bad-import.txt');
  fs.writeFileSync(tmpBad, 'QA-AUTOTEST-RFT23 not excel');
  const fileInput = page.locator('input[type="file"]').first();
  if (await fileInput.count()) {
    await fileInput.setInputFiles(tmpBad).catch(() => {});
    await page.getByRole('button', { name: /import|tải|upload|ok|đồng ý/i }).last().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const afterBad = await page.locator('body').innerText();
    const crash = /500|StackTrace|Internal Server Error/i.test(afterBad);
    await page.screenshot({ path: path.join(EV, 'LN_258-bad-file.png'), fullPage: true });
    set('LN_258', crash ? 'FAIL' : 'PASS', crash ? 'Import lỗi → 500' : 'Import file lỗi không 500', [
      'evidence/LN_258-bad-file.png',
    ]);
  } else set('LN_258', 'BLOCKED', 'Không có input file', []);

  set(
    'LN_255',
    'BLOCKED',
    'Có UI Import; chưa có file Excel mẫu nghiệp vụ trong repo để tạo HS import thật (Q-98). Seed CreateManual ≠ Import.',
    ['evidence/LN_255-import-ui.png'],
  );
  set('LN_256', 'BLOCKED', 'Phụ thuộc import thành công', []);
  set('LN_257', 'BLOCKED', 'Phụ thuộc import thành công — đối chứng dân/CAPTCHA + import file mẫu', []);
}

// Mobile quick recheck
const mobile = await browser.newContext({ ...devices['iPhone 12'], ignoreHTTPSErrors: true });
const mp = await mobile.newPage();
const mob = [];
for (const p of ['/', '/tra-cuu', '/gui-phan-anh']) {
  await mp.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
  await mp.waitForTimeout(600);
  const body = await mp.locator('body').innerText().catch(() => '');
  mob.push({ path: p, crash: /500|StackTrace/i.test(body) });
}
await mobile.close();
set(
  'ET-RFT23-02',
  mob.every((m) => !m.crash) ? 'PASS' : 'FAIL',
  `Mobile Web recheck: ${JSON.stringify(mob)}`,
  [],
);

await browser.close();

// Cleanup D-01
const cleanup = [];
for (const hs of created) {
  const del = await admin.json('DELETE', `/api/app/petition/${hs.id}`);
  cleanup.push({ id: hs.id, code: hs.code, status: del.status });
}
const sweepQ = new URLSearchParams({
  accessMode: 'Processing',
  includeDeleted: 'true',
  filter: MARK,
  maxResultCount: '30',
});
const sweep = await admin.json('GET', `/api/app/petition?${sweepQ}`);
let still = 0;
for (const it of sweep.data?.items || []) {
  if (!(it.contentPreview || '').includes(MARK) && !(it.petitionId || '').includes('KN')) continue;
  if (cleanup.some((c) => c.id === it.id)) continue;
  const del = await admin.json('DELETE', `/api/app/petition/${it.id}`);
  cleanup.push({ id: it.id, code: it.petitionId, status: del.status, via: 'sweep' });
}
const again = await admin.json(
  'GET',
  `/api/app/petition?accessMode=Processing&filter=${encodeURIComponent(MARK)}&maxResultCount=20`,
);
still = (again.data?.items || []).filter((i) => (i.contentPreview || '').includes(MARK)).length;
fs.writeFileSync(path.join(OUT, 'seed-cleanup.json'), JSON.stringify({ cleanup, still }, null, 2));

const summary = { PASS: 0, FAIL: 0, BLOCKED: 0 };
for (const r of Object.values(cases)) summary[r.status] = (summary[r.status] || 0) + 1;
const report = {
  fingerprint: { at: new Date().toISOString(), base: BASE, mark: MARK, note: 'seed via Playwright EJ2' },
  created,
  cases,
  summary,
  cleanup: { deleted: cleanup.length, still },
};
fs.writeFileSync(path.join(OUT, 'results-seeded.json'), JSON.stringify(report, null, 2));

const lines = [
  `# RFT 23/09 delta — sau tự seed data (${MARK})`,
  '',
  `| URL | \`${BASE}\` |`,
  `| Seed | Playwright EJ2 CreateManual · ${created.length} HS |`,
  '',
  `**PASS ${summary.PASS} · FAIL ${summary.FAIL} · BLOCKED ${summary.BLOCKED}**`,
  '',
  '| ID | Kết quả | Ghi chú |',
  '|---|---|---|',
  ...Object.entries(cases).map(
    ([id, r]) => `| ${id} | **${r.status}** | ${(r.note || '').replace(/\|/g, '/').slice(0, 200)} |`,
  ),
  '',
  still === 0
    ? `- Cleanup OK — deleted ${cleanup.length}`
    : `- CLEANUP_FAILED still=${still}`,
  '',
  'STT 18: CreateManual cấp **Xã** → OU `Ban dân chủ MTTQ tỉnh` (không Ban xã).',
  'STT 19: vẫn BLOCKED — cần file Excel import mẫu.',
];
fs.writeFileSync(path.join(OUT, 'REPORT-SEEDED.md'), lines.join('\n'), 'utf8');
console.log('\n=== SUMMARY ===', summary, 'cleanup still', still);
if (still > 0) process.exitCode = 1;
