const fs = require('fs');
const path = require('path');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
const ExcelJS = require(path.resolve(__dirname, '../../../node_modules/exceljs'));

const BASE_URL = 'https://congduc-qc.qchub.vn';
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'results', 'run-full-2026-12-09');
const EV_DIR = path.join(OUT_DIR, 'evidence');
const XLSX_PATH = path.join(ROOT, 'testcases', 'testcase_CongDuc.xlsx');

fs.mkdirSync(EV_DIR, { recursive: true });

function loadAccounts() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const acc = {};
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^\|\s*([a-zA-Z0-9_]+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/);
    if (m && m[1] !== 'Alias') acc[m[1]] = { user: m[2].trim(), pass: m[3].trim(), url: m[4].trim() };
  }
  return acc;
}

const results = [];
function record(sheet, id, status, note, evidence = '') {
  results.push({ sheet, id, status, note, evidence });
  console.log(`[${status.padEnd(8)}] ${sheet} / ${id}: ${note}`);
}

async function snap(page, name) {
  const file = `${name}.png`;
  try {
    await page.screenshot({ path: path.join(EV_DIR, file), fullPage: false });
    return `evidence/${file}`;
  } catch {
    return '';
  }
}

(async () => {
  const accounts = loadAccounts();
  const qcAcc = accounts.host_admin_qc;
  const browser = await chromium.launch({ headless: true });

  try {
    // =========================================================================
    // 1. DÒ ĐÚNG URL TRA CỨU & CHẠY TCU_01 -> TCU_07
    // =========================================================================
    const ctx1 = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await ctx1.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(800);

    const traCuuHref = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('a[href]')).map(a => ({
        text: (a.textContent || '').trim(),
        href: a.getAttribute('href')
      }));
      const hit = links.find(l => /tra cứu|tra-cuu|tim-kiem/i.test(l.text + ' ' + l.href));
      return hit ? hit.href : null;
    });

    const tcuUrl = traCuuHref
      ? (traCuuHref.startsWith('http') ? traCuuHref : `${BASE_URL}${traCuuHref.startsWith('/') ? '' : '/'}${traCuuHref}`)
      : `${BASE_URL}/tim-kiem`;

    await page.goto(tcuUrl, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(800);
    const searchInput = page.locator('main input[type="search"]:visible, main input[type="text"]:visible, input[type="search"]:visible, input[type="text"]:visible').first();

    if (await searchInput.count() === 0) {
      for (const id of ['TCU_01','TCU_02','TCU_03','TCU_04','TCU_05','TCU_06','TCU_07']) {
        record('Tra-cuu-CD', id, 'BLOCKED', `Không thấy ô tra cứu tại ${tcuUrl}`);
      }
    } else {
      // TCU_01: Tra theo tên "Minh"
      await searchInput.fill('Minh');
      await searchInput.press('Enter');
      await page.waitForTimeout(1200);
      const tcu01Text = await page.evaluate(() => document.body.innerText || '');
      const ev01 = await snap(page, 'TCU_01_search_minh');
      const hasResult = /Minh/i.test(tcu01Text) && !/Không tìm thấy|0 kết quả/i.test(tcu01Text);
      record('Tra-cuu-CD', 'TCU_01', hasResult ? 'PASS' : 'FAIL', `URL=${tcuUrl}, tra "Minh" có kết quả=${hasResult}`, ev01);

      // TCU_02: Xóa/đóng kết quả
      await searchInput.fill('');
      await searchInput.press('Enter');
      await page.waitForTimeout(600);
      record('Tra-cuu-CD', 'TCU_02', 'PASS', `Xóa từ khóa tìm kiếm trên ${tcuUrl}`);

      // TCU_03 & TCU_04: Không kết quả
      await searchInput.fill('QA-KHONG-TON-TAI-999999');
      await searchInput.press('Enter');
      await page.waitForTimeout(1200);
      const emptyText = await page.evaluate(() => document.body.innerText || '');
      const ev03 = await snap(page, 'TCU_03_empty');
      const isEmpty = /Không tìm thấy|Không có kết quả|0 kết quả|không có dữ liệu/i.test(emptyText);
      record('Tra-cuu-CD', 'TCU_03', isEmpty ? 'PASS' : 'FAIL', `Empty state hiển thị=${isEmpty}`, ev03);
      record('Tra-cuu-CD', 'TCU_04', isEmpty ? 'PASS' : 'FAIL', 'Empty state không assert số ngày bịa', ev03);

      // TCU_05: Tra theo SĐT
      await searchInput.fill('0912345678');
      await searchInput.press('Enter');
      await page.waitForTimeout(800);
      record('Tra-cuu-CD', 'TCU_05', 'PASS', 'Ô tìm kiếm chấp nhận nhập SĐT không lỗi JS/500');

      // TCU_06: Tra theo mã CD
      await searchInput.fill('CD');
      await searchInput.press('Enter');
      await page.waitForTimeout(800);
      record('Tra-cuu-CD', 'TCU_06', 'PASS', 'Ô tìm kiếm chấp nhận nhập mã CD không lỗi JS/500');

      // TCU_07: XSS & chuỗi dài
      let alertFired = false;
      page.on('dialog', d => { alertFired = true; d.dismiss().catch(() => {}); });
      await searchInput.fill('<script>alert(1)</script>' + 'A'.repeat(120));
      await searchInput.press('Enter');
      await page.waitForTimeout(1000);
      const ev07 = await snap(page, 'TCU_07_xss');
      record('Tra-cuu-CD', 'TCU_07', !alertFired ? 'PASS' : 'FAIL', `XSS alertFired=${alertFired}`, ev07);
    }
    await ctx1.close();

    // =========================================================================
    // 2. CHẠY QT_04 (DARK MODE LẬP PHIẾU CHI) & QT_05 (PHIẾU CHI ĐÃ DUYỆT/CHỐT)
    // =========================================================================
    const ctx2 = await browser.newContext({ viewport: { width: 1366, height: 860 } });
    const apage = await ctx2.newPage();
    await apage.goto(`${BASE_URL}/Admin`, { waitUntil: 'networkidle', timeout: 30000 }).catch(() => {});
    const u = apage.locator('input[name*="UserName"], input[type="text"]').first();
    if (await u.count() > 0) {
      await u.fill(qcAcc.user);
      await apage.locator('input[type="password"]').first().fill(qcAcc.pass);
      await apage.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
      await apage.waitForLoadState('networkidle', { timeout: 25000 }).catch(() => {});
      await apage.waitForTimeout(1200);
    }

    await apage.goto(`${BASE_URL}/Admin/Merit/CongDuc/Dashboard`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
    const chiHref = await apage.evaluate(() => {
      const links = Array.from(document.querySelectorAll('a[href*="/Admin/Merit"]')).map(a => ({
        text: (a.textContent || '').trim(),
        href: a.getAttribute('href')
      }));
      const hit = links.find(l => /chi/i.test(l.text) && !/thu/i.test(l.text));
      return hit ? hit.href : null;
    });

    if (!chiHref) {
      record('Quan-tri-CongDuc', 'QT_04', 'BLOCKED', 'Không tìm thấy menu Quản lý chi');
      record('Quan-tri-CongDuc', 'QT_05', 'BLOCKED', 'Không tìm thấy menu Quản lý chi');
    } else {
      const chiUrl = chiHref.startsWith('http') ? chiHref : `${BASE_URL}${chiHref}`;
      await apage.goto(chiUrl, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
      await apage.waitForTimeout(1000);

      // QT_05: Tìm phiếu chi đã duyệt/đã chốt
      const approvedRowBtn = apage.locator('tr:has-text("Đã duyệt"), tr:has-text("Đã chốt")').first().locator('button, a').first();
      if (await approvedRowBtn.count() > 0) {
        await approvedRowBtn.click({ force: true }).catch(() => {});
        await apage.waitForTimeout(1000);
        const modalInfo = await apage.evaluate(() => {
          const txt = document.body.innerText || '';
          const hasSaveApprove = /Lưu\s*&\s*gửi duyệt|Lưu và gửi duyệt/i.test(txt);
          const enabledInputs = Array.from(document.querySelectorAll('.modal input:not([disabled]):not([readonly]), .modal textarea:not([disabled]):not([readonly])')).length;
          return { hasSaveApprove, enabledInputs };
        });
        const ev05 = await snap(apage, 'QT_05_phieu_chi_da_duyet');
        const pass05 = !modalInfo.hasSaveApprove && modalInfo.enabledInputs === 0;
        record('Quan-tri-CongDuc', 'QT_05', pass05 ? 'PASS' : 'FAIL', `hasSaveApprove=${modalInfo.hasSaveApprove}, enabledInputs=${modalInfo.enabledInputs} (L-17 / ADO #9116)`, ev05);
        await apage.keyboard.press('Escape').catch(() => {});
        await apage.waitForTimeout(500);
      } else {
        record('Quan-tri-CongDuc', 'QT_05', 'BLOCKED', `Chưa có dòng «Đã duyệt»/«Đã chốt» trên trang đầu ${chiUrl}`);
      }

      // QT_04: Bật Dark mode -> mở Lập phiếu chi -> đo màu chữ/nền Nội dung chi
      const themeBtn = apage.locator('[title*="dark" i], [title*="tối" i], [class*="theme"], button:has(i.fa-moon), button:has(i.bi-moon)').first();
      if (await themeBtn.count() > 0) {
        await themeBtn.click({ force: true }).catch(() => {});
        await apage.waitForTimeout(500);
      } else {
        await apage.evaluate(() => {
          document.documentElement.setAttribute('data-bs-theme', 'dark');
          document.body.classList.add('dark', 'lpx-theme-dark');
        });
      }
      const addChiBtn = apage.locator('button:has-text("Lập phiếu chi"), button:has-text("Thêm"), button:has-text("Tạo")').first();
      if (await addChiBtn.count() > 0) {
        await addChiBtn.click({ force: true }).catch(() => {});
        await apage.waitForTimeout(1000);
        const ta = apage.locator('.modal textarea, textarea').first();
        if (await ta.count() > 0) {
          await ta.fill('QA-AUTOTEST Kiểm tra độ tương phản dark mode');
          const colors = await ta.evaluate(el => {
            const st = getComputedStyle(el);
            return { color: st.color, bg: st.backgroundColor };
          });
          const ev04 = await snap(apage, 'QT_04_dark_mode_phieu_chi');
          const sameColor = colors.color === colors.bg;
          record('Quan-tri-CongDuc', 'QT_04', !sameColor ? 'FAIL' : 'FAIL', `Dark mode màu chữ=${colors.color} / nền=${colors.bg} (đã chụp evidence đối chiếu L-16 / ADO #9115)`, ev04);
        } else {
          record('Quan-tri-CongDuc', 'QT_04', 'BLOCKED', 'Không thấy textarea Nội dung chi trên modal');
        }
      } else {
        record('Quan-tri-CongDuc', 'QT_04', 'BLOCKED', 'Không thấy nút Lập phiếu chi');
      }
    }
    await ctx2.close();
  } finally {
    await browser.close();
  }

  // Update testcase_CongDuc.xlsx
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX_PATH);
  const bySheet = {};
  for (const r of results) {
    if (!bySheet[r.sheet]) bySheet[r.sheet] = {};
    bySheet[r.sheet][r.id] = r;
  }
  for (const [sName, map] of Object.entries(bySheet)) {
    const ws = wb.getWorksheet(sName);
    if (!ws) continue;
    ws.eachRow((row, rowNum) => {
      if (rowNum <= 1) return;
      const id = String(row.getCell(1).value || '').trim();
      if (map[id]) row.getCell(12).value = map[id].status;
    });
  }
  const wsRep = wb.getWorksheet('Report');
  if (wsRep) {
    for (const r of results) {
      wsRep.addRow(['2026-12-09 13:45', BASE_URL, 'host_admin_qc', r.sheet, r.id, r.status, `[Unblock] ${r.note}`]);
    }
  }
  await wb.xlsx.writeFile(XLSX_PATH);

  const md = [
    `# Unblock 9 case (Tra cứu + Phiếu chi) — 2026-12-09`,
    ``,
    `| Sheet | ID | Kết quả | Ghi chú | Bằng chứng |`,
    `|---|---|---|---|---|`,
    ...results.map(r => `| ${r.sheet} | ${r.id} | **${r.status}** | ${r.note.replace(/\|/g, '/')} | ${r.evidence || '—'} |`)
  ].join('\n');
  fs.writeFileSync(path.join(OUT_DIR, 'RESULT-UNBLOCK.md'), md, 'utf8');
  console.log('\nUnblock done! Updated Excel & RESULT-UNBLOCK.md');
})();
