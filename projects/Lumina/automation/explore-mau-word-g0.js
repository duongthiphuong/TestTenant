'use strict';
/**
 * Giai đoạn 0 — Lập danh sách toàn bộ mẫu Word trên UAT
 * Target: https://lumina-qctechnology.ddns.me
 * Chỉ thu thập bằng chứng, không chấm Đạt/Không đạt.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const ROOT = path.join(__dirname, '..');
const RUN_ID = `mau-word-g0-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const ORIG = path.join(OUT, 'mau-goc');
const EVID = path.join(OUT, 'evidence');

fs.mkdirSync(ORIG, { recursive: true });
fs.mkdirSync(EVID, { recursive: true });

function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const email = (raw.match(/Admin:\s*\n\s*Email:\s*(\S+)/i) || [])[1];
  const password = (raw.match(/Admin:\s*\n\s*Email:.*\n\s*Password:\s*(\S+)/i) || [])[1];
  if (!email || !password) throw new Error('Thiếu Admin email/password trong account.md');
  return { email, password, alias: 'admin' };
}

async function shot(page, name) {
  const p = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return p;
}

function safeName(s) {
  return String(s || 'unknown')
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 80);
}

(async () => {
  const acc = loadAccount();
  const log = [];
  const push = (msg) => {
    console.log(msg);
    log.push(msg);
  };

  push(`# Giai đoạn 0 — Danh sách Mẫu Word`);
  push(`- URL dự kiến: ${TARGET_DU_KIEN}`);
  push(`- URL thực tế sẽ ghi sau khi goto`);
  push(`- Tài khoản: ${acc.alias}`);
  push(`- Thời điểm: ${new Date().toISOString()}`);
  push(`- Run ID: ${RUN_ID}`);

  if (BASE !== TARGET_DU_KIEN) {
    push(`DỪNG: BASE (${BASE}) != TARGET_DU_KIEN (${TARGET_DU_KIEN})`);
    process.exit(2);
  }

  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    acceptDownloads: true,
  });
  const page = await context.newPage();

  // Login
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  push(`- URL sau goto login: ${page.url()}`);
  if (!page.url().startsWith(BASE)) {
    push(`DỪNG E-02: URL thực tế không khớp target dự kiến`);
    await browser.close();
    process.exit(2);
  }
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
  await shot(page, '00_after_login');
  if (!token) {
    push('DỪNG: đăng nhập thất bại — không có token');
    fs.writeFileSync(path.join(OUT, 'G0-REPORT.md'), log.join('\n'), 'utf8');
    await browser.close();
    process.exit(1);
  }
  push(`- Đăng nhập: có token (alias=${acc.alias})`);

  const authHeader = token.startsWith('Bearer') ? token : `Bearer ${token}`;

  // API list (đối chiếu)
  const apiRes = await page.request.get(`${BASE}/api/v1/office-templates?format=docx&page=1&page_size=200`, {
    headers: { Authorization: authHeader },
  });
  const apiJson = await apiRes.json().catch(() => ({}));
  const apiData = apiJson?.data;
  const apiItems = Array.isArray(apiData?.items)
    ? apiData.items
    : Array.isArray(apiData)
      ? apiData
      : Array.isArray(apiData?.data)
        ? apiData.data
        : [];
  fs.writeFileSync(path.join(OUT, 'api-templates.json'), JSON.stringify(apiJson, null, 2), 'utf8');
  push(`- API status: ${apiRes.status()} · số item API: ${apiItems.length}`);
  if (apiData?.total != null) push(`- API total field: ${apiData.total}`);

  // UI Danh mục
  await page.goto(`${BASE}/danh-muc/mau-word`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2000);
  push(`- URL Danh mục: ${page.url()}`);
  await shot(page, '01_mau_word_default');

  // Chọn bộ lọc "Tất cả" nếu có
  const filterCandidates = [
    page.getByRole('combobox').first(),
    page.locator('[class*="select"], [class*="Select"]').first(),
    page.getByText('Tất cả', { exact: true }).first(),
  ];
  let filterNote = 'THIẾU — không xác định được control lọc';
  try {
    // Thử click text Tất cả nếu đang hiện
    const tatCa = page.getByText('Tất cả', { exact: true });
    if (await tatCa.count()) {
      await tatCa.first().click({ timeout: 3000 }).catch(() => null);
      filterNote = 'Đã click text "Tất cả" (nếu đã chọn sẵn thì click không đổi)';
    }
    // Thử mở dropdown nguồn/loại
    const combos = page.locator('button, [role="combobox"], .ant-select-selector');
    const n = await combos.count();
    for (let i = 0; i < Math.min(n, 8); i++) {
      const t = ((await combos.nth(i).innerText().catch(() => '')) || '').trim();
      if (/Hệ thống|Tự tạo|Tất cả|Nguồn|Loại/i.test(t)) {
        await combos.nth(i).click().catch(() => null);
        await page.waitForTimeout(400);
        const opt = page.getByRole('option', { name: /Tất cả/i }).or(page.getByText('Tất cả', { exact: true }));
        if (await opt.count()) {
          await opt.first().click().catch(() => null);
          filterNote = `Đã chọn lọc "Tất cả" từ control chứa text: "${t}"`;
        }
        break;
      }
    }
  } catch (e) {
    filterNote = `Lỗi khi chọn lọc: ${e.message}`;
  }
  push(`- Bộ lọc: ${filterNote}`);
  await page.waitForTimeout(1500);
  await shot(page, '02_mau_word_tat_ca');

  // Đọc footer "Tổng ..."
  const bodyText = await page.locator('body').innerText();
  const tongMatch = bodyText.match(/Tổng[^\n]{0,40}/g) || [];
  push(`- Chuỗi "Tổng ..." tìm thấy trên trang (nguyên văn):`);
  if (!tongMatch.length) push(`  THIẾU`);
  else tongMatch.forEach((t) => push(`  "${t}"`));

  // Đọc bảng UI — thử nhiều selector
  const rows = [];
  const tableSelectors = [
    'table tbody tr',
    '.ant-table-tbody tr',
    '[role="row"]',
    '.ag-center-cols-container .ag-row',
  ];
  let usedSel = null;
  for (const sel of tableSelectors) {
    const c = await page.locator(sel).count();
    if (c > 0) {
      usedSel = sel;
      push(`- Selector bảng dùng: "${sel}" · số hàng DOM: ${c}`);
      break;
    }
  }
  if (!usedSel) {
    push('- KHÔNG tìm thấy hàng bảng UI — sẽ dựa API + dump DOM');
    fs.writeFileSync(path.join(OUT, 'page-body.txt'), bodyText, 'utf8');
  } else {
    const trs = page.locator(usedSel);
    const count = await trs.count();
    // header
    const headers = [];
    const ths = page.locator('table thead th, .ant-table-thead th, [role="columnheader"]');
    const thn = await ths.count();
    for (let i = 0; i < thn; i++) {
      headers.push(((await ths.nth(i).innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim());
    }
    push(`- Header cột (nguyên văn): ${JSON.stringify(headers)}`);

    for (let i = 0; i < count; i++) {
      const tr = trs.nth(i);
      const cls = (await tr.getAttribute('class').catch(() => '')) || '';
      if (/measure|placeholder|hidden/i.test(cls)) continue;
      const cells = tr.locator('td, [role="gridcell"]');
      const cn = await cells.count();
      if (cn === 0) continue;
      const vals = [];
      for (let j = 0; j < cn; j++) {
        vals.push(((await cells.nth(j).innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim());
      }
      // bỏ hàng trống / hàng chỉ có nút
      if (vals.every((v) => !v || v === '')) continue;
      rows.push({ index: i, cells: vals, rawLine: vals.join(' | ') });
    }
  }

  push(`\n## 0.1 Danh sách UI (mỗi dòng nguyên văn các ô)`);
  push(`Số dòng UI đếm được (sau lọc rỗng): ${rows.length}`);
  rows.forEach((r, idx) => {
    push(`${idx + 1}. ${r.rawLine}`);
  });

  // Map API items chi tiết
  push(`\n## 0.1b Danh sách API (nguyên văn field có sẵn)`);
  const apiNorm = apiItems.map((it, idx) => {
    const o = {
      stt: idx + 1,
      id: it.id ?? 'THIẾU',
      name: it.name ?? it.title ?? 'THIẾU',
      type: it.type ?? it.doc_type ?? it.template_type ?? it.category ?? 'THIẾU',
      fileName: it.file_name ?? it.filename ?? it.original_filename ?? it.fileName ?? 'THIẾU',
      scope: it.scope ?? it.visibility ?? it.share_scope ?? 'THIẾU',
      flow: it.flow ?? it.workflow ?? it.pipeline ?? 'THIẾU',
      source: it.source ?? it.origin ?? it.is_system ?? it.builtin ?? it.created_by ?? 'THIẾU',
      rawKeys: Object.keys(it),
    };
    push(
      `${o.stt}. Tên="${o.name}" | Loại="${o.type}" | Tên file="${o.fileName}" | Phạm vi="${o.scope}" | Luồng="${o.flow}" | Nguồn="${o.source}" | id=${o.id}`
    );
    push(`   rawKeys: ${o.rawKeys.join(', ')}`);
    return o;
  });

  // Tải file gốc
  push(`\n## 0.3 Tải file mẫu gốc`);
  const downloaded = [];
  for (const it of apiItems) {
    const id = it.id;
    const name = it.name || it.title || id;
    if (!id) {
      push(`- "${name}": THIẾU id — không tải được`);
      continue;
    }
    try {
      const dl = await page.request.get(`${BASE}/api/v1/office-templates/${id}/download`, {
        headers: { Authorization: authHeader },
      });
      const status = dl.status();
      const buf = Buffer.from(await dl.body());
      const cd = dl.headers()['content-disposition'] || '';
      const m = cd.match(/filename\*?=(?:UTF-8''|")?([^\";]+)/i);
      const fnameFromHdr = m ? decodeURIComponent(m[1].replace(/"/g, '')) : null;
      const fname =
        fnameFromHdr ||
        it.file_name ||
        it.filename ||
        it.original_filename ||
        `${safeName(name)}.docx`;
      const outPath = path.join(ORIG, `${safeName(String(id).slice(0, 8))}_${safeName(fname)}`);
      if (status >= 200 && status < 300 && buf.length > 0) {
        fs.writeFileSync(outPath, buf);
        push(`- "${name}" (id=${id}): lưu ${path.basename(outPath)} · ${buf.length} bytes · HTTP ${status}`);
        downloaded.push({ id, name, path: outPath, bytes: buf.length, status });
      } else {
        push(`- "${name}" (id=${id}): KHÔNG MỞ ĐƯỢC FILE · HTTP ${status} · bytes=${buf.length}`);
        downloaded.push({ id, name, path: null, bytes: buf.length, status, error: 'KHÔNG MỞ ĐƯỢC FILE' });
      }
    } catch (e) {
      push(`- "${name}" (id=${id}): KHÔNG MỞ ĐƯỢC FILE · ${e.message}`);
      downloaded.push({ id, name, path: null, error: e.message });
    }
  }

  // Nhóm Hệ thống / Tự tạo
  push(`\n## 0.3 Nhóm theo Nguồn`);
  const heThong = [];
  const tuTao = [];
  const khac = [];
  for (const it of apiItems) {
    const srcRaw = it.source ?? it.origin ?? it.is_system ?? it.builtin ?? '';
    const srcStr = String(srcRaw);
    const name = it.name || it.title || it.id;
    let bucket = 'khac';
    if (
      /hệ thống|he thong|system|builtin/i.test(srcStr) ||
      srcRaw === true ||
      srcRaw === 1 ||
      it.is_system === true ||
      it.builtin === true
    ) {
      bucket = 'heThong';
    } else if (/tự tạo|tu tao|custom|user|upload/i.test(srcStr) || srcRaw === false || srcRaw === 0) {
      bucket = 'tuTao';
    }
    // Heuristic từ UI rows nếu API không có
    if (bucket === 'khac') {
      const ui = rows.find((r) => r.rawLine.includes(name));
      if (ui) {
        if (/Hệ thống/.test(ui.rawLine)) bucket = 'heThong';
        else if (/Tự tạo/.test(ui.rawLine)) bucket = 'tuTao';
      }
    }
    const entry = { id: it.id, name, sourceRaw: srcRaw };
    if (bucket === 'heThong') heThong.push(entry);
    else if (bucket === 'tuTao') tuTao.push(entry);
    else khac.push(entry);
  }
  push(`### Hệ thống (${heThong.length})`);
  heThong.forEach((e, i) => push(`${i + 1}. "${e.name}" (id=${e.id}) sourceRaw=${JSON.stringify(e.sourceRaw)}`));
  push(`### Tự tạo (${tuTao.length})`);
  tuTao.forEach((e, i) => push(`${i + 1}. "${e.name}" (id=${e.id}) sourceRaw=${JSON.stringify(e.sourceRaw)}`));
  push(`### Chưa phân loại từ API/UI (${khac.length})`);
  khac.forEach((e, i) => push(`${i + 1}. "${e.name}" (id=${e.id}) sourceRaw=${JSON.stringify(e.sourceRaw)}`));

  // Trùng tên
  push(`\n## 0.4 Mẫu trùng tên / gần giống`);
  const byName = {};
  for (const it of apiItems) {
    const n = (it.name || it.title || '').trim();
    if (!n) continue;
    byName[n] = byName[n] || [];
    byName[n].push(it.id);
  }
  const dupExact = Object.entries(byName).filter(([, ids]) => ids.length > 1);
  if (!dupExact.length) push('- Không có trùng tên khớp 100% trong API');
  else {
    dupExact.forEach(([n, ids]) => push(`- Trùng tuyệt đối "${n}": ids=${ids.join(', ')}`));
  }
  // gần giống: cùng chuỗi bỏ khoảng trắng/dấu
  const norm = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '');
  const byNorm = {};
  for (const it of apiItems) {
    const n = (it.name || it.title || '').trim();
    if (!n) continue;
    const k = norm(n);
    byNorm[k] = byNorm[k] || [];
    byNorm[k].push({ name: n, id: it.id });
  }
  Object.values(byNorm)
    .filter((arr) => arr.length > 1)
    .forEach((arr) => {
      const names = [...new Set(arr.map((a) => a.name))];
      if (names.length > 1 || arr.length > 1) {
        push(
          `- Gần giống: ${arr.map((a) => `"${a.name}"(${a.id})`).join(' · ')}`
        );
      }
    });

  // Lệch đếm
  push(`\n## 0.2 Tổng số`);
  push(`- Số mẫu đếm từ UI (dòng bảng): ${rows.length}`);
  push(`- Số mẫu đếm từ API: ${apiItems.length}`);
  push(`- File tải thành công: ${downloaded.filter((d) => d.path).length}`);
  push(`- File không mở được: ${downloaded.filter((d) => !d.path).length}`);
  if (rows.length !== apiItems.length) {
    push(`- Điểm lệch: UI=${rows.length} vs API=${apiItems.length}`);
  } else {
    push(`- Điểm lệch UI vs API: không (cùng ${rows.length})`);
  }

  // Dump JSON tổng hợp
  const summary = {
    runId: RUN_ID,
    base: BASE,
    accountAlias: acc.alias,
    time: new Date().toISOString(),
    uiRows: rows,
    apiItems: apiNorm,
    groups: { heThong, tuTao, khac },
    downloaded,
    tongMatch,
  };
  fs.writeFileSync(path.join(OUT, 'g0-summary.json'), JSON.stringify(summary, null, 2), 'utf8');
  fs.writeFileSync(path.join(OUT, 'G0-REPORT.md'), log.join('\n'), 'utf8');

  await browser.close();
  console.log(`\nDONE → ${OUT}`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
