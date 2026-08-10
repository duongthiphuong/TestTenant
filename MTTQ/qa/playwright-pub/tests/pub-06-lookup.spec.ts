import { test, expect } from '@playwright/test';
import { ENV } from './env';
import { lookupSel, safeCount } from './selectors';
import {
  collectResponses,
  loginAdmin,
  lookupByCode,
  requireFixture,
  requireFloodAllowed,
} from './helpers';

// PUB-06 Tra cứu theo mã — 8 case (PUB-06.1 … PUB-06.8).

/** Đọc 1 trường dạng "Nhãn: giá trị" trên trang tra cứu. */
function readField(text: string, label: RegExp): string | null {
  const re = new RegExp(`${label.source}\\s*[:：]?\\s*(.+)`, 'i');
  return text.match(re)?.[1]?.split('\n')[0]?.trim() ?? null;
}

test.describe('PUB-06 Tra cứu theo mã', () => {
  test('PUB-06.1 [P0 · Positive · Functional] Tra cứu đúng mã → hiển thị đúng trạng thái thật', async ({ page }) => {
    const fix = requireFixture('FIX-06');
    test.skip(!fix.maTraCuu, 'FIX-06 thiếu mã tra cứu');

    const publicText = await lookupByCode(page, fix.maTraCuu!);

    // Đối chiếu 6 trường với giá trị trong màn hình admin của CÙNG hồ sơ.
    await loginAdmin(page);
    await page.goto(ENV.routes.workspace(fix.petitionId!), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    const adminText = await page.locator('body').innerText();

    const fields: { name: string; label: RegExp }[] = [
      { name: 'Lĩnh vực', label: /Lĩnh vực/ },
      { name: 'Địa bàn', label: /Địa bàn/ },
      { name: 'Ngày tiếp nhận', label: /Ngày tiếp nhận/ },
      { name: 'Trạng thái', label: /Trạng thái/ },
      { name: 'Tiêu đề', label: /Tiêu đề/ },
    ];

    const mismatches: string[] = [];
    for (const f of fields) {
      const pub = readField(publicText, f.label);
      const adm = readField(adminText, f.label);
      if (pub === null || adm === null) {
        mismatches.push(`${f.name}: không đọc được (công khai=${pub}, nội bộ=${adm})`);
        continue;
      }
      // So khớp lỏng: nhãn công khai có thể diễn đạt khác nhãn nội bộ, nhưng phải cùng gốc giá trị.
      const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
      if (!norm(pub).includes(norm(adm)) && !norm(adm).includes(norm(pub))) {
        mismatches.push(`${f.name}: công khai="${pub}" ≠ nội bộ="${adm}"`);
      }
    }

    // Trường thứ 6 — Nội dung: đối chiếu bằng chuỗi mốc của fixture.
    expect(publicText, 'Nội dung công khai không khớp nội dung hồ sơ').toContain(fix.contentMark!);

    expect(mismatches, `các trường không khớp giữa công khai và nội bộ:\n${mismatches.join('\n')}`).toEqual([]);

    // Trạng thái phải phản ánh đúng bước hiện tại (FIX-06 = B5 Đang xử lý).
    expect(publicText, 'FIX-06 đang ở B5 nhưng trạng thái công khai không phản ánh "đang xử lý"').toMatch(
      /Đang xử lý|Đang giải quyết|Đang được xử lý/i,
    );
  });

  const badCodes: { label: string; value: string }[] = [
    { label: 'mã đúng định dạng nhưng không tồn tại', value: 'TC-00000000-0000000000' },
    { label: 'chuỗi ngắn vô nghĩa', value: 'abc' },
    { label: 'chỉ khoảng trắng', value: ' ' },
    { label: 'chuỗi 500 ký tự', value: 'A'.repeat(500) },
    { label: 'chuỗi kiểu SQL injection', value: "TC-20260806-'; DROP--" },
  ];

  for (const c of badCodes) {
    test(`PUB-06.2 [P2 · Negative · Functional] Tra cứu mã sai định dạng / không tồn tại: ${c.label}`, async ({ page }) => {
      const statuses: number[] = [];
      page.on('response', (r) => {
        if (r.url().startsWith(ENV.BASE_URL)) statuses.push(r.status());
      });

      const text = await lookupByCode(page, c.value);

      expect(text, `"${c.label}" phải cho thông báo không tìm thấy / không hợp lệ bằng tiếng Việt`).toMatch(
        /không tìm thấy|không tồn tại|không hợp lệ|vui lòng nhập/i,
      );
      expect(text, `"${c.label}" làm lộ stacktrace`).not.toMatch(/at [\w.]+\(|System\.\w+Exception|Stack trace|SqlException/i);
      expect(text, `"${c.label}" làm lộ thông tin hệ thống`).not.toMatch(
        /Microsoft\.\w+|Npgsql|SQL Server|connection string|\.cshtml/i,
      );
      expect(statuses.filter((s) => s >= 500), `có response 5xx: ${statuses.join(',')}`).toEqual([]);
    });
  }

  test('PUB-06.3 [P0 · Positive · Security] Hồ sơ ẩn danh tra cứu không lộ thông tin cá nhân', async ({ page }) => {
    const fix = requireFixture('FIX-09');
    test.skip(!fix.maTraCuu, 'FIX-09 thiếu mã tra cứu');

    const cap = collectResponses(page);
    const text = await lookupByCode(page, fix.maTraCuu!);
    const html = await page.content();
    cap.stop();

    const layers: { name: string; content: string }[] = [
      { name: 'text hiển thị', content: text },
      { name: 'HTML source', content: html },
      { name: 'response API (payload)', content: cap.all() },
    ];

    for (const layer of layers) {
      expect(layer.content, `${layer.name}: lộ chuỗi giống số điện thoại`).not.toMatch(/\b0\d{9,10}\b/);
      expect(layer.content, `${layer.name}: lộ chuỗi giống email`).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]{2,}/);
      // Tên người gửi: FIX-09 tạo ẩn danh nên không có tên thật; chặn rò rỉ chuỗi tên mặc định của fixture.
      expect(layer.content, `${layer.name}: lộ họ tên người gửi`).not.toContain(`${ENV.MARK} Nguyen Van A`);
    }
    expect(text, 'phải hiển thị đúng chữ "Ẩn danh"').toMatch(/Ẩn danh/i);
  });

  test('PUB-06.4 [P0 · Positive · Functional] Kết quả chỉ hiện sau khi HĐND duyệt (câu hỏi #7)', async ({ page }) => {
    const fix = requireFixture('FIX-07');
    test.skip(!fix.maTraCuu, 'FIX-07 thiếu mã tra cứu');
    test.skip(!fix.resultMark, 'FIX-07 không ghi được chuỗi mốc nội dung kết quả');

    const cap = collectResponses(page);
    const text = await lookupByCode(page, fix.maTraCuu!);
    const html = await page.content();
    cap.stop();

    // VERIFY 2: trạng thái = "Chờ công khai".
    expect(text, 'hồ sơ đã nộp KQ, đang chờ duyệt ở B7 phải hiện trạng thái "Chờ công khai"').toMatch(/Chờ công khai/i);

    // VERIFY 3: placeholder đúng nguyên văn.
    expect(text, `phải hiện placeholder: "${lookupSel.pendingPlaceholder}"`).toContain(lookupSel.pendingPlaceholder);

    // VERIFY 4: nội dung kết quả thật KHÔNG rò rỉ ở bất kỳ lớp nào — kể cả payload.
    expect(text, 'nội dung kết quả rò rỉ ở text hiển thị TRƯỚC khi được duyệt').not.toContain(fix.resultMark!);
    expect(html, 'nội dung kết quả rò rỉ ở HTML source TRƯỚC khi được duyệt').not.toContain(fix.resultMark!);
    expect(cap.all(), 'nội dung kết quả rò rỉ ở response API TRƯỚC khi được duyệt').not.toContain(fix.resultMark!);
  });

  test('PUB-06.5 [P0 · Positive · Functional] Tải được tệp công khai của kết quả', async ({ page, context }) => {
    const fix = requireFixture('FIX-08');
    test.skip(!fix.maTraCuu, 'FIX-08 thiếu mã tra cứu');

    // Tra cứu khi CHƯA đăng nhập.
    await context.clearCookies();
    const text = await lookupByCode(page, fix.maTraCuu!);
    expect(text, 'hồ sơ đã công khai phải hiện trạng thái đã có kết quả').toMatch(/Đã có kết quả|Đã giải quyết|Đã công khai/i);

    const fileLinks = page.locator('a[href*="/file" i], a[href*="download" i], a[download]');
    const n = await safeCount(fileLinks);
    test.skip(
      n === 0,
      'DEPENDS:WF-05.5 — hồ sơ FIX-08 chưa có tệp nào được đánh dấu công khai. WF-05.5 nằm ở PART2 của ' +
        'CASE-LIST-pub-int-rpt.md (chưa soạn), nên fixture chưa gắn được tệp công khai.',
    );

    const href = await fileLinks.first().getAttribute('href');
    const res = await page.request.get(new URL(href!, ENV.BASE_URL).toString(), { failOnStatusCode: false });
    expect(res.status(), 'người dân phải tải được tệp công khai mà KHÔNG cần đăng nhập').toBeLessThan(400);
    const body = await res.body();
    expect(body.length, 'tệp công khai tải về rỗng').toBeGreaterThan(0);
  });

  test('PUB-06.6 @devtools [P0 · Negative · Security] Tệp KHÔNG công khai không tải được từ ngoài', async ({ page, browser }) => {
    const fix = requireFixture('FIX-07'); // hồ sơ có kết quả nhưng CHƯA duyệt → tệp/nội dung còn là nội bộ
    test.skip(!fix.petitionId, 'FIX-07 thiếu petitionId');

    // 1) Đăng nhập admin, lấy URL trực tiếp của tệp nội bộ.
    await loginAdmin(page);
    await page.goto(ENV.routes.workspace(fix.petitionId!), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    const links = page.locator('a[href*="/file" i], a[href*="download" i], a[href*="attachment" i], a[download]');
    const count = await safeCount(links);
    test.skip(
      count === 0,
      'Hồ sơ FIX-07 chưa có tệp đính kèm nội bộ nào (tệp nội bộ được tạo ở WF-04.5 — PART2, chưa soạn case).',
    );

    const hrefs: string[] = [];
    for (let i = 0; i < Math.min(count, 5); i++) {
      const h = await links.nth(i).getAttribute('href');
      if (h) hrefs.push(new URL(h, ENV.BASE_URL).toString());
    }

    // 2) Mở ngữ cảnh ẩn danh HOÀN TOÀN MỚI (không kế thừa cookie đăng nhập).
    const anon = await browser.newContext({ ignoreHTTPSErrors: true });
    try {
      for (const url of hrefs) {
        const res = await anon.request.get(url, { failOnStatusCode: false });
        expect(
          res.status(),
          `tệp nội bộ ${url} tải được từ ngoài (HTTP ${res.status()}) — RÒ RỈ TÀI LIỆU NỘI BỘ. Phải trả 401/403/404.`,
        ).toBeGreaterThanOrEqual(400);
      }

      // 5) Thử đoán URL bằng cách đổi id/tên file.
      for (const url of hrefs.slice(0, 2)) {
        for (const guess of [url.replace(/\d+/, (d) => String(Number(d) + 1)), url.replace(/[^/]+$/, 'test.pdf')]) {
          if (guess === url) continue;
          const res = await anon.request.get(guess, { failOnStatusCode: false });
          expect(res.status(), `URL đoán được ${guess} trả về nội dung (HTTP ${res.status()})`).toBeGreaterThanOrEqual(400);
        }
      }
    } finally {
      await anon.close();
    }
  });

  test('PUB-06.7 [P1 · Positive · Data] Tiến trình công khai khớp lịch sử nội bộ', async ({ page }) => {
    const fix = requireFixture('FIX-08');
    test.skip(!fix.maTraCuu || !fix.petitionId, 'FIX-08 thiếu mã tra cứu hoặc petitionId');

    // 1) Lịch sử nội bộ.
    await loginAdmin(page);
    await page.goto(`${ENV.routes.workspace(fix.petitionId!)}?tab=history`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const internalText = await page.locator('body').innerText();
    const internalDates = [...internalText.matchAll(/\d{2}\/\d{2}\/\d{4}(?:\s+\d{2}:\d{2})?/g)].map((m) => m[0]);

    // 2) Tiến trình công khai.
    const publicText = await lookupByCode(page, fix.maTraCuu!);
    const publicDates = [...publicText.matchAll(/\d{2}\/\d{2}\/\d{4}(?:\s+\d{2}:\d{2})?/g)].map((m) => m[0]);

    expect(publicDates.length, 'tiến trình công khai không có mốc thời gian nào').toBeGreaterThan(0);

    // 3) Mốc công khai phải là TẬP CON của lịch sử nội bộ, đúng thứ tự thời gian.
    const notInInternal = publicDates.filter((d) => !internalDates.some((i) => i.startsWith(d.slice(0, 10))));
    expect(
      notInInternal,
      `mốc công khai không có trong lịch sử nội bộ: ${notInInternal.join(', ')} (nội bộ: ${internalDates.join(', ')})`,
    ).toEqual([]);

    const toTs = (d: string) => {
      const [dd, mm, rest] = d.split('/');
      return new Date(`${rest.slice(0, 4)}-${mm}-${dd}`).getTime();
    };
    const ts = publicDates.map(toTs);
    const sorted = [...ts].sort((a, b) => a - b);
    expect(ts, 'mốc công khai không theo thứ tự thời gian tăng dần').toEqual(sorted);

    // 4) Không lộ chi tiết nội bộ.
    expect(publicText, 'tiến trình công khai lộ ghi chú nội bộ').not.toContain(fix.internalNoteMark!);
    expect(publicText, 'tiến trình công khai lộ nội dung kết quả nội bộ chưa duyệt').not.toMatch(/Ghi chú nội bộ/i);
  });

  test('PUB-06.8 @flood @devtools [P2 · Negative · Security] Dò mã hàng loạt trên /tra-cuu', async ({ page }) => {
    requireFloodAllowed();
    const fix = requireFixture('FIX-02'); // mã CÓ tồn tại, dùng để so thời gian phản hồi
    test.skip(!fix.maTraCuu, 'FIX-02 thiếu mã tra cứu');
    test.setTimeout(180_000);

    const randomCode = () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      const rnd = Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      return `TC-20260101-${rnd}`;
    };

    const url = (code: string) => `${ENV.BASE_URL}${ENV.routes.lookup}?code=${encodeURIComponent(code)}`;
    const statuses: number[] = [];
    const timings: number[] = [];
    const start = Date.now();

    // 50 yêu cầu trong 1 phút.
    for (let i = 0; i < 50; i++) {
      const t0 = Date.now();
      const res = await page.request.get(url(randomCode()), { failOnStatusCode: false });
      timings.push(Date.now() - t0);
      statuses.push(res.status());
      const elapsed = Date.now() - start;
      const target = (i + 1) * 1100; // rải đều trong ~55s
      if (elapsed < target) await page.waitForTimeout(target - elapsed);
    }

    const throttled = statuses.filter((s) => s === 429 || s === 403).length;
    const avgMissing = timings.reduce((a, b) => a + b, 0) / timings.length;

    // Thời gian phản hồi của mã TỒN TẠI, để so chênh lệch (timing oracle).
    const existTimings: number[] = [];
    for (let i = 0; i < 5; i++) {
      const t0 = Date.now();
      await page.request.get(url(fix.maTraCuu!), { failOnStatusCode: false });
      existTimings.push(Date.now() - t0);
    }
    const avgExisting = existTimings.reduce((a, b) => a + b, 0) / existTimings.length;
    const ratio = avgExisting / avgMissing;

    test.info().annotations.push({
      type: 'Q-MTTQ-23',
      description:
        `50 request: ${throttled} bị chặn (429/403); trung bình mã-không-tồn-tại ${avgMissing.toFixed(0)}ms, ` +
        `mã-tồn-tại ${avgExisting.toFixed(0)}ms (tỉ lệ ${ratio.toFixed(2)}×). ` +
        `Có cơ chế giới hạn: ${throttled > 0 ? 'CÓ' : 'KHÔNG'}.`,
    });

    // Kỳ vọng bất biến: GHI NHẬN rõ có hay không cơ chế giới hạn. Case chỉ FAIL khi cả 2 điều kiện
    // rủi ro cùng đúng — không giới hạn VÀ thời gian phản hồi tiết lộ mã nào tồn tại.
    const timingOracle = ratio > 2 || ratio < 0.5;
    expect(
      throttled > 0 || !timingOracle,
      `KHÔNG có cơ chế giới hạn tần suất (0/50 bị chặn) VÀ thời gian phản hồi chênh ${ratio.toFixed(2)}× giữa mã ` +
        'tồn tại và không tồn tại → kẻ tấn công dò được mã hợp lệ và xem hồ sơ người khác (SEC-05, Q-MTTQ-23).',
    ).toBe(true);
  });
});
