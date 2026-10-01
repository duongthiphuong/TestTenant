/**
 * IMP_17 — Import không đi qua bước Ban dân chủ giám sát và phản biện xã hội.
 * Dòng seed «Đang xử lý», không dùng dòng đã giải quyết.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = Date.now();
const OUT = path.join(REPO, 'projects/MTTQ/results/import-excel', `2026-09-30-imp17-${STAMP}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requireRoot = createRequire(path.join(REPO, 'package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requireRoot('playwright');
const XLSX = requireRoot('xlsx');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const bugList = fs.readFileSync(path.join(REPO, 'projects/MTTQ/defects/BUG-LIST.md'), 'utf8');
const QA_PASS = (bugList.match(/QaAtTest@[0-9]+/) || [])[0];
const MARK = `QA-AUTOTEST-IMP-BAN-${STAMP}`;
const BAN = /Ban dân chủ/i;

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ ignoreHTTPSErrors: true, acceptDownloads: true })).newPage();
const result = {
  fingerprint: { at: new Date().toISOString(), base: BASE, account: 'admin_A', mark: MARK },
  IMP_17: null,
  cleanup: [],
};

async function findActive(client, mark) {
  const q = new URLSearchParams({
    accessMode: 'Processing',
    includeDeleted: 'false',
    filter: mark,
    maxResultCount: '20',
  });
  const r = await client.json('GET', `/api/app/petition?${q}`);
  return (r.data?.items || []).filter((i) =>
    `${i.contentPreview || ''} ${i.senderFullName || ''} ${i.senderDisplayName || ''}`.includes(mark),
  );
}

try {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', ADMIN_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 30000 }),
    page.locator('a, button').filter({ hasText: /Tải mẫu Excel/i }).first().click(),
  ]);
  const templatePath = path.join(OUT, `mau-${STAMP}.xlsx`);
  await download.saveAs(templatePath);
  const wb = XLSX.readFile(templatePath);
  const headers = XLSX.utils.sheet_to_json(wb.Sheets.HoSo_Import, { header: 1, defval: '' })[0];
  const sample = XLSX.utils.sheet_to_json(wb.Sheets.TinhHuong_Mau, { header: 1, defval: '' })[2].slice();
  const set = (name, value) => {
    sample[headers.indexOf(name)] = value;
  };
  set('STT', '1');
  set('Tên người kiến nghị', `${MARK} Nguyễn`);
  set('Điện thoại', `09${String(STAMP).slice(-8)}`);
  set('Email', `qa-autotest-imp-ban-${STAMP}@example.com`);
  set('Địa chỉ', `${MARK} địa chỉ`);
  set('Nội dung kiến nghị', `${MARK} nội dung đang xử lý, không đi qua Ban dân chủ`);
  set('Đề xuất', `${MARK} đề xuất`);
  set('Tình trạng import', 'Đang xử lý tại xã/phường');
  set('Nội dung kết quả/trả lời', '');
  set('Đơn vị xử lý chính', '');
  set('Đơn vị phối hợp', '');
  set('Xã/Phường thụ lý', 'Ủy ban MTTQ Việt Nam Phường Thục Phán');
  set('Nguồn hồ sơ', 'Tiếp xúc cử tri (TXCT)');

  const filePath = path.join(OUT, `ban-${STAMP}.xlsx`);
  const outWb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(outWb, XLSX.utils.aoa_to_sheet([headers, sample]), 'HoSo_Import');
  for (const name of wb.SheetNames) {
    if (name !== 'HoSo_Import') XLSX.utils.book_append_sheet(outWb, wb.Sheets[name], name);
  }
  XLSX.writeFile(outWb, filePath);

  await page.locator('input[type="file"]').first().setInputFiles(filePath);
  await page.locator('button').filter({ hasText: /Kiểm tra xem trước/i }).first().click();
  await page.waitForTimeout(4500);
  await page.screenshot({ path: path.join(EV, 'IMP_17-preview.png'), fullPage: true });
  const preview = await page.locator('body').innerText();
  fs.writeFileSync(path.join(EV, 'IMP_17-preview.txt'), preview, 'utf8');
  const summary = (preview.match(/Tổng[^\n]+/) || [])[0] || '';
  if (!/hợp lệ\s*1/i.test(summary) || /lỗi\s*[1-9]/i.test(summary)) {
    result.IMP_17 = { status: 'BLOCKED', note: `Xem trước không nhận dòng đang xử lý. ${summary}` };
  } else {
    const save = page.locator('button').filter({ hasText: /Lưu vào hệ thống/i }).first();
    await save.click();
    await page.waitForTimeout(700);
    const dongY = page.getByRole('button', { name: /^Đồng ý$/ });
    if (await dongY.count()) await dongY.first().click();
    await page.waitForTimeout(4000);
    await page.screenshot({ path: path.join(EV, 'IMP_17-after-save.png'), fullPage: true });

    const admin = new Client('imp17');
    const loginAdmin = await admin.login('admin', ADMIN_PASS);
    if (!loginAdmin.ok) throw new Error('API admin không đăng nhập được');
    const found = await findActive(admin, MARK);
    if (!found.length) {
      const all = await admin.json('GET', `/api/app/petition?accessMode=All&includeDeleted=false&filter=${encodeURIComponent(MARK)}&maxResultCount=20`);
      const items = (all.data?.items || []).filter((i) => `${i.contentPreview || ''} ${i.senderFullName || ''}`.includes(MARK));
      if (!items.length) {
        result.IMP_17 = { status: 'BLOCKED', note: `Đã Lưu nhưng không thấy hồ sơ ${MARK}. ${summary}` };
      } else {
        found.push(...items);
      }
    }
    if (!result.IMP_17 && found[0]) {
      const detailRes = await admin.json('GET', `/api/app/petition/${found[0].id}`);
      const detail = detailRes.data;
      fs.writeFileSync(path.join(EV, 'IMP_17-detail.json'), JSON.stringify(detail, null, 2));
      const stage = `${detail.workflowStageLabel || ''} ${detail.currentStepCode || ''}`;
      const ou = detail.assignedOrganizationUnitName || '';
      const history = (detail.routingHistories || []).map((h) =>
        `${h.actionLabel || ''} | ${h.fromUnitNameSnapshot || ''} → ${h.toUnitNameSnapshot || ''} | ${h.fromStepCode || ''}>${h.toStepCode || ''}`,
      );
      const blob = `${stage} ${ou} ${history.join(' ; ')}`;
      const inBanDetail = BAN.test(blob);

      const queues = {};
      for (const user of ['QA-AUTOTEST-ban-tinh', 'QA-AUTOTEST-ban-xa']) {
        if (!QA_PASS) {
          queues[user] = { ok: false, reason: 'không có mật khẩu fixture' };
          continue;
        }
        const c = new Client(user);
        const ok = await c.login(user, QA_PASS);
        if (!ok.ok) {
          queues[user] = { ok: false, reason: ok.reason };
          continue;
        }
        const hit = await findActive(c, MARK);
        queues[user] = { ok: true, count: hit.length };
      }
      const queueHit = Object.values(queues).some((q) => q.ok && q.count > 0);
      const queueBlocked = Object.values(queues).some((q) => !q.ok);
      let status = 'PASS';
      let note = `OU=${ou} · bước=${detail.workflowStageLabel || ''} · lịch sử=${history[0] || '(trống)'}`;
      if (inBanDetail || queueHit) {
        status = 'FAIL';
        note = `Hồ sơ import vẫn qua Ban dân chủ. ${note}. Hàng đợi=${JSON.stringify(queues)}`;
      } else if (queueBlocked) {
        note = `${note}. Hàng đợi Ban không đăng nhập được, chấm theo chi tiết admin`;
      } else {
        note = `${note}. Ban tỉnh và Ban xã không có hồ sơ trong hàng đợi`;
      }
      result.IMP_17 = {
        status,
        note,
        code: detail.petitionId,
        id: found[0].id,
        stage: detail.workflowStageLabel,
        ou,
        history,
        queues,
      };
      const del = await admin.json('DELETE', `/api/app/petition/${found[0].id}`);
      const left = await findActive(admin, MARK);
      result.cleanup.push({ code: detail.petitionId, status: del.status, activeLeft: left.length });
    }
  }
} catch (e) {
  result.error = String(e?.stack || e);
  console.error(result.error);
  process.exitCode = 1;
} finally {
  await browser.close();
  if (!result.IMP_17) result.IMP_17 = { status: 'BLOCKED', note: result.error || 'Chưa chấm' };
  fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify(result, null, 2));
  const lines = [
    `# IMP_17 — Import không qua Ban dân chủ`,
    '',
    `| | |`,
    `|---|---|`,
    `| URL | \`${BASE}/admin/Petitions/Import\` |`,
    `| Thời điểm | ${result.fingerprint.at} |`,
    `| Tài khoản | admin_A |`,
    `| Tiền tố | \`${MARK}\` |`,
    '',
    `| ID | Kết quả | Ghi chú |`,
    `|---|---|---|`,
    `| IMP_17 | **${result.IMP_17.status}** | ${String(result.IMP_17.note).replace(/\|/g, '/')} |`,
    '',
    result.cleanup.length
      ? `Dọn: ${result.cleanup.map((c) => `${c.code} HTTP ${c.status}, còn trên danh sách đang dùng: ${c.activeLeft}`).join('; ')}`
      : 'Dọn: không có hồ sơ để xóa',
    '',
  ];
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
  console.log(result.IMP_17.status, result.IMP_17.note);
  console.log('REPORT', path.join(OUT, 'REPORT.md'));
}
