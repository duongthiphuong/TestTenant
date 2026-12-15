/**
 * Verify RFT bugs assign Trang Ly (query Lắng nghe dân nói - ListBug).
 * UAT: https://ubmattran-caobang.ddns.net
 *
 * node projects/MTTQ/defects/verify-rft-trang-ly-20261214.mjs
 * SKIP_HEAVY=1 — bỏ 200MB / 999 / 1000 / 10000 dòng
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
const { chromium } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))('playwright');
const XLSX = createRequire(path.join(REPO, 'package.json'))('xlsx');
const { Client, BASE: CLIENT_BASE } = createRequire(path.join(REPO, 'package.json'))(
  path.join(REPO, 'projects/MTTQ/automation/lib/client.js'),
);

const BASE = 'https://ubmattran-caobang.ddns.net';
const OUT = path.join(REPO, 'projects/MTTQ/results/verify-rft-trang-ly-20261214');
const DATA = path.join(REPO, 'projects/MTTQ/testcases/import-excel/testdata-20261211');
const SKIP_HEAVY = process.env.SKIP_HEAVY === '1';
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });

function adminPass() {
  const lines = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const cells = line.split('|').map((s) => s.trim());
    if (cells[1] === '`admin`' && cells[3] === '`ADMIN_SUPER`') return cells[2].replace(/`/g, '');
  }
  return '';
}

function headerRow() {
  const src = XLSX.readFile(path.join(DATA, 'HoSo_Import_Valid_1row.xlsx'));
  return XLSX.utils.sheet_to_json(src.Sheets.HoSo_Import, { header: 1, defval: '' })[0];
}

function writeCase(id, over) {
  const row = {
    A: '1',
    B: 'QA-AUTOTEST Nguyễn Văn A',
    C: '0912345678',
    D: 'vana@email.com',
    E: 'Xóm 3, Phường Thục Phán',
    F: 'Công nhân',
    G: 'Tiếp xúc cử tri (TXCT)',
    H: '',
    I: '2026-05-10',
    J: 'Ủy ban MTTQ Việt Nam Phường Thục Phán',
    K: 'LV00 - Chưa phân loại',
    L: `QA-AUTOTEST ${id} Đề nghị cấp giấy chứng nhận quyền sử dụng đất thửa số 123.`,
    M: 'Cấp sổ đỏ trong 30 ngày',
    N: '',
    O: '',
    P: '',
    Q: 'Không',
    R: '',
    S: 'Mới tiếp nhận',
    T: '',
    U: '',
    ...over,
  };
  const dest = path.join(OUT, 'files', `${id}.xlsx`);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.aoa_to_sheet([headerRow(), 'ABCDEFGHIJKLMNOPQRSTU'.split('').map((k) => row[k] ?? '')]),
    'HoSo_Import',
  );
  XLSX.writeFile(wb, dest);
  return dest;
}

function writePadded(dest, bytes) {
  const base = fs.readFileSync(path.join(DATA, 'HoSo_Import_Valid_1row.xlsx'));
  const fd = fs.openSync(dest, 'w');
  fs.writeSync(fd, base);
  let left = Math.max(0, bytes - base.length);
  const chunk = Buffer.alloc(Math.min(1024 * 1024, Math.max(left, 1)));
  while (left > 0) {
    const n = Math.min(left, chunk.length);
    fs.writeSync(fd, chunk, 0, n);
    left -= n;
  }
  fs.closeSync(fd);
  return { dest, bytes: fs.statSync(dest).size };
}

function writeNRows(dest, n, over = {}) {
  const header = headerRow();
  const rows = [header];
  for (let i = 1; i <= n; i++) {
    const row = {
      A: String(i),
      B: `QA-AUTOTEST Người ${i}`,
      C: '0912345678',
      D: 'vana@email.com',
      E: 'Xóm 3, Phường Thục Phán',
      F: 'Công nhân',
      G: 'Tiếp xúc cử tri (TXCT)',
      H: '',
      I: '2026-05-10',
      J: 'Ủy ban MTTQ Việt Nam Phường Thục Phán',
      K: 'LV00 - Chưa phân loại',
      L: `QA-AUTOTEST VERIFY-${n} dòng ${i}`,
      M: 'Cấp sổ đỏ trong 30 ngày',
      N: '',
      O: '',
      P: '',
      Q: 'Không',
      R: '',
      S: 'Mới tiếp nhận',
      T: '',
      U: '',
      ...over,
    };
    rows.push('ABCDEFGHIJKLMNOPQRSTU'.split('').map((k) => row[k] ?? ''));
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'HoSo_Import');
  XLSX.writeFile(wb, dest);
  return dest;
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  return !/Login/i.test(new URL(page.url()).pathname);
}

async function listMarked(api) {
  const all = new Map();
  for (let skip = 0; skip < 12000; skip += 100) {
    const r = await api.json(
      'GET',
      '/api/app/petition?' +
        new URLSearchParams({
          Filter: 'QA-AUTOTEST',
          IncludeDeleted: 'false',
          Sorting: 'CreationTime DESC',
          SkipCount: String(skip),
          MaxResultCount: '100',
        }),
    );
    const items = r.data?.items || [];
    for (const p of items) all.set(p.id, p);
    if (!items.length || skip + 100 >= (r.data?.totalCount || 0)) break;
  }
  return all;
}

async function cleanupNew(api, beforeIds, marker) {
  await new Promise((r) => setTimeout(r, 1200));
  const after = await listMarked(api);
  const created = [...after.values()].filter(
    (p) =>
      !beforeIds.has(p.id) &&
      (String(p.contentPreview || '').includes(marker) ||
        String(p.senderDisplayName || '').startsWith('QA-AUTOTEST')),
  );
  const failed = [];
  for (const p of created) {
    let del = await api.json('POST', `/api/app/petition/${p.id}/soft-delete`, {
      reason: 'QA-AUTOTEST dọn verify RFT Trang Ly',
    });
    if (del.status === 409) {
      await new Promise((r) => setTimeout(r, 1200));
      del = await api.json('POST', `/api/app/petition/${p.id}/soft-delete`, {
        reason: 'QA-AUTOTEST dọn verify RFT Trang Ly',
      });
    }
    const again = await api.json('GET', `/api/app/petition/${p.id}`);
    const gone = again.status === 404 || again.data?.isDeleted === true;
    if (!((del.status === 204 || del.status === 200) && gone)) failed.push(p.petitionId || p.id);
  }
  return { created: created.map((p) => p.petitionId || p.id), deleted: created.length - failed.length, failed };
}

async function importFile(page, api, { ado, caseId, filePath, doSave = false, judge }) {
  await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(500);
  const before = await listMarked(api);
  const beforeIds = new Set(before.keys());
  const input = page.locator('input[type="file"]').first();
  if (!(await input.count())) {
    return { ado, caseId, verdict: 'BLOCKED', note: 'không thấy ô chọn file' };
  }
  await input.setInputFiles(filePath);
  await page.getByRole('button', { name: 'Kiểm tra xem trước' }).click({ timeout: 20000 }).catch(() => {});
  await Promise.race([
    page.waitForURL(/handler=Preview|Error|httpStatusCode=400/i, { timeout: 60000 }),
    page.locator('.alert, .swal2-popup, .validation-summary-errors').first().waitFor({ state: 'visible', timeout: 60000 }),
  ]).catch(() => {});
  await page.waitForTimeout(1000);
  const shot1 = `${caseId}-xem-truoc.png`;
  await page.screenshot({ path: path.join(OUT, shot1), fullPage: true });
  let body = (await page.locator('body').innerText().catch(() => '')).replace(/\s+\n/g, '\n').trim();
  const url = page.url();
  const preview = (body.match(/Tổng\s+\d+\s+dòng[^\n]{0,100}/) || [''])[0];
  const alerts = body
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => /Thiếu |Không |không |lỗi|Lỗi|Vượt|File contains|database operation|400|Một lỗi/i.test(s))
    .slice(0, 15);

  let saveText = '';
  let savedDialog = '';
  if (doSave) {
    const save = page.getByRole('button', { name: 'Lưu vào hệ thống' });
    if (await save.count() && (await save.first().isVisible().catch(() => false)) && (await save.first().isEnabled().catch(() => false))) {
      await save.first().click({ timeout: 15000 });
      const agree = page.locator('.swal2-confirm');
      await agree.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
      if (await agree.count() && (await agree.isVisible().catch(() => false))) {
        savedDialog = await page.locator('.swal2-popup').innerText().catch(() => '');
        await agree.click({ timeout: 10000, force: true });
      }
      await page.waitForTimeout(4000);
      const deadline = Date.now() + 120000;
      while (Date.now() < deadline) {
        body = (await page.locator('body').innerText().catch(() => '')).replace(/\s+\n/g, '\n').trim();
        if (/Đã lưu \d+ hồ sơ|Không thể|Vượt quá|lỗi khi lưu|database operation|affected 0 row/i.test(body)) break;
        await page.waitForTimeout(1500);
      }
      saveText = (body.match(/Đã lưu[^\n]*/) || body.match(/The database[^\n]*/) || [''])[0];
      await page.screenshot({ path: path.join(OUT, `${caseId}-luu.png`), fullPage: true });
    } else {
      saveText = 'không bấm được Lưu';
    }
  }

  const cleanup = await cleanupNew(api, beforeIds, caseId);
  const obs = { ado, caseId, url, preview, alerts, saveText, savedDialog, bodyHead: body.slice(0, 2000), shot: shot1, cleanup };
  const verdict = judge(obs);
  return { ...obs, ...verdict };
}

function hasEnglishTech(s) {
  return /File contains corrupted data|database operation was expected|affected 0 row|Entity Framework|Optimistic concurrency/i.test(
    String(s || ''),
  );
}

function hasViOversized(s) {
  return /dung lượng|quá lớn|vượt.*MB|giới hạn.*dung lượng|file quá/i.test(String(s || ''));
}

const pass = adminPass();
if (!pass) {
  console.error('BLOCKED: không đọc mật khẩu admin');
  process.exit(1);
}
if (!String(CLIENT_BASE).includes('ubmattran-caobang.ddns.net')) {
  console.error(`API trỏ ${CLIENT_BASE}, không phải UAT`);
  process.exit(1);
}

const report = {
  query: '1a7f1167-e315-491d-ad01-f40904839f03',
  assignee: 'Trang Ly',
  base: BASE,
  started: new Date().toISOString(),
  results: [],
};

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 1000 }, ignoreHTTPSErrors: true });
const page = await ctx.newPage();
const api = new Client('admin');

try {
  report.login = await login(page, 'admin', pass);
  if (!report.login) throw new Error('login admin fail');
  const apiLogin = await api.login('admin', pass);
  report.apiLogin = apiLogin.ok;
  if (!apiLogin.ok) throw new Error('api login fail');

  // --- #9200 TC_IMP_702 ---
  {
    const file = writeCase('TC_IMP_702', {
      S: 'Đã giải quyết tại xã/phường',
      J: '',
      N: 'HĐND xã đã xem xét và đề nghị UBND cấp GCN.',
      O: 'QĐ số 12/2026',
      P: '2026-05-10',
      Q: 'Có',
      L: 'QA-AUTOTEST TC_IMP_702 verify RFT',
    });
    const r = await importFile(page, api, {
      ado: 9200,
      caseId: 'TC_IMP_702',
      filePath: file,
      doSave: true,
      judge: (o) => {
        const miss = /Thiếu đơn vị xử lý chính/i.test(o.preview + o.alerts.join(' '));
        const saved = /Đã lưu\s+[1-9]/i.test(o.saveText) || (o.cleanup.created || []).length > 0;
        if (saved && !miss) return { verdict: 'FIXED', note: 'Đã giải quyết tại xã/phường tạo được hồ sơ khi trống đơn vị XL chính' };
        if (miss) return { verdict: 'STILL_FAIL', note: 'Vẫn báo Thiếu đơn vị xử lý chính' };
        return { verdict: 'PARTIAL', note: `preview=${o.preview}; save=${o.saveText}` };
      },
    });
    report.results.push(r);
    console.log('#9200', r.verdict, r.note);
  }

  // --- #9201 TC_IMP_557 ---
  {
    const file = writeCase('TC_IMP_557', {
      S: 'Đã giao sở/ngành',
      J: 'Ủy ban MTTQ Việt Nam Xã Nguyên Bình',
      L: 'QA-AUTOTEST TC_IMP_557 verify RFT',
    });
    const r = await importFile(page, api, {
      ado: 9201,
      caseId: 'TC_IMP_557',
      filePath: file,
      doSave: false,
      judge: (o) => {
        const generic = /Một lỗi đã xảy ra|Chi tiết lỗi không được gửi/i.test(o.bodyHead);
        const specific = /Không tìm thấy|không hợp lệ|không được|đơn vị/i.test(o.alerts.join(' ') + o.preview);
        if (generic) return { verdict: 'STILL_FAIL', note: 'Vẫn hộp thoại lỗi chung không chi tiết' };
        if (specific || /hợp lệ\s+[1-9]/i.test(o.preview)) return { verdict: 'FIXED', note: 'Không còn lỗi chung; có phản hồi rõ trên màn xem trước' };
        return { verdict: 'PARTIAL', note: o.alerts.slice(0, 3).join(' | ') || o.preview };
      },
    });
    report.results.push(r);
    console.log('#9201', r.verdict, r.note);
  }

  // --- #9202 TC_IMP_090 ~1MB padded ---
  {
    const dest = path.join(OUT, 'files', 'TC_IMP_090.xlsx');
    writePadded(dest, 1 * 1024 * 1024);
    const r = await importFile(page, api, {
      ado: 9202,
      caseId: 'TC_IMP_090',
      filePath: dest,
      doSave: false,
      judge: (o) => {
        if (hasEnglishTech(o.bodyHead + o.alerts.join(' '))) return { verdict: 'STILL_FAIL', note: 'Vẫn thông báo tiếng Anh kỹ thuật' };
        if (/tiếng Việt|không đọc được|không đúng định dạng|file không hợp lệ|định dạng/i.test(o.bodyHead) || (!hasEnglishTech(o.bodyHead) && /Không|từ chối|lỗi/i.test(o.bodyHead))) {
          return { verdict: 'FIXED', note: 'Không còn câu File contains corrupted data.' };
        }
        return { verdict: 'PARTIAL', note: o.alerts.slice(0, 3).join(' | ') || o.url };
      },
    });
    report.results.push(r);
    console.log('#9202', r.verdict, r.note);
  }

  // --- #9206 TC_IMP_677 ---
  {
    const file = writeCase('TC_IMP_677', {
      S: 'Đã giao sở/ngành',
      J: 'Sở Tài chính Cao Bằng',
      L: 'QA-AUTOTEST TC_IMP_677 verify RFT',
    });
    const r = await importFile(page, api, {
      ado: 9206,
      caseId: 'TC_IMP_677',
      filePath: file,
      doSave: false,
      judge: (o) => {
        const text = o.alerts.join(' ') + o.bodyHead;
        const clear = /Sở Tài chính Cao Bằng/i.test(text) && /Không tìm thấy|không khớp|không tồn tại/i.test(text);
        const vague = /Thiếu đơn vị xử lý chính/i.test(text) && !/Sở Tài chính/i.test(text);
        if (clear) return { verdict: 'FIXED', note: 'Thông báo nêu rõ tên đơn vị không khớp' };
        if (vague || /Không tìm thấy đơn vị xử lý chính/i.test(text)) return { verdict: 'STILL_FAIL', note: 'Vẫn từ chối chung, chưa nêu rõ tên đơn vị trong thông báo' };
        return { verdict: 'PARTIAL', note: o.alerts.slice(0, 4).join(' | ') };
      },
    });
    report.results.push(r);
    console.log('#9206', r.verdict, r.note);
  }

  // --- #9212 TC_IMP_669 ---
  {
    const file = writeCase('TC_IMP_669', {
      S: 'NEW',
      L: 'QA-AUTOTEST TC_IMP_669 verify RFT',
    });
    const r = await importFile(page, api, {
      ado: 9212,
      caseId: 'TC_IMP_669',
      filePath: file,
      doSave: true,
      judge: (o) => {
        const eng = hasEnglishTech(o.bodyHead + o.saveText + o.savedDialog);
        const rejectedPreview = /hợp lệ\s+0|lỗi\s+[1-9]/i.test(o.preview) || /không hợp lệ|tình trạng/i.test(o.alerts.join(' '));
        const saved = /Đã lưu\s+[1-9]/i.test(o.saveText) || (o.cleanup.created || []).length > 0;
        if (eng) return { verdict: 'STILL_FAIL', note: 'Vẫn lỗi tiếng Anh khi lưu NEW' };
        if (rejectedPreview && !eng) return { verdict: 'FIXED', note: 'NEW bị từ chối ở xem trước bằng tiếng Việt' };
        if (saved && !eng) return { verdict: 'FIXED', note: 'NEW được nhận và lưu được, không lỗi tiếng Anh' };
        return { verdict: 'PARTIAL', note: `preview=${o.preview}; save=${o.saveText}` };
      },
    });
    report.results.push(r);
    console.log('#9212', r.verdict, r.note);
  }

  // --- #9215 TC_IMP_345 ---
  {
    const file = writeCase('TC_IMP_345', {
      S: 'Đã giải quyết tại xã/phường',
      J: 'Ủy ban MTTQ Việt Nam Phường Thục Phán',
      I: '2026-05-10',
      N: 'HĐND xã đã xem xét.',
      O: 'QĐ số 12/2026',
      P: '2026-04-10',
      Q: 'Có',
      L: 'QA-AUTOTEST TC_IMP_345 verify RFT',
    });
    const r = await importFile(page, api, {
      ado: 9215,
      caseId: 'TC_IMP_345',
      filePath: file,
      doSave: true,
      judge: (o) => {
        const dateReject = /ngày nộp|sớm hơn|nhỏ hơn|không hợp lệ.*ngày|ngày.*không hợp lệ/i.test(
          o.alerts.join(' ') + o.preview + o.bodyHead,
        );
        const saved = /Đã lưu\s+[1-9]/i.test(o.saveText) || (o.cleanup.created || []).length > 0;
        if (dateReject && !saved) return { verdict: 'FIXED', note: 'Từ chối vì ngày nộp kết quả < ngày tiếp nhận' };
        if (saved) return { verdict: 'STILL_FAIL', note: 'Vẫn lưu được khi ngày nộp sớm hơn ngày tiếp nhận' };
        return { verdict: 'PARTIAL', note: `preview=${o.preview}; save=${o.saveText}` };
      },
    });
    report.results.push(r);
    console.log('#9215', r.verdict, r.note);
  }

  if (!SKIP_HEAVY) {
    // --- #9213 TC_IMP_799 10000 rows ---
    {
      console.log('Generating 10000-row file...');
      const dest = path.join(OUT, 'files', 'TC_IMP_799.xlsx');
      writeNRows(dest, 10000);
      const r = await importFile(page, api, {
        ado: 9213,
        caseId: 'TC_IMP_799',
        filePath: dest,
        doSave: false,
        judge: (o) => {
          const vi = /Vượt quá số dòng cho phép/i.test(o.bodyHead + o.alerts.join(' '));
          const eng = hasEnglishTech(o.bodyHead);
          if (vi && !eng) return { verdict: 'FIXED', note: 'Từ chối 10000 dòng bằng tiếng Việt theo giới hạn 1000' };
          if (eng) return { verdict: 'STILL_FAIL', note: 'Còn thông báo tiếng Anh' };
          if (/hợp lệ\s+10000/i.test(o.preview)) return { verdict: 'STILL_FAIL', note: 'Nhận 10000 dòng (không chặn giới hạn)' };
          return { verdict: 'PARTIAL', note: o.alerts.slice(0, 3).join(' | ') || o.preview };
        },
      });
      report.results.push(r);
      console.log('#9213', r.verdict, r.note);
      try { fs.unlinkSync(dest); } catch {}
    }

    // --- #9204 TC_IMP_794 1000 rows ---
    {
      const src = path.join(DATA, 'HoSo_Import_1000rows.xlsx');
      const r = await importFile(page, api, {
        ado: 9204,
        caseId: 'TC_IMP_794',
        filePath: src,
        doSave: true,
        judge: (o) => {
          const eng = hasEnglishTech(o.bodyHead + o.saveText + o.savedDialog);
          const saved = /Đã lưu\s+\d+/i.test(o.saveText) || (o.cleanup.created || []).length > 0;
          if (saved && !eng) return { verdict: 'FIXED', note: `Lưu được: ${o.saveText || o.cleanup.created.length + ' hồ sơ'}` };
          if (eng) return { verdict: 'STILL_FAIL', note: 'Vẫn lỗi xung đột dữ liệu tiếng Anh khi lưu 1000 dòng' };
          return { verdict: 'PARTIAL', note: `preview=${o.preview}; save=${o.saveText}` };
        },
      });
      report.results.push(r);
      console.log('#9204', r.verdict, r.note);
    }

    // --- #9210 TC_IMP_793 999 rows ---
    {
      const src = path.join(DATA, 'HoSo_Import_999rows.xlsx');
      const r = await importFile(page, api, {
        ado: 9210,
        caseId: 'TC_IMP_793',
        filePath: src,
        doSave: true,
        judge: (o) => {
          const eng = hasEnglishTech(o.bodyHead + o.saveText + o.savedDialog);
          const saved = /Đã lưu\s+\d+/i.test(o.saveText) || (o.cleanup.created || []).length > 0;
          if (saved && !eng) return { verdict: 'FIXED', note: `Lưu được: ${o.saveText || o.cleanup.created.length + ' hồ sơ'}` };
          if (eng) return { verdict: 'STILL_FAIL', note: 'Vẫn lỗi tiếng Anh khi lưu 999 dòng' };
          return { verdict: 'PARTIAL', note: `preview=${o.preview}; save=${o.saveText}` };
        },
      });
      report.results.push(r);
      console.log('#9210', r.verdict, r.note);
    }

    // --- #9199 TC_IMP_094 200MB+1 ---
    {
      console.log('Padding 200MB+1 file (may take a minute)...');
      const dest = path.join(OUT, 'files', 'TC_IMP_094.xlsx');
      writePadded(dest, 209715201);
      const r = await importFile(page, api, {
        ado: 9199,
        caseId: 'TC_IMP_094',
        filePath: dest,
        doSave: false,
        judge: (o) => {
          const is400 = /httpStatusCode=400|\/Error|Không thể hoàn tất yêu cầu lúc này/i.test(o.url + o.bodyHead);
          const clear = hasViOversized(o.bodyHead + o.alerts.join(' ')) && !is400;
          if (clear) return { verdict: 'FIXED', note: 'Thông báo rõ vượt dung lượng, không sang trang 400' };
          if (is400) return { verdict: 'STILL_FAIL', note: 'Vẫn trang/thông báo 400 chung' };
          return { verdict: 'PARTIAL', note: o.alerts.slice(0, 3).join(' | ') || o.url };
        },
      });
      report.results.push(r);
      console.log('#9199', r.verdict, r.note);
      try { fs.unlinkSync(dest); } catch {}
    }
  } else {
    for (const ado of [9213, 9204, 9210, 9199]) {
      report.results.push({ ado, caseId: 'SKIP_HEAVY', verdict: 'SKIPPED', note: 'SKIP_HEAVY=1' });
    }
  }

  // --- #9191 search tin tức trang chủ ---
  {
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(800);
    const search = page.locator('input[type="search"], input[placeholder*="Tìm" i], input[name*="search" i], input[name*="keyword" i]').first();
    let note = '';
    let verdict = 'BLOCKED';
    if (await search.count()) {
      await search.fill('tin');
      await search.press('Enter').catch(() => {});
      await page.waitForTimeout(1500);
      const body = await page.locator('body').innerText();
      const empty = /không có dữ liệu|không tìm thấy|0 kết quả/i.test(body);
      const hasResults = /tin tức|bài viết|\d+\s*kết quả/i.test(body) && !empty;
      if (hasResults) {
        verdict = 'FIXED';
        note = 'Tìm gần đúng «tin» có kết quả';
      } else if (empty) {
        verdict = 'STILL_FAIL';
        note = 'Tìm «tin» vẫn không có dữ liệu';
      } else {
        verdict = 'PARTIAL';
        note = 'Không chắc kết quả search';
      }
    } else {
      // try news page
      await page.goto(`${BASE}/tin-tuc`, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {});
      const s2 = page.locator('input[type="search"], input[placeholder*="Tìm" i], input[name*="keyword" i]').first();
      if (await s2.count()) {
        await s2.fill('tin');
        await s2.press('Enter').catch(() => {});
        await page.waitForTimeout(1500);
        const body = await page.locator('body').innerText();
        if (/không có dữ liệu|không tìm thấy/i.test(body)) {
          verdict = 'STILL_FAIL';
          note = '/tin-tuc tìm «tin» không có dữ liệu';
        } else {
          verdict = 'PARTIAL';
          note = 'Có ô tìm trên /tin-tuc, cần xác nhận thủ công fuzzy';
        }
      } else {
        note = 'Không thấy ô tìm kiếm tin tức trên trang chủ/tin-tuc';
      }
    }
    await page.screenshot({ path: path.join(OUT, 'ADO-9191-search.png'), fullPage: true });
    report.results.push({ ado: 9191, caseId: 'UI-NEWS-SEARCH', verdict, note, shot: 'ADO-9191-search.png' });
    console.log('#9191', verdict, note);
  }

  // --- #9167 search giao đơn vị phối hợp ---
  {
    // Open a petition detail that has coordinate-unit UI if possible via list
    await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1000);
    const firstLink = page.locator('a[href*="/admin/Petitions/Detail"], a[href*="Petitions/Detail"]').first();
    let verdict = 'BLOCKED';
    let note = 'Không mở được chi tiết hồ sơ / popup giao ĐVPH';
    if (await firstLink.count()) {
      await firstLink.click({ timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const btn = page.getByRole('button', { name: /Giao đơn vị phối hợp|phối hợp/i }).first();
      const link = page.getByRole('link', { name: /Giao đơn vị phối hợp|phối hợp/i }).first();
      if ((await btn.count()) || (await link.count())) {
        if (await btn.count()) await btn.click().catch(() => {});
        else await link.click().catch(() => {});
        await page.waitForTimeout(1000);
      }
      const searchBox = page.locator('.modal input, .swal2-popup input, [role="dialog"] input, input[placeholder*="Tìm" i]').last();
      if (await searchBox.count()) {
        await searchBox.fill('zzzz_khong_ton_tai_xyz');
        await page.waitForTimeout(1200);
        const dialogText = await page.locator('.modal, .swal2-popup, [role="dialog"], body').last().innerText().catch(() => '');
        const showsWrong = /Ủy ban|Sở |Ban |MTTQ/i.test(dialogText) && !/không có|không tìm|0 đơn vị|trống/i.test(dialogText);
        const emptyOk = /không có|không tìm|0 kết quả|không có dữ liệu/i.test(dialogText);
        if (emptyOk) {
          verdict = 'FIXED';
          note = 'Từ khóa không tồn tại → không có dữ liệu / empty';
        } else if (showsWrong) {
          verdict = 'STILL_FAIL';
          note = 'Vẫn hiển thị danh sách đơn vị khi keyword không tồn tại';
        } else {
          verdict = 'PARTIAL';
          note = 'Đã nhập keyword; cần xác nhận UI thủ công';
        }
      } else {
        note = 'Không thấy ô tìm trong popup giao ĐVPH (có thể hồ sơ không ở bước giao)';
      }
    }
    await page.screenshot({ path: path.join(OUT, 'ADO-9167-search.png'), fullPage: true });
    report.results.push({ ado: 9167, caseId: 'UI-COORD-SEARCH', verdict, note, shot: 'ADO-9167-search.png' });
    console.log('#9167', verdict, note);
  }

  // --- #9208 chuyển xử lý hồ sơ đã xóa ---
  {
    const create = await api.json('POST', '/api/app/petition', {
      title: 'QA-AUTOTEST VERIFY-9208 chuyển xóa',
      content: 'QA-AUTOTEST VERIFY-9208 nội dung kiểm thử RFT',
      senderDisplayName: 'QA-AUTOTEST VERIFY-9208',
    }).catch(() => null);
    // Fallback: create via list — many envs need CreateManual form. Use soft-delete of existing then transfer attempt.
    let verdict = 'BLOCKED';
    let note = '';
    // Find a petition we can open, soft-delete via API while page open, then try transfer
    const list = await api.json('GET', '/api/app/petition?' + new URLSearchParams({
      Filter: 'QA-AUTOTEST',
      MaxResultCount: '5',
      Sorting: 'CreationTime DESC',
    }));
    const item = (list.data?.items || [])[0];
    if (!item) {
      note = 'Không có hồ sơ QA-AUTOTEST để đo chuyển xử lý sau xóa';
    } else {
      const detailUrl = `${BASE}/admin/Petitions/Detail/${item.id}`;
      await page.goto(detailUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(1000);
      await api.json('POST', `/api/app/petition/${item.id}/soft-delete`, { reason: 'QA-AUTOTEST VERIFY-9208' });
      await page.waitForTimeout(500);
      const transferBtn = page.getByRole('button', { name: /Chuyển xử lý chính/i }).first();
      if (!(await transferBtn.count())) {
        verdict = 'BLOCKED';
        note = `Hồ sơ ${item.petitionId || item.id} không có nút Chuyển xử lý chính (sai bước/quyền)`;
      } else {
        await transferBtn.click().catch(() => {});
        await page.waitForTimeout(800);
        const confirm = page.locator('.swal2-confirm, button:has-text("Đồng ý"), button:has-text("Xác nhận")').first();
        if (await confirm.count()) await confirm.click().catch(() => {});
        await page.waitForTimeout(1500);
        const text = await page.locator('body').innerText();
        const tech = /Petition|thực thể|entity|GUID|[0-9a-f]{8}-[0-9a-f]{4}/i.test(text);
        const biz = /đã bị xóa|không tồn tại|không tìm thấy hồ sơ/i.test(text) && !/Petition/i.test(text);
        if (biz && !tech) {
          verdict = 'FIXED';
          note = 'Báo nghiệp vụ hồ sơ đã xóa, không lộ Petition/GUID';
        } else if (tech) {
          verdict = 'STILL_FAIL';
          note = 'Vẫn thông báo kỹ thuật Petition/id';
        } else {
          verdict = 'PARTIAL';
          note = text.slice(0, 240);
        }
      }
    }
    await page.screenshot({ path: path.join(OUT, 'ADO-9208-transfer-deleted.png'), fullPage: true });
    report.results.push({ ado: 9208, caseId: 'TRANSFER-DELETED', verdict, note, shot: 'ADO-9208-transfer-deleted.png', createStatus: create?.status });
    console.log('#9208', verdict, note);
  }

  // --- #9203 hoàn thành phối hợp 25% — đánh dấu cần runner INT riêng nếu không đủ setup ---
  report.results.push({
    ado: 9203,
    caseId: 'INT04_0000035',
    verdict: 'BLOCKED',
    note: 'Cần runner int-02/chay-hoan-thanh-phoi-hop (tạo HS + giao Ban dân chủ + hoàn thành 25%). Chưa chạy trong lượt verify nhanh này.',
  });
  console.log('#9203 BLOCKED — cần runner hoàn thành phối hợp');
} catch (e) {
  report.error = String(e.stack || e);
  await page.screenshot({ path: path.join(OUT, 'gate-error.png'), fullPage: true }).catch(() => {});
  console.error(report.error);
} finally {
  report.finished = new Date().toISOString();
  await browser.close();
}

fs.writeFileSync(path.join(OUT, 'VERIFY-REPORT.json'), JSON.stringify(report, null, 2));
const lines = [
  '# Verify RFT — bugs assign Trang Ly',
  '',
  `- Query: ${report.query}`,
  `- UAT: ${BASE}`,
  `- Thời điểm: ${report.started} → ${report.finished}`,
  '',
  '| ADO | Case | Verdict | Ghi chú |',
  '|---|---|---|---|',
];
for (const r of report.results) {
  lines.push(`| #${r.ado} | ${r.caseId || ''} | **${r.verdict}** | ${(r.note || '').replace(/\|/g, '/')} |`);
}
if (report.error) lines.push('', `Lỗi: ${report.error}`);
const summary = report.results.reduce((a, r) => {
  a[r.verdict] = (a[r.verdict] || 0) + 1;
  return a;
}, {});
lines.push('', '## Tổng', '', JSON.stringify(summary));
fs.writeFileSync(path.join(OUT, 'VERIFY-REPORT.md'), lines.join('\n'));
console.log('SUMMARY', summary);
console.log('Wrote', path.join(OUT, 'VERIFY-REPORT.md'));
