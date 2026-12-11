/**
 * Dọn hồ sơ TC_IMP_805 nếu lượt trước tạo ra, rồi chạy lại TC_IMP_805 và TC_IMP_799.
 * Không ghi mật khẩu ra báo cáo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../..');
const { chromium } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))('playwright');
const XLSX = createRequire(path.join(REPO, 'package.json'))('xlsx');
const { Client, BASE: CLIENT_BASE } = createRequire(path.join(REPO, 'package.json'))(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const BASE = 'https://ubmattran-caobang.ddns.net';
const OUT = path.join(REPO, 'projects/MTTQ/results/import-excel/20261211-check-lai-dot-4');

function adminPass() {
  const lines = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const cells = line.split('|').map((s) => s.trim());
    if (cells[1] === '`admin`' && cells[3] === '`ADMIN_SUPER`') return cells[2].replace(/`/g, '');
  }
  return '';
}

async function login(page, pass) {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
  await page.fill('input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  return !/Login/i.test(new URL(page.url()).pathname);
}

async function listMarked(api) {
  const all = new Map();
  for (let skip = 0; skip < 20000; skip += 100) {
    const r = await api.json('GET', '/api/app/petition?' + new URLSearchParams({
      Filter: 'QA-AUTOTEST',
      IncludeDeleted: 'false',
      Sorting: 'CreationTime DESC',
      SkipCount: String(skip),
      MaxResultCount: '100',
    }));
    const items = r.data?.items || [];
    for (const p of items) all.set(p.id, p);
    if (!items.length || skip + 100 >= (r.data?.totalCount || 0)) break;
  }
  return all;
}

async function softDelete(api, p) {
  let del = await api.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: 'QA-AUTOTEST dọn import excel' });
  if (del.status === 409) {
    await new Promise((r) => setTimeout(r, 1500));
    del = await api.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: 'QA-AUTOTEST dọn import excel' });
  }
  const again = await api.json('GET', `/api/app/petition/${p.id}`);
  const gone = again.status === 404 || again.data?.isDeleted === true;
  return (del.status === 204 || del.status === 200) && gone;
}

async function sweepCase(api, marker) {
  const all = await listMarked(api);
  const hits = [...all.values()].filter((p) => String(p.contentPreview || '').includes(marker) || String(p.title || '').includes(marker));
  const failed = [];
  for (const p of hits) {
    const ok = await softDelete(api, p);
    if (!ok) failed.push(p.petitionId || p.id);
  }
  const left = await listMarked(api);
  const remain = [...left.values()].filter((p) => String(p.contentPreview || '').includes(marker) || String(p.title || '').includes(marker));
  return { found: hits.length, codes: hits.map((p) => p.petitionId || ''), failed, remain: remain.length };
}

async function shot(page, file) {
  try {
    await page.screenshot({ path: file, fullPage: false, timeout: 20000 });
    return '';
  } catch (e) {
    return String(e.message || e).slice(0, 180);
  }
}

async function runFile(page, api, spec) {
  await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(600);
  const before = await listMarked(api);
  const beforeIds = new Set(before.keys());
  await page.locator('input[type="file"]').first().setInputFiles(spec.file);
  await page.getByRole('button', { name: 'Kiểm tra xem trước' }).click({ timeout: 15000 });
  await page.waitForFunction(() => {
    const t = document.body?.innerText || '';
    return /Tổng\s+\d+\s+dòng|Vượt quá|Không thể|lỗi/.test(t);
  }, { timeout: 120000 }).catch(() => {});
  await page.waitForTimeout(1800);
  const previewShot = path.join(OUT, `${spec.id}-xem-truoc.png`);
  const previewShotError = await shot(page, previewShot);
  const body = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  const preview = (body.match(/Tổng\s+\d+\s+dòng[^\n]{0,80}/) || [''])[0];
  const overLimit = (body.match(/[^\n]*Vượt quá[^\n]*/) || [''])[0];
  let errorTab = '';
  const errBtn = page.getByRole('button', { name: /Dòng lỗi/ }).or(page.getByText(/^Dòng lỗi/));
  if (await page.getByText('Dòng lỗi').count()) {
    await page.getByText('Dòng lỗi', { exact: false }).first().click({ timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(800);
    errorTab = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
    await shot(page, path.join(OUT, `${spec.id}-dong-loi.png`));
  }
  const errorLines = (errorTab || body).split('\n').map((s) => s.trim()).filter((s) => /Thiếu |Không |không |đối tượng|bắt buộc|Vượt quá|dòng/i.test(s)).slice(0, 25);
  let saved = { clicked: false, reason: 'không lưu' };
  const save = page.getByRole('button', { name: 'Lưu vào hệ thống' });
  if (await save.count() && await save.first().isVisible().catch(() => false) && await save.first().isEnabled().catch(() => false)) {
    await save.first().click({ timeout: 15000 });
    const agree = page.locator('.swal2-confirm');
    await agree.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    let dialog = '';
    if (await agree.count() && await agree.isVisible().catch(() => false)) {
      dialog = await page.locator('.swal2-popup').innerText().catch(() => '');
      await agree.click({ timeout: 10000, force: true, noWaitAfter: true });
    }
    await page.waitForFunction(() => {
      const t = document.body?.innerText || '';
      return /Đã lưu|database operation|Vượt quá|Không thể hoàn tất/.test(t);
    }, { timeout: 180000 }).catch(() => {});
    await page.waitForTimeout(2500);
    saved = { clicked: true, dialog };
    await shot(page, path.join(OUT, `${spec.id}-luu.png`));
  } else if (await save.count()) {
    saved = { clicked: false, reason: 'nút Lưu vào hệ thống không bấm được' };
  }
  const afterBody = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  const saveText = (afterBody.match(/Đã lưu[^\n]*/) || [''])[0];
  const english = (afterBody.match(/The database operation[^\n]*/) || [''])[0];
  await new Promise((r) => setTimeout(r, 2000));
  const after = await listMarked(api);
  const fresh = [...after.values()].filter((p) => !beforeIds.has(p.id));
  const created = fresh.filter((p) => String(p.contentPreview || '').includes(spec.id) || String(p.title || '').includes(spec.id));
  const failed = [];
  for (const p of created) {
    if (!(await softDelete(api, p))) failed.push(p.petitionId || p.id);
  }
  const left = await listMarked(api);
  const remain = [...left.values()].filter((p) => created.some((c) => c.id === p.id));
  return {
    id: spec.id,
    file: path.basename(spec.file),
    preview,
    overLimit,
    errorLines,
    previewShotError,
    bodyHead: body.slice(0, 2200),
    errorHead: errorTab.slice(0, 2200),
    saved,
    saveText,
    english,
    afterHead: afterBody.slice(0, 1600),
    cleanup: {
      created: created.map((p) => p.petitionId || ''),
      createdCount: created.length,
      deleted: created.length - failed.length,
      failed,
      remain: remain.length,
      freshOther: fresh.filter((p) => !created.some((c) => c.id === p.id)).slice(0, 20).map((p) => ({
        code: p.petitionId || '',
        content: String(p.contentPreview || '').slice(0, 90),
      })),
    },
    status: fs.existsSync(previewShot) ? 'OBSERVED' : 'BLOCKED',
  };
}

const pass = adminPass();
if (!pass) {
  console.log('BLOCKED: không đọc được mật khẩu admin UAT');
  process.exit(1);
}
if (!String(CLIENT_BASE).includes('ubmattran-caobang.ddns.net')) {
  console.log(`API đang trỏ ${CLIENT_BASE}, không phải UAT. Dừng.`);
  process.exit(1);
}

const report = {
  base: BASE,
  account: 'admin',
  started: new Date().toISOString(),
  cases: [],
};

const api = new Client('admin');
const apiLogin = await api.login('admin', pass);
report.apiLogin = apiLogin.ok;
if (!apiLogin.ok) {
  console.log('BLOCKED: đăng nhập API thất bại');
  process.exit(1);
}
report.sweepBefore = await sweepCase(api, 'TC_IMP_805');
console.log('sweep', JSON.stringify(report.sweepBefore));

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 }, ignoreHTTPSErrors: true });
const page = await ctx.newPage();

try {
  report.login = await login(page, pass);
  if (!report.login) throw new Error('đăng nhập admin thất bại');
  const importRes = await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  report.importStatus = importRes?.status() ?? null;
  report.importUrl = page.url();
  if (report.importStatus !== 200) throw new Error('không mở được màn import');

  const specs = [
    { id: 'TC_IMP_805', file: path.join(OUT, 'files', 'TC_IMP_805.xlsx') },
    { id: 'TC_IMP_799', file: path.join(OUT, 'files', 'TC_IMP_799.xlsx') },
  ];
  for (const spec of specs) {
    const rec = await runFile(page, api, spec);
    report.cases.push(rec);
    console.log(rec.id, rec.status, rec.preview, rec.overLimit, rec.saveText, rec.english ? 'EN' : '', 'created', rec.cleanup.createdCount, 'remain', rec.cleanup.remain, rec.errorLines.slice(0, 6).join(' | '));
    if (rec.cleanup.remain || rec.cleanup.failed.length) {
      report.error = `CLEANUP_FAILED tại ${spec.id}`;
      break;
    }
  }
} catch (e) {
  report.error = String(e.message || e);
  await shot(page, path.join(OUT, 'gate-error-2.png'));
} finally {
  report.finished = new Date().toISOString();
  await browser.close();
}

report.sweepAfter = await sweepCase(api, 'TC_IMP_805');
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT-805-799.json'), JSON.stringify(report, null, 2));
const lines = [
  '# Chạy lại TC_IMP_805 và TC_IMP_799',
  '',
  `- URL đã bắn vào: ${BASE}`,
  `- Thời điểm: ${report.started} → ${report.finished}`,
  '- Tài khoản: admin',
  `- Đăng nhập: ${report.login ? 'được' : 'không'}`,
  `- Màn import HTTP: ${report.importStatus ?? ''}`,
  `- Dọn trước: ${JSON.stringify(report.sweepBefore)}`,
  `- Dọn sau: ${JSON.stringify(report.sweepAfter)}`,
  '',
];
for (const c of report.cases) {
  lines.push(`## ${c.id}`);
  lines.push(`- Kết quả: ${c.status}`);
  lines.push(`- File: ${c.file}`);
  lines.push(`- Xem trước: ${c.preview || '(không có)'}`);
  lines.push(`- Vượt giới hạn: ${c.overLimit || ''}`);
  lines.push(`- Dòng lỗi: ${(c.errorLines || []).join(' | ')}`);
  lines.push(`- Lưu: ${c.saveText || c.saved?.reason || ''}`);
  lines.push(`- Thông báo tiếng Anh: ${c.english || ''}`);
  lines.push(`- Hồ sơ tạo: ${c.cleanup?.createdCount ?? 0}`);
  lines.push(`- Dọn: remain=${c.cleanup?.remain ?? ''}, failed=${(c.cleanup?.failed || []).join(', ')}`);
  lines.push('');
}
if (report.error) lines.push(`Lỗi: ${report.error}`);
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT-805-799.md'), lines.join('\n'));
console.log('done', report.error || '');
