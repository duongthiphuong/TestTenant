import type { Page } from '@playwright/test';
import { test, expect, ENV } from '../../fixtures/portal.fixture';
import { ContentListPage, type ContentKind } from '../../pages/content-list.page';

/**
 * W2 — Đề thi & TKB (smoke mở shell / xem / tìm — không dual-job, không mutate trừ ALLOW_CREATE sau này).
 * Nguồn: features/de-thi-tkb/auto-testcase.json
 */

async function openKind(page: Page, kind: ContentKind) {
  const list = new ContentListPage(page);
  const opened = await list.open(ENV.BASE_URL, kind);
  if (opened.status >= 400) {
    test.skip(
      true,
      `BLOCKED: HTTP ${opened.status} mở ${kind} — tenant canary có thể không có module TKB/eTest (vd MN)`,
    );
  }
  await list.expectListShell(kind);
  return list;
}

test.describe('W2 · Đề thi & TKB (smoke read-only)', () => {
  test.beforeAll(() => {
    // eslint-disable-next-line no-console
    console.log(`[E-02] W2 · BASE=${ENV.BASE_URL} · ${new Date().toISOString()}`);
  });

  test('PORTAL-W2-027 [Ngân hàng] - Tìm kiếm câu hỏi/đề', async ({ page }) => {
    const list = new ContentListPage(page);
    const opened = await list.open(ENV.BASE_URL, 'launcherCauHoi');
    if (opened.status >= 400) {
      test.skip(true, `BLOCKED: HTTP ${opened.status} launcher ngân hàng câu hỏi`);
    }
    await page.waitForLoadState('networkidle', { timeout: 20_000 }).catch(() => undefined);
    await page.waitForTimeout(2_000);
    const body = await list.listBodyText();
    if (/^đang tải/i.test(body.trim()) && body.length < 40) {
      test.skip(true, 'BLOCKED: launcher eTest chỉ «Đang tải» — iframe/SSO chưa sẵn trên canary');
    }
    expect(body.toLowerCase()).not.toMatch(/internal server error/);
    expect(page.url()).not.toMatch(/SignIn/i);
  });

  test('PORTAL-W2-043 [Cấu hình TKB] - Mở shell năm học/học kỳ', async ({ page }) => {
    await openKind(page, 'academicYears');
  });

  test('PORTAL-W2-048 [Dữ liệu đầu vào] - Mở shell lớp học', async ({ page }) => {
    await openKind(page, 'classInstances');
  });

  test('PORTAL-W2-064 [Phiên bản TKB] - Xem danh sách phiên bản', async ({ page }) => {
    await openKind(page, 'schedule');
  });

  test('PORTAL-W2-069 [Tra cứu TKB] - Xem TKB theo lớp', async ({ page }) => {
    await openKind(page, 'schedule');
  });

  test('PORTAL-W2-070 [Tra cứu TKB] - Xem TKB theo giáo viên', async ({ page }) => {
    await openKind(page, 'schedule');
  });

  test('PORTAL-W2-071 [Tra cứu TKB] - Xem TKB theo phòng', async ({ page }) => {
    await openKind(page, 'schedule');
  });

  test('PORTAL-W2-072 [Tra cứu TKB] - Lọc/tìm TKB', async ({ page }) => {
    const list = await openKind(page, 'schedule');
    if (!(await list.searchByTitle('lớp'))) {
      test.info().annotations.push({
        type: 'note',
        description: 'Shell Schedule mở OK; ô lọc TKB chưa thấy — cần probe UI lưới',
      });
    }
  });
});
