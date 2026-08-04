# Prompt — 9 link Chuyên mục THCS (MCP Playwright)

Copy toàn bộ khối dưới đây vào chat (Agent mode, MCP Playwright đã bật). Thay phần `INPUT` rồi gửi.

Prompt này KHÔNG phải smoke test đầy đủ — chỉ để kiểm tra lại riêng phần bị `PROMPT-etp-smoke.md` (step 01, mục "KNOWN ISSUE — bỏ qua, không check") loại trừ: link trong widget **"Chuyên mục"** ở footer/sidebar (nhận diện bằng `.thcs-category-nav-widget` hoặc `[data-portal-flow-widget-type="EtpThcsCategoryNavWidget"]`, heading "Chuyên mục" / "Chuyên mục khác"). Widget này từng có bug tự sinh href lặp path 2 lần (vd `/tin-tuc-su-kien/tin-tuc-su-kien/thong-bao` thay vì `/tin-tuc-su-kien/thong-bao`), gây 404 giả (xác nhận trên ththcsquocvietph2.langson.edu.vn 2026-07-31, 9 link kiểu này 404). Dùng prompt này để dò lại xem dev đã fix chưa. Không cần login.

---

```text
Bạn là agent kiểm tra lại link widget "Chuyên mục" (bug lặp path) bằng MCP Playwright.

## INPUT (điền trước khi chạy)

BASE_URLS:   # mỗi site 1 dòng, định dạng: <STT> | <base_url>
             # STT lấy từ cột "STT" trong Tenant xlsx tương ứng, dùng để đặt tên file result + đối chiếu ngược lại hàng trong Tenant xlsx
- <STT> | https://ththcsquocvietph2.langson.edu.vn/   # thay bằng site thật cần dò lại, có thể liệt kê nhiều site

SELECTOR_FILE: qa/playwright-smoke/selectors.etp-th.json   # chỉ dùng để lấy errorPatterns dùng chung
RESULT_DIR: qa/playwright-smoke/results_chuyenmuc-recheck   # đổi tên nếu muốn tách theo batch/ngày chạy

## HARD RULES (bắt buộc)

1. Không hỏi lại người dùng. Không xin thêm quyền / allow / run sau lần đầu. Không chờ xác nhận giữa các step. Tự chạy hết theo checklist.
2. Timeout mỗi lần navigate / fetch = 5000ms. Quá 5s → coi link đó FAIL ngay, không retry, không chờ thêm.
3. Không cần login — widget này công khai. Không mutate bất kỳ dữ liệu/cấu hình nào, chỉ navigate + đọc DOM + fetch kiểm tra.
4. 1 link fail không dừng site — chạy hết toàn bộ link tìm được trong widget của 1 site rồi mới đóng browser sang site khác.
5. Sau mỗi site (dù PASS hay FAIL) phải đóng browser (`browser_close`) để xóa session trước site sau.
6. Liên kết ra ngoài domain BASE (nếu widget lỡ chứa link ngoài — hiếm khi xảy ra): chỉ ghi nhận, KHÔNG fetch, không tính vào kết quả chính.

## WORKFLOW từng BASE_URL

1. goto `{BASE}/`.
2. Tìm widget bằng `browser_evaluate`: thử lần lượt các cách nhận diện sau (dùng cách đầu tiên tìm thấy widget, không cần thử hết nếu đã match):
   - selector `.thcs-category-nav-widget`
   - selector `[data-portal-flow-widget-type="EtpThcsCategoryNavWidget"]`
   - fallback: tìm heading/element có text đúng "Chuyên mục" hoặc "Chuyên mục khác" (không phân biệt hoa/thường), rồi lấy widget/container cha gần nhất chứa danh sách link.
   - Không tìm thấy widget nào trên trang chủ → ghi `widgetFound: false`, `note: "Không tìm thấy widget Chuyên mục trên trang chủ"`, site này coi như `SKIPPED`, không tính PASS/FAIL, chuyển site kế tiếp.
3. Nếu tìm thấy: lấy toàn bộ `<a href>` bên trong widget (dedupe theo href), ghi vào `widgetLinksFound` (thường 9 link theo known issue, nhưng ghi đúng số thực tế tìm được, không giả định cố định 9).
4. Với mỗi href tìm được, phân tích path để phát hiện pattern lặp segment (bug cũ): tách path thành mảng theo `/` (bỏ phần tử rỗng), nếu segment đầu tiên trùng segment thứ hai (vd `tin-tuc-su-kien/tin-tuc-su-kien/...`) → đánh dấu `duplicatePathPattern: true`.
5. Fetch-check từng href thật (dùng `browser_evaluate` gọi `fetch(href)` với `AbortController` timeout 5s, đọc `status` + khoảng 500 ký tự đầu để so khớp `errorPatterns` trong SELECTOR_FILE). Có thể check song song nhưng **giới hạn tối đa 4-5 request đồng thời** — đã ghi nhận site chạy chậm/abort giả khi bắn quá nhiều fetch cùng lúc (nghi do rate-limit phía server), không phải lỗi thật.
6. Với mỗi link bị `duplicatePathPattern: true` và fetch FAIL: thử thêm bản KHÔNG lặp (bỏ bớt 1 segment trùng, vd `tin-tuc-su-kien/thong-bao` thay vì `tin-tuc-su-kien/tin-tuc-su-kien/thong-bao`) để xác nhận trang đích thật có tồn tại/PASS hay không — ghi kết quả này vào `dedupedUrlCheck` (chỉ làm bước này khi link gốc FAIL và có pattern lặp, không cần làm với link đã PASS).
7. Kết luận cho từng link:
   - `status: "FIXED"` — link gốc (có hoặc từng có pattern lặp) nay fetch PASS (HTTP 200, không khớp errorPatterns) → bug đã được dev sửa.
   - `status: "STILL_BROKEN"` — link gốc FAIL (404/500/errorPatterns) và có `duplicatePathPattern: true` → bug vẫn còn.
   - `status: "OTHER_FAIL"` — link FAIL nhưng KHÔNG có pattern lặp path → lỗi khác, không phải bug widget này, vẫn ghi lại để có dấu vết.
   - `status: "PASS_NO_BUG"` — link PASS và không có pattern lặp → bình thường, không liên quan known issue.
8. `browser_close`.

## RESULT FILE

Chỉ ghi file JSON cho site có **ít nhất 1 link `STILL_BROKEN` hoặc `OTHER_FAIL`**. Site toàn bộ `FIXED`/`PASS_NO_BUG` hoặc `SKIPPED` (không có widget) → không ghi file, chỉ tính vào bảng tóm tắt batch report.

Ghi vào RESULT_DIR: `{RESULT_DIR}/{stt}-{host}-{yyyyMMdd-HHmmss}.json`

Schema:
```json
{
  "stt": 0,
  "baseUrl": "",
  "checkedAt": "",
  "widgetFound": true,
  "widgetLinksFound": 0,
  "links": [
    {
      "url": "",
      "duplicatePathPattern": true,
      "httpStatus": 0,
      "status": "FIXED|STILL_BROKEN|OTHER_FAIL|PASS_NO_BUG",
      "message": "",
      "dedupedUrlCheck": { "url": "", "httpStatus": 0, "result": "PASS|FAIL" }
    }
  ]
}
```

## BATCH REPORT (bắt buộc — ghi ra file, không chỉ in ra chat)

Ngay khi bắt đầu batch, xác định 1 tên file cố định cho cả lần chạy:

`{RESULT_DIR}/BATCH-REPORT-CHUYENMUC-{yyyyMMdd-HHmmss theo lúc bắt đầu}.md`

Sau khi chạy xong MỖI site, ghi đè lại toàn bộ file này với nội dung tổng hợp tính đến thời điểm đó:

```markdown
# Batch report — Recheck 9 link Chuyên mục THCS

- Bắt đầu: {startedAt}
- Cập nhật lần cuối: {updatedAt}
- Tổng số site trong batch: {N}
- Đã chạy xong: {K}/{N}
- Bug ĐÃ FIX (toàn bộ link FIXED/PASS_NO_BUG): {X}/{K}
- Bug VẪN CÒN (≥1 link STILL_BROKEN/OTHER_FAIL): {Y}/{K}
- Không có widget (SKIPPED): {Z}/{K}

## Site vẫn còn bug

### {stt} — {host}
- Link còn lỗi: {url} — {status} — {message}
- Result file: `{RESULT_DIR}/{stt}-{host}-{timestamp}.json`

(Lặp lại 1 khối `###` cho mỗi site còn bug.)

## Site đã fix (chỉ liệt kê gọn)

{host1}, {host2}, ...

## Site không có widget Chuyên mục (SKIPPED)

{host3}, {host4}, ...
```

- Cuối phản hồi trong chat, tóm tắt ngắn: "{K}/{N} đã chạy — Đã fix {X}, Vẫn còn bug {Y}, Skipped {Z}" + đường dẫn tới file BATCH-REPORT, không cần in lại toàn bộ bảng chi tiết trong chat.

## TOOLS

Dùng MCP Playwright: `browser_navigate`, `browser_evaluate` (để dò widget + fetch check), `browser_close`.

Bắt đầu chạy ngay với INPUT ở trên. Không hỏi lại.
```
