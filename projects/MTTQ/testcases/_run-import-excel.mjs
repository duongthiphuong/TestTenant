/**
 * Chạy IMP_01–IMP_16.
 * Tải mẫu từ /admin/Petitions/Import, seed QA-AUTOTEST-IMP vào đúng header, rồi xem trước / lưu.
 * Không in mật khẩu. Có tạo hồ sơ thì xoá và đọc lại.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = Date.now();
const OUT = path.join(REPO, 'projects/MTTQ/results/import-excel', `2026-09-30-run-${STAMP}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const requireRoot = createRequire(path.join(REPO, 'package.json'));
const requireCjs = createRequire(import.meta.url);
const { chromium } = requireRoot('playwright');
const XLSX = requireRoot('xlsx');
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
if (!ADMIN_PASS) throw new Error('Không đọc được mật khẩu admin_A trong account.md');

const MARK = `QA-AUTOTEST-IMP-${STAMP}`;
const XA_OK = 'Ủy ban MTTQ Việt Nam Phường Thục Phán';
const XA_BAD = 'QA-AUTOTEST đơn vị không có';
const NGUON = 'Tiếp xúc cử tri (TXCT)';
const LINH_VUC = 'CHƯA PHÂN LOẠI';
const TT_GIAI_QUYET = 'Đã giải quyết tại xã/phường';
const VIET = 'Nội dung kiến nghị tiếng Việt có dấu: đường phố, phường, xử lý hồ sơ.';
const DE_XUAT = `${MARK} đề xuất tách riêng không trùng nội dung`;
const KET_QUA = `${MARK} nội dung kết quả đã giải quyết`;

const cases = {};
const crashes = [];
function setCase(id, status, note, evidence = []) {
  cases[id] = { status, note, evidence };
  console.log(id, status, note.slice(0, 180));
}

function content501() {
  const head = `${MARK} ${VIET} `;
  const pad = 'Kiến nghị thêm về đường và cống thoát nước tại phường. ';
  let s = head;
  while (s.length < 501) s += pad;
  return s.slice(0, 501);
}

let adminRef = null;
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ ignoreHTTPSErrors: true, acceptDownloads: true });
const page = await context.newPage();
page.on('response', (r) => {
  if (r.status() >= 500) crashes.push(`${r.status()} ${r.url()}`);
});

const result = {
  fingerprint: {
    at: new Date().toISOString(),
    base: BASE,
    url: `${BASE}/admin/Petitions/Import`,
    account: 'admin_A',
    mark: MARK,
    commit: 'working tree',
  },
  selfTest: null,
  cases,
  cleanup: [],
};

function idx(headers, name) {
  const i = headers.indexOf(name);
  if (i < 0) throw new Error(`Thiếu cột «${name}»`);
  return i;
}

function writeBook(templateWb, dataRows, filePath) {
  const headers = XLSX.utils.sheet_to_json(templateWb.Sheets.HoSo_Import, { header: 1, defval: '' })[0];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headers, ...dataRows]), 'HoSo_Import');
  for (const name of templateWb.SheetNames) {
    if (name === 'HoSo_Import') continue;
    XLSX.utils.book_append_sheet(wb, templateWb.Sheets[name], name);
  }
  XLSX.writeFile(wb, filePath);
  return headers;
}

function seedRow(headers, sample, patch) {
  const row = sample.slice();
  for (const [k, v] of Object.entries(patch)) row[idx(headers, k)] = v;
  return row;
}

async function login() {
  await page.context().clearCookies();
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
  await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', ADMIN_PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(700);
}

async function openImport() {
  crashes.length = 0;
  await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(800);
}

async function previewFile(filePath, shot) {
  crashes.length = 0;
  await openImport();
  await page.locator('input[type="file"]').first().setInputFiles(filePath);
  await page.locator('button').filter({ hasText: /Kiểm tra xem trước/i }).first().click();
  await page.waitForTimeout(4500);
  const shotPath = path.join(EV, shot);
  await page.screenshot({ path: shotPath, fullPage: true });
  const text = await page.locator('body').innerText();
  fs.writeFileSync(path.join(EV, shot.replace(/\.png$/, '.txt')), text, 'utf8');
  const save = page.locator('button').filter({ hasText: /Lưu vào hệ thống/i }).first();
  const saveVisible = await save.isVisible().catch(() => false);
  let saveDisabled = true;
  if (saveVisible) saveDisabled = await save.isDisabled().catch(() => true);
  return { text, saveVisible, saveDisabled, crash: crashes.slice(), shot: `evidence/${shot}` };
}

async function clickSave() {
  const save = page.locator('button').filter({ hasText: /Lưu vào hệ thống/i }).first();
  await save.click();
  await page.waitForTimeout(800);
  const dongY = page.getByRole('button', { name: /^Đồng ý$/i });
  if (await dongY.count()) {
    await dongY.first().click();
    await page.waitForTimeout(5000);
    return true;
  }
  const alt = page.locator('button').filter({ hasText: /^Đồng ý$/i }).last();
  if (await alt.isVisible().catch(() => false)) {
    await alt.click();
    await page.waitForTimeout(5000);
    return true;
  }
  await page.waitForTimeout(3000);
  return false;
}

async function findMark(admin, mark) {
  const modes = ['Processing', 'All', 'Resolved', 'New', 'Overdue'];
  const map = new Map();
  for (const accessMode of modes) {
    for (const includeDeleted of ['false', 'true']) {
      const q = new URLSearchParams({ accessMode, includeDeleted, filter: mark, maxResultCount: '30' });
      const r = await admin.json('GET', `/api/app/petition?${q}`);
      for (const item of r.data?.items || []) {
        const blob = `${item.contentPreview || ''} ${item.senderFullName || ''} ${item.senderDisplayName || ''} ${item.petitionId || ''}`;
        if (blob.includes(mark)) map.set(item.id, item);
      }
    }
  }
  return [...map.values()];
}

function pickField(obj, re) {
  if (!obj || typeof obj !== 'object') return null;
  for (const [k, v] of Object.entries(obj)) {
    if (re.test(k) && (typeof v === 'string' || typeof v === 'number') && String(v).trim()) {
      return { key: k, value: String(v) };
    }
  }
  return null;
}

try {
  await login();
  if (!/Import|admin/i.test(page.url()) && /Login/i.test(page.url())) {
    throw new Error('Đăng nhập admin_A không vào được hệ thống');
  }
  await openImport();
  const gateText = await page.locator('body').innerText();
  if (!/Nhập hồ sơ từ Excel/i.test(gateText)) {
    throw new Error('Cổng môi trường: không thấy màn Nhập hồ sơ từ Excel');
  }
  await page.screenshot({ path: path.join(EV, 'IMP_02-label.png'), fullPage: true });

  const labelOk = /Chỉ nhận \.xlsx, tối đa 200 MB/i.test(gateText);
  setCase(
    'IMP_02',
    labelOk ? 'PASS' : 'FAIL',
    labelOk ? 'Có câu «Chỉ nhận .xlsx, tối đa 200 MB.»' : 'Không thấy câu giới hạn 200 MB trên màn',
    ['evidence/IMP_02-label.png'],
  );

  const downloadBtn = page.locator('a, button').filter({ hasText: /Tải mẫu Excel/i }).first();
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 30000 }),
    downloadBtn.click(),
  ]);
  const templatePath = path.join(OUT, `mau-${STAMP}.xlsx`);
  await download.saveAs(templatePath);
  const wb = XLSX.readFile(templatePath);
  const headers = XLSX.utils.sheet_to_json(wb.Sheets.HoSo_Import, { header: 1, defval: '' })[0];
  const mau = XLSX.utils.sheet_to_json(wb.Sheets.TinhHuong_Mau, { header: 1, defval: '' });
  const expectHeaders = [
    'STT', 'Tên người kiến nghị', 'Điện thoại', 'Email', 'Địa chỉ', 'Nguồn hồ sơ', 'Ghi chú nguồn',
    'Ngày tiếp nhận', 'Xã/Phường thụ lý', 'Lĩnh vực', 'Nội dung kiến nghị', 'Đề xuất', 'Tình trạng import',
    'Nội dung kết quả/trả lời', 'Số văn bản trả lời', 'Ngày nộp kết quả', 'Công khai Dashboard',
    'Ghi chú nội bộ', 'Đơn vị xử lý chính', 'Đơn vị phối hợp',
  ];
  const sheetsOk = ['HoSo_Import', 'TinhHuong_Mau', 'DanhMuc'].every((s) => wb.SheetNames.includes(s));
  const headerOk = expectHeaders.every((h, i) => headers[i] === h) && headers.length === 20;
  const selfOk = sheetsOk && headerOk && mau.length >= 2;
  result.selfTest = { sheets: wb.SheetNames, headerCount: headers.length, ok: selfOk };
  if (!selfOk) {
    setCase('IMP_01', 'FAIL', `Mẫu lệch. Sheet=${wb.SheetNames.join(', ')} cột=${headers.length}`, []);
    throw new Error('Self-test mẫu Excel không đạt — dừng batch');
  }
  setCase(
    'IMP_01',
    'PASS',
    `File ${download.suggestedFilename()} · sheet ${wb.SheetNames.join(', ')} · 20 cột khớp`,
    [],
  );

  const sample = mau[1].slice();
  const phone = `09${String(STAMP).slice(-8)}`;
  const fullContent = content501();
  if (fullContent.length !== 501) throw new Error(`Self-test độ dài nội dung = ${fullContent.length}`);

  function rowOf(mark, extra = {}) {
    return seedRow(headers, sample, {
      STT: '1',
      'Tên người kiến nghị': `${mark} Nguyễn`,
      'Điện thoại': phone,
      Email: `qa-autotest-imp-${STAMP}@example.com`,
      'Địa chỉ': `${mark} địa chỉ`,
      'Nguồn hồ sơ': NGUON,
      'Xã/Phường thụ lý': XA_OK,
      'Lĩnh vực': LINH_VUC,
      'Nội dung kiến nghị': fullContent,
      'Đề xuất': DE_XUAT,
      'Tình trạng import': TT_GIAI_QUYET,
      'Nội dung kết quả/trả lời': KET_QUA,
      'Công khai Dashboard': 'Có',
      ...extra,
    });
  }

  const emptyPath = templatePath;
  const emptyPv = await previewFile(emptyPath, 'IMP_13-empty.png');
  const emptyCrash = emptyPv.crash.length > 0;
  setCase(
    'IMP_13',
    emptyCrash ? 'FAIL' : 'PASS',
    emptyCrash ? `Header-only trả 5xx: ${emptyPv.crash.join('; ')}` : 'File chỉ header không 5xx',
    [emptyPv.shot],
  );

  const txtPath = path.join(OUT, `bad-${STAMP}.txt`);
  fs.writeFileSync(txtPath, 'không phải excel', 'utf8');
  const txtPv = await previewFile(txtPath, 'IMP_12-txt.png');
  const txtCrash = txtPv.crash.length > 0;
  const txtAccepted = /hợp lệ/i.test(txtPv.text) && !/không hợp lệ|không đúng định dạng|chỉ nhận \.xlsx/i.test(txtPv.text);
  setCase(
    'IMP_12',
    txtCrash || txtAccepted ? 'FAIL' : 'PASS',
    txtCrash ? `File txt gây 5xx: ${txtPv.crash.join('; ')}` : 'File .txt không 5xx và không được nhận là dòng hợp lệ',
    [txtPv.shot],
  );

  const badPath = path.join(OUT, `bad-xa-${STAMP}.xlsx`);
  writeBook(wb, [rowOf(`${MARK}-BAD`, { 'Xã/Phường thụ lý': XA_BAD, 'Nội dung kiến nghị': `${MARK}-BAD ${VIET}` })], badPath);
  const badPv = await previewFile(badPath, 'IMP_10-bad-xa.png');
  const badCrash = badPv.crash.length > 0;
  const badSaysError = /không hợp lệ|không tồn tại|không có trong|lỗi/i.test(badPv.text);
  const badSaysOkOnly = /hợp lệ/i.test(badPv.text) && !badSaysError && badPv.saveVisible && !badPv.saveDisabled;
  let badStatus = 'PASS';
  let badNote = 'Xã ngoài danh mục bị báo lỗi, không bấm Lưu';
  if (badCrash) {
    badStatus = 'FAIL';
    badNote = `5xx: ${badPv.crash.join('; ')}`;
  } else if (!badSaysError || badSaysOkOnly) {
    badStatus = 'FAIL';
    badNote = 'Xã không có trong DanhMuc vẫn không thấy báo lỗi dòng';
  }
  setCase('IMP_10', badStatus, badNote, [badPv.shot]);

  const nosavePath = path.join(OUT, `nosave-${STAMP}.xlsx`);
  writeBook(wb, [rowOf(`${MARK}-NOSAVE`, { 'Nội dung kiến nghị': `${MARK}-NOSAVE ${VIET}` })], nosavePath);
  const nosavePv = await previewFile(nosavePath, 'IMP_14-nosave.png');
  await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded', timeout: 45000 });

  const okPath = path.join(OUT, `ok-${STAMP}.xlsx`);
  writeBook(wb, [rowOf(MARK)], okPath);
  const okPv = await previewFile(okPath, 'IMP_03-preview.png');
  const okCrash = okPv.crash.length > 0;
  const okValid = /hợp lệ/i.test(okPv.text) && !okPv.saveDisabled && okPv.saveVisible;
  const okError = /không hợp lệ/i.test(okPv.text);
  let imp03 = 'PASS';
  let imp03Note = 'Xem trước dòng danh mục đúng: hợp lệ, nút Lưu bật';
  if (okCrash) {
    imp03 = 'FAIL';
    imp03Note = `5xx: ${okPv.crash.join('; ')}`;
  } else if (!okValid || okError) {
    imp03 = 'FAIL';
    imp03Note = `Xem trước không đạt. saveVisible=${okPv.saveVisible} disabled=${okPv.saveDisabled}`;
  }
  setCase('IMP_03', imp03, imp03Note, [okPv.shot]);

  let saved = false;
  if (imp03 === 'PASS') {
    saved = await clickSave();
    await page.screenshot({ path: path.join(EV, 'IMP_04-after-save.png'), fullPage: true });
  }

  const admin = new Client('imp');
  adminRef = admin;
  const loginApi = await admin.login('admin', ADMIN_PASS);
  if (!loginApi.ok) throw new Error(`API login thất bại: ${loginApi.reason}`);

  const nosaveFound = await findMark(admin, `${MARK}-NOSAVE`);
  setCase(
    'IMP_14',
    nosaveFound.length === 0 ? 'PASS' : 'FAIL',
    nosaveFound.length === 0 ? 'Không bấm Lưu thì không có hồ sơ NOSAVE' : `Có ${nosaveFound.length} hồ sơ NOSAVE dù chưa Lưu`,
    ['evidence/IMP_14-nosave.png'],
  );

  const okFound = imp03 === 'PASS' ? await findMark(admin, MARK) : [];
  const okOnly = okFound.filter((i) => {
    const blob = `${i.contentPreview || ''} ${i.senderFullName || ''} ${i.senderDisplayName || ''}`;
    return blob.includes(MARK) && !blob.includes(`${MARK}-`);
  });
  if (imp03 !== 'PASS') {
    setCase('IMP_04', 'BLOCKED', 'Phụ thuộc IMP_03', []);
  } else if (!okOnly.length) {
    setCase('IMP_04', 'FAIL', `Đã bấm Lưu (đồng ý=${saved}) nhưng không thấy hồ sơ ${MARK}`, ['evidence/IMP_04-after-save.png']);
  } else {
    setCase(
      'IMP_04',
      'PASS',
      `Tạo ${okOnly.length} hồ sơ · mã ${okOnly[0].petitionId || okOnly[0].id}`,
      ['evidence/IMP_04-after-save.png'],
    );
  }

  let detail = null;
  if (okOnly[0]?.id) {
    const d = await admin.json('GET', `/api/app/petition/${okOnly[0].id}`);
    detail = d.data || null;
    fs.writeFileSync(path.join(EV, 'IMP_04-detail.json'), JSON.stringify(detail, null, 2));
  }
  const detailText = detail ? JSON.stringify(detail) : '';

  function needDetail(id, ok, note, blockedNote) {
    if (imp03 !== 'PASS' || !okOnly.length) setCase(id, 'BLOCKED', 'Phụ thuộc IMP_04', []);
    else if (!detail) setCase(id, 'BLOCKED', blockedNote, ['evidence/IMP_04-detail.json']);
    else setCase(id, ok ? 'PASS' : 'FAIL', note, ['evidence/IMP_04-detail.json']);
  }

  const contentField = detail ? pickField(detail, /content|noiDung|description|body/i) : null;
  const contentHit = detailText.includes(VIET);
  const contentFull = detailText.includes(fullContent);
  needDetail(
    'IMP_05',
    contentHit,
    contentHit ? 'Cụm tiếng Việt có dấu còn trong chi tiết' : 'Chi tiết không còn cụm có dấu đã seed',
    'Không đọc được chi tiết hồ sơ',
  );
  needDetail(
    'IMP_06',
    contentFull,
    contentFull ? 'Nội dung 501 ký tự còn đủ trong chi tiết' : 'Chuỗi 501 ký tự không còn nguyên trong chi tiết',
    'Không đọc được chi tiết hồ sơ',
  );

  const proposalHit = detailText.includes(DE_XUAT);
  const proposalInsideContent = contentField && contentField.value.includes(DE_XUAT) && contentField.value.includes(VIET);
  needDetail(
    'IMP_07',
    proposalHit && !proposalInsideContent,
    !proposalHit
      ? 'Không thấy câu đề xuất trong chi tiết'
      : proposalInsideContent
        ? `Đề xuất nằm trong field nội dung ${contentField.key}`
        : 'Đề xuất còn, không nằm trong field nội dung',
    'Không đọc được chi tiết hồ sơ',
  );

  const phoneHit = detailText.includes(phone);
  const phoneLostZero = detailText.includes(phone.replace(/^0/, '')) && !phoneHit;
  needDetail(
    'IMP_08',
    phoneHit,
    phoneHit ? `SĐT ${phone} còn số 0 đầu` : phoneLostZero ? 'Mất số 0 đầu' : 'Không thấy số điện thoại đã seed trong chi tiết',
    'Không đọc được chi tiết hồ sơ',
  );

  const statusBlob = detail
    ? `${detail.status || ''} ${detail.statusName || ''} ${detail.currentStageName || ''} ${detail.handlingStatus || ''}`
    : '';
  const resolved = /RESOLVED|DONE|GIAI_QUYET|Đã giải quyết|PUBLIC_DONE/i.test(`${statusBlob} ${detailText.slice(0, 500)}`);
  const stillNew = /NEW|TIEP_NHAN|Tiếp nhận|PROCESSING_XA|Đang xử lý/i.test(statusBlob) && !resolved;
  if (imp03 !== 'PASS' || !okOnly.length) setCase('IMP_09', 'BLOCKED', 'Phụ thuộc IMP_04', []);
  else if (!detail) setCase('IMP_09', 'BLOCKED', 'Không đọc được trạng thái', []);
  else if (stillNew) setCase('IMP_09', 'FAIL', `Vẫn trạng thái xử lý mới: ${statusBlob}`, ['evidence/IMP_04-detail.json']);
  else if (resolved) setCase('IMP_09', 'PASS', `Trạng thái đã giải quyết: ${statusBlob || 'thấy trong chi tiết'}`, ['evidence/IMP_04-detail.json']);
  else setCase('IMP_09', 'BLOCKED', `Đọc được trạng thái nhưng không khớp nhóm đã giải quyết hay đang xử lý: ${statusBlob}`, ['evidence/IMP_04-detail.json']);

  const historyBlob = detailText;
  const hasHistoryWord = /routing|histories|history|import/i.test(historyBlob);
  if (imp03 !== 'PASS' || !okOnly.length) setCase('IMP_16', 'BLOCKED', 'Phụ thuộc IMP_04', []);
  else if (!/routing|histories|history/i.test(historyBlob)) {
    setCase('IMP_16', 'BLOCKED', 'Chi tiết API không có mảng lịch sử. Chưa thấy màn lịch sử để đọc trong lượt này', ['evidence/IMP_04-detail.json']);
  } else if (/import|excel|nhập/i.test(historyBlob)) {
    setCase('IMP_16', 'PASS', 'Chi tiết có dấu vết import/excel trong lịch sử', ['evidence/IMP_04-detail.json']);
  } else {
    setCase('IMP_16', 'FAIL', 'Có lịch sử nhưng không thấy dòng nhập Excel', ['evidence/IMP_04-detail.json']);
  }
  void hasHistoryWord;

  const delPath = path.join(OUT, `del-${STAMP}.xlsx`);
  writeBook(wb, [rowOf(`${MARK}-DEL`, { 'Nội dung kiến nghị': `${MARK}-DEL ${VIET}` })], delPath);
  const delPv = await previewFile(delPath, 'IMP_15-preview.png');
  const delBtn = page.locator('button.cv-delete-row');
  const delCount = await delBtn.count();
  if (!delCount) {
    setCase('IMP_15', 'BLOCKED', 'Bản xem trước không có nút Xóa trên đúng dòng DEL', ['evidence/IMP_15-preview.png']);
  } else {
    await delBtn.first().click();
    await page.waitForTimeout(500);
    const confirm = page.getByRole('button', { name: /^Đồng ý$/ });
    if (await confirm.count()) await confirm.first().click().catch(() => {});
    await page.waitForTimeout(800);
    const save = page.locator('button').filter({ hasText: /Lưu vào hệ thống/i }).first();
    if (await save.isVisible().catch(() => false) && !(await save.isDisabled().catch(() => true))) {
      await clickSave();
    }
    await page.screenshot({ path: path.join(EV, 'IMP_15-after.png'), fullPage: true });
    const delFound = await findMark(admin, `${MARK}-DEL`);
    setCase(
      'IMP_15',
      delFound.length === 0 ? 'PASS' : 'FAIL',
      delFound.length === 0 ? 'Đã xóa dòng trên xem trước, không tạo hồ sơ DEL' : `Vẫn tạo ${delFound.length} hồ sơ DEL`,
      ['evidence/IMP_15-preview.png', 'evidence/IMP_15-after.png'],
    );
  }
  void delPv;

  const mixPath = path.join(OUT, `mix-${STAMP}.xlsx`);
  const mix1 = rowOf(`${MARK}-MIX`, { STT: '1', 'Nội dung kiến nghị': `${MARK}-MIX dòng hợp lệ ${VIET}` });
  const mix2 = rowOf(`${MARK}-MIX`, {
    STT: '2',
    'Xã/Phường thụ lý': XA_BAD,
    'Nội dung kiến nghị': `${MARK}-MIX dòng xã sai ${VIET}`,
  });
  writeBook(wb, [mix1, mix2], mixPath);
  const mixPv = await previewFile(mixPath, 'IMP_11-mix.png');
  const mixCrash = mixPv.crash.length > 0;
  const namesRow2 = /dòng\s*2|stt\s*2|hàng\s*2|row\s*2/i.test(mixPv.text) || mixPv.text.includes(XA_BAD);
  let mixNote = '';
  let mixStatus = 'PASS';
  if (mixCrash) {
    mixStatus = 'FAIL';
    mixNote = `5xx: ${mixPv.crash.join('; ')}`;
  } else if (!namesRow2) {
    mixStatus = 'FAIL';
    mixNote = 'Xem trước không chỉ ra dòng 2 / xã sai';
  } else if (mixPv.saveVisible && !mixPv.saveDisabled) {
    await clickSave();
    await page.screenshot({ path: path.join(EV, 'IMP_11-after-save.png'), fullPage: true });
    const mixFound = await findMark(admin, `${MARK}-MIX`);
    const saidAllOk = /2\s*\/\s*2|cả hai|tất cả .*hợp lệ/i.test(mixPv.text) && !/không hợp lệ|lỗi/i.test(mixPv.text);
    if (saidAllOk) {
      mixStatus = 'FAIL';
      mixNote = `UI báo cả file hợp lệ dù dòng 2 xã sai. Tạo ${mixFound.length} hồ sơ`;
    } else if (mixFound.length > 1) {
      mixStatus = 'FAIL';
      mixNote = `Tạo ${mixFound.length} hồ sơ, nhiều hơn dòng hợp lệ`;
    } else {
      mixStatus = 'PASS';
      mixNote = `Có nêu dòng lỗi. Sau Lưu tạo ${mixFound.length} hồ sơ (khớp nhận một phần hoặc từ chối)`;
    }
  } else {
    const mixFound = await findMark(admin, `${MARK}-MIX`);
    mixStatus = mixFound.length === 0 ? 'PASS' : 'FAIL';
    mixNote = mixFound.length === 0
      ? 'Nêu dòng 2 lỗi và không cho Lưu — từ chối cả file, 0 hồ sơ'
      : `Không bấm Lưu mà đã có ${mixFound.length} hồ sơ MIX`;
  }
  setCase('IMP_11', mixStatus, mixNote, ['evidence/IMP_11-mix.png']);
} catch (e) {
  result.error = String(e?.stack || e);
  console.error(result.error);
  process.exitCode = 1;
} finally {
  if (adminRef) {
    try {
      const created = await findMark(adminRef, MARK);
      const uniq = new Map(created.map((i) => [i.id, i]));
      for (const it of uniq.values()) {
        const del = await adminRef.json('DELETE', `/api/app/petition/${it.id}`);
        result.cleanup.push({ id: it.id, code: it.petitionId || '', status: del.status });
      }
      const left = await findMark(adminRef, MARK);
      result.cleanupLeft = left.length;
      if (left.length) result.cleanupWarning = `CLEANUP_FAILED còn ${left.length} hồ sơ ${MARK}`;
    } catch (err) {
      result.cleanupWarning = `CLEANUP_FAILED ${err}`;
    }
  }
  await browser.close();
  const ids = ['IMP_01','IMP_02','IMP_03','IMP_04','IMP_05','IMP_06','IMP_07','IMP_08','IMP_09','IMP_10','IMP_11','IMP_12','IMP_13','IMP_14','IMP_15','IMP_16'];
  for (const id of ids) if (!cases[id]) setCase(id, 'BLOCKED', result.error ? 'Dừng giữa batch' : 'Chưa chạy', []);
  fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify(result, null, 2));
  const lines = [
    `# Import Excel — ${STAMP}`,
    '',
    `| | |`,
    `|---|---|`,
    `| URL | \`${BASE}/admin/Petitions/Import\` |`,
    `| Thời điểm | ${result.fingerprint.at} |`,
    `| Tài khoản | admin_A |`,
    `| Tiền tố | \`${MARK}\` |`,
    `| Self-test mẫu | ${result.selfTest ? (result.selfTest.ok ? 'ĐẠT' : 'KHÔNG ĐẠT') : 'chưa chạy'} |`,
    `| Dọn | ${result.cleanupWarning || `đã xoá ${result.cleanup?.length || 0}, còn ${result.cleanupLeft ?? 'chưa đếm'}`} |`,
    '',
    '| ID | Kết quả | Ghi chú |',
    '|---|---|---|',
    ...ids.map((id) => `| ${id} | **${cases[id].status}** | ${cases[id].note.replace(/\|/g, '/').replace(/\n/g, ' ')} |`),
    '',
  ];
  if (result.error) lines.push('```', result.error, '```');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), lines.join('\n'), 'utf8');
  console.log('REPORT', path.join(OUT, 'REPORT.md'));
}
