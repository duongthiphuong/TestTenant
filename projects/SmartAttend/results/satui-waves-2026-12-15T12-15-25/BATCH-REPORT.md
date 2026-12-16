# Báo cáo kiểm thử — SmartAttend SATUI waves

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson`
- **Commit:** `3f9bc13` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-12-15T12:15:26.308Z
- **Tài khoản:** adm***
- **Run ID:** `satui-waves-2026-12-15T12-15-25`
- **Ghi chú:** waves=W7

- **Tiến độ:** 24 case · PASS 19 · FAIL 1 · BLOCKED 4 · NOT_TEST 0
- **Thời điểm:** 2026-12-15T12:15:26.536Z → 2026-12-15T12:16:43.390Z

## Theo wave
### W7 — Kết nối + Meta + Trợ giúp
PASS 19 · FAIL 1 · BLOCKED 4 · NOT_TEST 0

## FAIL
### SATUI_185 [M26] — Các kết nối — thêm thất bại khi bỏ trống field bắt buộc đầu tiên
- validation errs=[]
- Evidence: C:\Users\qctec\Downloads\QC\projects\SmartAttend\results\satui-waves-2026-12-15T12-15-25\evidence\SATUI_185\SATUI_185__assert.png

## BLOCKED (gom nguyên nhân)
### cause TOOL — 1 case
SATUI_259: không có screens-meta M21

### cause DATA — 3 case
SATUI_184: Không điền field tên
SATUI_186: Form không điền được (thiếu danh mục?)
SATUI_187: Form không điền được (thiếu danh mục?)

## PASS (ID)
SATUI_195, SATUI_196, SATUI_197, SATUI_198, SATUI_199, SATUI_200, SATUI_201, SATUI_202, SATUI_209, SATUI_210, SATUI_258, SATUI_182, SATUI_183, SATUI_188, SATUI_189, SATUI_260, SATUI_261, SATUI_262, SATUI_263

## NOT_TEST (ID)
(không)

## Dọn dẹp
- Prefix QA-AUTOTEST: case CRUD tự dọn sau case; sweeper cuối wave quét Trường/HS/NV nếu còn.