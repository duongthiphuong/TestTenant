import path from 'node:path';
import { test, expect, ENV } from '../../fixtures/lumina.fixture';
import { tokenFromPage, datasetsApi } from '../../fixtures/api';
import { cleanupDatasetByName } from '../../fixtures/cleanup';
import { DatasetsPage } from '../../pages/datasets.page';

const FIX_TXT = path.join(__dirname, '../../testdata/QA-AUTOTEST-W1.txt');

test.describe('W1 · Bộ dữ liệu', () => {
  test.beforeAll(() => {
    // eslint-disable-next-line no-console
    console.log(
      `[E-02] run W1 · BASE=${ENV.BASE_URL} · ALLOW_CREATE=${ENV.allowCreate} · ${new Date().toISOString()}`,
    );
  });

  test('A_DS_01 Mở danh sách bộ dữ liệu /thu-muc', async ({ loginAs, datasetsPage, page }) => {
    await loginAs('user');
    await datasetsPage.gotoList();
    await datasetsPage.expectListShell();
    expect(page.url()).toMatch(/\/thu-muc/i);
  });

  test('A_DS_02 Tạo bộ QA-AUTOTEST qua UI rồi dọn API', async ({
    loginAs,
    datasetsPage,
    page,
    request,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    const name = `${ENV.MARK}-W1-DS-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    try {
      await datasetsPage.gotoList();
      await datasetsPage.createViaUi(name, 'W1');
      expect(page.url()).toMatch(/\/thu-muc\/[a-f0-9]/i);
      expect((await datasetsApi(request, token).findByName(name))?.id).toBeTruthy();
    } finally {
      expect((await cleanupDatasetByName(request, token, name)).ok).toBe(true);
    }
  });

  test('A_DS_03 Upload TXT nhỏ vào bộ mới — ghi trạng thái, dọn', async ({
    loginAs,
    datasetsPage,
    page,
    request,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    const name = `${ENV.MARK}-W1-UP-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    const api = datasetsApi(request, token);
    try {
      await datasetsPage.gotoList();
      await datasetsPage.createViaUi(name);
      const row = await api.findByName(name);
      expect(row?.id).toBeTruthy();
      await datasetsPage.openByName(name);
      await datasetsPage.uploadFile(FIX_TXT);
      let statusHint = '';
      try {
        statusHint = await datasetsPage.waitDocStatusHint(45_000);
      } catch {
        statusHint = '(chưa thấy nhãn trong 45s)';
      }
      test.info().annotations.push({ type: 'note', description: `docStatusHint=${statusHint}` });
      expect((await api.listDocs(row!.id)).length).toBeGreaterThanOrEqual(1);
    } finally {
      expect((await cleanupDatasetByName(request, token, name)).ok).toBe(true);
    }
  });

  test('A_DS_04 Tạo bộ để trống tên — toast/validation', async ({ loginAs, datasetsPage }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    await loginAs('user');
    await datasetsPage.gotoList();
    const r = await datasetsPage.tryCreate('');
    test.info().annotations.push({
      type: 'note',
      description: `navigated=${r.navigated} dialogOpen=${r.dialogOpen} feedback=${r.feedback}`,
    });
    expect(r.navigated, 'không được tạo thành công khi tên trống').toBe(false);
    expect(r.dialogOpen || r.feedback.length > 0, 'dialog còn mở hoặc có toast').toBe(true);
  });

  test('A_DS_05 Tạo bộ tên chỉ khoảng trắng — bị từ chối', async ({ loginAs, datasetsPage }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    await loginAs('user');
    await datasetsPage.gotoList();
    const r = await datasetsPage.tryCreate('     ');
    test.info().annotations.push({
      type: 'note',
      description: `navigated=${r.navigated} dialogOpen=${r.dialogOpen} feedback=${r.feedback}`,
    });
    expect(r.navigated).toBe(false);
    expect(r.dialogOpen || r.feedback.length > 0).toBe(true);
  });

  test('A_DS_06 Tạo trùng tên — bị chặn / toast', async ({
    loginAs,
    datasetsPage,
    page,
    request,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    const name = `${ENV.MARK}-W1-DUP-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    const api = datasetsApi(request, token);
    try {
      // Lần 1 qua API — ổn định hơn UI trước khi thử trùng
      await api.create(name);
      await datasetsPage.gotoList();
      const r = await datasetsPage.tryCreate(name);
      test.info().annotations.push({
        type: 'note',
        description: `navigated=${r.navigated} dialogOpen=${r.dialogOpen} feedback=${r.feedback}`,
      });
      const all = [];
      for (let p = 1; p <= 3; p++) {
        const rows = await api.list(p);
        all.push(...rows.filter((d) => String(d.name || '').includes(name)));
        if (rows.length < 100) break;
      }
      test.info().annotations.push({ type: 'note', description: `matchCount=${all.length}` });
      expect(
        (!r.navigated && (r.dialogOpen || r.feedback.length > 0)) || all.length <= 1,
        `trùng tên phải chặn (navigated=${r.navigated}, count=${all.length}, fb=${r.feedback})`,
      ).toBe(true);
    } finally {
      for (let p = 1; p <= 3; p++) {
        const rows = await api.list(p);
        const hits = rows.filter((d) => String(d.name || '').includes(name));
        if (hits.length) await api.deleteIds(hits.map((h) => h.id));
        if (rows.length < 100) break;
      }
    }
  });

  test('A_DS_E2E_01 list → tạo → upload → list → xóa', async ({
    loginAs,
    datasetsPage,
    page,
    request,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    const name = `${ENV.MARK}-W1-E2E-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    const api = datasetsApi(request, token);
    try {
      await datasetsPage.gotoList();
      await datasetsPage.createViaUi(name);
      await datasetsPage.uploadFile(FIX_TXT);
      expect((await api.listDocs((await api.findByName(name))!.id)).length).toBeGreaterThanOrEqual(1);
      await datasetsPage.gotoList();
      await expect(datasetsPage.cardByName(name)).toBeVisible({ timeout: 20_000 });
    } finally {
      expect((await cleanupDatasetByName(request, token, name)).ok).toBe(true);
    }
  });

  test('A_DS_E2E_02 tạo → F5 chi tiết → tên còn', async ({
    loginAs,
    datasetsPage,
    page,
    request,
  }) => {
    test.skip(!ENV.allowCreate, 'Cần LUMINA_ALLOW_CREATE=1');
    const name = `${ENV.MARK}-W1-RELOAD-${Date.now()}`;
    await loginAs('user');
    const token = await tokenFromPage(page);
    try {
      await datasetsPage.gotoList();
      await datasetsPage.createViaUi(name);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(page.getByText(DatasetsPage.nameMatchers(name)).first()).toBeVisible({
        timeout: 20_000,
      });
      expect(page.url()).not.toMatch(/login/i);
    } finally {
      expect((await cleanupDatasetByName(request, token, name)).ok).toBe(true);
    }
  });

  test('A_DS_07 Tìm kiếm không khớp — empty / không crash', async ({ loginAs, datasetsPage }) => {
    await loginAs('user');
    await datasetsPage.gotoList();
    await datasetsPage.searchInput.fill('QA-AUTOTEST-NOMATCH-ZZZ');
    await datasetsPage.page.keyboard.press('Enter').catch(() => undefined);
    await datasetsPage.page.waitForTimeout(800);
    const body = await datasetsPage.page.locator('body').innerText();
    test.info().annotations.push({
      type: 'note',
      description: `snippet=${body.replace(/\s+/g, ' ').slice(0, 180)}`,
    });
    expect(datasetsPage.page.url()).toMatch(/thu-muc/i);
  });
});
