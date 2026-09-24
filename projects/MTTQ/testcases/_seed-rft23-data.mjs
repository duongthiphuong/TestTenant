/**
 * Seed QA-AUTOTEST-RFT23 qua Playwright: Syncfusion đối tượng + ForceCreate modal.
 * Tạo XA + TINH, đo Ban tỉnh/xã, cleanup trừ khi KEEP=1.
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
const { chromium } = requirePw('playwright');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const KEEP = process.env.KEEP === '1';
const STAMP = Date.now();
const MARK = `QA-AUTOTEST-RFT23-${STAMP}`;
const WARD = 'Xã Đình Phong';

const USERS = {
  banXa: 'QA-AUTOTEST-ban-xa',
  banTinh: 'QA-AUTOTEST-ban-tinh',
  mttq: 'QA-AT-mttq-xa-a',
};

async function login(page, user, pass) {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(800);
}

async function pickSyncfusionSelect(page, selectId, optionTextRe) {
  // Native <select> ẩn sau Syncfusion — set qua EJ2 instance nếu có
  const ok = await page.evaluate(
    ({ selectId, reSource }) => {
      const el = document.getElementById(selectId);
      if (!el) return { ok: false, reason: 'no-el' };
      const re = new RegExp(reSource, 'i');
      const opts = [...el.options];
      const hit = opts.find((o) => re.test(o.textContent || ''));
      if (!hit) return { ok: false, reason: 'no-opt', texts: opts.slice(0, 5).map((o) => o.textContent) };

      const inst = el.ej2_instances && el.ej2_instances[0];
      if (inst) {
        if (inst.getModuleName && /multi/i.test(inst.getModuleName())) {
          inst.value = [hit.value];
          inst.dataBind();
        } else {
          inst.value = hit.value;
          inst.dataBind();
        }
        return { ok: true, via: 'ej2', value: hit.value, text: hit.textContent };
      }
      // Fallback: chọn native + dispatch
      [...el.options].forEach((o) => {
        o.selected = o.value === hit.value;
      });
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { ok: true, via: 'native', value: hit.value, text: hit.textContent };
    },
    { selectId, reSource: optionTextRe.source || String(optionTextRe) },
  );
  return ok;
}

async function createManualPw(page, { level = 'XA', suffix = 'XA' }) {
  await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);

  const content = `${MARK}-${suffix} nội dung seed ${STAMP} ${Math.random().toString(36).slice(2)}`;
  await page.locator('#Input_SenderFullName, input[name="Input.SenderFullName"]').fill(`${MARK} ${suffix}`);
  await page.locator('#Input_SenderPhone, input[name="Input.SenderPhone"]').fill(`09${String(STAMP).slice(-8)}`);
  await page
    .locator('#Input_SenderEmail, input[name="Input.SenderEmail"]')
    .fill(`rft23-${STAMP}-${suffix}@example.com`);
  await page.locator('#Input_SenderAddress, input[name="Input.SenderAddress"]').fill(MARK);
  await page.locator('#Input_Content, textarea[name="Input.Content"]').fill(content);
  await page.locator('#Input_Proposal, textarea[name="Input.Proposal"]').fill(MARK);
  await page.locator('#Input_SourceNote, textarea[name="Input.SourceNote"]').fill(MARK).catch(() => {});

  // Cấp thụ lý
  const lv = await pickSyncfusionSelect(
    page,
    'Input_HandlingLevel',
    level === 'TINH' ? /tỉnh/i : /xã|phường/i,
  );
  // Thử id khác nếu form dùng name-based id
  if (!lv.ok) {
    await pickSyncfusionSelect(page, 'HandlingLevel', level === 'TINH' ? /tỉnh/i : /xã|phường/i);
  }

  // Địa bàn (chỉ XA)
  if (level === 'XA') {
    let ward = await pickSyncfusionSelect(page, 'Input_AreaWardId', /đình phong/i);
    if (!ward.ok) ward = await pickSyncfusionSelect(page, 'AreaWardId', /đình phong/i);
    console.log('ward', ward);
  }

  // Đối tượng bắt buộc
  let aud = await pickSyncfusionSelect(page, 'CitizenAudienceIds', /nông dân/i);
  if (!aud.ok) aud = await pickSyncfusionSelect(page, 'Input_CitizenAudienceIds', /nông dân|cử tri|công nhân/i);
  console.log('audience', aud);

  // Situation NEW nếu có
  await pickSyncfusionSelect(page, 'Input_SituationStatus', /mới tiếp nhận/i).catch(() => {});
  await pickSyncfusionSelect(page, 'SituationStatus', /mới tiếp nhận/i).catch(() => {});

  await page.evaluate(() => {
    const el = document.querySelector('#ForceCreate, input[name="forceCreate"]');
    if (el) el.value = '1';
  });

  await page.screenshot({ path: path.join(EV, `seed-${suffix}-before.png`), fullPage: true });

  // Submit: cho phép form (bypass JS check) hoặc bấm Lưu rồi Force
  const submitResult = await page.evaluate(() => {
    const form = document.querySelector('form');
    const force = document.querySelector('#ForceCreate, input[name="forceCreate"]');
    if (force) force.value = '1';
    if (form) {
      form.dataset.allowSubmit = '1';
      HTMLFormElement.prototype.submit.call(form);
      return 'native-submit';
    }
    return 'no-form';
  });
  console.log('submit', submitResult);
  await page.waitForTimeout(3000);

  // Modal trùng?
  const forceBtn = page.locator('#PetitionDuplicateForceCreateBtn');
  if ((await forceBtn.count()) && (await forceBtn.isVisible().catch(() => false))) {
    console.log('click ForceCreate modal');
    await forceBtn.click();
    await page.waitForTimeout(3000);
  }

  await page.screenshot({ path: path.join(EV, `seed-${suffix}-after.png`), fullPage: true });
  const url = page.url();
  const text = await page.locator('body').innerText();
  const id = (url.match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  const code = (text.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0];
  const validation = (text.match(/Vui lòng[^\n.]{0,80}/g) || []).slice(0, 5);

  // Nếu vẫn trên CreateManual — thử Lưu + Force UI
  if (!id && /CreateManual/i.test(url)) {
    await page.getByRole('button', { name: /^Lưu$/i }).click({ force: true }).catch(() => {});
    await page.waitForTimeout(2000);
    if ((await forceBtn.count()) && (await forceBtn.isVisible().catch(() => false))) {
      await forceBtn.click();
      await page.waitForTimeout(3000);
    }
    const url2 = page.url();
    const text2 = await page.locator('body').innerText();
    return {
      id: (url2.match(/Detail\/([a-f0-9-]{36})/i) || [])[1],
      code: (text2.match(/KN-\d{8}-[A-Z0-9]+/) || [])[0],
      url: url2,
      validation: (text2.match(/Vui lòng[^\n.]{0,80}/g) || []).slice(0, 5),
      content,
      level,
      suffix,
    };
  }

  return { id, code, url, validation, content, level, suffix, aud };
}

async function readHolding(admin, id) {
  const r = await admin.json('GET', `/api/app/petition/${id}`);
  // list endpoint fields often richer — search by filter code
  return r;
}

async function findByContent(admin, mark) {
  const q = new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'false',
    filter: mark,
    skipCount: '0',
    maxResultCount: '20',
  });
  const r = await admin.json('GET', `/api/app/petition?${q}`);
  return (r.data?.items || []).filter((i) => (i.contentPreview || '').includes(mark) || (i.petitionId || '').includes('KN'));
}

console.log('=== seed', MARK, BASE);
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await login(page, 'admin', ADMIN_PASS);

const created = [];
for (const spec of [
  { level: 'XA', suffix: 'S18-XA' },
  { level: 'TINH', suffix: 'S18-TINH' },
  { level: 'XA', suffix: 'CM' },
]) {
  const hs = await createManualPw(page, spec);
  console.log('created attempt', hs);
  created.push(hs);
  // Re-login admin in case redirect logged out
  if (!/admin/i.test(page.url()) && !hs.id) {
    await login(page, 'admin', ADMIN_PASS);
  }
}

const admin = new Client('seed-admin');
await admin.login('admin', ADMIN_PASS);

// Resolve ids via API filter if UI didn't redirect
for (const hs of created) {
  if (!hs.id) {
    const found = await findByContent(admin, hs.content?.slice(0, 40) || MARK);
    const hit = found.find((i) => (i.contentPreview || '').includes(hs.suffix) || (i.contentPreview || '').includes(MARK));
    if (hit) {
      hs.id = hit.id;
      hs.code = hit.petitionId;
      hs.via = 'api-filter';
    }
  }
}

// Enrich holding
const measures = [];
for (const hs of created) {
  if (!hs.id) {
    measures.push({ ...hs, status: 'SEED_FAIL' });
    continue;
  }
  const q = new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'false',
    filter: hs.code || MARK,
    maxResultCount: '10',
  });
  const list = await admin.json('GET', `/api/app/petition?${q}`);
  const item = (list.data?.items || []).find((i) => i.id === hs.id) || list.data?.items?.[0];

  const banT = new Client('bt');
  await banT.login(USERS.banTinh, QA_PASS);
  const banX = new Client('bx');
  await banX.login(USERS.banXa, QA_PASS);
  const tList = await banT.json('GET', `/api/app/petition?accessMode=Processing&filter=${encodeURIComponent(hs.code || '')}&maxResultCount=5`);
  const xList = await banX.json('GET', `/api/app/petition?accessMode=Processing&filter=${encodeURIComponent(hs.code || '')}&maxResultCount=5`);
  const inBanT = (tList.data?.items || []).some((i) => i.id === hs.id);
  const inBanX = (xList.data?.items || []).some((i) => i.id === hs.id);

  measures.push({
    id: hs.id,
    code: hs.code || item?.petitionId,
    level: hs.level,
    suffix: hs.suffix,
    ou: item?.assignedOrganizationUnitName,
    stage: item?.workflowStageLabel,
    handlingLevel: item?.handlingLevelName,
    inBanTinhQueue: inBanT,
    inBanXaQueue: inBanX,
    banTinhTotal: tList.data?.totalCount,
    banXaTotal: xList.data?.totalCount,
  });
}

fs.writeFileSync(
  path.join(OUT, 'seed-created.json'),
  JSON.stringify({ mark: MARK, at: new Date().toISOString(), created, measures }, null, 2),
);
console.log('measures', JSON.stringify(measures, null, 2));

// Cleanup
const cleanup = [];
if (!KEEP) {
  for (const hs of created) {
    if (!hs.id) continue;
    const del = await admin.json('DELETE', `/api/app/petition/${hs.id}`);
    cleanup.push({ id: hs.id, code: hs.code, status: del.status });
  }
  // Sweep mark
  const sweep = await findByContent(admin, MARK);
  for (const it of sweep) {
    if (cleanup.some((c) => c.id === it.id)) continue;
    const del = await admin.json('DELETE', `/api/app/petition/${it.id}`);
    cleanup.push({ id: it.id, code: it.petitionId, status: del.status, via: 'sweep' });
  }
}
fs.writeFileSync(path.join(OUT, 'seed-cleanup.json'), JSON.stringify({ keep: KEEP, cleanup }, null, 2));
console.log('cleanup', cleanup);

await browser.close();
const ok = measures.filter((m) => m.id && m.status !== 'SEED_FAIL');
console.log(`\n=== DONE seeded ${ok.length}/${created.length} · cleanup ${cleanup.length} ===`);
if (ok.length === 0) process.exitCode = 1;
