'use strict';
/**
 * UC-01 Catalog /cong-cu — CC_01..CC_16
 * Usage: node run-cc-catalog.js [--gen] [--smoke]
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ExcelJS = require('exceljs');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const SHEET = 'Công cụ - Catalog';
const DOMAINS = [
  'UBND & HĐND',
  'Kinh tế & Hạ tầng đô thị',
  'Văn hóa & Xã hội',
  'Sở/Ban Ngành',
  'Văn phòng Đảng ủy',
  'Tài chính / KT-HT',
  'Báo cáo',
];
const args = process.argv.slice(2);
const doGen = args.includes('--gen');
const smoke = args.includes('--smoke');

function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null; const acc = {};
  for (const line of raw.split('\n')) {
    const l = line.trim(); if (!l || l.startsWith('#')) continue;
    if (/^admin:/i.test(l)) { section = 'admin'; acc[section] = {}; continue; }
    if (/^user:/i.test(l)) { section = 'user'; acc[section] = {}; continue; }
    const m = l.match(/^(email|password)\s*:\s*(.+)$/i); if (!m || !section) continue;
    acc[section][m[1].toLowerCase()] = m[2].replace(/^<|>$/g, '').trim();
  }
  if (acc.user?.email && acc.user?.password) return { ...acc.user, alias: 'user' };
  throw new Error('no user');
}

function buildCasesMeta() {
  const PRE = 'Đăng nhập user_A. Mở /cong-cu. Tiền tố QA-AUTOTEST cho thao tác sao (dọn sau case).';
  const rows = [];
  const add = (group, id, caseName, priority, testData, steps, expected, technique, coverage) => {
    rows.push({ group, id, ref: 'UC-01', caseName, priority, prerequisites: PRE, testData, steps, expectedResult: expected, technique, coverage, resultDev: '', actualResult: '' });
  };
  add('UC-01 Duyệt catalog › [EG] Mở danh sách', 'CC_01', 'Mở /cong-cu — thấy danh sách công cụ', 'P0', '—', 'Vào /cong-cu.', 'Thấy lưới công cụ; tổng số ≈48 (API/UI).', 'EG', 'Happy path');
  add('UC-01 Duyệt catalog › [EP] Tìm kiếm', 'CC_02', 'Tìm «công văn» — có kết quả', 'P1', 'Từ khoá: công văn', 'Ô tìm → nhập «công văn».', 'Có ≥1 card chứa công văn (vd Tóm tắt/Soạn thảo/Trả lời).', 'EP', 'Happy path');
  add('UC-01 Duyệt catalog › [EP] Tìm kiếm', 'CC_03', 'Tìm chuỗi không khớp — không kết quả', 'P1', 'xyz_khong_co_cong_cu_12345', 'Ô tìm → chuỗi thăm dò.', 'Thấy thông báo không có công cụ phù hợp; không còn card tool.', 'EP', 'Negative');
  DOMAINS.forEach((d, i) => {
    add('UC-01 Duyệt catalog › [EP] Lọc lĩnh vực', `CC_${String(4 + i).padStart(2, '0')}`, `Lọc lĩnh vực «${d}»`, 'P1', d, 'Mở «Lọc theo lĩnh vực» → chọn đúng nhóm.', 'Danh sách đổi theo lĩnh vực; vẫn còn ≥1 công cụ hoặc empty hợp lệ theo data.', 'EP', 'Combination');
  });
  add('UC-01 Duyệt catalog › [ST] Yêu thích', 'CC_11', 'Gắn sao một công cụ', 'P1', 'Tool: Tóm tắt công văn', 'Tab Tất cả → Gắn sao trên card Tóm tắt công văn.', 'Sao đổi trạng thái (bỏ sao / đã gắn).', 'ST', 'State transition');
  add('UC-01 Duyệt catalog › [ST] Yêu thích', 'CC_12', 'Tab Yêu thích hiện tool đã gắn sao', 'P1', 'Sau CC_11', 'Mở tab Yêu thích.', 'Thấy «Tóm tắt công văn» trong danh sách yêu thích.', 'ST', 'State transition');
  add('UC-01 Duyệt catalog › [ST] Yêu thích', 'CC_13', 'Bỏ sao — biến mất khỏi Yêu thích', 'P1', 'Sau CC_12', 'Bỏ sao → kiểm tra lại tab Yêu thích.', '«Tóm tắt công văn» không còn (hoặc danh sách yêu thích trống nếu chỉ có 1).', 'ST', 'State transition');
  add('UC-01 Duyệt catalog › [EP] Phân trang', 'CC_14', 'Chuyển sang trang 2', 'P2', 'Trang 2', 'Tab Tất cả → bấm trang 2.', 'Danh sách đổi (khác tập card trang 1).', 'EP', 'Happy path');
  add('UC-01 Duyệt catalog › [EP] Phân trang', 'CC_15', 'Đổi page size (12/Trang → option khác)', 'P2', 'Control «12/Trang» trên UI', 'Mở control page size → chọn kích thước khác (nếu có).', 'Danh sách/phân trang phản ánh size mới; có control trên UI.', 'EP', 'Happy path');
  add('UC-01 Duyệt catalog › [EP] Phân trang', 'CC_16', 'Về trang 1 sau khi sang trang khác', 'P2', 'Trang 1', 'Từ trang 2 → bấm trang 1.', 'Thấy lại tập card trang đầu (vd Tóm tắt công văn).', 'EP', 'Happy path');
  return rows;
}

async function genSheet() {
  const casesMeta = buildCasesMeta();
  const XLSX = path.join(ROOT, 'testcases', 'testcase_Lumina.xlsx');
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  let ws = wb.getWorksheet(SHEET);
  if (ws) wb.removeWorksheet(ws.id);
  ws = wb.addWorksheet(SHEET);
  ws.addRow(['ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế']);
  ws.getRow(1).font = { bold: true };
  let last = null;
  for (const c of casesMeta) {
    if (c.group !== last) {
      const gr = ws.addRow([c.group]);
      ws.mergeCells(gr.number, 1, gr.number, 12);
      gr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      gr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5496' } };
      last = c.group;
    }
    ws.addRow([c.id, c.ref, c.caseName, c.priority, c.prerequisites, c.testData, c.steps, c.expectedResult, c.technique, c.coverage, '', '']).alignment = { wrapText: true, vertical: 'top' };
  }
  [12, 14, 48, 10, 36, 28, 48, 48, 10, 16, 14, 28].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  const tong = wb.getWorksheet('Tổng quan');
  let found = false; let totalRow;
  tong.eachRow((row, i) => {
    if (i === 1) return;
    if (String(row.getCell(1).value || '').includes('Catalog')) {
      found = true;
      row.getCell(2).value = casesMeta.length;
      row.getCell(6).value = casesMeta.length;
      row.getCell(7).value = '0% (chưa chạy)';
    }
    if (String(row.getCell(1).value || '').includes('TỔNG')) totalRow = i;
  });
  if (!found) {
    const line = ['Module U - Công cụ · Catalog', casesMeta.length, 0, 0, 0, casesMeta.length, '0% (chưa chạy)', '[EG], [EP], [ST], [CL]', 'UAT lumina-qctechnology.ddns.me'];
    if (totalRow) tong.spliceRows(totalRow, 0, line); else tong.addRow(line);
  }
  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: casesMeta.length }, null, 2));
}

async function shot(page, evid, name) {
  await page.screenshot({ path: path.join(evid, `${name}.png`), fullPage: true }).catch(() => null);
  return `${name}.png`;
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
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('login fail');
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}
async function openCatalog(page) {
  await page.goto(`${BASE}/cong-cu`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  for (const name of ['Đóng', 'Đã hiểu']) await page.getByRole('button', { name }).click({ timeout: 1500 }).catch(() => {});
}
async function searchBox(page) {
  return page.getByPlaceholder(/tìm|search/i).or(page.locator('input[type="search"]')).or(page.locator('input').first());
}
async function clearSearch(page) {
  const s = await searchBox(page);
  if (await s.count()) { await s.fill(''); await page.waitForTimeout(600); }
}
async function ensureAllTab(page) {
  await page.getByRole('button', { name: /^Tất cả$/i }).click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(500);
}
async function resetDomainFilter(page) {
  try {
    await openFilterMenu(page);
    const all = await clickDomainOption(page, 'Tất cả lĩnh vực');
    if (!all) {
      const fallback = page.getByText('Tất cả lĩnh vực', { exact: true }).last();
      if (await fallback.count()) await fallback.click({ timeout: 5000 });
    }
    await page.waitForTimeout(800);
    await page.keyboard.press('Escape').catch(() => {});
  } catch { /* soft */ }
}
async function cardCount(page) {
  // cards typically have "Gắn sao" / "Bỏ sao"
  const n = await page.getByRole('button', { name: /Gắn sao|Bỏ sao/i }).count();
  return n;
}
async function tomTatCard(page) {
  return page.getByRole('button', { name: /Tóm tắt công văn/i }).first();
}
async function starButtonOnTomTat(page) {
  const card = await tomTatCard(page);
  if (await card.count()) {
    const nested = card.locator('button[aria-label*="sao" i]');
    if (await nested.count()) return nested.first();
    const byName = card.getByRole('button', { name: /gắn sao/i });
    if (await byName.count()) return byName.first();
  }
  return page.locator('button[aria-label*="sao" i]').first();
}
async function fetchTomTat(page, auth) {
  const tools = (await (await page.request.get(`${BASE}/api/v1/portal-tools?page=1&page_size=100`, { headers: { Authorization: auth } })).json()).data.items;
  return tools.find((t) => /Tóm tắt công văn/i.test(t.name || ''));
}
async function setFavorite(page, auth, wantFav) {
  const s = await searchBox(page);
  await s.fill('Tóm tắt công văn');
  await page.waitForTimeout(900);
  for (let i = 0; i < 3; i++) {
    const tom = await fetchTomTat(page, auth);
    if (!!tom?.is_favorite === wantFav) return tom;
    const btn = await starButtonOnTomTat(page);
    await btn.click({ timeout: 5000 });
    await page.waitForTimeout(1200);
  }
  return fetchTomTat(page, auth);
}
async function openFilterMenu(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(250);
  const btn = page.locator('button').filter({ hasText: /Lọc theo lĩnh vực|Tất cả lĩnh vực|UBND|Kinh tế|Văn hóa|Sở\/Ban|Đảng ủy|Tài chính|Báo cáo/i }).first();
  await btn.click({ timeout: 8000 });
  await page.waitForTimeout(600);
}
async function clickDomainOption(page, domain) {
  const aliases = [domain];
  if (/HĐND/i.test(domain)) aliases.push(domain.replace(/HĐND/gi, 'HDND'));
  if (/HDND/i.test(domain) && !/HĐND/i.test(domain)) aliases.push(domain.replace(/HDND/gi, 'HĐND'));
  for (const name of aliases) {
    const inMenu = page.locator('[role="menu"], [role="listbox"], [data-radix-popper-content-wrapper], .ant-dropdown, [class*="popover"], [class*="Popper"]').getByText(name, { exact: true });
    if (await inMenu.count()) {
      await inMenu.first().click({ timeout: 5000 });
      return name;
    }
  }
  for (const name of aliases) {
    const all = page.getByText(name, { exact: true });
    const n = await all.count();
    if (n > 0) {
      await all.nth(Math.min(n - 1, 1)).click({ timeout: 5000 });
      return name;
    }
  }
  return null;
}

(async () => {
  if (doGen) { await genSheet(); return; }
  const RUN_ID = `cc-catalog-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
  const OUT = path.join(ROOT, 'results', RUN_ID);
  const EVID = path.join(OUT, 'evidence');
  fs.mkdirSync(EVID, { recursive: true });
  const log = []; const push = (s) => { console.log(s); log.push(s); };
  const results = [];
  const note = async (id, name, status, detail, shots = []) => {
    results.push({ id, name, status, detail, shots });
    push(`| \`${id}\` | ${status} | ${String(detail).replace(/\n/g, ' ').slice(0, 180)} |`);
  };
  push(`# Báo cáo CC Catalog — ${SHEET}\n- URL: ${BASE}\n- Time: ${new Date().toISOString()}\n- Run: ${RUN_ID}`);
  if (BASE !== TARGET_DU_KIEN) { push('DỪNG E-02'); process.exit(2); }

  const acc = loadAccount();
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true })).newPage();
  const auth = await login(page, acc);
  const apiTools = (await (await page.request.get(`${BASE}/api/v1/portal-tools?page=1&page_size=100`, { headers: { Authorization: auth } })).json()).data.items;
  push(`- API tools: ${apiTools.length}`);
  push('- Cổng: ĐẠT');
  push('\n## Kết quả\n| ID | Status | Chi tiết |\n|---|---|---|');

  let cases = buildCasesMeta().map((c) => c.id);
  if (smoke) cases = ['CC_01', 'CC_02', 'CC_03', 'CC_11', 'CC_12', 'CC_13', 'CC_14'];

  try {
    // CC_01
    if (cases.includes('CC_01')) {
      await openCatalog(page);
      await ensureAllTab(page);
      await clearSearch(page);
      const body = await page.locator('body').innerText();
      const cards = await cardCount(page);
      const ok = /Công cụ/i.test(body) && cards >= 1 && apiTools.length >= 40;
      await note('CC_01', 'Mở catalog', ok ? 'PASS' : 'FAIL', `cards=${cards}; api=${apiTools.length}; url=${page.url()}`, [await shot(page, EVID, 'CC_01')]);
    }

    // CC_02
    if (cases.includes('CC_02')) {
      await openCatalog(page); await ensureAllTab(page);
      const s = await searchBox(page);
      await s.fill('công văn'); await page.waitForTimeout(1200);
      const body = await page.locator('body').innerText();
      const ok = /Tóm tắt công văn|Soạn thảo công văn|Soạn trả lời công văn/i.test(body) && !/Không có công cụ phù hợp/i.test(body);
      await note('CC_02', 'Tìm có kết quả', ok ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 140), [await shot(page, EVID, 'CC_02')]);
    }

    // CC_03
    if (cases.includes('CC_03')) {
      await openCatalog(page); await ensureAllTab(page);
      const s = await searchBox(page);
      await s.fill('xyz_khong_co_cong_cu_12345'); await page.waitForTimeout(1200);
      const body = await page.locator('body').innerText();
      const cards = await cardCount(page);
      const ok = /Không có công cụ phù hợp/i.test(body) && cards === 0;
      await note('CC_03', 'Tìm không kết quả', ok ? 'PASS' : 'FAIL', `cards=${cards}; ${body.replace(/\s+/g, ' ').slice(0, 120)}`, [await shot(page, EVID, 'CC_03')]);
      await clearSearch(page);
    }

    // CC_04..10 filters
    for (let i = 0; i < DOMAINS.length; i++) {
      const id = `CC_${String(4 + i).padStart(2, '0')}`;
      if (!cases.includes(id)) continue;
      const domain = DOMAINS[i];
      try {
        await openCatalog(page); await ensureAllTab(page); await clearSearch(page);
        await openFilterMenu(page);
        const chosen = await clickDomainOption(page, domain);
        if (!chosen) {
          await note(id, `Lọc ${domain}`, 'BLOCKED', 'Không thấy option lĩnh vực trên UI', [await shot(page, EVID, id)]);
          await page.keyboard.press('Escape').catch(() => {});
          continue;
        }
        await page.waitForTimeout(1200);
        await page.keyboard.press('Escape').catch(() => {});
        const body = await page.locator('body').innerText();
        const cards = await cardCount(page);
        const emptyOk = /Không có công cụ phù hợp/i.test(body);
        const ok = cards >= 1 || emptyOk;
        await note(id, `Lọc ${domain}`, ok ? 'PASS' : 'FAIL', `chosen=${chosen}; cards=${cards}; empty=${emptyOk}`, [await shot(page, EVID, id)]);
      } catch (e) {
        await note(id, `Lọc ${domain}`, 'BLOCKED', e.message, [await shot(page, EVID, id)]);
        await page.keyboard.press('Escape').catch(() => {});
      }
    }

    // Favorites ST — cleanup after
    if (cases.includes('CC_11') || cases.includes('CC_12') || cases.includes('CC_13')) {
      try {
        await openCatalog(page); await ensureAllTab(page); await clearSearch(page);
        await resetDomainFilter(page);

        if (cases.includes('CC_11')) {
          // đảm bảo chưa gắn sao rồi gắn
          await setFavorite(page, auth, false);
          const tom = await setFavorite(page, auth, true);
          const aria = await (await starButtonOnTomTat(page)).getAttribute('aria-label');
          await note('CC_11', 'Gắn sao', tom?.is_favorite ? 'PASS' : 'FAIL', `fav=${tom?.is_favorite}; aria=${aria}`, [await shot(page, EVID, 'CC_11')]);
        }

        if (cases.includes('CC_12')) {
          await page.keyboard.press('Escape').catch(() => {});
          const favTab = page.getByRole('button', { name: /^Yêu thích$/i }).or(page.getByText(/^Yêu thích$/, { exact: true })).first();
          await favTab.click({ timeout: 8000 });
          await page.waitForTimeout(1000);
          const body = await page.locator('body').innerText();
          const ok = /Tóm tắt công văn/i.test(body);
          await note('CC_12', 'Tab Yêu thích', ok ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 140), [await shot(page, EVID, 'CC_12')]);
        }

        if (cases.includes('CC_13')) {
          await ensureAllTab(page);
          const tom = await setFavorite(page, auth, false);
          const favTab = page.getByRole('button', { name: /^Yêu thích$/i }).or(page.getByText(/^Yêu thích$/, { exact: true })).first();
          await favTab.click({ timeout: 8000 });
          await page.waitForTimeout(1000);
          const body = await page.locator('body').innerText();
          const stillOnUi = /Tóm tắt công văn/i.test(body) && (await cardCount(page)) > 0 && !/Không có công cụ phù hợp/i.test(body);
          const ok = !tom?.is_favorite && !stillOnUi;
          await note('CC_13', 'Bỏ sao', ok ? 'PASS' : 'FAIL', `fav=${tom?.is_favorite}; stillOnUi=${stillOnUi}`, [await shot(page, EVID, 'CC_13')]);
        }
      } catch (e) {
        push(`FAV_EXCEPTION ${e.message}`);
        for (const id of ['CC_11', 'CC_12', 'CC_13']) {
          if (cases.includes(id) && !results.find((r) => r.id === id)) {
            await note(id, 'Yêu thích', 'BLOCKED', e.message, [await shot(page, EVID, `${id}_err`)]);
          }
        }
      }

      // cleanup favorite if still set
      try {
        await ensureAllTab(page);
        await clearSearch(page);
        await resetDomainFilter(page);
        const tom = await setFavorite(page, auth, false);
        push(`- Cleanup favorite: is_favorite=${tom?.is_favorite}`);
      } catch (e) { push(`- Cleanup favorite soft-fail: ${e.message}`); }
    }

    // Pagination
    if (cases.includes('CC_14') || cases.includes('CC_15') || cases.includes('CC_16')) {
      await openCatalog(page); await ensureAllTab(page); await clearSearch(page);
      await resetDomainFilter(page);
      const page1Sample = (await page.locator('body').innerText()).slice(0, 800);

      if (cases.includes('CC_14')) {
        const p2 = page.getByRole('button', { name: '2', exact: true }).first();
        if (!(await p2.count())) await note('CC_14', 'Trang 2', 'BLOCKED', 'Không thấy nút trang 2', [await shot(page, EVID, 'CC_14')]);
        else {
          await p2.click({ timeout: 5000 }); await page.waitForTimeout(1200);
          const page2Sample = (await page.locator('body').innerText()).slice(0, 800);
          const ok = page2Sample !== page1Sample && (await cardCount(page)) >= 1;
          await note('CC_14', 'Trang 2', ok ? 'PASS' : 'FAIL', `cards=${await cardCount(page)}`, [await shot(page, EVID, 'CC_14')]);
        }
      }

      if (cases.includes('CC_15')) {
        try {
          await openCatalog(page); await ensureAllTab(page); await clearSearch(page); await resetDomainFilter(page);
          const sel = page.locator('select').filter({ has: page.locator('option', { hasText: /Trang/i }) }).first();
          if (!(await sel.count())) {
            await note('CC_15', 'Page size', 'BLOCKED', 'Không thấy <select> page size', [await shot(page, EVID, 'CC_15')]);
          } else {
            const before = await cardCount(page);
            const options = await sel.locator('option').evaluateAll((els) => els.map((e) => ({ value: e.value, text: e.textContent?.trim() })));
            const pick = options.find((o) => o.value && o.value !== '12') || options[options.length - 1];
            if (!pick) {
              await note('CC_15', 'Page size', 'BLOCKED', `Options: ${JSON.stringify(options)}`, [await shot(page, EVID, 'CC_15')]);
            } else {
              await sel.selectOption(pick.value);
              await page.waitForTimeout(1200);
              const after = await cardCount(page);
              const selected = await sel.inputValue();
              const ok = selected === String(pick.value) && after >= 1;
              await note('CC_15', 'Page size', ok ? 'PASS' : 'FAIL', `before=${before}; after=${after}; selected=${selected}; pick=${pick.text}`, [await shot(page, EVID, 'CC_15')]);
            }
          }
        } catch (e) {
          await note('CC_15', 'Page size', 'BLOCKED', e.message, [await shot(page, EVID, 'CC_15')]);
        }
      }

      if (cases.includes('CC_16')) {
        const p2 = page.getByRole('button', { name: '2', exact: true }).first();
        if (await p2.count()) { await p2.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(800); }
        const p1 = page.getByRole('button', { name: '1', exact: true }).first();
        if (!(await p1.count())) await note('CC_16', 'Về trang 1', 'BLOCKED', 'Không thấy nút trang 1', [await shot(page, EVID, 'CC_16')]);
        else {
          await p1.click({ timeout: 5000 }); await page.waitForTimeout(1200);
          const body = await page.locator('body').innerText();
          const ok = /Tóm tắt công văn/i.test(body);
          await note('CC_16', 'Về trang 1', ok ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 120), [await shot(page, EVID, 'CC_16')]);
        }
      }
    }
  } catch (e) {
    push(`EXCEPTION ${e.message}`);
  }

  const tallies = results.reduce((a, r) => { a[r.status] = (a[r.status] || 0) + 1; return a; }, {});
  push(`\n## Tóm tắt\nPASS ${tallies.PASS || 0} · FAIL ${tallies.FAIL || 0} · BLOCKED ${tallies.BLOCKED || 0}\nOUT ${OUT}`);
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), log.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ RUN_ID, BASE, tallies, results, sheet: SHEET }, null, 2));
  fs.writeFileSync(path.join(OUT, 'LESSONS.md'), `# LESSONS Catalog UC-01\n- Filter «Lọc theo lĩnh vực»: UBND & HĐND · Kinh tế & Hạ tầng đô thị · Văn hóa & Xã hội · Sở/Ban Ngành · Văn phòng Đảng ủy · Tài chính / KT-HT · Báo cáo.\n- Empty search: «Không có công cụ phù hợp.»\n- Pagination: nút trang 1..n + control «12/Trang» (page size).\n- Sau chọn lĩnh vực, nút filter đổi label → mở lại bằng regex rộng / Escape trước lần mở sau.\n`);
  await browser.close();
  process.exit((tallies.FAIL || 0) > 0 ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
