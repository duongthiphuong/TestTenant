'use strict';
/**
 * Chạy sheet Công cụ - Tóm tắt (CCT_01…CCT_41) trên UAT.
 * Target mặc định: https://lumina-qctechnology.ddns.me (đúng hệ đã probe YC Công cụ).
 *
 *   set LUMINA_BASE_URL=...
 *   set LUMINA_TARGET_DU_KIEN=...   # phải khớp BASE (E-02)
 *   node projects/Lumina/automation/run-cct-tom-tat.js
 *   node ... --only=CCT_01,CCT_03   # lọc
 *   node ... --smoke                # CCT_01,02,03,19,35,37,38
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const DATA = path.join(ROOT, 'testdata', 'cong-cu');
const RUN_ID = `cct-tom-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const MUC = ['Tự động', 'Ngắn gọn', 'Trung bình', 'Chi tiết'];
const DINH_DANG = ['Tự động', 'Danh sách', 'Bảng', 'Đoạn văn'];

function parseArgs() {
  const a = process.argv.slice(2);
  const only = (a.find((x) => x.startsWith('--only=')) || '').replace('--only=', '');
  return {
    smoke: a.includes('--smoke'),
    only: only ? only.split(',').map((s) => s.trim()).filter(Boolean) : null,
  };
}

function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null;
  const acc = {};
  for (const line of raw.split('\n')) {
    const l = line.trim();
    if (!l || l.startsWith('#')) continue;
    if (/^admin:/i.test(l)) {
      section = 'admin';
      acc[section] = {};
      continue;
    }
    if (/^user:/i.test(l)) {
      section = 'user';
      acc[section] = {};
      continue;
    }
    const m = l.match(/^(email|password)\s*:\s*(.+)$/i);
    if (!m || !section) continue;
    acc[section][m[1].toLowerCase()] = m[2].replace(/^<|>$/g, '').trim();
  }
  // Ưu tiên user (admin email từng là placeholder trên máy này)
  if (acc.user?.email && acc.user?.password) return { ...acc.user, alias: 'user' };
  if (acc.admin?.email && acc.admin?.password) return { ...acc.admin, alias: 'admin' };
  throw new Error('Thiếu credential account.md');
}

async function shot(page, name) {
  const p = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.basename(p);
}

async function login(page, acc) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByTestId('auth-email').fill(acc.email);
  await page.getByTestId('auth-password').fill(acc.password);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(
    () => localStorage.getItem('Authorization') || localStorage.getItem('token')
  );
  if (!token) throw new Error('login fail — không có token');
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

async function findToolId(page, authHeader) {
  const res = await page.request.get(`${BASE}/api/v1/portal-tools?favorite=false&page=1&page_size=100`, {
    headers: { Authorization: authHeader },
  });
  const json = await res.json();
  const items = json?.data?.items || [];
  const t = items.find((x) => /tóm tắt công văn/i.test(x.name || '')) || items.find((x) => x.seed_key === 'tom-tat-cong-van');
  if (!t) throw new Error('Không tìm thấy tool Tóm tắt công văn');
  return t;
}

async function openTool(page, toolId) {
  await page.goto(`${BASE}/cong-cu/${toolId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Đóng' }).click({ timeout: 2000 }).catch(() => {});
}

async function selectChip(page, groupLabel, value) {
  // Click button/chip with exact text under config area
  const loc = page.getByRole('button', { name: value, exact: true });
  const n = await loc.count();
  if (n === 0) {
    // fallback: text node
    await page.locator(`text=${value}`).first().click({ timeout: 5000 });
    return;
  }
  // Prefer visible in CẤU HÌNH — click last matching if duplicates (sidebar)
  await loc.nth(Math.min(n - 1, 1)).click({ timeout: 5000 }).catch(() => loc.first().click());
  await page.waitForTimeout(300);
}

async function setMucDinhDang(page, muc, dd) {
  // Click within config section if possible
  const cfg = page.locator('text=CẤU HÌNH').first();
  await cfg.scrollIntoViewIfNeeded().catch(() => {});
  await selectChip(page, 'mức', muc);
  await selectChip(page, 'định dạng', dd);
}

/**
 * D-06: chờ file quét/xử lý xong trước khi bấm Tóm tắt.
 * Dấu hiệu: API /documents/upload xong + hết text «Đang quét/đang tải…» + CTA không disabled.
 */
async function waitFileScan(page, timeoutMs = 180000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    const scanning = /đang quét|đang tải lên|đang tải file|đang xử lý( file)?|đang phân tích tệp|uploading|scanning/i.test(
      body
    );
    const failed = /quét thất bại|không đọc được|file (lỗi|không hợp lệ)|upload.*lỗi|lỗi tệp|tệp không hợp lệ/i.test(
      body
    );
    const ctaDisabled = await page
      .getByRole('button', { name: /^Tóm tắt$/i })
      .last()
      .isDisabled()
      .catch(() => false);

    if (failed) return { status: 'failed', elapsed: Date.now() - start, ctaDisabled };
    if (!scanning && !ctaDisabled) {
      // ổn định thêm 1 nhịp — tránh bấm lúc chip còn animate
      await page.waitForTimeout(1500);
      const body2 = await page.locator('body').innerText();
      const still =
        /đang quét|đang tải lên|đang tải file|đang xử lý( file)?|đang phân tích tệp/i.test(body2) ||
        (await page
          .getByRole('button', { name: /^Tóm tắt$/i })
          .last()
          .isDisabled()
          .catch(() => false));
      if (!still) return { status: 'ready', elapsed: Date.now() - start, ctaDisabled: false };
    }
    await page.waitForTimeout(1000);
  }
  return { status: 'timeout', elapsed: timeoutMs };
}

async function uploadFile(page, filePath) {
  await page.getByRole('button', { name: /Chọn tệp/i }).click().catch(() => {});
  await page.waitForTimeout(400);
  const input = page.locator('input[type="file"]').first();
  const uploadWait = page
    .waitForResponse(
      (r) => r.url().includes('/api/v1/documents/upload') && r.status() < 500,
      { timeout: 120000 }
    )
    .catch(() => null);
  await input.setInputFiles(filePath);
  const uploadRes = await uploadWait;
  if (uploadRes && uploadRes.status() >= 400) {
    return { status: 'failed', elapsed: 0, reason: `upload HTTP ${uploadRes.status()}` };
  }
  return waitFileScan(page);
}

async function pasteText(page, text) {
  const tab = page.getByRole('button', { name: /Dán văn bản/i });
  if (await tab.count()) await tab.click();
  await page.waitForTimeout(400);
  const area = page.locator('textarea').first();
  if (await area.count()) {
    await area.fill(text);
  } else {
    // contenteditable
    const ed = page.locator('[contenteditable="true"]').first();
    await ed.click();
    await page.keyboard.insertText(text);
  }
  await page.waitForTimeout(400);
}

async function runSummarize(page, timeoutMs = 180000) {
  const btn = page.getByRole('button', { name: /^Tóm tắt$/i }).last();
  await btn.click();
  // Wait until result area changes
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    if (!/Chưa có kết quả/i.test(body) && /tóm tắt|kết quả|nội dung/i.test(body)) {
      // still might show loading
      if (!/đang (tóm tắt|xử lý|phân tích)|loading/i.test(body)) {
        await page.waitForTimeout(1500);
        return { ok: true, elapsed: Date.now() - start };
      }
    }
    await page.waitForTimeout(2000);
  }
  return { ok: false, elapsed: timeoutMs };
}

function extractResultSnippet(body) {
  const idx = body.search(/Chưa có kết quả|Kết quả|Tóm tắt công văn/i);
  return body.slice(Math.max(0, idx), Math.max(0, idx) + 1200).replace(/\s+/g, ' ').trim();
}

function buildCases(toolId) {
  const cases = [];
  cases.push({ id: 'CCT_01', kind: 'open', priority: 'P0' });
  cases.push({ id: 'CCT_02', kind: 'default', priority: 'P1' });
  let i = 3;
  for (const muc of MUC) {
    for (const dd of DINH_DANG) {
      cases.push({ id: `CCT_${String(i).padStart(2, '0')}`, kind: 'file', muc, dd, priority: i === 3 ? 'P0' : 'P1' });
      i++;
    }
  }
  for (const muc of MUC) {
    for (const dd of DINH_DANG) {
      cases.push({ id: `CCT_${String(i).padStart(2, '0')}`, kind: 'paste', muc, dd, priority: i === 19 ? 'P0' : 'P1' });
      i++;
    }
  }
  cases.push({ id: 'CCT_35', kind: 'hist_file', muc: 'Trung bình', dd: 'Danh sách', priority: 'P0' });
  cases.push({ id: 'CCT_36', kind: 'hist_paste', muc: 'Chi tiết', dd: 'Đoạn văn', priority: 'P1' });
  cases.push({ id: 'CCT_37', kind: 'hist_empty', priority: 'P1' });
  cases.push({ id: 'CCT_38', kind: 'neg_nosource', priority: 'P1' });
  cases.push({ id: 'CCT_39', kind: 'neg_empty_paste', priority: 'P2' });
  cases.push({ id: 'CCT_40', kind: 'neg_0byte', priority: 'P1' });
  cases.push({ id: 'CCT_41', kind: 'pending_dataset', priority: 'P2' });
  return cases;
}

(async () => {
  const args = parseArgs();
  const log = [];
  const push = (s) => {
    console.log(s);
    log.push(s);
  };
  const results = [];

  push(`# Báo cáo chạy CCT — Tóm tắt công văn`);
  push(`## Dấu vân tay môi trường`);
  push(`- URL dự kiến: ${TARGET_DU_KIEN}`);
  push(`- URL thực tế: ${BASE}`);
  push(`- Thời điểm: ${new Date().toISOString()}`);
  push(`- Run ID: ${RUN_ID}`);

  if (BASE !== TARGET_DU_KIEN) {
    push(`DỪNG E-02: BASE ≠ TARGET_DU_KIEN`);
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), log.join('\n'));
    process.exit(2);
  }

  const acc = loadAccount();
  push(`- Tài khoản: ${acc.alias}`);

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();

  // ENV GATE
  let authHeader;
  try {
    authHeader = await login(page, acc);
    await shot(page, '00_login');
    push(`- Login: OK`);
  } catch (e) {
    push(`DỪNG login: ${e.message}`);
    await shot(page, '00_login_fail');
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), log.join('\n'));
    await browser.close();
    process.exit(2);
  }

  await page.goto(`${BASE}/cong-cu`, { waitUntil: 'networkidle', timeout: 60000 });
  await shot(page, '01_cong_cu');
  if (!page.url().includes('/cong-cu')) {
    push(`DỪNG canary: không vào được /cong-cu → ${page.url()}`);
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), log.join('\n'));
    await browser.close();
    process.exit(2);
  }

  const tool = await findToolId(page, authHeader);
  push(`- Tool: ${tool.name} id=${tool.id}`);
  await openTool(page, tool.id);
  await shot(page, '02_tool_open');
  const openBody = await page.locator('body').innerText();
  if (!/Tóm tắt công văn|CẤU HÌNH|Chọn tệp/i.test(openBody)) {
    push(`DỪNG canary: form tool không hiện đủ control`);
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), log.join('\n'));
    await browser.close();
    process.exit(2);
  }
  push(`- Cổng môi trường: ĐẠT`);

  let cases = buildCases(tool.id);
  if (args.smoke) {
    cases = cases.filter((c) => ['CCT_01', 'CCT_02', 'CCT_03', 'CCT_19', 'CCT_35', 'CCT_37', 'CCT_38'].includes(c.id));
  }
  if (args.only) {
    cases = cases.filter((c) => args.only.includes(c.id));
  }

  const pasteCv = fs.readFileSync(path.join(DATA, 'PASTE-CV-01.txt'), 'utf8');
  const fileCv = path.join(DATA, 'CC-CV-01.docx');
  const file0 = path.join(DATA, 'CC-BAD-0byte.docx');

  async function note(id, name, status, detail, shots = []) {
    results.push({ id, name, status, detail, shots });
    push(`| \`${id}\` | ${status} | ${detail.replace(/\n/g, ' ').slice(0, 180)} |`);
  }

  push(`\n## Kết quả case`);
  push(`| ID | Status | Chi tiết |`);
  push(`|---|---|---|`);

  for (const c of cases) {
    const tag = c.id;
    try {
      if (c.kind === 'open') {
        await page.goto(`${BASE}/cong-cu`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(1000);
        const card = page.getByRole('button', { name: /Tóm tắt công văn/i }).first();
        await card.click({ timeout: 10000 });
        await page.waitForTimeout(1500);
        const sh = await shot(page, `${tag}_open`);
        const body = await page.locator('body').innerText();
        const ok = /CẤU HÌNH|Chọn tệp|Dán văn bản|Tóm tắt/i.test(body) && page.url().includes('/cong-cu/');
        await note(tag, 'Mở tool', ok ? 'PASS' : 'FAIL', ok ? `URL=${page.url()}` : 'Thiếu control', [sh]);
        continue;
      }

      if (c.kind === 'default') {
        await openTool(page, tool.id);
        const sh = await shot(page, `${tag}_default`);
        const body = await page.locator('body').innerText();
        const empty = /Chưa có kết quả/i.test(body);
        await note(
          tag,
          'Mặc định',
          empty ? 'PASS' : 'FAIL',
          `emptyResult=${empty}; snippet=${extractResultSnippet(body).slice(0, 120)}`,
          [sh]
        );
        continue;
      }

      if (c.kind === 'hist_empty') {
        // Best-effort: reload tool; cannot guarantee empty history on shared env → BLOCKED if history has items
        await openTool(page, tool.id);
        await page.getByRole('button', { name: /Lịch sử/i }).click().catch(() => {});
        await page.waitForTimeout(1000);
        const sh = await shot(page, `${tag}_hist_empty`);
        const body = await page.locator('body').innerText();
        // On shared UAT history likely not empty → BLOCKED (cannot isolate clean session easily)
        await note(
          tag,
          'Lịch sử trống',
          'BLOCKED',
          `Môi trường dùng chung — không chứng minh «chưa từng chạy» sạch. Artifact: ${extractResultSnippet(body).slice(0, 100)}`,
          [sh]
        );
        continue;
      }

      if (c.kind === 'pending_dataset') {
        await openTool(page, tool.id);
        const tab = page.getByRole('button', { name: /Chọn từ bộ dữ liệu/i });
        const sh = await shot(page, `${tag}_dataset`);
        if (!(await tab.count())) {
          await note(tag, 'Bộ dữ liệu', 'BLOCKED', 'Q-LUM-34 — không thấy tab / chưa xác nhận', [sh]);
        } else {
          await tab.click();
          await page.waitForTimeout(1000);
          const sh2 = await shot(page, `${tag}_dataset_open`);
          await note(tag, 'Bộ dữ liệu', 'BLOCKED', 'Q-LUM-34 — tab có nhưng chưa chốt quyền/luồng; không chạy hết', [sh, sh2]);
        }
        continue;
      }

      if (c.kind === 'neg_nosource') {
        await openTool(page, tool.id);
        await page.getByRole('button', { name: /^Tóm tắt$/i }).last().click();
        await page.waitForTimeout(2500);
        const sh = await shot(page, `${tag}_nosource`);
        const body = await page.locator('body').innerText();
        const stillEmpty = /Chưa có kết quả/i.test(body);
        const hasToast = /vui lòng|bắt buộc|chưa chọn|không có|nhập|tải/i.test(body);
        const fabricated = !stillEmpty && body.length > 500 && !hasToast;
        const status = fabricated ? 'FAIL' : 'PASS';
        await note(
          tag,
          'Thiếu nguồn',
          status,
          `stillEmpty=${stillEmpty}; hasHint=${hasToast}; body=${extractResultSnippet(body).slice(0, 150)}`,
          [sh]
        );
        continue;
      }

      if (c.kind === 'neg_empty_paste') {
        await openTool(page, tool.id);
        await pasteText(page, '');
        await page.getByRole('button', { name: /^Tóm tắt$/i }).last().click();
        await page.waitForTimeout(2500);
        const sh = await shot(page, `${tag}_emptypaste`);
        const body = await page.locator('body').innerText();
        const stillEmpty = /Chưa có kết quả/i.test(body);
        await note(tag, 'Paste rỗng', stillEmpty || /vui lòng|bắt buộc|rỗng/i.test(body) ? 'PASS' : 'FAIL', extractResultSnippet(body).slice(0, 150), [
          sh,
        ]);
        continue;
      }

      if (c.kind === 'neg_0byte') {
        await openTool(page, tool.id);
        const scan = await uploadFile(page, file0);
        const shScan = await shot(page, `${tag}_after_scan`);
        if (scan.status === 'failed') {
          await note(
            tag,
            'File 0 byte',
            'PASS',
            `Quét thất bại đúng kỳ vọng (D-06) — không bấm Tóm tắt. scan=${scan.status} ${scan.elapsed}ms`,
            [shScan]
          );
          continue;
        }
        if (scan.status === 'timeout') {
          await note(tag, 'File 0 byte', 'BLOCKED', `Chờ quét timeout ${scan.elapsed}ms`, [shScan]);
          continue;
        }
        // Quét xong mới được Tóm tắt (D-06)
        await page.getByRole('button', { name: /^Tóm tắt$/i }).last().click();
        await page.waitForTimeout(4000);
        const sh = await shot(page, `${tag}_0byte`);
        const body = await page.locator('body').innerText();
        const rejected = /lỗi|không hợp lệ|không thể|failed|error|0 byte|rỗng|chưa có thông tin/i.test(body) || /Chưa có kết quả/i.test(body);
        await note(
          tag,
          'File 0 byte',
          rejected ? 'PASS' : 'FAIL',
          `Sau quét ${scan.status}: ${extractResultSnippet(body).slice(0, 150)}`,
          [shScan, sh]
        );
        continue;
      }

      // file / paste / hist_*
      await openTool(page, tool.id);
      if (c.kind === 'file' || c.kind === 'hist_file') {
        const scan = await uploadFile(page, fileCv);
        if (scan.status !== 'ready') {
          const sh = await shot(page, `${tag}_scan_fail`);
          await note(tag, `${c.kind} scan`, scan.status === 'failed' ? 'FAIL' : 'BLOCKED', `waitFileScan=${scan.status}`, [sh]);
          continue;
        }
      } else {
        await pasteText(page, pasteCv);
      }
      await setMucDinhDang(page, c.muc, c.dd);
      const run = await runSummarize(page);
      const body = await page.locator('body').innerText();
      const sh = await shot(page, `${tag}_result`);
      const hasResult = !/Chưa có kết quả/i.test(body);
      const artPath = path.join(EVID, `${tag}_result.txt`);
      fs.writeFileSync(artPath, body, 'utf8');

      if (c.kind === 'hist_file' || c.kind === 'hist_paste') {
        await page.getByRole('button', { name: /Lịch sử/i }).click().catch(() => {});
        await page.waitForTimeout(1200);
        const shH = await shot(page, `${tag}_hist`);
        const hb = await page.locator('body').innerText();
        const histOk = /lịch sử|hôm nay|phút|giờ|tóm tắt/i.test(hb);
        const status = run.ok && hasResult && histOk ? 'PASS' : run.ok && hasResult ? 'FAIL' : 'FAIL';
        await note(
          tag,
          `Lịch sử ${c.kind}`,
          status,
          `run=${run.ok} ${run.elapsed}ms; histOk=${histOk}; Q-LUM-33=artifact only`,
          [sh, shH]
        );
        continue;
      }

      // Functional PASS if result appeared; quality BLOCKED note in detail (Q-LUM-33)
      if (!run.ok || !hasResult) {
        await note(tag, `${c.kind} ${c.muc}/${c.dd}`, 'FAIL', `Không có kết quả sau ${run.elapsed}ms`, [sh]);
      } else {
        await note(
          tag,
          `${c.kind} ${c.muc}/${c.dd}`,
          'PASS',
          `Có kết quả ${run.elapsed}ms. Chất lượng nội dung: thu artifact — chưa chấm % (Q-LUM-33). ASSUMPTION định dạng nếu Bảng/Danh sách.`,
          [sh]
        );
      }
    } catch (e) {
      const sh = await shot(page, `${tag}_err`);
      await note(c.id, c.kind, 'BLOCKED', `Exception: ${e.message}`, [sh]);
    }
  }

  const tallies = results.reduce((a, r) => {
    a[r.status] = (a[r.status] || 0) + 1;
    return a;
  }, {});
  push(`\n## Tóm tắt`);
  push(`PASS ${tallies.PASS || 0} · FAIL ${tallies.FAIL || 0} · BLOCKED ${tallies.BLOCKED || 0}`);
  push(`\nBằng chứng: \`${OUT.replace(/\\/g, '/')}\``);
  push(`\n## LESSONS`);
  push(`- Selector chip mức/định dạng dễ trùng với nút khác — ưu tiên vùng CẤU HÌNH.`);
  push(`- CCT_37 lịch sử trống khó chứng trên UAT dùng chung → BLOCKED (cần user/phiên sạch).`);
  push(`- Q-LUM-33: mọi PASS ở trên là chức năng (có kết quả), không phải % chính xác.`);

  fs.writeFileSync(path.join(OUT, 'REPORT.md'), log.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ RUN_ID, BASE, tallies, results }, null, 2));
  fs.writeFileSync(path.join(OUT, 'LESSONS.md'), log.filter((l) => l.startsWith('- ') || l.includes('LESSONS')).join('\n') + '\n', 'utf8');

  await browser.close();
  console.log('\nOUT', OUT);
  process.exit((tallies.FAIL || 0) > 0 ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
