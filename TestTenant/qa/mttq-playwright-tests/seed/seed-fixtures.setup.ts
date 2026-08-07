import { test, Page } from '@playwright/test';
import { ENV, mark } from '../tests/env';
import { adminSel, wfBtn, safeCount } from '../tests/selectors';
import {
  FixtureFile,
  FixtureRecord,
  FIXTURES_FILE,
  advanceQtXa,
  clickStageButton,
  createManualPetition,
  loginAdmin,
  openWorkspace,
  saveFixtures,
} from '../tests/helpers';

/**
 * §0.3 FIXTURE — dựng 10 hồ sơ độc lập ở 10 trạng thái, cắt dây chuyền phụ thuộc của v1.
 *
 * TẠO DỮ LIỆU THẬT trên UAT có dữ liệu công dân → bắt buộc MTTQ_ALLOW_CREATE=1.
 * Mỗi hồ sơ mang tiền tố QA-AUTOTEST và được ghi vào results/mttq-caobang/cleanup-queue.json để CLN-01
 * dọn cuối batch.
 *
 * Fixture nào dựng KHÔNG được thì ghi status=UNAVAILABLE kèm lý do thật — spec sẽ skip case tương ứng
 * và in nguyên văn lý do. Không dựng được thì không giả vờ dựng được.
 */

test.describe.configure({ mode: 'serial' });

test('seed FIX-01…FIX-10', async ({ page }) => {
  test.skip(
    !ENV.allowCreate,
    'Seed tạo 10 hồ sơ trên UAT thật (dữ liệu công dân). Chạy có chủ đích: MTTQ_ALLOW_CREATE=1 npm run seed',
  );
  test.setTimeout(15 * 60_000);

  await loginAdmin(page);

  const records: Record<string, FixtureRecord> = {};

  /** Bọc mỗi fixture: lỗi không làm hỏng cả seed, chỉ đánh dấu UNAVAILABLE kèm lý do. */
  const build = async (name: string, fn: () => Promise<Omit<FixtureRecord, 'fixture' | 'status'>>) => {
    try {
      records[name] = { fixture: name, status: 'READY', ...(await fn()) };
      // eslint-disable-next-line no-console
      console.log(`[seed] ${name} OK — ${records[name].maHoSo ?? records[name].petitionId}`);
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      records[name] = { fixture: name, status: 'UNAVAILABLE', reason };
      // eslint-disable-next-line no-console
      console.log(`[seed] ${name} UNAVAILABLE — ${reason}`);
    }
  };

  /** Tạo hồ sơ mới rồi đẩy `steps` bước theo nhánh chính QT_XA. */
  const makeAt = async (name: string, steps: number, opts: { anonymous?: boolean } = {}) => {
    const contentMark = mark(name);
    const created = await createManualPetition(page, { contentMark, anonymous: opts.anonymous });
    const stageReached = steps > 0 ? await advanceQtXa(page, created.petitionId, steps) : 'B1';
    return {
      petitionId: created.petitionId,
      maHoSo: created.maHoSo ?? undefined,
      maTraCuu: created.maTraCuu ?? undefined,
      contentMark,
      internalNoteMark: created.internalNoteMark,
      stageReached,
    };
  };

  // FIX-01 — B1 Tiếp nhận, chưa bấm gì. Phục vụ PUB-01.1.
  await build('FIX-01', () => makeAt('FIX-01', 0));

  // FIX-02 — B2, đã "Vào hàng xử lý". Phục vụ PUB-01.2, PUB-01.6, PUB-01.9, PUB-05.3.
  await build('FIX-02', () => makeAt('FIX-02', 1));

  // FIX-03 — B3 Phân loại/chuyển UBND.
  await build('FIX-03', () => makeAt('FIX-03', 2));

  // FIX-04 — B4 Tiếp nhận theo thẩm quyền.
  await build('FIX-04', () => makeAt('FIX-04', 3));

  // FIX-05 — B5 Đang xử lý, CHƯA bấm "Bắt đầu".
  await build('FIX-05', () => makeAt('FIX-05', 4));

  // FIX-06 — B5 Đang xử lý, ĐÃ "Bắt đầu". Phục vụ PUB-06.1.
  await build('FIX-06', () => makeAt('FIX-06', 5));

  // FIX-07 — B7 chờ duyệt, đã nộp KQ có tick "Công khai kết quả". Phục vụ PUB-06.4 (câu hỏi #7).
  await build('FIX-07', async () => {
    const base = await makeAt('FIX-07', 5);
    const resultMark = mark('FIX-07-KETQUA');
    await submitResult(page, base.petitionId, resultMark);
    return { ...base, resultMark, stageReached: 'B7' };
  });

  // FIX-08 — B8 đã công khai kết quả. Phục vụ PUB-06.5, PUB-06.7.
  await build('FIX-08', async () => {
    const base = await makeAt('FIX-08', 5);
    const resultMark = mark('FIX-08-KETQUA');
    await submitResult(page, base.petitionId, resultMark);
    await openWorkspace(page, base.petitionId);
    const approved = await clickStageButton(page, [wfBtn.approveAndPublish]);
    if (!approved) throw new Error('Không thấy nút "Duyệt & công khai" ở B7 — không đẩy được lên B8.');
    // Có thể có modal xác nhận (quan sát ở script 07).
    await clickStageButton(page, [/^Xác nhận$/, /^Đồng ý$/, /^Phê duyệt$/]);
    return { ...base, resultMark, stageReached: 'B8' };
  });

  // FIX-09 — hồ sơ ẩn danh, đã qua B1. Phục vụ PUB-01.5, PUB-06.3.
  await build('FIX-09', async () => {
    const contentMark = mark('FIX-09');
    await page.goto(ENV.routes.createManual, { waitUntil: 'domcontentloaded' });
    const cb = adminSel.cmAnonymous(page);
    if ((await safeCount(cb)) === 0 || !(await cb.isVisible().catch(() => false))) {
      throw new Error(
        'Form /admin/Petitions/CreateManual không có ô "ẩn danh" (chưa từng dò được — D-xx). ' +
          'FIX-09 chỉ tạo được qua form công khai /gui-phan-anh có CAPTCHA → MANUAL-ONLY.',
      );
    }
    const created = await createManualPetition(page, { contentMark, anonymous: true });
    const stageReached = await advanceQtXa(page, created.petitionId, 1);
    return {
      petitionId: created.petitionId,
      maHoSo: created.maHoSo ?? undefined,
      maTraCuu: created.maTraCuu ?? undefined,
      contentMark,
      internalNoteMark: created.internalNoteMark,
      stageReached,
    };
  });

  // FIX-10 — hồ sơ đã Hủy tiếp nhận. Phục vụ PUB-01.3.
  await build('FIX-10', async () => {
    const base = await makeAt('FIX-10', 1);
    await openWorkspace(page, base.petitionId);
    const cancelled = await clickStageButton(page, [wfBtn.cancelIntake]);
    if (!cancelled) throw new Error('Không thấy nút "Hủy tiếp nhận" trên Workspace.');
    // Modal hủy có ô lý do (quan sát ở dump script 02) — điền rồi xác nhận.
    const reason = page.locator('textarea:visible, input[type=text]:visible').last();
    if ((await safeCount(reason)) > 0) {
      await reason.fill(`${ENV.MARK} - huy tiep nhan de dung fixture FIX-10`).catch(() => {});
    }
    await clickStageButton(page, [/^Xác nhận$/, /^Hủy tiếp nhận$/, /^Đồng ý$/]);
    return { ...base, stageReached: 'CANCELLED' };
  });

  const out: FixtureFile = {
    createdAt: new Date().toISOString(),
    baseUrl: ENV.BASE_URL,
    records,
  };
  saveFixtures(out);

  // eslint-disable-next-line no-console
  console.log(`\n[seed] ghi ${FIXTURES_FILE}`);
  const ready = Object.values(records).filter((r) => r.status === 'READY').length;
  // eslint-disable-next-line no-console
  console.log(`[seed] READY ${ready}/${Object.keys(records).length}`);
  test.info().annotations.push({
    type: 'seed',
    description: `READY ${ready}/${Object.keys(records).length}. Fixture UNAVAILABLE: ${Object.values(records)
      .filter((r) => r.status !== 'READY')
      .map((r) => `${r.fixture} (${r.reason})`)
      .join('; ') || 'không có'}`,
  });
});

/** B5 → B6 → B7: "Sẵn sàng nộp KQ" → điền nội dung + tick "Công khai kết quả" → "Nộp kết quả". */
async function submitResult(page: Page, petitionId: string, resultMark: string) {
  await openWorkspace(page, petitionId);
  const ready = await clickStageButton(page, [wfBtn.readyToSubmit]);
  if (!ready) throw new Error('Không thấy nút "Sẵn sàng nộp KQ" ở B5.');

  const field = adminSel.resultContent(page);
  if ((await safeCount(field)) === 0) throw new Error('Không thấy ô nội dung kết quả (#ResultContent) sau khi mở form nộp KQ.');
  await field.fill(`${resultMark} — nội dung kết quả kiểm thử, không phải kết quả xử lý thật.`);

  // Tick "Công khai kết quả": cờ Ý ĐỊNH công khai. PUB-06.4 dựa vào việc CÓ tick mà VẪN chưa công khai.
  const pub = adminSel.resultIsPublic(page);
  if ((await safeCount(pub)) > 0 && (await pub.isVisible().catch(() => false))) {
    await pub.check().catch(() => {});
  }

  const submitted = await clickStageButton(page, [wfBtn.submitResult, /^Gửi kết quả$/, /^Xác nhận nộp kết quả$/]);
  if (!submitted) throw new Error('Không thấy nút "Nộp kết quả" trên form nộp kết quả.');
}
