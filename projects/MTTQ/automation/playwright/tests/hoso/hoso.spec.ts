import fs from 'node:fs';
import path from 'node:path';
import { test, expect, ENV } from '../../fixtures/mttq.fixture';

const bridge = path.resolve(__dirname, '../../.auth/last-created-petition.json');

test.describe('W2 · Hồ sơ kiến nghị main-path', () => {
  test('A_HS_01 Mở danh sách hồ sơ — bảng/API tải được', async ({
    loginAs,
    petitionsListPage,
  }) => {
    await loginAs('mttqTinh');
    await petitionsListPage.goto();
    await petitionsListPage.expectReady();
  });
});

test.describe.serial('W2 · Tạo hồ sơ + một chuyển bước', () => {
  test('A_HS_02 Tạo hồ sơ thủ công prefix QA-AUTOTEST', async ({
    loginAs,
    createManualPage,
    page,
  }) => {
    test.skip(!ENV.allowCreate, 'Case tạo hồ sơ trên UAT thật — bật MTTQ_ALLOW_CREATE=1');
    test.setTimeout(120_000);
    await loginAs('mttqTinh');
    await createManualPage.goto();
    const created = await createManualPage.createQaAutotest('W2', 'tinh');
    expect(created.petitionId).toBeTruthy();
    expect(created.contentMark).toContain(ENV.MARK);
    fs.mkdirSync(path.dirname(bridge), { recursive: true });
    fs.writeFileSync(bridge, JSON.stringify(created, null, 2), 'utf8');
    expect(page.url()).toMatch(/\/admin\/Petitions\/(Detail|Workspace)\//);
  });

  test('A_CT_01 Một chuyển bước từ Ban dân chủ tỉnh', async ({
    loginAs,
    petitionDetailPage,
  }) => {
    test.skip(!ENV.allowCreate, 'Phụ thuộc A_HS_02 — cần MTTQ_ALLOW_CREATE=1');
    test.skip(!fs.existsSync(bridge), 'Chưa có hồ sơ từ A_HS_02');
    test.setTimeout(120_000);

    const created = JSON.parse(fs.readFileSync(bridge, 'utf8')) as {
      petitionId: string;
      contentMark: string;
    };
    expect(created.petitionId).toBeTruthy();

    await loginAs('banTinh');
    await petitionDetailPage.goto(created.petitionId);
    const before = await petitionDetailPage.snapshotStepUi();
    const used = await petitionDetailPage.clickFirstTransition();
    expect(used, 'phải có ít nhất một nút chuyển bước trên UI Ban').toBeTruthy();
    const after = await petitionDetailPage.snapshotStepUi();
    expect(used || before !== after).toBeTruthy();
    await petitionDetailPage.tryCancel().catch(() => false);
  });
});
