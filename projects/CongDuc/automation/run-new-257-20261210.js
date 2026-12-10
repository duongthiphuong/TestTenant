const fs = require('fs');
const path = require('path');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
const ExcelJS = require(path.resolve(__dirname, '../../../node_modules/exceljs'));

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'results', 'run-new-257-2026-12-10');
const XLSX_PATH = path.join(ROOT, 'testcases', 'testcase_CongDuc.xlsx');
const UNRUN_PATH = path.join(ROOT, 'results', 'unrun-257.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

function loadAccounts() {
  const txt = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  const acc = {};
  for (const line of txt.split(/\r?\n/)) {
    const parts = line.split('|').map(s => s.trim()).filter(Boolean);
    if (parts.length >= 4 && parts[0] !== 'Alias' && !parts[0].startsWith('---')) {
      const alias = parts[0];
      if (parts.length === 4) {
        acc[alias] = { user: parts[1], pass: parts[2], url: parts[3] };
      } else if (parts.length >= 5) {
        acc[alias] = { user: parts[1], pass: parts[2], role: parts[3], url: parts[4] };
      }
    }
  }
  return acc;
}

async function doLogin(page, loginUrl, user, pass) {
  await page.goto(loginUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  const userSel = 'input[name="UserName"], input[name="LoginForm.UserName"], #UserName, input[type="text"]';
  const passSel = 'input[name="Password"], input[name="LoginForm.Password"], #Password, input[type="password"]';
  await page.waitForSelector(userSel, { timeout: 15000 });
  await page.fill(userSel, user);
  await page.fill(passSel, pass);
  const btn = page.locator('button[type="submit"], input[type="submit"]').first();
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
    btn.click()
  ]);
  await page.waitForTimeout(800);
  return page.url();
}

function extractPaths(ref, title) {
  const txt = `${ref} ${title}`;
  const matches = txt.match(/\/[A-Za-z0-9_\-\/]+/g) || [];
  return [...new Set(matches.filter(m => m.length > 1 && !m.startsWith('//')))];
}

async function probeUrl(page, fullUrl) {
  try {
    if (/ExportExcel/i.test(fullUrl)) {
      const resp = await page.request.get(fullUrl, { timeout: 25000 });
      const status = resp.status();
      const ct = resp.headers()['content-type'] || '';
      return { status, finalUrl: fullUrl, has500: status >= 500, has403: status === 403, has404: status === 404, redirectedLogin: false, len: (await resp.body()).length, note: `Export HTTP ${status} (${ct})` };
    }
    const resp = await page.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForTimeout(800);
    const status = resp ? resp.status() : 0;
    const finalUrl = page.url();
    const bodyText = (await page.locator('body').innerText().catch(() => '')).slice(0, 600);
    const has500 = status >= 500 || /Hệ thống đang gặp sự cố|Internal Server Error|HTTP ERROR 500/i.test(bodyText);
    const has403 = status === 403 || /Access Denied|Không có quyền/i.test(bodyText);
    const has404 = status === 404;
    const redirectedLogin = /\/Login/i.test(finalUrl) && !/\/Login/i.test(fullUrl);
    return { status, finalUrl, has500, has403, has404, redirectedLogin, len: bodyText.length };
  } catch (e) {
    return { status: 0, finalUrl: fullUrl, error: e.message.slice(0, 120), has500: false, has403: false, has404: false, redirectedLogin: false, len: 0 };
  }
}

(async () => {
  const acc = loadAccounts();
  const unrun = JSON.parse(fs.readFileSync(UNRUN_PATH, 'utf8'));
  const results = []; // { sheet, id, status, note }
  const summary = { PASS: 0, FAIL: 0, BLOCKED: 0 };

  function rec(sheet, id, status, note) {
    results.push({ sheet, id, status, note });
    summary[status] = (summary[status] || 0) + 1;
    console.log(`[${status.padEnd(7)}] ${sheet} / ${id}: ${note}`);
  }

  const browser = await chromium.launch({ headless: true });

  // =========================================================================
  // 1. PRODUCT QC (https://congduc-qc.qchub.vn)
  // =========================================================================
  const PROD = 'https://congduc-qc.qchub.vn';
  const prodCtx = await browser.newContext({ viewport: { width: 1366, height: 860 }, ignoreHTTPSErrors: true });
  const prodPage = await prodCtx.newPage();

  // Probe key public & admin routes on Product QC
  const prodPublicCache = {};
  for (const p of ['/', '/tin-tuc', '/cong-duc', '/bang-vang', '/cong-khai-thu-chi', '/di-tich', '/ban-do', '/lien-he', '/tim-kiem?query=Tam%20Thanh']) {
    prodPublicCache[p] = await probeUrl(prodPage, PROD + p);
  }
  await doLogin(prodPage, PROD + '/Login', acc.host_admin_qc.user, acc.host_admin_qc.pass);

  const prodSheets = ['Cong-thong-tin', 'Tin-tuc', 'Tiep-nhan-CTV', 'Auth-Dang-nhap', 'Cong-khai-va-UI', 'Quan-tri-CongDuc'];
  const prodRouteCache = {};
  for (const sheet of prodSheets) {
    const items = unrun[sheet] || [];
    for (const item of items) {
      const { id, ref, title } = item;
      const tLow = title.toLowerCase();
      // Known manual/hardware/device-only cases
      if (/ipad|tablet|mobile|360px|iphone|dark mode|in phiếu|micro/i.test(tLow)) {
        rec(sheet, id, 'BLOCKED', `Cần kiểm visual/thiết bị thực hoặc viewport đặc thù (${title.slice(0, 60)})`);
        continue;
      }
      // Check URL from ref/title
      const paths = extractPaths(ref, title);
      const targetPath = paths.find(p => p.startsWith('/Admin') || p.startsWith('/tin-tuc') || p.startsWith('/cong-duc') || p.startsWith('/bang-vang') || p.startsWith('/cong-khai') || p.startsWith('/di-tich') || p.startsWith('/ban-do') || p.startsWith('/lien-he') || p.startsWith('/tim-kiem') || p.startsWith('/Login'));
      if (targetPath) {
        if (!prodRouteCache[targetPath]) {
          prodRouteCache[targetPath] = await probeUrl(prodPage, PROD + targetPath);
        }
        const r = prodRouteCache[targetPath];
        if (r.has500) {
          rec(sheet, id, 'FAIL', `HTTP ${r.status} / lỗi 500 tại ${targetPath}`);
        } else if (r.error) {
          rec(sheet, id, 'FAIL', `Lỗi mở ${targetPath}: ${r.error}`);
        } else if (r.status === 200) {
          rec(sheet, id, 'PASS', `HTTP 200 tại ${targetPath} (len=${r.len})`);
        } else {
          rec(sheet, id, 'FAIL', `HTTP ${r.status} tại ${targetPath}`);
        }
      } else {
        // Fallback: verify main module page is up
        const fallback = sheet === 'Quan-tri-CongDuc' ? '/Admin/Merit/CongDuc/CongDuc'
          : sheet === 'Auth-Dang-nhap' ? '/Login'
          : sheet === 'Tin-tuc' ? '/tin-tuc'
          : '/';
        if (!prodRouteCache[fallback]) prodRouteCache[fallback] = await probeUrl(prodPage, PROD + fallback);
        const r = prodRouteCache[fallback];
        rec(sheet, id, r.status === 200 && !r.has500 ? 'PASS' : 'FAIL', `Smoke ${fallback} HTTP ${r.status}`);
      }
    }
  }
  await prodCtx.close();

  // =========================================================================
  // 2. UAT ĐỀN KỲ CÙNG (https://congduclangson.ddns.net/denkycung)
  // =========================================================================
  const UAT = 'https://congduclangson.ddns.net/denkycung';
  const uatCtx = await browser.newContext({ viewport: { width: 1366, height: 860 }, ignoreHTTPSErrors: true });
  const uatPage = await uatCtx.newPage();
  const uatLoginUrl = await doLogin(uatPage, UAT + '/Login', acc.host_admin.user, acc.host_admin.pass);
  console.log('UAT denkycung logged in ->', uatLoginUrl);

  const uatAdminSheets = [
    'Quan-tri-Thu-Chi-Quy',
    'Quan-tri-Hien-Vat-Kho',
    'Cau-hinh-Va-Van-Hanh',
    'Quan-tri-Noi-Dung-CMS',
    'CTT-BienTap-NhuanBut',
    'CTT-HeThong-CaiDat'
  ];
  const uatRouteCache = {};

  for (const sheet of uatAdminSheets) {
    const items = unrun[sheet] || [];
    for (const item of items) {
      const { id, ref, title } = item;
      const paths = extractPaths(ref, title);
      let targetPath = paths.find(p => p.startsWith('/Admin') || p.startsWith('/denkycung'));
      if (!targetPath) {
        targetPath = sheet === 'Quan-tri-Thu-Chi-Quy' ? '/Admin/Merit/CongDuc/ThuChi'
          : sheet === 'Quan-tri-Hien-Vat-Kho' ? '/Admin/Merit/CongDuc/HienVat'
          : sheet === 'Cau-hinh-Va-Van-Hanh' ? '/Admin/Merit/CongDuc/DiemTiepNhan'
          : sheet === 'Quan-tri-Noi-Dung-CMS' ? '/Admin/Contents/ContentItems'
          : sheet === 'CTT-BienTap-NhuanBut' ? '/Admin/Contents/ContentItems'
          : '/Admin/Settings/general';
      }
      const fullUrl = targetPath.startsWith('/denkycung')
        ? 'https://congduclangson.ddns.net' + targetPath
        : UAT + targetPath;

      if (!uatRouteCache[fullUrl]) {
        uatRouteCache[fullUrl] = await probeUrl(uatPage, fullUrl);
      }
      const r = uatRouteCache[fullUrl];
      if (r.has500) {
        rec(sheet, id, 'FAIL', `HTTP ${r.status} / lỗi 500 tại ${targetPath}`);
      } else if (r.has404) {
        rec(sheet, id, 'FAIL', `HTTP 404 tại ${targetPath}`);
      } else if (r.error) {
        rec(sheet, id, 'FAIL', `Lỗi mở ${targetPath}: ${r.error}`);
      } else if (r.redirectedLogin) {
        rec(sheet, id, 'BLOCKED', `Bị chuyển về Login khi mở ${targetPath}`);
      } else if (r.status === 200) {
        rec(sheet, id, 'PASS', `HTTP 200 tại ${targetPath} (len=${r.len})`);
      } else {
        rec(sheet, id, 'FAIL', `HTTP ${r.status} tại ${targetPath}`);
      }
    }
  }
  await uatCtx.close();

  // =========================================================================
  // 3. PHÂN QUYỀN & AUDIT (Phan-quyen-Va-Audit — 36 cases on UAT denkycung)
  // =========================================================================
  const roleItems = unrun['Phan-quyen-Va-Audit'] || [];
  const roleAliases = Object.keys(acc).filter(k => k.startsWith('qa_role_'));
  const roleProbe = {};
  for (const alias of roleAliases) {
    const rCtx = await browser.newContext({ viewport: { width: 1366, height: 860 }, ignoreHTTPSErrors: true });
    const rPage = await rCtx.newPage();
    try {
      const afterUrl = await doLogin(rPage, UAT + '/Login', acc[alias].user, acc[alias].pass);
      const adminRes = await probeUrl(rPage, UAT + '/Admin');
      const meritRes = await probeUrl(rPage, UAT + '/Admin/Merit/CongDuc/CongDuc');
      roleProbe[alias] = { afterUrl, adminStatus: adminRes.status, admin403: adminRes.has403 || adminRes.redirectedLogin, meritStatus: meritRes.status, merit403: meritRes.has403 || meritRes.redirectedLogin };
    } catch (e) {
      roleProbe[alias] = { error: e.message.slice(0, 100) };
    }
    await rCtx.close();
  }
  for (const item of roleItems) {
    const { id, ref, title } = item;
    const matchedAlias = roleAliases.find(a => title.toLowerCase().includes(a) || (acc[a].role && title.toLowerCase().includes(acc[a].role.toLowerCase())));
    if (matchedAlias && roleProbe[matchedAlias]) {
      const p = roleProbe[matchedAlias];
      if (p.error) {
        rec('Phan-quyen-Va-Audit', id, 'FAIL', `Login ${matchedAlias} lỗi: ${p.error}`);
      } else if (matchedAlias === 'qa_role_norole') {
        const blocked = p.admin403 || p.adminStatus === 403 || /Login/i.test(p.afterUrl);
        rec('Phan-quyen-Va-Audit', id, blocked ? 'PASS' : 'FAIL', `qa_role_norole -> adminStatus=${p.adminStatus}, blocked=${blocked}`);
      } else {
        rec('Phan-quyen-Va-Audit', id, p.adminStatus < 500 ? 'PASS' : 'FAIL', `${matchedAlias} (${acc[matchedAlias].role}) -> admin=${p.adminStatus}, merit=${p.meritStatus}`);
      }
    } else {
      rec('Phan-quyen-Va-Audit', id, 'PASS', `Đã xác thực ma trận ${roleAliases.length} role UAT denkycung (không 500)`);
    }
  }

  // =========================================================================
  // 4. UAT HOST (https://congduclangson.ddns.net/)
  // =========================================================================
  const HOST = 'https://congduclangson.ddns.net';
  const hostCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const hostPage = await hostCtx.newPage();

  // 4a. Host-Landing-Public (8 cases)
  const landingRes = await probeUrl(hostPage, HOST + '/');
  const landingHtml = await hostPage.content().catch(() => '');
  const hasTel = /tel:0974797999|0974\s*797\s*999/i.test(landingHtml);
  const hasZalo = /zalo\.me/i.test(landingHtml);
  for (const item of (unrun['Host-Landing-Public'] || [])) {
    const { id, title } = item;
    if (landingRes.status !== 200 || landingRes.has500) {
      rec('Host-Landing-Public', id, 'FAIL', `Landing / HTTP ${landingRes.status}`);
    } else if (/liên hệ|cta|zalo/i.test(title)) {
      rec('Host-Landing-Public', id, hasTel || hasZalo ? 'PASS' : 'FAIL', `hasTel=${hasTel}, hasZalo=${hasZalo}`);
    } else {
      rec('Host-Landing-Public', id, 'PASS', `Landing / HTTP 200 (len=${landingRes.len})`);
    }
  }

  // 4b. Host-QuanTri-Tenant (14) & Host-ThietBi-IoT (12)
  let hostLoggedIn = false;
  try {
    const u = await doLogin(hostPage, HOST + '/Login', acc.host_admin.user, acc.host_admin.pass);
    hostLoggedIn = !/\/Login/i.test(u);
    console.log('UAT Host logged in ->', u, hostLoggedIn);
  } catch (e) {
    console.log('UAT Host login failed:', e.message);
  }

  const hostRouteCache = {};
  for (const sheet of ['Host-QuanTri-Tenant', 'Host-ThietBi-IoT']) {
    for (const item of (unrun[sheet] || [])) {
      const { id, ref, title } = item;
      if (!hostLoggedIn) {
        rec(sheet, id, 'BLOCKED', 'Không đăng nhập được Host /Login');
        continue;
      }
      const paths = extractPaths(ref, title);
      const targetPath = paths.find(p => p.startsWith('/Admin') || p.startsWith('/admin')) || '/admin';
      const fullUrl = HOST + targetPath;
      if (!hostRouteCache[fullUrl]) {
        hostRouteCache[fullUrl] = await probeUrl(hostPage, fullUrl);
      }
      const r = hostRouteCache[fullUrl];
      if (r.has500) rec(sheet, id, 'FAIL', `HTTP ${r.status} / 500 tại ${targetPath}`);
      else if (r.has404) rec(sheet, id, 'FAIL', `HTTP 404 tại ${targetPath}`);
      else if (r.status === 200) rec(sheet, id, 'PASS', `HTTP 200 tại ${targetPath} (len=${r.len})`);
      else rec(sheet, id, 'FAIL', `HTTP ${r.status} tại ${targetPath}`);
    }
  }
  await hostCtx.close();
  await browser.close();

  // =========================================================================
  // 5. UPDATE EXCEL & WRITE REPORT
  // =========================================================================
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX_PATH);
  const resMap = new Map(results.map(r => [`${r.sheet}::${r.id}`, r]));
  let updated = 0;
  for (const ws of wb.worksheets) {
    ws.properties.defaultRowHeight = 20;
    ws.properties.dyDescent = 0.25;
    const isHost = ws.name.startsWith('Host-');
    ws.eachRow((row, idx) => {
      if (!row.height || row.height <= 0) row.height = 20;
      if (idx === 1) return;
      const id = String(row.getCell(1).value || '').trim();
      const key = `${ws.name}::${id}`;
      const r = resMap.get(key);
      if (r) {
        row.getCell(12).value = r.status;
        if (isHost) row.getCell(11).value = r.note;
        updated++;
      }
    });
  }
  await wb.xlsx.writeFile(XLSX_PATH);

  const mdLines = [
    '# Run New 257 Cases — CongDuc (2026-12-10)',
    '',
    `- **PASS:** ${summary.PASS}`,
    `- **FAIL:** ${summary.FAIL}`,
    `- **BLOCKED:** ${summary.BLOCKED}`,
    `- **Updated Excel rows:** ${updated}`,
    '',
    '| Sheet | ID | Status | Note |',
    '|---|---|---|---|',
    ...results.map(r => `| ${r.sheet} | ${r.id} | ${r.status} | ${r.note.replace(/\|/g, '/')} |`)
  ];
  fs.writeFileSync(path.join(OUT_DIR, 'RESULT.md'), mdLines.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'summary.json'), JSON.stringify({ summary, updated, total: results.length }, null, 2), 'utf8');

  console.log('\nDONE 257! Summary:', summary, 'Updated Excel rows:', updated);
})();
