import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
const { chromium } = require('../../../node_modules/playwright');

const BASE = 'https://congduc-qc.qchub.vn';
const USER = 'admin';
const PASS = 'Qc@06#286';

const OUT_DIR = path.resolve('TestTenant/projects/CongDuc/results/verify-rft-28-20261211');
const EV_DIR = path.join(OUT_DIR, 'evidence');
fs.mkdirSync(EV_DIR, { recursive: true });

const results = [];
function record(id, title, status, detail, screenshot = null) {
  results.push({ id, title, status, detail, screenshot });
  console.log(`[${status}] #${id} ${title}\n   -> ${detail}`);
}

async function login(page) {
  await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
  if (!page.url().toLowerCase().includes('/login')) return;
  await page.locator('input[name="UserName"], input#UserName, input[type="text"]').first().fill(USER);
  await page.locator('input[name="Password"], input#Password, input[type="password"]').first().fill(PASS);
  await Promise.all([
    page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {}),
    page.locator('button[type="submit"], input[type="submit"]').first().click(),
  ]);
  await page.waitForTimeout(600);
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);

  await login(page);

  // Discover all sidebar links
  const menuLinks = await page.locator('#ta-left-sidebar a[href], .left-sidebar a[href], aside a[href]').evaluateAll(els =>
    els.map(e => ({ text: (e.innerText || '').trim().replace(/\s+/g, ' '), href: e.getAttribute('href') || '' }))
      .filter(x => x.href && x.href !== '#' && !x.href.startsWith('javascript'))
  );
  const findHref = (re) => {
    const m = menuLinks.find(l => re.test(l.text) || re.test(l.href));
    if (!m) return null;
    return m.href.startsWith('http') ? m.href : `${BASE}${m.href}`;
  };
  console.log('Discovered menu links:', menuLinks.length);
  fs.writeFileSync(path.join(OUT_DIR, 'menu-links.json'), JSON.stringify(menuLinks, null, 2));

  // #9156: Menu scroll when all dropdowns expanded
  {
    const info = await page.evaluate(() => {
      const sb = document.querySelector('#ta-left-sidebar, .left-sidebar, aside');
      if (!sb) return { err: 'no sidebar' };
      sb.querySelectorAll('.collapse, ul.collapse').forEach(c => c.classList.add('show'));
      const scroller = sb.querySelector('.menu-admin, .ta-left-sidebar-content, ul') || sb;
      sb.scrollTop = sb.scrollHeight;
      scroller.scrollTop = scroller.scrollHeight;
      const allItems = Array.from(sb.querySelectorAll('a, span'));
      const caiDat = allItems.find(n => /^Cài đặt$|^Settings$/i.test((n.textContent || '').trim()));
      const r = caiDat ? caiDat.getBoundingClientRect() : null;
      return {
        sbScrollH: sb.scrollHeight, sbClientH: sb.clientHeight, sbOverflowY: getComputedStyle(sb).overflowY,
        caiDatFound: !!caiDat,
        caiDatRect: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), inView: r.bottom <= window.innerHeight && r.top >= 0 } : null
      };
    });
    const shot = 'deep_9156_menu.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9156, '[Quản trị / Menu] Mở hết dropdown không scroll được tới Cài đặt',
      (info.caiDatRect && info.caiDatRect.inView) ? 'PASS' : 'FAIL',
      JSON.stringify(info), shot);
  }

  // #9112, #9113, #9146: Quản lý công đức
  const qlcdUrl = findHref(/Quản lý công đức/i) || `${BASE}/Admin/Merit/CongDuc/CongDuc`;
  {
    await page.goto(qlcdUrl, { waitUntil: 'networkidle', timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(800);
    const shot = 'deep_9112_9113_qlcd.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });

    // #9112
    const badges = await page.locator('table td .badge, table td span, table td div').evaluateAll(els =>
      els.filter(e => /Chờ thanh toán|Chờ đối soát/i.test((e.innerText || '').trim()) && e.children.length === 0)
        .slice(0, 6)
        .map(e => {
          const r = e.getBoundingClientRect();
          const p = e.parentElement.getBoundingClientRect();
          return { text: e.innerText.trim(), w: Math.round(r.width), h: Math.round(r.height), clipped: r.right > p.right + 2 || e.scrollWidth > e.clientWidth + 2 };
        })
    );
    record(9112, '[Quản trị / Quản lí công đức] UI che mất trạng thái Chờ thanh toán/Chờ đối soát',
      badges.length === 0 ? 'NEEDS_CHECK' : (badges.every(b => !b.clipped) ? 'PASS' : 'FAIL'),
      `URL=${qlcdUrl}, badges=${JSON.stringify(badges)}`, shot);

    // #9113
    const filterCheck = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('main input, main select, .ta-content input, .ta-content select'))
        .filter(e => e.offsetParent !== null && e.type !== 'hidden');
      const overlaps = [];
      for (let i = 0; i < inputs.length; i++) {
        const a = inputs[i].getBoundingClientRect();
        for (let j = i + 1; j < inputs.length; j++) {
          const b = inputs[j].getBoundingClientRect();
          const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (ox > 4 && oy > 4) overlaps.push([inputs[i].name || inputs[i].placeholder, inputs[j].name || inputs[j].placeholder]);
        }
      }
      return { visibleFilterControls: inputs.length, overlaps };
    });
    record(9113, '[Quản trị / Quản lí công đức] Phần lọc và tìm kiếm lỗi UI',
      filterCheck.overlaps.length === 0 ? 'PASS' : 'FAIL',
      JSON.stringify(filterCheck), shot);

    // #9146: Click star button
    const starBtn = page.locator('table button:has(i.fa-star), table a:has(i.fa-star), table button[title*="Bảng vàng"], table button[onclick*="BangVang"], table .btn-star, table i.fa-star').first();
    if (await starBtn.count()) {
      let reloaded = false;
      const onNav = () => { reloaded = true; };
      page.on('framenavigated', onNav);
      await starBtn.click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(1200);
      page.off('framenavigated', onNav);
      // restore
      await starBtn.click({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(500);
      record(9146, '[Quản trị / Quản lý công đức] Click dấu sao Bảng vàng reload toàn trang',
        !reloaded ? 'PASS' : 'FAIL',
        `reloaded=${reloaded}`);
    } else {
      const tableBtns = await page.locator('table tbody tr').first().locator('button, a').evaluateAll(els => els.map(e => ({ text: e.innerText.trim(), cls: e.className, html: e.innerHTML.slice(0, 80) })));
      record(9146, '[Quản trị / Quản lý công đức] Click dấu sao Bảng vàng reload toàn trang', 'NEEDS_CHECK',
        `No star button matched. Row1 buttons=${JSON.stringify(tableBtns.slice(0, 6))}`);
    }
  }

  // #9140, #9163, #9164: Ghi nhận công đức
  {
    await page.goto(qlcdUrl, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    const addBtn = page.locator('a:has-text("Ghi nhận"), button:has-text("Ghi nhận")').first();
    if (await addBtn.count()) {
      await addBtn.click({ timeout: 5000 }).catch(() => {});
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(700);
    }
    const dtVal = await page.locator('#ReceivedAt, input[name*="ReceivedAt"], input[type="datetime-local"]').first().inputValue().catch(() => '');
    const nowVN = new Date(Date.now() + 7 * 3600 * 1000);
    const expH = nowVN.getUTCHours();
    const m = dtVal.match(/T(\d{2}):(\d{2})/);
    const hasSec = /T\d{2}:\d{2}:\d{2}/.test(dtVal);
    const hDiff = m ? Math.abs(parseInt(m[1], 10) - expH) : 99;
    const shot9140 = 'deep_9140_received_at.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9140) });
    record(9140, '[Quản trị / Ghi nhận công đức] Ngày nhận hiển thị giờ UTC và chi tiết tới giây/tích tắc',
      (hDiff <= 1 && !hasSec && dtVal.length > 0) ? 'PASS' : 'FAIL',
      `URL=${page.url()}, ReceivedAt="${dtVal}", expectedVN_hour=${expH}, hasSec=${hasSec}`, shot9140);

    // #9163: Chọn số tiền, không nhập trường nào -> Lưu & cấp phiếu
    const amtBtn = page.locator('button:has-text("100.000"), button:has-text("50.000")').first();
    if (await amtBtn.count()) await amtBtn.click().catch(() => {});
    const saveBtn = page.locator('button:has-text("Lưu & cấp phiếu"), button:has-text("Lưu và cấp phiếu"), button[type="submit"]').first();
    if (await saveBtn.count()) await saveBtn.click().catch(() => {});
    await page.waitForTimeout(800);
    const errs9163 = (await page.locator('.text-danger, .field-validation-error, .invalid-feedback').allInnerTexts()).map(s => s.trim()).filter(Boolean);
    const extra9163 = errs9163.some(t => /địa chỉ|sđt|điện thoại|email/i.test(t));
    const shot9163 = 'deep_9163_validate.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9163) });
    record(9163, '[Quản trị / Ghi nhận công đức] Chọn số tiền, không nhập gì -> cảnh báo cả Địa chỉ, SĐT, Email',
      (!extra9163 && errs9163.length > 0) ? 'PASS' : (errs9163.length === 0 ? 'NEEDS_CHECK' : 'FAIL'),
      `errors=${JSON.stringify(errs9163)}`, shot9163);

    // #9164: Không nhập số tiền, chỉ nhập Họ tên
    await page.reload({ waitUntil: 'networkidle', timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(600);
    const amtInput = page.locator('input[name*="Amount"], input[id*="Amount"]').first();
    if (await amtInput.count()) await amtInput.fill('').catch(() => {});
    const nameInput = page.locator('input[name*="DonorName"], input[name*="FullName"], input[id*="DonorName"], input[placeholder*="Họ tên"]').first();
    if (await nameInput.count()) await nameInput.fill('QA Verify 9164').catch(() => {});
    const beforeUrl = page.url();
    if (await saveBtn.count()) await saveBtn.click().catch(() => {});
    await page.waitForTimeout(1000);
    const errs9164 = (await page.locator('.text-danger, .field-validation-error, .invalid-feedback, .alert-danger').allInnerTexts()).map(s => s.trim()).filter(Boolean);
    const shot9164 = 'deep_9164_zero_amount.png';
    await page.screenshot({ path: path.join(EV_DIR, shot9164) });
    record(9164, '[Quản trị / Ghi nhận công đức] Không nhập số tiền, chỉ nhập Họ tên vẫn cho lưu = 0 VNĐ',
      (page.url() === beforeUrl && errs9164.length > 0) ? 'PASS' : 'FAIL',
      `stayed=${page.url() === beforeUrl}, urlAfter=${page.url()}, errors=${JSON.stringify(errs9164)}`, shot9164);
  }

  // #9116: Phiếu chi đã duyệt/đã chốt
  const chiUrl = findHref(/Quản lý chi|Phiếu chi/i) || `${BASE}/Admin/Merit/CongDuc/Chi`;
  {
    await page.goto(chiUrl, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    const row = page.locator('table tbody tr').filter({ hasText: /Đã duyệt|Đã chốt/i }).first();
    if (await row.count()) {
      const actText = await row.locator('td').last().innerText();
      const hasEdit = (await row.locator('button:has-text("Sửa"), a:has-text("Sửa")').count()) > 0;
      const viewBtn = row.locator('button:has-text("Xem"), a:has-text("Xem")').first();
      let modalHasSave = false;
      if (await viewBtn.count()) {
        await viewBtn.click().catch(() => {});
        await page.waitForTimeout(600);
        const mTxt = await page.locator('.modal.show').first().innerText().catch(() => '');
        modalHasSave = /Lưu & gửi duyệt|Lưu và gửi duyệt/i.test(mTxt);
      }
      const shot = 'deep_9116_chi.png';
      await page.screenshot({ path: path.join(EV_DIR, shot) });
      record(9116, '[Quản trị / Phiếu chi] Phiếu đã duyệt/đã chốt vẫn mở popup sửa & nút Lưu & gửi duyệt',
        (!hasEdit && !modalHasSave) ? 'PASS' : 'FAIL',
        `URL=${chiUrl}, actions="${actText.trim()}", hasEdit=${hasEdit}, modalHasSave=${modalHasSave}`, shot);
    } else {
      record(9116, '[Quản trị / Phiếu chi] Phiếu đã duyệt/đã chốt vẫn mở popup sửa & nút Lưu & gửi duyệt', 'NEEDS_CHECK',
        `URL=${chiUrl}, no approved/closed row found`);
    }
  }

  // #9119: Dấu * Đối soát két & Loại hiện vật
  const dskUrl = findHref(/Đối soát két/i) || `${BASE}/Admin/Merit/CongDuc/DoiSoatKet`;
  const lhvUrl = findHref(/Loại hiện vật/i) || `${BASE}/Admin/Merit/CongDuc/LoaiHienVat`;
  {
    await page.goto(dskUrl, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    const b1 = page.locator('button:has-text("Lập biên bản"), a:has-text("Lập biên bản"), button:has-text("Thêm")').first();
    if (await b1.count()) await b1.click().catch(() => {});
    await page.waitForTimeout(600);
    const dskLabels = (await page.locator('label').allInnerTexts()).map(s => s.trim()).filter(Boolean);
    const dskOk = dskLabels.some(l => /Số tiền đếm trong két/i.test(l) && l.includes('*'));

    await page.goto(lhvUrl, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    const b2 = page.locator('button:has-text("Thêm"), a:has-text("Thêm")').first();
    if (await b2.count()) await b2.click().catch(() => {});
    await page.waitForTimeout(600);
    const lhvLabels = (await page.locator('label').allInnerTexts()).map(s => s.trim()).filter(Boolean);
    const lhvOk = lhvLabels.some(l => /Tên loại hiện vật/i.test(l) && l.includes('*'));
    record(9119, '[Quản trị] Trường bắt buộc thiếu dấu * (Đối soát két, Loại hiện vật)',
      (dskOk && lhvOk) ? 'PASS' : 'FAIL',
      `dskUrl=${dskUrl} dskOk=${dskOk} (${dskLabels.filter(l=>/Số tiền/i.test(l)).join(', ')}) | lhvUrl=${lhvUrl} lhvOk=${lhvOk} (${lhvLabels.filter(l=>/Tên loại/i.test(l)).join(', ')})`);
  }

  // #9129, #9130, #9131: Điểm tiếp nhận
  const dtnUrl = findHref(/Điểm tiếp nhận/i) || `${BASE}/Admin/Merit/CongDuc/DiemTiepNhan`;
  {
    await page.goto(dtnUrl, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(600);
    const addBtn = page.locator('button:has-text("Thêm"), button:has-text("Tạo"), a:has-text("Thêm")').first();
    if (await addBtn.count()) await addBtn.click().catch(() => {});
    await page.waitForTimeout(700);
    const modal = page.locator('.modal.show, .modal[style*="display: block"]').first();
    const mTxt = (await modal.count()) ? await modal.innerText() : await page.locator('main, .ta-content').first().innerText().catch(() => '');
    const shot = 'deep_9129_9130_9131_dtn.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });

    record(9129, '[Quản trị / Điểm tiếp nhận] Tên trạng thái điểm («Đang dùng», «Tạm ẩn»)',
      (!/Đang dùng|Tạm ẩn/i.test(mTxt) && /Đang hoạt động|Ngừng hoạt động/i.test(mTxt)) ? 'PASS' : 'FAIL',
      `URL=${dtnUrl}, hasOld=${/Đang dùng|Tạm ẩn/i.test(mTxt)}, hasNew=${/Đang hoạt động|Ngừng hoạt động/i.test(mTxt)}`, shot);

    const codeEl = page.locator('.modal.show input[name*="Code"], .modal.show input[id*="Code"], .modal.show input[readonly], .modal.show input[disabled]').first();
    const codeState = (await codeEl.count()) ? await codeEl.evaluate(el => ({ disabled: el.disabled, readOnly: el.readOnly, pe: getComputedStyle(el).pointerEvents, cursor: getComputedStyle(el).cursor })) : null;
    record(9130, '[Quản trị / Điểm tiếp nhận] Mã điểm tự động vẫn hiện trỏ chuột',
      (codeState && (codeState.disabled || codeState.pe === 'none')) ? 'PASS' : 'FAIL',
      `codeState=${JSON.stringify(codeState)}`, shot);

    record(9131, '[Quản trị / Điểm tiếp nhận] Popup tạo điểm thừa Thứ tự và Biểu tượng',
      (!/Thứ tự/i.test(mTxt) && !/Biểu tượng/i.test(mTxt)) ? 'PASS' : 'FAIL',
      `hasThuTu=${/Thứ tự/i.test(mTxt)}, hasBieuTuong=${/Biểu tượng/i.test(mTxt)}`, shot);
  }

  // #9135: Tiếp nhận công đức — Phiên làm việc của bạn (chênh 7 tiếng)
  {
    await page.goto(`${BASE}/tiep-nhan-cong-duc`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(700);
    // Click first point card if any to see session time
    const pt = page.locator('button:has-text("Chọn"), .point-card, .card:has-text("trực")').first();
    if (await pt.count()) await pt.click().catch(() => {});
    await page.waitForTimeout(600);
    const txt = await page.locator('body').innerText();
    const m = txt.match(/Phiên làm việc[\s\S]{0,180}/i);
    const shot = 'deep_9135_session.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9135, '[Tiếp nhận công đức] Phiên làm việc của bạn hiển thị sai giờ (chênh 7 tiếng)',
      'NEEDS_CHECK',
      `Text: ${JSON.stringify(m ? m[0].replace(/\s+/g, ' ') : 'Not found')}`, shot);
  }

  // #9144: Tạo mới Tin tức
  const newsUrl = findHref(/Tin tức|News/i) || `${BASE}/Admin/Contents/ContentItems`;
  {
    await page.goto(newsUrl, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    const createBtn = page.locator('a:has-text("Tạo"), a:has-text("Thêm"), button:has-text("Tạo")').first();
    if (await createBtn.count()) {
      await createBtn.click().catch(() => {});
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(600);
    }
    const labels = (await page.locator('label').allInnerTexts()).map(s => s.trim()).filter(Boolean);
    const pubBtn = page.locator('button[name="submit.Publish"], button:has-text("Tạo tin"), button:has-text("Xuất bản"), button[type="submit"]').first();
    if (await pubBtn.count()) {
      await pubBtn.click().catch(() => {});
      await page.waitForTimeout(800);
    }
    const errs = (await page.locator('.text-danger, .validation-summary-errors, .field-validation-error, .alert-danger').allInnerTexts()).map(s => s.trim()).filter(Boolean);
    const shot = 'deep_9144_news.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    const hasEng = /A value is required|field is required/i.test(errs.join(' '));
    record(9144, '[Quản trị / Tạo mới Tin tức] Validation tiếng Anh & dấu * không khớp',
      (!hasEng && errs.length > 0) ? 'PASS' : 'FAIL',
      `URL=${page.url()}, errs=${JSON.stringify(errs)}, labels=${JSON.stringify(labels.filter(l => /Tiêu đề|Nội dung|Liên kết|Chuyên mục/i.test(l)))}`, shot);
  }

  // #9158: Đổi ngôn ngữ sang tiếng Anh
  {
    await page.goto(`${BASE}/Admin`, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    const langLinks = await page.locator('header a, nav a, .navbar a, .dropdown-menu a').evaluateAll(els =>
      els.map(e => ({ text: (e.innerText || '').trim(), href: e.getAttribute('href') || '' }))
        .filter(x => /en|english|ngôn ngữ|language|culture/i.test(x.text + ' ' + x.href))
    );
    const shot = 'deep_9158_lang.png';
    await page.screenshot({ path: path.join(EV_DIR, shot) });
    record(9158, '[Quản trị / Menu / Đa ngôn ngữ] Đổi ngôn ngữ sang tiếng Anh nhưng menu vẫn tiếng Việt',
      'NEEDS_CHECK',
      `Found lang controls: ${JSON.stringify(langLinks)}`, shot);
  }

  fs.writeFileSync(path.join(OUT_DIR, 'results-deep15.json'), JSON.stringify(results, null, 2));
  await browser.close();
}

run().catch(e => { console.error(e); process.exit(1); });
