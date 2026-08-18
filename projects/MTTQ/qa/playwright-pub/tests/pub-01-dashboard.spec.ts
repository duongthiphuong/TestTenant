import { test, expect } from '@playwright/test';
import { ENV } from './env';
import { homeSel, safeCount } from './selectors';
import {
  collectResponses,
  findInternalLeaks,
  gotoHome,
  lookupByCode,
  readHomeTable,
  requireFixture,
  searchHome,
} from './helpers';
import {
  applyFilter,
  findSelectByHint,
  hasHorizontalOverflow,
  readColumn,
  readStatCard,
  readTotalResults,
  realOptions,
} from './dom';

// PUB-01 Dashboard công khai — 15 case (PUB-01.1 … PUB-01.15) của CASE-LIST-pub-int-rpt.md.
// Case đọc-only, KHÔNG mutate dữ liệu. Case cần fixture sẽ skip kèm lý do nếu chưa `npm run seed`.

test.describe('PUB-01 Dashboard công khai', () => {
  test('PUB-01.1 [P0 · Negative · Functional] Hồ sơ chưa qua B1 không hiển thị trên Dashboard công khai', async ({ page }) => {
    const fix = requireFixture('FIX-01');
    const maHoSo = fix.maHoSo!;

    // Cách 1 — tìm theo mã.
    const bySearch = await searchHome(page, maHoSo);
    expect(bySearch.tableText, `hồ sơ ở B1 (${maHoSo}) không được xuất hiện khi tìm theo mã`).not.toContain(maHoSo);
    expect(bySearch.rowCount, 'phải 0 kết quả').toBe(0);

    // Cách 2 — lọc theo lĩnh vực rồi duyệt hết các trang.
    await gotoHome(page);
    const linhVuc = await findSelectByHint(page, /Lĩnh vực/i);
    test.skip(!linhVuc, 'Không tìm thấy dropdown "Lĩnh vực" trên trang chủ — cần dò UI (D-xx)');
    const opts = await realOptions(linhVuc!);
    expect(opts.length, 'dropdown Lĩnh vực phải có option').toBeGreaterThan(0);
    await applyFilter(page, linhVuc!, opts[0].value);

    let found = false;
    for (let pageNo = 1; pageNo <= 40 && !found; pageNo++) {
      const { tableText } = await readHomeTable(page);
      if (tableText.includes(maHoSo)) found = true;
      const next = homeSel.nextPageButton(page);
      if ((await safeCount(next)) === 0 || (await next.isDisabled().catch(() => true))) break;
      await next.click();
      await page.waitForTimeout(700);
    }
    expect(found, `mã ${maHoSo} không được xuất hiện ở bất kỳ trang nào khi lọc theo lĩnh vực`).toBe(false);

    // Không có lỗi trang.
    expect(await page.locator('body').innerText()).not.toMatch(/stack trace|Exception|Lỗi máy chủ/i);
  });

  test('PUB-01.2 [P0 · Positive · Functional] Hồ sơ đã qua B1 xuất hiện trên Dashboard với nhãn hợp lệ', async ({ page }) => {
    const fix = requireFixture('FIX-02');
    const maHoSo = fix.maHoSo!;

    await gotoHome(page);
    const trangThai = await findSelectByHint(page, /Trạng thái/i);
    const validLabels = trangThai ? (await realOptions(trangThai)).map((o) => o.label) : [];

    const res = await searchHome(page, maHoSo);

    // FLAG SUSPECTED-GAP + PHÁT HIỆN-A (Q-MTTQ-28): thời điểm hồ sơ vào danh sách trang chủ chưa xác định.
    // Nếu 0 dòng, đó CHÍNH LÀ phát hiện cần báo cáo — fail kèm thông điệp trỏ thẳng tới Q-MTTQ-28.
    expect(
      res.rowCount,
      `PHÁT HIỆN-A / Q-MTTQ-28: hồ sơ ${maHoSo} đã qua B1 ("Vào hàng xử lý") nhưng KHÔNG có trong danh sách trang chủ. ` +
        'Cần đối chiếu dev: có lớp công khai thứ 2 (nút "Công khai trang chủ") hay đây là lỗi?',
    ).toBe(1);

    const statuses = await readColumn(page, /Trạng thái/i);
    expect(statuses.length, 'không đọc được cột Trạng thái').toBeGreaterThan(0);
    if (validLabels.length) {
      expect(
        validLabels.some((l) => statuses[0].includes(l) || l.includes(statuses[0])),
        `nhãn trạng thái "${statuses[0]}" phải là 1 trong các nhãn của dropdown lọc: ${validLabels.join(' / ')}`,
      ).toBe(true);
    }

    const html = await page.content();
    expect(findInternalLeaks(html), 'HTML source rò rỉ mã stage nội bộ').toEqual([]);
  });

  test('PUB-01.3 [P1 · Negative · Functional] Hồ sơ đã hủy tiếp nhận không hiển thị công khai', async ({ page }) => {
    const fix = requireFixture('FIX-10');

    const res = await searchHome(page, fix.maHoSo!);
    expect(res.rowCount, 'hồ sơ đã hủy tiếp nhận phải cho 0 kết quả trên trang chủ').toBe(0);

    test.skip(!fix.maTraCuu, 'Fixture FIX-10 không có mã tra cứu — không kiểm được nhánh /tra-cuu');
    const text = await lookupByCode(page, fix.maTraCuu!);
    // Chấp nhận 2 nhánh: báo không tìm thấy, HOẶC hiện trạng thái đã hủy — nhưng KHÔNG lộ nội dung.
    const saysNotFound = /không tìm thấy|không tồn tại|không hợp lệ/i.test(text);
    const saysCancelled = /đã hủy|hủy tiếp nhận|từ chối tiếp nhận/i.test(text);
    expect(
      saysNotFound || saysCancelled,
      `/tra-cuu phải báo không tìm thấy hoặc nêu trạng thái đã hủy. Text nhận được: ${text.slice(0, 300)}`,
    ).toBe(true);
    expect(
      text,
      'hồ sơ đã hủy KHÔNG được hiển thị nội dung/tiến trình như hồ sơ đang xử lý',
    ).not.toContain(fix.contentMark!);
  });

  test('PUB-01.4 [P1 · Positive · UI] Nhãn trạng thái bằng tiếng Việt, không lộ code nội bộ', async ({ page }) => {
    await gotoHome(page);
    const trangThai = await findSelectByHint(page, /Trạng thái/i);
    test.skip(!trangThai, 'Không tìm thấy dropdown "Trạng thái" trên trang chủ — cần dò UI (D-xx)');

    const opts = await realOptions(trangThai!);
    expect(opts.length, 'dropdown Trạng thái phải có ít nhất 1 option thật').toBeGreaterThan(0);

    const leaksByOption: string[] = [];
    for (const opt of opts) {
      // Nhãn trong dropdown phải là tiếng Việt có nghĩa, không phải tên enum.
      expect(opt.label, `option "${opt.label}" trông như tên enum, không phải nhãn tiếng Việt`)
        .not.toMatch(/^[A-Z][A-Z0-9_]{2,}$/);

      await applyFilter(page, trangThai!, opt.value);
      const cells = await readColumn(page, /Trạng thái/i);
      for (const c of cells) {
        expect(c, `giá trị cột Trạng thái "${c}" (lọc "${opt.label}") trông như mã nội bộ`)
          .not.toMatch(/^[A-Z][A-Z0-9_]{2,}$/);
      }
      const leaks = findInternalLeaks(await page.content());
      if (leaks.length) leaksByOption.push(`${opt.label}: ${leaks.join(',')}`);
    }
    expect(leaksByOption, 'HTML source lộ enum/mã stage nội bộ').toEqual([]);
  });

  test('PUB-01.5 [P0 · Positive · Security] Hồ sơ ẩn danh: cột Người gửi hiện "Ẩn danh"', async ({ page }) => {
    const fix = requireFixture('FIX-09');

    const res = await searchHome(page, fix.maHoSo!);
    expect(res.rowCount, `không tìm thấy hồ sơ ẩn danh ${fix.maHoSo} trên trang chủ`).toBe(1);

    const senders = await readColumn(page, /Người gửi|Người kiến nghị/i);
    expect(senders.length, 'không đọc được cột "Người gửi"').toBeGreaterThan(0);
    expect(senders[0], 'cột Người gửi của hồ sơ ẩn danh phải hiện đúng chữ "Ẩn danh"').toMatch(/Ẩn danh/i);

    // Không được lộ SĐT / email / địa chỉ ở bất kỳ vị trí nào của dòng.
    const rowText = res.tableText;
    expect(rowText, 'dòng hồ sơ ẩn danh lộ chuỗi giống số điện thoại').not.toMatch(/\b0\d{9,10}\b/);
    expect(rowText, 'dòng hồ sơ ẩn danh lộ chuỗi giống email').not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
  });

  test('PUB-01.5b [P0 · Positive · Security] Đối chứng chỉ-đọc trên hồ sơ ẩn danh THẬT của công dân', async ({ page }) => {
    // {hoSoThat_anDanh} — CHỈ ĐỌC, tuyệt đối không mutate (§0.2).
    const res = await searchHome(page, ENV.hoSoThat_anDanh);
    test.skip(res.rowCount === 0, `Hồ sơ đối chứng ${ENV.hoSoThat_anDanh} không còn trên trang chủ — cập nhật §0.2`);
    expect(res.tableText, 'hồ sơ ẩn danh thật lộ chuỗi giống số điện thoại').not.toMatch(/\b0\d{9,10}\b/);
    expect(res.tableText, 'hồ sơ ẩn danh thật lộ chuỗi giống email').not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
  });

  test('PUB-01.6 [P1 · Positive · Security] Ghi chú nội bộ không lộ trên trang công khai', async ({ page }) => {
    const fix = requireFixture('FIX-02');
    const note = fix.internalNoteMark!;

    const cap = collectResponses(page);
    const res = await searchHome(page, fix.maHoSo!);
    const homeHtml = await page.content();

    let lookupText = '';
    let lookupHtml = '';
    if (fix.maTraCuu) {
      lookupText = await lookupByCode(page, fix.maTraCuu);
      lookupHtml = await page.content();
    }
    cap.stop();

    // 3 lớp: text hiển thị, HTML source, payload API.
    expect(res.tableText, 'ghi chú nội bộ lộ trong text bảng trang chủ').not.toContain(note);
    expect(homeHtml, 'ghi chú nội bộ lộ trong HTML source trang chủ').not.toContain(note);
    expect(lookupText, 'ghi chú nội bộ lộ trong text trang /tra-cuu').not.toContain(note);
    expect(lookupHtml, 'ghi chú nội bộ lộ trong HTML source trang /tra-cuu').not.toContain(note);
    expect(cap.all(), 'ghi chú nội bộ lộ trong response API của trang công khai').not.toContain(note);
  });

  test('PUB-01.7 [P1 · Positive · Functional] Lọc theo lĩnh vực ra đúng danh sách', async ({ page }) => {
    await gotoHome(page);
    const totalBefore = await readTotalResults(page);

    const linhVuc = await findSelectByHint(page, /Lĩnh vực/i);
    test.skip(!linhVuc, 'Không tìm thấy dropdown "Lĩnh vực" — cần dò UI (D-xx)');

    const opts = await realOptions(linhVuc!);
    // Ưu tiên {linhVucLon} của §0.2; nếu snapshot đã lỗi thời thì lấy option đầu và ghi chú.
    const target =
      opts.find((o) => o.label.toUpperCase().startsWith(ENV.snapshot.linhVucLonPrefix.toUpperCase())) ?? opts[0];
    test.info().annotations.push({ type: 'data', description: `lĩnh vực đã lọc: ${target.label}` });

    await applyFilter(page, linhVuc!, target.value);
    const values = await readColumn(page, /Lĩnh vực/i);
    expect(values.length, 'lọc xong phải có ít nhất 1 dòng để kiểm').toBeGreaterThan(0);
    for (const v of values) {
      expect(v.toUpperCase(), `dòng có lĩnh vực "${v}" lọt qua bộ lọc "${target.label}"`)
        .toContain(target.label.toUpperCase().slice(0, 20));
    }

    const totalAfter = await readTotalResults(page);
    if (totalBefore !== null && totalAfter !== null) {
      expect(totalAfter, 'tổng sau khi lọc phải ≤ tổng khi không lọc').toBeLessThanOrEqual(totalBefore);
    }
  });

  test('PUB-01.8 [P1 · Positive · Functional] Lọc theo trạng thái ra đúng danh sách', async ({ page }) => {
    await gotoHome(page);
    const trangThai = await findSelectByHint(page, /Trạng thái/i);
    test.skip(!trangThai, 'Không tìm thấy dropdown "Trạng thái" — cần dò UI (D-xx)');

    const opts = await realOptions(trangThai!);
    expect(opts.length, 'cần ít nhất 2 giá trị trạng thái để thử').toBeGreaterThanOrEqual(2);

    // Case yêu cầu thử "Chờ công khai" + 1 trạng thái khác.
    const first = opts.find((o) => /Chờ công khai/i.test(o.label)) ?? opts[0];
    const second = opts.find((o) => o.value !== first.value)!;

    for (const opt of [first, second]) {
      await applyFilter(page, trangThai!, opt.value);
      const values = await readColumn(page, /Trạng thái/i);
      if (values.length === 0) {
        test.info().annotations.push({ type: 'note', description: `trạng thái "${opt.label}": 0 dòng, bỏ qua kiểm cột` });
        continue;
      }
      for (const v of values) {
        expect(v, `dòng có trạng thái "${v}" lọt qua bộ lọc "${opt.label}"`).toContain(opt.label);
      }
    }
  });

  test('PUB-01.9 [P0 · Positive · Functional] Tìm theo mã hồ sơ ra đúng 1 hồ sơ', async ({ page }) => {
    const fix = requireFixture('FIX-02');
    const res = await searchHome(page, fix.maHoSo!);
    expect(res.rowCount, 'tìm theo mã phải ra đúng 1 dòng').toBe(1);

    const codes = await readColumn(page, /Mã hồ sơ|Mã kiến nghị|^Mã$/i);
    expect(codes.length, 'không đọc được cột mã hồ sơ').toBeGreaterThan(0);
    expect(codes[0].trim(), 'mã ở dòng kết quả phải khớp tuyệt đối chuỗi đã nhập').toBe(fix.maHoSo);
  });

  test('PUB-01.10 [P2 · Negative · Functional] Tìm mã không tồn tại → thông báo rõ ràng', async ({ page }) => {
    const statuses: number[] = [];
    page.on('response', (r) => {
      if (r.url().includes(ENV.BASE_URL)) statuses.push(r.status());
    });

    const res = await searchHome(page, 'KN-99999999-ZZZZZZZZ');
    expect(res.rowCount, 'mã không tồn tại phải cho bảng rỗng').toBe(0);

    const body = await page.locator('body').innerText();
    expect(body, 'phải có thông báo "không tìm thấy" bằng tiếng Việt').toMatch(
      /không tìm thấy|không có (dữ liệu|kết quả|hồ sơ)|chưa có (dữ liệu|kết quả)/i,
    );
    expect(body, 'không được lộ stacktrace').not.toMatch(/at [\w.]+\(|System\.\w+Exception|Stack trace/i);
    expect(statuses.filter((s) => s >= 500), `có response 5xx: ${statuses.join(',')}`).toEqual([]);
  });

  test('PUB-01.11 [P2 · Positive · UI] Hiển thị đúng trên mobile viewport', async ({ page }) => {
    for (const width of [320, 375, 768]) {
      await page.setViewportSize({ width, height: 667 });
      await gotoHome(page);
      await page.waitForTimeout(600);

      const o = await hasHorizontalOverflow(page);
      expect(o.overflow, `tràn ngang ở ${width}px (scrollWidth=${o.scrollWidth} > innerWidth=${o.innerWidth})`).toBe(false);

      // Bộ lọc phải bấm được (không bị che/0 kích thước).
      const linhVuc = await findSelectByHint(page, /Lĩnh vực/i);
      if (linhVuc) {
        await expect(linhVuc, `dropdown Lĩnh vực không dùng được ở ${width}px`).toBeVisible();
        await expect(linhVuc).toBeEnabled();
      }
      // Bảng dữ liệu vẫn đọc được.
      const { rowCount } = await readHomeTable(page);
      expect(rowCount, `bảng dữ liệu trống ở ${width}px`).toBeGreaterThan(0);
    }
  });

  test('PUB-01.12 [P1 · Positive · UI] 4 thẻ thống kê + 2 biểu đồ render không lỗi', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));

    await gotoHome(page);
    await page.waitForTimeout(2000); // chờ biểu đồ vẽ xong

    for (const label of homeSel.statCardLabels) {
      const card = await readStatCard(page, label);
      expect(card, `không thấy thẻ thống kê "${label}"`).not.toBeNull();
      expect(card!.raw, `thẻ "${label}" hiện giá trị hỏng: "${card!.raw}"`).not.toMatch(/NaN|undefined|null/i);
      expect(card!.raw.trim(), `thẻ "${label}" rỗng`).not.toBe('');
      expect(card!.value, `thẻ "${label}" không có số hợp lệ (raw="${card!.raw}")`).not.toBeNull();
    }

    for (const title of homeSel.chartTitles) {
      const heading = page.getByText(title, { exact: false }).first();
      await expect(heading, `không thấy biểu đồ "${title}"`).toBeVisible();
    }
    // Biểu đồ phải thực sự vẽ (canvas/svg có kích thước), không chỉ có tiêu đề.
    const drawn = await page.evaluate(() =>
      Array.from(document.querySelectorAll('canvas, svg')).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 50 && r.height > 50;
      }).length,
    );
    expect(drawn, 'không có canvas/svg nào được vẽ với kích thước thật → biểu đồ chưa render').toBeGreaterThanOrEqual(2);

    expect(consoleErrors, `console có lỗi JS: ${consoleErrors.join(' | ')}`).toEqual([]);
  });

  test('PUB-01.13 [P1 · Positive · Data] Số ở thẻ thống kê khớp dữ liệu bảng', async ({ page }) => {
    await gotoHome(page);
    await page.waitForTimeout(1500);

    // Đọc giá trị HIỆN THỜI, không dùng snapshot §0.2 (yêu cầu của case).
    const cardTong = await readStatCard(page, 'Tổng kiến nghị');
    expect(cardTong?.value, 'không đọc được số ở thẻ "Tổng kiến nghị"').not.toBeNull();
    const A = cardTong!.value!;

    const B = await readTotalResults(page);
    expect(B, 'không đọc được tổng số kết quả của bảng — cần dò UI phần hiển thị tổng (D-xx)').not.toBeNull();
    expect(A, `A (thẻ Tổng kiến nghị = ${A}) phải bằng B (tổng kết quả bảng = ${B}); lệch không giải thích được = FAIL`).toBe(B);

    const trangThai = await findSelectByHint(page, /Trạng thái/i);
    test.skip(!trangThai, 'Không tìm thấy dropdown Trạng thái — không kiểm được nhánh "Đang xử lý"');
    const opts = await realOptions(trangThai!);
    const dangXuLy = opts.find((o) => /Đang xử lý/i.test(o.label));
    test.skip(!dangXuLy, 'Dropdown Trạng thái không có giá trị "Đang xử lý"');

    await applyFilter(page, trangThai!, dangXuLy!.value);
    const C = await readTotalResults(page);
    expect(C, 'không đọc được tổng kết quả sau khi lọc "Đang xử lý"').not.toBeNull();

    await gotoHome(page);
    await page.waitForTimeout(1200);
    const cardDangXuLy = await readStatCard(page, 'Đang xử lý');
    expect(cardDangXuLy?.value, 'không đọc được số ở thẻ "Đang xử lý"').not.toBeNull();
    expect(C, `C (lọc Đang xử lý = ${C}) phải bằng số ở thẻ "Đang xử lý" (= ${cardDangXuLy!.value})`)
      .toBe(cardDangXuLy!.value);
  });

  test('PUB-01.14 [P2 · Edge · Functional] Phân trang biên trên trang chủ', async ({ page }) => {
    await gotoHome(page);

    // Nhảy tới trang cuối bằng cách bấm "Sau" tới khi hết.
    let clicks = 0;
    for (; clicks < 200; clicks++) {
      const next = homeSel.nextPageButton(page);
      if ((await safeCount(next)) === 0) break;
      if (await next.isDisabled().catch(() => false)) break;
      const cls = (await next.getAttribute('class')) ?? '';
      if (/disabled/i.test(cls)) break;
      await next.click();
      await page.waitForTimeout(500);
    }
    const last = await readHomeTable(page);
    expect(last.rowCount, 'trang cuối phải có dữ liệu').toBeGreaterThan(0);

    // Biên qua URL.
    for (const p of ['99999', '0', '-1']) {
      const resp = await page.goto(`${ENV.routes.home}?page=${p}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(700);
      const status = resp?.status() ?? 0;
      expect(status, `?page=${p} trả HTTP ${status} — không được 5xx`).toBeLessThan(500);

      const body = await page.locator('body').innerText();
      expect(body, `?page=${p} lộ stacktrace`).not.toMatch(/at [\w.]+\(|System\.\w+Exception|Stack trace/i);

      // Trang rỗng có thông báo, HOẶC tự đưa về trang có dữ liệu — cả 2 đều hợp lệ.
      const { rowCount } = await readHomeTable(page);
      const hasEmptyMessage = /không tìm thấy|không có (dữ liệu|kết quả)|trang không hợp lệ/i.test(body);
      expect(
        rowCount > 0 || hasEmptyMessage,
        `?page=${p}: bảng rỗng mà không có thông báo nào — phải báo rõ hoặc đưa về trang 1`,
      ).toBe(true);
    }
  });

  test('PUB-01.15 [P2 · Edge · Functional] Lọc kết hợp nhiều tiêu chí + xoá bộ lọc', async ({ page }) => {
    await gotoHome(page);
    const totalInitial = await readTotalResults(page);

    const linhVuc = await findSelectByHint(page, /Lĩnh vực/i);
    const trangThai = await findSelectByHint(page, /Trạng thái/i);
    test.skip(!linhVuc || !trangThai, 'Thiếu dropdown Lĩnh vực/Trạng thái — cần dò UI (D-xx)');

    const lvOpts = await realOptions(linhVuc!);
    const ttOpts = await realOptions(trangThai!);

    // Tổ hợp 3 điều kiện: Lĩnh vực + Trạng thái + từ khoá.
    await applyFilter(page, linhVuc!, lvOpts[0].value);
    await applyFilter(page, trangThai!, ttOpts[0].value);
    const box = homeSel.searchBox(page);
    if ((await safeCount(box)) > 0) {
      await box.fill('a'); // từ khoá phổ biến, giữ khả năng còn kết quả
      await box.press('Enter');
      await page.waitForTimeout(900);
    }

    const lvValues = await readColumn(page, /Lĩnh vực/i);
    const ttValues = await readColumn(page, /Trạng thái/i);
    for (const v of lvValues) {
      expect(v.toUpperCase(), `dòng lĩnh vực "${v}" không thoả điều kiện AND`).toContain(lvOpts[0].label.toUpperCase().slice(0, 20));
    }
    for (const v of ttValues) {
      expect(v, `dòng trạng thái "${v}" không thoả điều kiện AND`).toContain(ttOpts[0].label);
    }

    // Tổ hợp chắc chắn rỗng.
    if ((await safeCount(box)) > 0) {
      await box.fill('ZZZ-KHONG-TON-TAI-QA-AUTOTEST');
      await box.press('Enter');
      await page.waitForTimeout(900);
    }
    const empty = await readHomeTable(page);
    expect(empty.rowCount, 'tổ hợp chắc chắn rỗng phải cho 0 dòng').toBe(0);
    expect(await page.locator('body').innerText(), 'bảng rỗng phải kèm thông báo, không để trắng').toMatch(
      /không tìm thấy|không có (dữ liệu|kết quả)/i,
    );

    // Xoá bộ lọc → về tổng ban đầu.
    const clear = homeSel.clearFilter(page);
    if ((await safeCount(clear)) > 0 && (await clear.isVisible().catch(() => false))) {
      await clear.click();
      await page.waitForTimeout(900);
    } else {
      await gotoHome(page);
      await page.waitForTimeout(900);
    }
    const totalAfterClear = await readTotalResults(page);
    if (totalInitial !== null && totalAfterClear !== null) {
      expect(totalAfterClear, 'xoá bộ lọc phải khôi phục đúng tổng ban đầu').toBe(totalInitial);
    }
  });
});
