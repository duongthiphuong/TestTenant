import type { Page } from '@playwright/test';
import { test, expect, ENV } from '../../fixtures/portal.fixture';
import { ContentListPage, type ContentKind } from '../../pages/content-list.page';

/**
 * W1 — Tòa soạn (--all-smoke, 35 case từ features/toa-soan/auto-testcase.json).
 * Đa số read-only: mở list / search / chi tiết dòng đầu.
 * Không nằm test:daily. Mutate không thuộc file này.
 */

async function assertList(page: Page, kind: ContentKind) {
  const list = new ContentListPage(page);
  const opened = await list.open(ENV.BASE_URL, kind);
  expect(opened.status, `HTTP mở ${kind}`).toBeLessThan(400);
  await list.expectListShell(kind);
  return list;
}

test.describe('W1 · Tòa soạn (all-smoke read-only)', () => {
  test.beforeAll(() => {
    // eslint-disable-next-line no-console
    console.log(`[E-02] W1 · BASE=${ENV.BASE_URL} · ${new Date().toISOString()}`);
  });

  // --- Tin tức ---
  test('PORTAL-W1-002 [Quản lý tin tức] - Xem danh sách tin tức', async ({ page }) => {
    await assertList(page, 'tinTuc');
  });

  test('PORTAL-W1-010 [Quản lý tin tức] - Xem chi tiết bài viết', async ({ page }) => {
    const list = await assertList(page, 'tinTuc');
    const ok = await list.openFirstRowIfAny();
    if (!ok) test.skip(true, 'BLOCKED: danh sách tin trống — không có dòng để xem chi tiết');
    const body = await list.listBodyText();
    expect(body.toLowerCase()).not.toMatch(/internal server error/);
  });

  test('PORTAL-W1-014 [Quản lý tin tức] - Tìm kiếm tin tức', async ({ page }) => {
    const list = await assertList(page, 'tinTuc');
    const searched = await list.searchByTitle('thông báo');
    expect(searched, 'BLOCKED: không thấy ô tìm trên TinTuc').toBeTruthy();
    const body = await list.listBodyText();
    expect(body.length).toBeGreaterThan(20);
  });

  // --- Văn bản ---
  test('PORTAL-W1-016 [Quản lý văn bản pháp quy] - Xem danh sách văn bản pháp quy', async ({
    page,
  }) => {
    await assertList(page, 'vanBan');
  });

  test('PORTAL-W1-023 [Quản lý văn bản pháp quy] - Xem chi tiết bài viết', async ({ page }) => {
    const list = await assertList(page, 'vanBan');
    if (!(await list.openFirstRowIfAny())) {
      test.skip(true, 'BLOCKED: danh sách văn bản trống');
    }
  });

  test('PORTAL-W1-026 [Quản lý văn bản pháp quy] - Tìm kiếm văn bản pháp quy', async ({
    page,
  }) => {
    const list = await assertList(page, 'vanBan');
    expect(await list.searchByTitle('thông báo')).toBeTruthy();
  });

  // --- Video ---
  test('PORTAL-W1-029 [Quản lý video clip] - Xem danh sách video clip', async ({ page }) => {
    await assertList(page, 'video');
  });

  test('PORTAL-W1-036 [Quản lý video clip] - Xem chi tiết bài viết', async ({ page }) => {
    const list = await assertList(page, 'video');
    if (!(await list.openFirstRowIfAny())) test.skip(true, 'BLOCKED: danh sách video trống');
  });

  test('PORTAL-W1-039 [Quản lý video clip] - Tìm kiếm video clip', async ({ page }) => {
    const list = await assertList(page, 'video');
    if (!(await list.searchByTitle('video'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm trên VideoClip');
    }
  });

  // --- Thư viện ảnh ---
  test('PORTAL-W1-042 [Quản lý thư viện ảnh] - Xem danh sách thư viện ảnh', async ({ page }) => {
    await assertList(page, 'gallery');
  });

  test('PORTAL-W1-049 [Quản lý thư viện ảnh] - Xem chi tiết bài viết', async ({ page }) => {
    const list = await assertList(page, 'gallery');
    if (!(await list.openFirstRowIfAny())) test.skip(true, 'BLOCKED: gallery trống');
  });

  test('PORTAL-W1-052 [Quản lý thư viện ảnh] - Tìm kiếm thư viện ảnh', async ({ page }) => {
    const list = await assertList(page, 'gallery');
    if (!(await list.searchByTitle('ảnh'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm trên Gallery');
    }
  });

  // --- Đề tài ---
  test('PORTAL-W1-054 [Quản lý đề tài khoa học] - Xem danh sách đề tài khoa học', async ({
    page,
  }) => {
    await assertList(page, 'sangKien');
  });

  test('PORTAL-W1-059 [Quản lý đề tài khoa học] - Tìm kiếm/Lọc đề tài', async ({ page }) => {
    const list = await assertList(page, 'sangKien');
    if (!(await list.searchByTitle('2024'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm/lọc trên SangKien');
    }
  });

  // --- Nhân sự ---
  test('PORTAL-W1-061 [Quản lý nhân sự] - Xem danh sách hồ sơ nhân sự', async ({ page }) => {
    await assertList(page, 'nhanSu');
  });

  test('PORTAL-W1-066 [Quản lý nhân sự] - Tìm kiếm hồ sơ nhân sự', async ({ page }) => {
    const list = await assertList(page, 'nhanSu');
    if (!(await list.searchByTitle('nguyễn'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm trên NhanSu');
    }
  });

  // --- Lịch cán bộ ---
  test('PORTAL-W1-068 [Quản lý lịch cán bộ] - Xem danh sách lịch cán bộ', async ({ page }) => {
    await assertList(page, 'lichLamViec');
  });

  test('PORTAL-W1-075 [Quản lý lịch cán bộ] - Xem chi tiết lịch cán bộ', async ({ page }) => {
    const list = await assertList(page, 'lichLamViec');
    if (!(await list.openFirstRowIfAny())) test.skip(true, 'BLOCKED: lịch trống');
  });

  test('PORTAL-W1-076 [Quản lý lịch cán bộ] - Tìm kiếm lịch cán bộ', async ({ page }) => {
    const list = await assertList(page, 'lichLamViec');
    if (!(await list.searchByTitle('họp'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm trên LichLamViec');
    }
  });

  // --- Slide / Infographic / Tài liệu / FAQ ---
  test('PORTAL-W1-079 [Quản lý slide ảnh] - Xem danh sách các slide ảnh', async ({ page }) => {
    await assertList(page, 'slide');
  });

  test('PORTAL-W1-085 [Quản lý infographic] - Xem danh sách infographic', async ({ page }) => {
    await assertList(page, 'infographic');
  });

  test('PORTAL-W1-091 [Quản lý infographic] - Tìm kiếm/Sắp xếp danh sách infographic', async ({
    page,
  }) => {
    const list = await assertList(page, 'infographic');
    if (!(await list.searchByTitle('info'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm trên Infographic');
    }
  });

  test('PORTAL-W1-092 [Quản lý tài liệu] - Xem danh sách tài liệu', async ({ page }) => {
    await assertList(page, 'taiLieu');
  });

  test('PORTAL-W1-098 [Quản lý tài liệu] - Xem chi tiết tài liệu', async ({ page }) => {
    const list = await assertList(page, 'taiLieu');
    if (!(await list.openFirstRowIfAny())) test.skip(true, 'BLOCKED: tài liệu trống');
  });

  test('PORTAL-W1-100 [Quản lý FAQ] - Xem danh sách bài viết dạng FAQ', async ({ page }) => {
    await assertList(page, 'faq');
  });

  test('PORTAL-W1-107 [Quản lý FAQ] - Xem chi tiết bài viết', async ({ page }) => {
    const list = await assertList(page, 'faq');
    if (!(await list.openFirstRowIfAny())) test.skip(true, 'BLOCKED: FAQ trống');
  });

  test('PORTAL-W1-109 [Quản lý FAQ] - Tìm kiếm bài viết dạng FAQ', async ({ page }) => {
    const list = await assertList(page, 'faq');
    if (!(await list.searchByTitle('hỏi'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm trên FAQ');
    }
  });

  // --- Full-text public ---
  test('PORTAL-W1-115 [Full-text Search] - Tìm kiếm toàn văn trang công khai', async ({
    page,
  }) => {
    await page.goto(ENV.BASE_URL + '/', { waitUntil: 'domcontentloaded' });
    const search = page
      .getByRole('searchbox')
      .or(page.locator('input[type="search"], input[placeholder*="Tìm" i], input[name*="q" i]'))
      .first();
    if (!(await search.isVisible().catch(() => false))) {
      const link = page.getByRole('link', { name: /tìm kiếm/i }).first();
      if (await link.count()) await link.click();
    }
    if (!(await search.isVisible().catch(() => false))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm kiếm toàn văn trên trang công khai canary');
    }
    await search.fill('giáo dục');
    await search.press('Enter');
    await page.waitForLoadState('domcontentloaded');
    const body = await page.locator('body').innerText();
    expect(body.toLowerCase()).not.toMatch(/internal server error/);
    expect(body.length).toBeGreaterThan(10);
  });

  test('PORTAL-W1-116 [Full-text Search] - Tìm trong file đính kèm PDF/Word', async ({ page }) => {
    await page.goto(ENV.BASE_URL + '/', { waitUntil: 'domcontentloaded' });
    const search = page
      .locator('input[type="search"], input[placeholder*="Tìm" i]')
      .first();
    if (!(await search.isVisible().catch(() => false))) {
      test.skip(true, 'BLOCKED: không thấy ô full-text — không chứng minh được tìm trong file');
    }
    await search.fill('pdf');
    await search.press('Enter');
    await page.waitForLoadState('domcontentloaded');
    test.info().annotations.push({
      type: 'note',
      description: 'Smoke ô tìm; assert khớp nội dung PDF cần fixture file đã index',
    });
  });

  // --- Khai báo / chuyên mục / banner / content type / lọc CM / version ---
  test('PORTAL-W1-120 [Quản lý khai báo] - Xem danh sách tham số/hạng mục', async ({ page }) => {
    await assertList(page, 'khaiBao');
  });

  test('PORTAL-W1-129 [Quản lý cây chuyên mục] - Tìm kiếm cây chuyên mục', async ({ page }) => {
    const list = await assertList(page, 'taxonomy');
    if (!(await list.searchByTitle('tin'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm trên Taxonomy');
    }
  });

  test('PORTAL-W1-130 [Quản lý banner, liên kết] - Xem danh sách banner', async ({ page }) => {
    await assertList(page, 'siteLayout');
  });

  test('PORTAL-W1-138 [Content Types] - Cấu hình hiển thị/tìm/lọc', async ({ page }) => {
    await assertList(page, 'taxonomy');
    test.info().annotations.push({
      type: 'note',
      description: 'Smoke Taxonomy; cấu hình từng trường tùy biến cần probe UI riêng',
    });
  });

  test('PORTAL-W1-147 [Bài theo chuyên mục] - Tìm/Lọc theo chuyên mục', async ({ page }) => {
    const list = await assertList(page, 'tinTuc');
    if (!(await list.searchByTitle('thông báo'))) {
      test.skip(true, 'BLOCKED: không lọc được trên TinTuc');
    }
  });

  test('PORTAL-W1-163 [Version History] - Xem danh sách phiên bản bài viết', async ({ page }) => {
    const list = await assertList(page, 'auditTrail');
    test.info().annotations.push({
      type: 'note',
      description: 'Smoke AuditTrail; phiên bản theo đúng 1 bài cần chọn bài có history',
    });
    void list;
  });
});
