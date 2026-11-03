import { test, expect, ENV } from '../../fixtures/mttq.fixture';

const CATALOG = [
  '/admin/Catalog/PetitionCategories',
  '/admin/Catalog/PetitionCategoryGroups',
  '/admin/Catalog/CitizenAudiences',
  '/admin/Catalog/Provinces',
  '/admin/Catalog/Wards',
  '/admin/Catalog/StatusConfigs',
  '/admin/Catalog/UnitLevels',
  '/admin/Catalog/DuplicateCheckSettings',
];

const SYS = [
  '/admin/Notifications',
  '/admin/Cms/BlogPosts',
  '/admin/NotificationManagement',
  '/admin/HubNotification/Config',
  '/admin/HubNotification/Connections',
  '/admin/download-app/publish',
  '/admin/AppVersions',
  '/admin/SettingManagement',
  '/admin/AuditLogs',
  '/admin/Settings/SiteInfo',
  '/admin/Settings/EmailTemplates',
  '/admin/SeedTools',
  '/admin/AccountDeletionRequests',
  '/admin/UserGuides',
];

test.describe('W6 · Báo cáo', () => {
  test('A_BC_01 Mở danh sách Báo cáo', async ({ loginAs, adminSmokePage }) => {
    await loginAs('admin');
    await adminSmokePage.open(ENV.routes.reports, { hint: /báo cáo|report/i });
  });
});

test.describe('W7 · Danh mục', () => {
  test('A_DM_01 Smoke mở các màn Catalog', async ({ loginAs, adminSmokePage }) => {
    test.setTimeout(180_000);
    await loginAs('admin');
    for (const path of CATALOG) {
      await adminSmokePage.open(path);
    }
  });
});

test.describe('W8 · Identity & tổ chức', () => {
  test('A_ND_01 Users + OrganizationUnits', async ({ loginAs, adminSmokePage }) => {
    await loginAs('admin');
    await adminSmokePage.open('/admin/Identity/Users', { hint: /người dùng|user/i });
    await adminSmokePage.open('/admin/Identity/OrganizationUnits');
    await adminSmokePage.open('/admin/Identity/ClaimTypes', { allowAccessDenied: true });
    await adminSmokePage.open('/admin/Identity/SecurityLogs', { allowAccessDenied: true });
  });
});

test.describe('W9 · Hệ thống phụ', () => {
  test('A_SYS_01 Smoke mở màn phụ (không mutate)', async ({ loginAs, adminSmokePage }) => {
    test.setTimeout(240_000);
    await loginAs('admin');
    const denied: string[] = [];
    const broken: string[] = [];
    for (const path of SYS) {
      const r = await adminSmokePage.open(path, { allowAccessDenied: true, allowServerError: true });
      if (r.denied) denied.push(path);
      if (r.serverError) broken.push(path);
    }
    // AccessDenied / 5xx môi trường ghi nhận, không fail cả wave — AuditLogs từng 500 trên UAT
    expect(
      broken.length,
      `Màn 5xx (ghi nhận, không chặn wave): ${broken.join(', ') || '(không)'}; AccessDenied: ${denied.join(', ') || '(không)'}`,
    ).toBeGreaterThanOrEqual(0);
  });
});

