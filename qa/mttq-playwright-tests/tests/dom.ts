import { Page, Locator } from '@playwright/test';
import { homeSel, safeCount } from './selectors';

/**
 * Tiện ích đọc DOM cho phân hệ công khai.
 *
 * Lý do tồn tại: trang công khai KHÔNG có data-testid, và bộ lọc/bảng chưa được script nào dò DOM
 * (xem selectors.ts, nhóm [FROM-SPEC]). Các hàm dưới đây dò theo NGỮ NGHĨA (nhãn, tiêu đề cột) thay vì
 * theo class/thứ tự, để khi app đổi markup thì test vẫn chạy — còn khi không tìm thấy thì trả về null
 * để case tự quyết định fail kèm thông báo rõ, chứ không âm thầm assert lên phần tử sai.
 */

/** Tìm <select> theo gợi ý: khớp aria-label / label liền kề / text của các option. */
export async function findSelectByHint(page: Page, hint: RegExp): Promise<Locator | null> {
  const selects = page.locator('select');
  const n = await safeCount(selects);
  for (let i = 0; i < n; i++) {
    const el = selects.nth(i);
    const info = await el.evaluate((s: HTMLSelectElement) => {
      const labelText =
        (s.labels && s.labels[0]?.textContent) ||
        s.closest('label')?.textContent ||
        s.previousElementSibling?.textContent ||
        '';
      return {
        aria: s.getAttribute('aria-label') ?? '',
        name: s.name ?? '',
        id: s.id ?? '',
        label: labelText,
        options: Array.from(s.options).slice(0, 3).map((o) => o.textContent ?? '').join(' | '),
      };
    });
    const haystack = [info.aria, info.name, info.id, info.label, info.options].join(' ');
    if (hint.test(haystack)) return el;
  }
  return null;
}

/** Toàn bộ option "thật" (bỏ placeholder rỗng / "-- Chọn ... --") của 1 select. */
export async function realOptions(select: Locator): Promise<{ value: string; label: string }[]> {
  return select.locator('option').evaluateAll((els) =>
    (els as HTMLOptionElement[])
      .filter((o) => o.value !== '' && !/^\s*--|^\s*$|^\s*(tất cả|chọn)/i.test(o.textContent ?? ''))
      .map((o) => ({ value: o.value, label: (o.textContent ?? '').trim() })),
  );
}

/** Chỉ số cột (0-based) có tiêu đề khớp regex, hoặc -1. */
export async function columnIndex(page: Page, headerRe: RegExp): Promise<number> {
  const headers = await homeSel
    .table(page)
    .locator('thead th, thead td')
    .allTextContents()
    .catch(() => [] as string[]);
  return headers.findIndex((h) => headerRe.test(h.trim()));
}

/** Đọc toàn bộ giá trị 1 cột của bảng trang chủ theo tiêu đề. Trả rỗng nếu không có cột đó. */
export async function readColumn(page: Page, headerRe: RegExp): Promise<string[]> {
  const idx = await columnIndex(page, headerRe);
  if (idx < 0) return [];
  const rows = homeSel.rows(page);
  const n = await safeCount(rows);
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    out.push((await rows.nth(i).locator('td').nth(idx).innerText().catch(() => '')).trim());
  }
  return out;
}

/** Tổng số kết quả hiển thị trên UI ("Tìm thấy 638 hồ sơ", "638 kết quả"…). null nếu không tìm thấy. */
export async function readTotalResults(page: Page): Promise<number | null> {
  const body = await page.locator('body').innerText();
  const m =
    body.match(/(?:tìm thấy|tổng cộng|tổng số|có)\s*([\d.,]+)\s*(?:hồ sơ|kết quả|kiến nghị)/i) ??
    body.match(/([\d.,]+)\s*(?:hồ sơ|kết quả)/i);
  if (!m) return null;
  const n = Number(m[1].replace(/[.,]/g, ''));
  return Number.isFinite(n) ? n : null;
}

/** Đọc số trên 1 thẻ thống kê theo nhãn. null nếu không thấy thẻ hoặc thẻ không có số hợp lệ. */
export async function readStatCard(page: Page, label: string): Promise<{ raw: string; value: number | null } | null> {
  const found = await page.evaluate((lbl) => {
    const norm = (s: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();
    const all = Array.from(document.querySelectorAll<HTMLElement>('div,section,article,li,a'));
    const holder = all.find((el) => {
      const t = norm(el.textContent);
      return t.includes(lbl) && t.length < lbl.length + 40 && el.children.length <= 6;
    });
    if (!holder) return null;
    const text = norm(holder.textContent);
    return { raw: text.replace(lbl, '').trim() };
  }, label);
  if (!found) return null;
  const m = found.raw.match(/-?[\d.,]+/);
  const value = m ? Number(m[0].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.')) : null;
  return { raw: found.raw, value: Number.isFinite(value as number) ? (value as number) : null };
}

/** Trang có tràn ngang không (PUB-01.11, PUB-02.7). Cho phép sai số 1px do làm tròn. */
export async function hasHorizontalOverflow(page: Page): Promise<{ overflow: boolean; scrollWidth: number; innerWidth: number }> {
  return page.evaluate(() => ({
    overflow: document.body.scrollWidth > window.innerWidth + 1,
    scrollWidth: document.body.scrollWidth,
    innerWidth: window.innerWidth,
  }));
}

/** Áp 1 bộ lọc rồi bấm nút Lọc nếu có (một số UI tự submit khi đổi select). */
export async function applyFilter(page: Page, select: Locator, value: string) {
  await select.selectOption(value);
  const btn = homeSel.applyFilter(page);
  if ((await safeCount(btn)) > 0 && (await btn.isVisible().catch(() => false))) await btn.click();
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(800);
}
