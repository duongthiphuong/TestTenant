import { type Locator, type Page, expect } from '@playwright/test';
import { ENV } from '../fixtures/env';
import { queueCleanup } from '../fixtures/cleanup';

/**
 * /admin/Petitions/CreateManual
 * Điền Syncfusion theo pattern đã chạy: testcases/canh-bao-nghi-trung/run-int06.mjs
 */
export class CreateManualPage {
  readonly senderName: Locator;
  readonly senderPhone: Locator;
  readonly senderEmail: Locator;
  readonly senderAddress: Locator;
  readonly content: Locator;
  readonly proposal: Locator;
  readonly internalNote: Locator;
  readonly save: Locator;
  readonly dedupeConfirm: Locator;

  constructor(readonly page: Page) {
    this.senderName = page.locator('#SenderFullName, input[name="Input.SenderFullName"]').first();
    this.senderPhone = page.locator('#SenderPhone, input[name="Input.SenderPhone"]').first();
    this.senderEmail = page.locator('#SenderEmail, input[name="Input.SenderEmail"]').first();
    this.senderAddress = page.locator('#SenderAddress, input[name="Input.SenderAddress"]').first();
    this.content = page.locator('#Content, textarea[name="Input.Content"]').first();
    this.proposal = page.locator('#Proposal, textarea[name="Input.Proposal"]').first();
    this.internalNote = page.locator('#Input_InternalNote, #InternalNote, textarea[name="Input.InternalNote"]').first();
    this.save = page.getByRole('button', { name: /^lưu$/i }).first();
    this.dedupeConfirm = page
      .getByRole('button', { name: /Vẫn tạo hồ sơ này/i })
      .or(page.locator('button, .e-footer-content button, .modal button').filter({ hasText: /Vẫn tạo hồ sơ này/i }))
      .first();
  }

  async goto() {
    await this.page.goto(ENV.routes.createManual, { waitUntil: 'domcontentloaded' });
    await expect(this.senderName).toBeVisible({ timeout: 30_000 });
  }

  /** Chọn option Syncfusion/EJ2 theo id select ẩn + regex nhãn. */
  private async pickSyncfusion(selectId: string, reSource: string) {
    return this.page.evaluate(
      ({ selectId, reSource }) => {
        const el = document.getElementById(selectId) as HTMLSelectElement | null;
        if (!el?.options) return { ok: false, reason: 'no-el' };
        const re = new RegExp(reSource, 'i');
        const opts = [...el.options].filter((o) => o.value);
        const hit = opts.find((o) => re.test(o.textContent || '')) || opts[0];
        if (!hit) return { ok: false, reason: 'no-opt' };
        const inst = (el as unknown as { ej2_instances?: { getModuleName?: () => string; value: unknown; dataBind?: () => void }[] })
          .ej2_instances?.[0];
        if (inst) {
          if (inst.getModuleName && /multi/i.test(inst.getModuleName())) {
            inst.value = [hit.value];
          } else {
            inst.value = hit.value;
          }
          inst.dataBind?.();
          return { ok: true, text: (hit.textContent || '').trim().slice(0, 80) };
        }
        hit.selected = true;
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return { ok: true, text: (hit.textContent || '').trim().slice(0, 80), via: 'native' };
      },
      { selectId, reSource },
    );
  }

  private async fillRequired(level: 'tinh' | 'xa' = 'tinh') {
    const levelRe = level === 'tinh' ? 'tỉnh' : 'xã|phường';
    const picks: [string, string][] = [
      ['HandlingLevel', levelRe],
      ['AreaWardId', 'đình|phường|xã|thục'],
      ['CategoryId', 'chưa phân loại|LV00'],
      ['SituationStatus', 'mới tiếp nhận'],
      ['CitizenAudienceIds', 'nông dân|cử tri|đối tượng'],
      ['ReceptionSource', 'tiếp xúc cử tri|TXCT'],
    ];
    const notes: string[] = [];
    for (const [id, re] of picks) {
      const r = await this.pickSyncfusion(id, re);
      notes.push(`${id}:${JSON.stringify(r)}`);
      if (!r.ok && id === 'CitizenAudienceIds') {
        throw new Error(`BLOCKED: không chọn được đối tượng (${id}) — ${JSON.stringify(r)}`);
      }
    }
    return notes;
  }

  async fillCoreFields(opts: {
    contentMark: string;
    senderName: string;
    phone: string;
    email: string;
    address: string;
    level?: 'tinh' | 'xa';
  }) {
    await this.senderName.fill(opts.senderName);
    if (await this.senderPhone.count()) await this.senderPhone.fill(opts.phone);
    if (await this.senderEmail.count()) await this.senderEmail.fill(opts.email);
    if (await this.senderAddress.count()) await this.senderAddress.fill(opts.address);
    await this.content.fill(
      `${opts.contentMark} — hồ sơ kiểm thử tự động, KHÔNG phải kiến nghị thật của người dân.`,
    );
    if (await this.proposal.count()) await this.proposal.fill(`${ENV.MARK} de xuat`);
    if (await this.internalNote.count()) await this.internalNote.fill(`${ENV.MARK}-NOTE`);
    return this.fillRequired(opts.level ?? 'tinh');
  }

  /** Chờ modal nghi trùng; clickConfirm=false → chỉ quan sát. */
  async handleDedupeModal(opts?: { clickConfirm?: boolean; timeoutMs?: number }): Promise<boolean> {
    const clickConfirm = opts?.clickConfirm ?? true;
    const timeoutMs = opts?.timeoutMs ?? 15_000;
    const title = this.page.getByText('Cảnh báo hồ sơ nghi trùng', { exact: true });
    const vanTao = this.page
      .locator('button, a, .e-btn, [role="button"]')
      .filter({ hasText: /Vẫn tạo hồ sơ này/i })
      .first();
    try {
      await title.waitFor({ state: 'visible', timeout: timeoutMs });
    } catch {
      // thử nút trực tiếp
      if (!(await vanTao.isVisible({ timeout: 2000 }).catch(() => false))) return false;
    }
    if (clickConfirm) {
      await vanTao.click({ force: true, timeout: 10_000 });
      // đợi modal đóng
      await title.waitFor({ state: 'hidden', timeout: 15_000 }).catch(() => undefined);
      await this.page.waitForTimeout(500);
    }
    return true;
  }

  async createQaAutotest(
    markSuffix: string,
    level: 'tinh' | 'xa' = 'tinh',
    fixed?: { senderName: string; phone: string; contentMark: string },
  ) {
    const stamp = Date.now().toString(36).toUpperCase();
    const contentMark = fixed?.contentMark ?? `${ENV.MARK}-${markSuffix}-${stamp}`;
    const phone = fixed?.phone ?? `09${String(Date.now()).slice(-8)}`;
    const senderName = fixed?.senderName ?? `${ENV.MARK} Nguyen Van W2 ${stamp}`;
    const required = await this.fillCoreFields({
      contentMark,
      senderName,
      phone,
      email: `qa-autotest-${stamp.toLowerCase()}@example.com`,
      address: `${ENV.MARK} dia chi ${stamp}`,
      level,
    });
    await this.save.click();
    await this.handleDedupeModal({ clickConfirm: true });
    await this.page.waitForURL((u) => /\/admin\/Petitions\/(Detail|Workspace)\//.test(u.href), {
      timeout: 45_000,
    });
    const id = this.page.url().match(ENV.regex.petitionId)?.[1] || '';
    expect(id, `petitionId từ URL; required=${required.join(';')}`).toBeTruthy();
    const body = await this.page.locator('body').innerText();
    const maHoSo = body.match(ENV.regex.maHoSo)?.[0];
    queueCleanup({
      petitionId: id,
      maHoSo,
      contentMark,
      createdBy: 'CreateManualPage.createQaAutotest',
    });
    return { petitionId: id, maHoSo, contentMark, phone, senderName, required };
  }
}
