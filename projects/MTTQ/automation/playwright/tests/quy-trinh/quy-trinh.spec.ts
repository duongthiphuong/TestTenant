import { test, expect } from '../../fixtures/mttq.fixture';

test.describe('W3 · Quy trình (read-only)', () => {
  test('A_QT_01 Mở WorkflowConfig — QT_TINH có bước, không sửa', async ({
    loginAs,
    workflowConfigPage,
    page,
  }) => {
    const mutated: string[] = [];
    page.on('request', (req) => {
      const m = req.method();
      if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return;
      // bỏ qua signalr / auth noise
      if (/signalr|hangfire/i.test(req.url())) return;
      mutated.push(`${m} ${req.url()}`);
    });

    await loginAs('admin');
    await workflowConfigPage.gotoList();
    await workflowConfigPage.expectProcessCodesVisible();
    await workflowConfigPage.openEdit('QT_TINH');
    const steps = await workflowConfigPage.countSteps();
    expect(steps, 'QT_TINH phải có ≥1 bước trên UI').toBeGreaterThan(0);

    // Không bấm Lưu / Xuất bản
    const dangerous = mutated.filter((u) =>
      /process-definition\/(draft|publish|discard|restore)/i.test(u),
    );
    expect(dangerous, `không được mutate quy trình: ${dangerous.join('; ')}`).toEqual([]);
  });
});
