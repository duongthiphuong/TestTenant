import type { Page } from '@playwright/test';
import { test, expect, ENV } from '../../fixtures/portal.fixture';
import { ContentListPage, type ContentKind } from '../../pages/content-list.page';

/**
 * W3 — Quản trị (24 case smoke list/search từ features/quan-tri/auto-testcase.json).
 * Không mutate theme/logo. Không nằm daily.
 */

async function openKind(page: Page, kind: ContentKind) {
  const list = new ContentListPage(page);
  const opened = await list.open(ENV.BASE_URL, kind);
  expect(opened.status, `HTTP ${kind}`).toBeLessThan(400);
  await list.expectListShell(kind);
  return list;
}

test.describe('W3 · Quản trị (smoke read-only)', () => {
  test.beforeAll(() => {
    // eslint-disable-next-line no-console
    console.log(`[E-02] W3 · BASE=${ENV.BASE_URL} · ${new Date().toISOString()}`);
  });

  test('PORTAL-W3-001 [Ý kiến] - Xem danh sách', async ({ page }) => {
    await openKind(page, 'binhLuan');
  });

  test('PORTAL-W3-002 [Ý kiến] - Xem chi tiết', async ({ page }) => {
    const list = await openKind(page, 'binhLuan');
    if (!(await list.openFirstRowIfAny())) test.skip(true, 'BLOCKED: danh sách ý kiến trống');
  });

  test('PORTAL-W3-007 [Hỏi đáp] - Xem danh sách', async ({ page }) => {
    await openKind(page, 'hoiDap');
  });

  test('PORTAL-W3-014 [Hỏi đáp] - Tìm kiếm', async ({ page }) => {
    const list = await openKind(page, 'hoiDap');
    if (!(await list.searchByTitle('hỏi'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm trên HoiDap');
    }
  });

  test('PORTAL-W3-015 [Thăm dò] - Xem danh sách', async ({ page }) => {
    await openKind(page, 'thamDo');
  });

  test('PORTAL-W3-020 [Thăm dò] - Xem báo cáo/biểu đồ', async ({ page }) => {
    const list = await openKind(page, 'thamDo');
    const report = page.getByRole('link', { name: /báo cáo|biểu đồ|kết quả|thống kê/i }).first();
    if (await report.count()) {
      await report.click();
      await page.waitForLoadState('domcontentloaded');
    } else {
      test.info().annotations.push({
        type: 'note',
        description: 'Mở list thăm dò OK; chưa thấy link báo cáo — cần probe',
      });
    }
    void list;
  });

  test('PORTAL-W3-021 [Nhuận bút] - Xem bảng kê', async ({ page }) => {
    await openKind(page, 'nhuanBut');
  });

  test('PORTAL-W3-024 [Nhuận bút] - Lọc/Tìm kiếm', async ({ page }) => {
    const list = await openKind(page, 'nhuanBut');
    if (!(await list.searchByTitle('2024'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm nhuận bút');
    }
  });

  test('PORTAL-W3-027 [Tin thư] - Xem danh sách đăng ký', async ({ page }) => {
    await openKind(page, 'tinThuSubscribers');
  });

  test('PORTAL-W3-031 [Tin thư] - Xem thống kê chiến dịch', async ({ page }) => {
    await openKind(page, 'tinThuCampaigns');
  });

  test('PORTAL-W3-032 [Lịch sử đăng nhập] - Xem danh sách', async ({ page }) => {
    await openKind(page, 'thongKeLogin');
  });

  test('PORTAL-W3-034 [Lịch sử đăng nhập] - Tìm kiếm', async ({ page }) => {
    const list = await openKind(page, 'thongKeLogin');
    if (!(await list.searchByTitle('quantri'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm LoginStats');
    }
  });

  test('PORTAL-W3-036 [Phân quyền] - Tìm kiếm tài khoản', async ({ page }) => {
    const list = await openKind(page, 'users');
    if (!(await list.searchByTitle('quantri'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm Users');
    }
  });

  test('PORTAL-W3-039 [Phân quyền] - Xem danh sách phân quyền', async ({ page }) => {
    await openKind(page, 'roles');
  });

  test('PORTAL-W3-044 [Phân quyền] - Tìm kiếm phân quyền', async ({ page }) => {
    const list = await openKind(page, 'roles');
    if (!(await list.searchByTitle('admin'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm Roles');
    }
  });

  test('PORTAL-W3-046 [Phân quyền] - Xem shell (smoke)', async ({ page }) => {
    await openKind(page, 'roles');
  });

  test('PORTAL-W3-054 [Log] - Xem danh sách log', async ({ page }) => {
    await openKind(page, 'auditTrail');
  });

  test('PORTAL-W3-055 [Log] - Xem chi tiết log', async ({ page }) => {
    const list = await openKind(page, 'auditTrail');
    if (!(await list.openFirstRowIfAny())) test.skip(true, 'BLOCKED: log trống');
  });

  test('PORTAL-W3-085 [Liên hệ] - Xem danh sách', async ({ page }) => {
    await openKind(page, 'siteContact');
  });

  test('PORTAL-W3-088 [Liên hệ] - Tìm kiếm', async ({ page }) => {
    const list = await openKind(page, 'siteContact');
    if (!(await list.searchByTitle('liên'))) {
      test.skip(true, 'BLOCKED: không thấy ô tìm SiteContact');
    }
  });

  test('PORTAL-W3-090 [Thông báo] - Xem danh sách', async ({ page }) => {
    // Thông báo thường nằm TinTuc hoặc menu riêng — thử TinTuc
    await openKind(page, 'tinTuc');
  });

  test('PORTAL-W3-093 [Thông báo] - Tìm kiếm', async ({ page }) => {
    const list = await openKind(page, 'tinTuc');
    expect(await list.searchByTitle('thông báo')).toBeTruthy();
  });

  test('PORTAL-W3-094 [Sao lưu giao diện] - Xem danh sách', async ({ page }) => {
    await openKind(page, 'siteLayout');
  });

  test('PORTAL-W3-099 [Sao lưu giao diện] - Tìm kiếm', async ({ page }) => {
    const list = await openKind(page, 'siteLayout');
    if (!(await list.searchByTitle('backup'))) {
      test.info().annotations.push({
        type: 'note',
        description: 'SiteLayout mở OK; ô tìm sao lưu có thể không có — không mutate layout',
      });
    }
  });
});
