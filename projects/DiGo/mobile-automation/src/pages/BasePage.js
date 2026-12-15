/**
 * Nền chung cho page object.
 *
 * App DiGo là **Flutter**: cây view chỉ toàn `android.view.View`, KHÔNG có `resource-id`
 * của app, và `text=` rỗng hoàn toàn — mọi nhãn nằm ở `content-desc`.
 * Vì vậy chiến lược locator duy nhất dùng được là **accessibility id**.
 *
 * Hệ quả phải chấp nhận: locator CHÍNH LÀ chữ tiếng Việt hiển thị. Dev đổi nhãn là gãy test.
 * Lối thoát bền hơn (chưa xin dev — xem README §Nợ kỹ thuật): `Semantics(identifier: ...)`
 * của Flutter ≥3.19 map thẳng sang `resource-id` Android.
 */
export class BasePage {
  /** Khớp đúng nhãn. Flutter hay nhét `\n` vào giữa nhãn — truyền nguyên văn cả `\n`. */
  byLabel(label) {
    return $(`~${label}`);
  }

  /** Khớp một phần nhãn — dùng khi nhãn có phần đuôi động ("Tab 1 trong tổng số 3"). */
  byLabelContains(fragment) {
    return $(`//*[contains(@content-desc, ${xpathLiteral(fragment)})]`);
  }

  async waitForLabel(label, timeout = 15000) {
    const el = this.byLabel(label);
    await el.waitForDisplayed({ timeout, timeoutMsg: `Không thấy nhãn "${label}" sau ${timeout}ms` });
    return el;
  }

  /** Mọi content-desc đang hiển thị — dùng để dò màn hình lạ và để ghi vào bằng chứng. */
  async allLabels() {
    const src = await browser.getPageSource();
    return [...src.matchAll(/content-desc="([^"]+)"/g)].map((m) => decodeXml(m[1]));
  }
}

/** XPath không có escape — chuỗi chứa dấu nháy phải dựng bằng concat(). */
function xpathLiteral(s) {
  if (!s.includes("'")) return `'${s}'`;
  if (!s.includes('"')) return `"${s}"`;
  return `concat('${s.split("'").join(`', "'", '`)}')`;
}

function decodeXml(s) {
  return s
    .replace(/&#10;/g, '\n')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
}
