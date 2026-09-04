/**
 * Seed dữ liệu quan sát — DiGo Thất Khê (v4, tối giản)
 * ---------------------------------------------------------------------------------
 * Wizard đã pre-select «Đã chọn 5/5 đơn vị» — không cần tick thôn.
 * Chỉ: điền Tiêu đề + Nội dung → Tiếp tục ×3 → Phát hành (trong main).
 * SKIP_CLEANUP theo user.
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const RUN = '20260904-observe-seed';
const evidenceDir = path.resolve(dir, '..', 'results', 'digo', RUN, 'evidence');
const reportDir = path.resolve(dir, '..', 'results', 'digo', RUN);
fs.mkdirSync(evidenceDir, { recursive: true });

const BASE = 'https://digital-gov.ddns.net';
const ORG = 'Thất Khê';
const EXPECT_TENANT_ID = '3a237822-d031-ad4c-1fff-f80100b5de61';
const PREFIX = 'QA-AUTOTEST';
const STAMP = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);

const accountText = fs.readFileSync(path.resolve(dir, '..', 'account.md'), 'utf8');
const SEED_PASS = (accountText.match(/Tất cả mật khẩu:\s*(\S+)/) || [])[1];
const USER = 'nguyenvanhung';

const logLines = [];
const log = (kind, msg) => {
  console.log(`[${kind}] ${msg}`);
  logLines.push({ kind, msg, at: new Date().toISOString() });
};
const shot = (page, name) =>
  page.screenshot({ path: path.join(evidenceDir, `${name}.png`), fullPage: true }).catch(() => {});

async function selectOrg(page) {
  const btn = page.getByRole('button', { name: /^(Organization|Đơn vị)$/ }).first();
  if (!(await btn.count())) return;
  await btn.click();
  await page.waitForTimeout(400);
  await page.getByRole('option', { name: ORG, exact: true }).first().click();
  await page.waitForTimeout(400);
}

async function login(page) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(700);
  await selectOrg(page);
  await page.getByRole('textbox', { name: /User name or email|Tên đăng nhập|Email/i }).first().fill(USER);
  await page.getByRole('textbox', { name: /Password|Mật khẩu/i }).first().fill(SEED_PASS);
  await page.getByRole('button', { name: /^(Login|Đăng nhập)$/i }).first().click();
  await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
  await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
}

async function envGate(page) {
  const id = await page.evaluate(() => {
    try {
      const raw = localStorage.getItem('oidc.user:https://digital-gov.ddns.net:DigitalGov_Client');
      const at = JSON.parse(raw).access_token;
      const p = JSON.parse(atob(at.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return { tenantid: p.tenantid, user: p.preferred_username, role: p.role };
    } catch (e) { return { err: String(e) }; }
  });
  const ok = id.tenantid === EXPECT_TENANT_ID && (id.user || '').toLowerCase() === USER;
  log(ok ? 'ENV-GATE' : 'ENV-GATE-FAIL', JSON.stringify(id));
  if (!ok) await shot(page, 'ENV-GATE-FAILED');
  return ok;
}

async function fillByLabel(page, labelRe, value, multiline = false) {
  const labeled = page.getByLabel(labelRe).first();
  if (await labeled.count()) { await labeled.fill(value); return 'label'; }
  const ok = await page.evaluate(({ labelSrc, value, multiline }) => {
    const re = new RegExp(labelSrc, 'i');
    for (const lab of document.querySelectorAll('main label, main .ant-form-item-label')) {
      if (!re.test((lab.textContent || '').replace(/\s+/g, ' '))) continue;
      const item = lab.closest('.ant-form-item');
      const ctrl = item?.querySelector(multiline ? 'textarea' : 'input:not([type=hidden]):not([type=checkbox]):not([type=radio])');
      if (!ctrl) continue;
      const proto = multiline ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(ctrl, value);
      ctrl.dispatchEvent(new Event('input', { bubbles: true }));
      ctrl.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
    return false;
  }, { labelSrc: labelRe.source, value, multiline });
  return ok ? 'dom' : false;
}

async function mainBtn(page, nameRe) {
  return page.locator('main').getByRole('button', { name: nameRe }).first();
}

async function clickMain(page, nameRe) {
  const btn = await mainBtn(page, nameRe);
  if (!(await btn.count())) return false;
  if (!(await btn.isEnabled().catch(() => false))) {
    await page.waitForTimeout(600);
  }
  if (!(await btn.isEnabled().catch(() => false))) return false;
  await btn.click();
  await page.waitForTimeout(1100);
  return true;
}

async function stepNo(page) {
  return page.evaluate(() => {
    const t = document.querySelector('main')?.innerText || '';
    const m = t.match(/Bước\s*(\d)\s*\/\s*4/);
    return m ? Number(m[1]) : 0;
  });
}

async function runWizard(page, { createUrl, title, body, tag }) {
  log('START', `${tag}: ${title}`);
  await page.goto(BASE + createUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  const tOk = await fillByLabel(page, /Tiêu đề/i, title);
  const cOk = await fillByLabel(page, /Nội dung/i, body, true);
  log('FILL', `${tag} title=${tOk} content=${cOk}`);
  await shot(page, `${tag}-v4-01`);

  // Bước 1→2→3→4: chỉ bấm Tiếp tục, không đụng stepper/đơn vị
  for (let i = 0; i < 4; i++) {
    const s = await stepNo(page);
    log('STEP', `${tag} đang bước ${s}`);
    if (s === 4) break;
    const ok = await clickMain(page, /Tiếp tục/i);
    if (!ok) {
      log('WARN', `${tag} Tiếp tục fail ở bước ${s}`);
      await shot(page, `${tag}-v4-stuck-cont`);
      break;
    }
  }

  await shot(page, `${tag}-v4-02-before-pub`);
  let published = false;
  let savedDraft = false;

  // Bước 4: Phát hành (exact, trong main)
  if (await clickMain(page, /^Phát hành$/i)) {
    await page.waitForTimeout(600);
    const dlg = page.locator('[role=dialog]:visible, .ant-modal:visible');
    if (await dlg.count()) {
      await dlg.locator('button').filter({ hasText: /^Phát hành$|^Đồng ý$|^Xác nhận$/i }).last().click().catch(() => {});
      await page.waitForTimeout(1000);
    }
    published = true;
    log('PUBLISH', tag);
  } else if (await clickMain(page, /Lưu nháp/i)) {
    savedDraft = true;
    log('DRAFT', tag);
  } else {
    log('FAIL', `${tag} không Phát hành / Lưu nháp được`);
    await shot(page, `${tag}-v4-fail`);
  }

  await page.waitForTimeout(1500);
  await shot(page, `${tag}-v4-03-after`);

  const listUrl = createUrl.replace(/\/create$/, '');
  await page.goto(BASE + listUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  const search = page.locator('main input[placeholder*="Tìm" i], main input[type=search]').first();
  if (await search.count()) {
    await search.fill(title);
    await page.keyboard.press('Enter').catch(() => {});
    await page.waitForTimeout(1000);
  }
  await shot(page, `${tag}-v4-04-list`);

  const listHint = await page.evaluate((title) => {
    const body = document.querySelector('main')?.innerText || '';
    if (body.includes(title)) {
      const line = body.split(/\n/).map((s) => s.trim()).find((l) => l.includes(title) || /OBS/.test(l));
      return (line || title).slice(0, 180);
    }
    const code = body.match(/(CD|NV|CB|LC)_\d{8}_\d+/);
    return code ? code[0] : '';
  }, title);

  const toast = await page.evaluate(() => {
    const t = document.body.innerText || '';
    return (t.match(/Đã phát hành[^\n]{0,50}|Đã lưu nháp[^\n]{0,40}|thành công[^\n]{0,40}/i) || [''])[0];
  });

  const result = { tag, title, published, savedDraft, toast, listHint, url: page.url().replace(BASE, '') };
  log('DONE', JSON.stringify(result));
  return result;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  const page = await ctx.newPage();
  page.on('dialog', (d) => d.accept().catch(() => {}));

  await login(page);
  if (!(await envGate(page))) { await browser.close(); dump([]); process.exit(3); }

  const body = `${PREFIX} seed quan sát ${STAMP} — để lại theo SKIP_CLEANUP.`;
  const results = [];
  for (const item of [
    { tag: 'chi-dao', createUrl: '/admin/directives/publications/create', title: `${PREFIX}-OBS-CD-${STAMP}` },
    { tag: 'nhiem-vu', createUrl: '/admin/directives/tasks/create', title: `${PREFIX}-OBS-NV-${STAMP}` },
    { tag: 'canh-bao', createUrl: '/admin/directives/alerts/create', title: `${PREFIX}-OBS-CB-${STAMP}` },
    { tag: 'lich', createUrl: '/admin/directives/invitations/create', title: `${PREFIX}-OBS-LC-${STAMP}` },
  ]) {
    results.push(await runWizard(page, { ...item, body }));
  }

  await browser.close();
  dump(results);
}

function dump(results) {
  const out = {
    runId: RUN, base: BASE, org: ORG, user: USER, prefix: PREFIX, stamp: STAMP,
    skipCleanup: true,
    reason: 'User 2026-09-04: test tạo dữ liệu để quan sát',
    started: logLines[0]?.at, ended: new Date().toISOString(),
    results, log: logLines,
  };
  fs.writeFileSync(path.join(reportDir, 'seed-observe.json'), JSON.stringify(out, null, 2), 'utf8');
  const ok = results.filter((r) => r.published || r.savedDraft || (r.listHint || '').includes('OBS')).length;
  fs.writeFileSync(path.join(reportDir, 'OBSERVE.md'), [
    `# Dữ liệu seed quan sát — DiGo Thất Khê`,
    ``,
    `- **Run ID:** ${RUN} (v4)`,
    `- **Tenant:** Thất Khê · \`${USER}\``,
    `- **Prefix / stamp:** \`${PREFIX}\` / \`${STAMP}\``,
    `- **SKIP_CLEANUP:** có`,
    `- **Tạo được:** ${ok}/${results.length}`,
    ``,
    `| Loại | Tiêu đề | Phát hành | Nháp | Hint |`,
    `|---|---|---|---|---|`,
    ...results.map((r) => `| ${r.tag} | \`${r.title}\` | ${r.published ? '✓' : '—'} | ${r.savedDraft ? '✓' : '—'} | ${(r.listHint || r.toast || '—').replace(/\|/g, '/')} |`),
    ``,
    `Login \`${USER}\` · Thất Khê · tìm \`${PREFIX}-OBS\` hoặc \`${STAMP}\`.`,
    `Sau khi xem: **Thu hồi** (không hard-delete).`,
  ].join('\n'), 'utf8');
  console.log('\n=== SEED DONE ===');
  console.log(JSON.stringify(results, null, 2));
}

main().catch((e) => { console.error(e); try { dump([]); } catch {} process.exit(2); });
