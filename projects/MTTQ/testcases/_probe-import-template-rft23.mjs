/**
 * Probe STT 19: tải «Tải mẫu Excel» → copy dòng TinhHuong_Mau → Import → đo Ban DC.
 * Prefix cleanup: QA-AUTOTEST-RFT23-IMP-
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
const XLSX = createRequire(path.join(OUT, '_xlsx_pkg/package.json'))('xlsx');

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const STAMP = Date.now();
const MARK = `QA-AUTOTEST-RFT23-IMP-${STAMP}`;
const USERS = { banXa: 'QA-AUTOTEST-ban-xa', banTinh: 'QA-AUTOTEST-ban-tinh' };

const log = (...a) => console.log(...a);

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

async function findByMark(client, mark) {
  const q = new URLSearchParams({ accessMode: 'Processing', filter: mark, maxResultCount: '30' });
  const r = await client.json('GET', `/api/app/petition?${q}`);
  return (r.data?.items || []).filter(
    (i) => (i.contentPreview || '').includes(mark) || (i.senderFullName || '').includes(mark),
  );
}

async function queueHas(user, pass, mark) {
  const c = new Client(`q-${user}`);
  const loginRes = await c.login(user, pass);
  if (!loginRes.ok) return { hit: false, count: 0, loginFail: loginRes.reason };
  const items = await findByMark(c, mark);
  return { hit: items.length > 0, count: items.length, sample: items.slice(0, 2) };
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ ignoreHTTPSErrors: true, acceptDownloads: true });
const page = await context.newPage();
const result = { fingerprint: { at: new Date().toISOString(), base: BASE, mark: MARK } };

try {
  await login(page, 'admin', ADMIN_PASS);
  await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);

  const downloadBtn = page.locator('a, button').filter({ hasText: /Tải mẫu Excel/i }).first();
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 30000 }),
    downloadBtn.click(),
  ]);
  const templatePath = path.join(OUT, `import-template-${STAMP}.xlsx`);
  await download.saveAs(templatePath);
  log('template', download.suggestedFilename(), '→', templatePath);

  const wb = XLSX.readFile(templatePath);
  const mau = XLSX.utils.sheet_to_json(wb.Sheets.TinhHuong_Mau, { header: 1, defval: '' });
  const headers = mau[0];
  const sample = [...mau[1]]; // dòng 1 mẫu đã validate được
  // Index theo header cố định V4
  const idx = Object.fromEntries(headers.map((h, i) => [h, i]));
  sample[idx['STT']] = '1';
  sample[idx['Tên người kiến nghị']] = `${MARK} Import`;
  sample[idx['Điện thoại']] = `09${String(STAMP).slice(-8)}`;
  sample[idx['Email']] = `rft23-imp-${STAMP}@ex.com`;
  sample[idx['Địa chỉ']] = `${MARK} địa chỉ`;
  sample[idx['Nội dung kiến nghị']] = `${MARK} nội dung import STT19 ${STAMP}`;
  sample[idx['Đề xuất']] = `${MARK} đề xuất`;
  // giữ nguyên: Nguồn, Ngày, Xã/Phường, Lĩnh vực, Tình trạng… từ mẫu

  const filledPath = path.join(OUT, `import-filled-${STAMP}.xlsx`);
  const newWb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(newWb, XLSX.utils.aoa_to_sheet([headers, sample]), 'HoSo_Import');
  for (const sn of wb.SheetNames) {
    if (sn === 'HoSo_Import') continue;
    XLSX.utils.book_append_sheet(newWb, wb.Sheets[sn], sn);
  }
  XLSX.writeFile(newWb, filledPath);
  result.filledRow = sample;
  log('filled', sample);

  await page.locator('input[type="file"]').first().setInputFiles(filledPath);
  await page.waitForTimeout(400);
  await page.locator('button, a').filter({ hasText: /Kiểm tra xem trước/i }).first().click();
  await page.waitForTimeout(4000);
  await page.screenshot({ path: path.join(EV, 'LN_255-import-preview2.png'), fullPage: true });

  const body1 = await page.locator('body').innerText();
  result.preview = {
    snippet: body1.slice(0, 2000),
    hasValid: /hợp lệ|valid|sẵn sàng|1\/1|thành công/i.test(body1),
    hasError: /không hợp lệ|lỗi dòng|error/i.test(body1),
  };
  log('preview flags', result.preview.hasValid, result.preview.hasError);

  // Chờ nút Lưu enable
  const saveBtn = page.locator('button').filter({ hasText: /Lưu vào hệ thống/i }).first();
  for (let i = 0; i < 15; i++) {
    const dis = await saveBtn.isDisabled().catch(() => true);
    if (!dis) break;
    await page.waitForTimeout(500);
  }
  const saveDisabled = await saveBtn.isDisabled().catch(() => true);
  const saveVisible = await saveBtn.isVisible().catch(() => false);
  log('save disabled=', saveDisabled, 'visible=', saveVisible);

  let saved = false;
  if (saveVisible && !saveDisabled) {
    await saveBtn.click();
    await page.waitForTimeout(800);
    // Popup «Bạn chắc chắn?» — bắt buộc Đồng ý (luồng UI > step giấy)
    const dongY = page.getByRole('button', { name: /^Đồng ý$/i });
    if (await dongY.count()) {
      await dongY.click();
      await page.waitForTimeout(5000);
      saved = true;
    } else {
      const alt = page.locator('button').filter({ hasText: /^Đồng ý$/i }).last();
      if (await alt.isVisible().catch(() => false)) {
        await alt.click();
        await page.waitForTimeout(5000);
        saved = true;
      }
    }
  }
  await page.screenshot({ path: path.join(EV, 'LN_255-import-after-save2.png'), fullPage: true });
  result.import = {
    saved,
    saveDisabled,
    afterUrl: page.url(),
    afterSnippet: (await page.locator('body').innerText()).slice(0, 2000),
  };

  const admin = new Client('imp-admin');
  await admin.login('admin', ADMIN_PASS);
  await page.waitForTimeout(1500);

  async function findAcrossModes(mark) {
    const modes = ['Processing', 'All', 'Resolved', 'New', 'Overdue'];
    const all = [];
    for (const accessMode of modes) {
      for (const includeDeleted of ['false', 'true']) {
        const q = new URLSearchParams({
          accessMode,
          includeDeleted,
          filter: mark,
          maxResultCount: '30',
        });
        const r = await admin.json('GET', `/api/app/petition?${q}`);
        for (const i of r.data?.items || []) {
          if (
            (i.contentPreview || '').includes(mark) ||
            (i.senderFullName || '').includes(mark)
          ) {
            all.push({ ...i, _mode: accessMode });
          }
        }
      }
    }
    // dedupe by id
    const map = new Map();
    for (const i of all) map.set(i.id, i);
    return [...map.values()];
  }

  let found = await findAcrossModes(MARK);
  if (!found.length) {
    found = (await findAcrossModes('QA-AUTOTEST-RFT23-IMP')).filter(
      (i) =>
        (i.contentPreview || '').includes(String(STAMP)) ||
        (i.senderFullName || '').includes(String(STAMP)),
    );
  }
  log(
    'found',
    found.length,
    found.map((i) => ({
      id: i.id,
      code: i.petitionId,
      ou: i.currentOrganizationUnitName,
      stage: i.currentStageName,
    })),
  );

  const banTinhQ = await queueHas(USERS.banTinh, QA_PASS, MARK);
  const banXaQ = await queueHas(USERS.banXa, QA_PASS, MARK);

  let detail = null;
  if (found[0]?.id) {
    const d = await admin.json('GET', `/api/app/petition/${found[0].id}`);
    detail = {
      id: found[0].id,
      code: found[0].petitionId || d.data?.petitionId,
      ou: d.data?.currentOrganizationUnitName || found[0].currentOrganizationUnitName,
      stage: d.data?.currentStageName || found[0].currentStageName,
      level: d.data?.handlingLevelDisplayName || d.data?.handlingLevel || found[0].handlingLevel,
      status: d.data?.status || found[0].status,
    };
  }
  result.measure = { foundCount: found.length, detail, banTinhQueue: banTinhQ, banXaQueue: banXaQ };

  const ouStage = `${detail?.ou || ''} ${detail?.stage || ''}`;
  const inBan =
    banTinhQ.hit || banXaQ.hit || /ban dân chủ/i.test(ouStage);
  let ln255;
  if (!found.length) {
    ln255 = {
      status: 'BLOCKED',
      note: `Tải mẫu OK; preview saved=${saved} disabled=${saveDisabled}; chưa thấy HS ${MARK}.`,
    };
  } else if (inBan) {
    ln255 = {
      status: 'FAIL',
      note: `Import vẫn qua Ban DC — ou=${detail?.ou} stage=${detail?.stage} banTinh=${banTinhQ.hit} banXa=${banXaQ.hit}`,
    };
  } else {
    ln255 = {
      status: 'PASS',
      note: `Import không qua Ban DC. ou=${detail?.ou} stage=${detail?.stage} code=${detail?.code}`,
    };
  }
  result.cases = {
    LN_255: ln255,
    LN_256: found.length
      ? {
          status: 'PASS',
          note: `Bước sau Import (ghi nhận, Q-98 chưa chốt đích): ou=${detail?.ou} · stage=${detail?.stage}`,
        }
      : { status: 'BLOCKED', note: 'Phụ thuộc LN_255' },
    LN_257: {
      status: 'BLOCKED',
      note: 'Đối chứng dân cùng địa bàn — cần CAPTCHA/manual; CreateManual STT18 đã PASS → Ban tỉnh',
    },
  };

  const cleanup = [];
  for (const it of found) {
    const del = await admin.json('DELETE', `/api/app/petition/${it.id}`);
    cleanup.push({ id: it.id, code: it.petitionId, status: del.status });
  }
  result.cleanup = { deleted: cleanup.length, items: cleanup };
  fs.writeFileSync(path.join(OUT, 'import-probe-result.json'), JSON.stringify(result, null, 2));
  console.log('\n=== CASES ===', JSON.stringify(result.cases, null, 2));
  console.log('=== MEASURE ===', JSON.stringify(result.measure, null, 2));
} catch (e) {
  result.error = String(e?.stack || e);
  fs.writeFileSync(path.join(OUT, 'import-probe-result.json'), JSON.stringify(result, null, 2));
  console.error(e);
  process.exitCode = 1;
} finally {
  await browser.close();
}
