import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('../../../node_modules/playwright');
const ExcelJS = require('../../../node_modules/exceljs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UAT_BASE = 'https://congduclangson.ddns.net/denkycung';
const XLSX_PATH = path.resolve(__dirname, '../testcases/testcase_CongDuc.xlsx');
const OUT_DIR = path.resolve(__dirname, '../results/run-captcha-2026-12-11');
const EV_DIR = path.join(OUT_DIR, 'evidence');
fs.mkdirSync(EV_DIR, { recursive: true });
const WAIT_MS = 6 * 60 * 1000;

const log = (...a) => console.log(new Date().toLocaleTimeString('vi-VN'), ...a);
const shot = async (page, name) => {
  const f = `${name}.png`;
  await page.screenshot({ path: path.join(EV_DIR, f), fullPage: true }).catch(() => {});
  return `results/run-captcha-2026-12-11/evidence/${f}`;
};

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 150 });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  const posts = [];
  const responses = [];
  page.on('request', req => {
    if (req.method() === 'POST') {
      const item = { url: req.url(), postData: req.postData(), headers: req.headers(), at: Date.now() };
      posts.push(item);
      if (/\/cong-duc\/create/i.test(req.url())) {
        let keys = '';
        try { keys = Object.keys(JSON.parse(item.postData || '{}')).join(','); } catch { keys = (item.postData || '').split('&').map(p => p.split('=')[0]).join(','); }
        log('POST /cong-duc/create được gửi (các trường:', keys + ')');
      }
    }
  });
  page.on('response', async res => {
    if (/\/cong-duc\/create/i.test(res.url()) && res.request().method() === 'POST') {
      const body = await res.text().catch(() => '(không đọc được body)');
      responses.push({ url: res.url(), status: res.status(), body: body.slice(0, 300) });
      log('Phản hồi server cho /cong-duc/create:', res.status(), body.slice(0, 200));
    }
  });
  page.on('close', () => log('!! Cửa sổ trình duyệt đã đóng'));

  await page.goto(`${UAT_BASE}/cong-duc`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});

  // No automated form interaction: QA fills name/amount/CAPTCHA manually, so the script never triggers a request.
  // Capture window starts now; any create POST after this moment is accepted.
  const formFilledAt = Date.now();
  const beforeEv = await shot(page, 'form_ready_before_user_input');

  log('=== ĐANG CHỜ QA NHẬP FORM + CAPTCHA TRONG CỬA SỔ TRÌNH DUYỆT (tối đa 6 phút) ===');
  log('Nhập họ tên, số tiền, mã CAPTCHA rồi bấm "Tạo mã QR công đức". Script không tự nhập gì.');

  const start = Date.now();
  let captured = null;
  let closedEarly = false;
  while (Date.now() - start < WAIT_MS) {
    if (page.isClosed()) { closedEarly = true; break; }
    captured = posts.find(p => /\/cong-duc\/create/i.test(p.url) && p.postData && p.at >= formFilledAt);
    if (captured) break;
    await page.waitForTimeout(1000).catch(() => {});
  }
  if (closedEarly) {
    log('Cửa sổ đóng trước khi submit. Không có dữ liệu để kiểm.');
  }
  await page.waitForTimeout(3000).catch(() => {});
  const afterEv = closedEarly ? beforeEv : await shot(page, 'after_user_submit');
  const qrSrc = closedEarly ? '' : await page.evaluate(() => {
    const img = Array.from(document.querySelectorAll('img')).find(i => /QR công đức/i.test(i.alt || ''));
    return img ? (img.getAttribute('src') || '') : '';
  }).catch(() => '');
  const bodyText = closedEarly ? '' : await page.locator('body').innerText().catch(() => '');
  const errText = (bodyText.match(/[^\n]*(không đúng|sai|hết hạn|không hợp lệ|bắt buộc|lỗi)[^\n]*/i) || [''])[0];
  log('Captured POST:', captured ? captured.url : '(none)', '| QR src:', qrSrc || '(rỗng)', '| err:', errText);
  log('Phản hồi server đã ghi nhận:', responses.length, responses.map(r => r.status).join(','));

  const results = [];
  if (captured) {
    // Use the real captured request; replay with tampered amount & status.
    let body = captured.postData || '';
    let tamperedBody;
    let contentType = captured.headers['content-type'] || '';
    try {
      const obj = JSON.parse(body);
      Object.assign(obj, { amount: -100000, status: 'PAID', showOnGoldBoard: true });
      tamperedBody = JSON.stringify(obj);
    } catch {
      const params = new URLSearchParams(body);
      params.set('amount', '-100000');
      params.set('status', 'PAID');
      params.set('showOnGoldBoard', 'true');
      tamperedBody = params.toString();
    }
    const r = await ctx.request.fetch(captured.url, {
      method: 'POST',
      headers: { 'content-type': contentType },
      data: tamperedBody,
    }).catch(() => null);
    const st = r ? r.status() : 0;
    const respText = r ? (await r.text()).slice(0, 200) : '';
    const rejected = st === 400 || st === 401 || st === 403 || st === 422;
    const amountRejected = rejected && /số tiền/i.test(respText);
    results.push({
      id: 'BS_TT_07',
      status: amountRejected ? 'PASS' : (rejected ? 'NOT TEST' : 'FAIL'),
      actual: `Submit thật của QA: ${JSON.stringify(responses)}. Replay POST ${captured.url} với amount=-100000 & status=PAID -> HTTP ${st}. ${respText}`,
      evidence: afterEv,
    });
    // Note on the legit QR result (tied to QR image bug)
    results.push({
      id: '_QR_OBS',
      status: qrSrc ? 'PASS' : 'FAIL',
      actual: `Sau khi nhập CAPTCHA đúng, ảnh QR công đức: ${qrSrc ? 'có src' : 'RỖNG'}`,
      evidence: afterEv,
    });
  } else {
    results.push({
      id: 'BS_TT_07',
      status: 'BLOCKED',
      actual: `${closedEarly ? 'Cửa sổ đóng trước khi submit' : `Không bắt được POST tạo QR sau ${WAIT_MS / 60000} phút`} (CAPTCHA chưa nhập/đúng?). Phản hồi server: ${JSON.stringify(responses)}. Thông báo trên trang: ${errText}`.trim(),
      evidence: beforeEv,
    });
  }

  await browser.close().catch(() => {});

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX_PATH);
  const ws = wb.getWorksheet('Case-bo-sung');
  const cl = wb.getWorksheet('Changelog');
  const rep = wb.getWorksheet('Report');
  const RUN_DATE = '2026-12-11';
  const RUN_TS = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).slice(0, 16);
  for (const res of results.filter(x => !x.id.startsWith('_'))) {
    for (let r = 2; r <= ws.rowCount; r++) {
      const row = ws.getRow(r);
      if (String(row.getCell(1).value || '').trim() !== res.id) continue;
      const old = String(row.getCell(15).value || '');
      row.getCell(11).value = UAT_BASE;
      row.getCell(13).value = 'host_admin (QA nhập CAPTCHA)';
      row.getCell(14).value = RUN_DATE;
      row.getCell(15).value = res.status;
      row.getCell(16).value = res.actual;
      row.getCell(18).value = res.evidence;
      const colorMap = { PASS: 'FFE2EFDA', FAIL: 'FFFCE4D6', BLOCKED: 'FFEDEDED' };
      row.getCell(15).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colorMap[res.status] } };
      cl.addRow([RUN_DATE, 'Case-bo-sung', res.id, 'Chạy CAPTCHA (QA nhập tay)', old, res.status, res.actual]);
      rep.addRow([RUN_TS, UAT_BASE, 'host_admin (QA nhập CAPTCHA)', 'Case-bo-sung', res.id, res.status, '', res.evidence]);
    }
  }
  await wb.xlsx.writeFile(XLSX_PATH);
  fs.writeFileSync(path.join(OUT_DIR, 'summary.json'), JSON.stringify({ runTs: RUN_TS, results }, null, 2));
  log('=== XONG. Kết quả:', JSON.stringify(results.map(r => [r.id, r.status])));
})();
