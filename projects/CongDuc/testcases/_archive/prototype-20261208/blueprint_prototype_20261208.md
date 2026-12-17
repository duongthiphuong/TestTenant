# Blueprint — CongDuc Prototype UI (gen lại toàn bộ)

Ngày: 2026-12-08 · mode **manual** · Spec: `Docs/inventory-prototype-20261208.md`  
Env: UAT + mock (D-14) · Tenant: `denkycung`  
**Duyệt thực thi:** lệnh Implement plan + complete all todos (2026-12-08).

```
FEATURE: Prototype Đền Kỳ Cùng (Cổng thông tin + Tiếp nhận CTV)     ~95 TC + 4 charter
│
├─ UC-01  Cổng thông tin — Trang chủ ............................. ~18 TC
│  ├─ [EP]  Shell / nav / hero .................................... 5
│  │   ├─ Mở trang chủ thấy brand + nav + CTA Công đức ngay      CT_01  P0
│  │   ├─ Hero slider / ảnh toàn cảnh hiện                       CT_02  P1
│  │   ├─ Info giờ 6:00–18:00 · vé miễn phí · lễ hội            CT_03  P1
│  │   ├─ Lối tắt 5 mục (công đức/bảng vàng/tra cứu/thu chi/bản đồ) CT_04  P0
│  │   └─ Mobile: layout lối tắt + accordion khám phá            CT_05  P1
│  ├─ [EP]  Khám phá di tích 4 điểm ............................... 3
│  │   ├─ Chọn điểm 01–04 đổi nội dung                           CT_06  P1
│  │   ├─ Đọc bài chi tiết (nếu có link)                         CT_07  P2
│  │   └─ Xem ảnh liên quan                                      CT_08  P2
│  ├─ [EP][CL] Form Phát tâm công đức online ...................... 8
│  │   ├─ Happy Cá nhân + preset 500k + tạo QR                   CT_09  P0
│  │   ├─ Tổ chức / Doanh nghiệp — field tên tổ chức             CT_10  P0
│  │   ├─ Ẩn danh — không bắt buộc tên? ⚠ Q-P06                  CT_11  P0  [PENDING]
│  │   ├─ Preset 100k / 200k / 1tr / 2tr đại diện                CT_12  P1
│  │   ├─ Số tiền trống → không tạo QR + báo lỗi                 CT_13  P0
│  │   ├─ Họ tên trống (không ẩn danh) → lỗi                     CT_14  P0
│  │   ├─ Checkbox Bảng vàng on/off                              CT_15  P1
│  │   └─ XSS name/note `<script>` không thực thi                CT_16  P1
│  ├─ [BVA] amount — chỉ preset đã thấy; min/max API ⚠ Q-P01 ..... —
│  └─ [ET]  Charter ET-CT · trang chủ · 25'
│
├─ UC-02  Tra cứu công đức ........................................ ~8 TC
│  ├─ [EP]  Có kết quả theo tên ................................... 2
│  │   ├─ Tra «Hoàng Văn Bình» → list ≥1 · mã CD-… · SĐT mask   TC_01  P0
│  │   └─ Đóng kết quả                                            TC_02  P2
│  ├─ [EP]  Không kết quả ......................................... 2
│  │   ├─ Mã không tồn tại → empty state + gợi ý                 TC_03  P0
│  │   └─ Message đối soát không hiện số ngày bịa (placeholder)  TC_04  P1  [PENDING Q-P07]
│  ├─ [EP]  Tra theo SĐT / mã ..................................... 2
│  │   ├─ Theo SĐT (nếu UI cho)                                   TC_05  P1
│  │   └─ Theo mã CD-…                                            TC_06  P0
│  ├─ [EG]  Chuỗi thăm dò / XSS ô tra cứu ......................... 1
│  │   └─ `<script>` / 65 ký tự — không lỗi JS                   TC_07  P1
│  └─ [ET]  Charter ET-TCU · tra cứu · 15'
│
├─ UC-03  Tin tức ................................................. ~12 TC
│  ├─ [EP]  Danh sách ............................................. 4
│  │   ├─ Mở Tin tức thấy list + category + sắp xếp              TN_01  P0
│  │   ├─ Lọc từng nhóm category đại diện                        TN_02  P1
│  │   ├─ Đổi sắp xếp Mới nhất / Xem nhiều / Cũ nhất             TN_03  P1
│  │   └─ Phân trang / Xem thêm                                  TN_04  P2
│  ├─ [ST]  Chi tiết bài .......................................... 4
│  │   ├─ Mở bài lễ hội — chương trình + meta                    TN_05  P0
│  │   ├─ Sao chép liên kết                                      TN_06  P2
│  │   ├─ Bài trước / Bài sau                                    TN_07  P2
│  │   └─ Mobile chi tiết đọc được                               TN_08  P1
│  ├─ [CL]  Bình luận ............................................. 3
│  │   ├─ Gửi đủ Nội dung* + Email* + captcha*                   TN_09  P1
│  │   ├─ Thiếu bắt buộc → lỗi                                   TN_10  P1
│  │   └─ Email sai format → lỗi                                 TN_11  P2
│  └─ [ET]  Charter ET-TN · tin tức · 20'
│
├─ UC-04  Tiếp nhận CTV — điểm + phiếu ............................ ~28 TC
│  ├─ [EP]  Chọn điểm tiếp nhận ................................... 5
│  │   ├─ Mở màn chọn điểm — filter + card                       TN_CTV_01 P0
│  │   ├─ Filter Đang có người trực                              TN_CTV_02 P1
│  │   ├─ Chọn Chính điện → ĐIỂM ĐÃ CHỌN + Bắt đầu               TN_CTV_03 P0
│  │   ├─ Đổi điểm sau khi vào form                              TN_CTV_04 P1
│  │   └─ Điểm Tạm đóng — không bắt đầu được? ⚠ Q-P03            TN_CTV_05 P1  [PENDING]
│  ├─ [EP][DT] Người công đức × hình thức ........................ 9
│  │   ├─ Cá nhân + Tiền mặt + preset + tiền khách/trả lại       TN_CTV_06 P0
│  │   ├─ Cá nhân + Chuyển khoản → CTA mã QR                     TN_CTV_07 P0
│  │   ├─ Tổ chức + Tiền mặt                                     TN_CTV_08 P0
│  │   ├─ Ẩn danh + CK                                           TN_CTV_09 P0
│  │   ├─ Hiện vật 1 dòng phân loại chuẩn                        TN_CTV_10 P0
│  │   ├─ Hiện vật «Khác» + tên + đơn vị                         TN_CTV_11 P1
│  │   ├─ Thêm ≥2 hiện vật — tổng giá trị                        TN_CTV_12 P1
│  │   ├─ Thiếu họ tên (không ẩn danh) → lỗi                     TN_CTV_13 P0
│  │   └─ Thiếu số tiền (mặt/CK) → lỗi                           TN_CTV_14 P0
│  ├─ [ST]  Voice «Nói để tự điền» ................................ 3
│  │   ├─ Nói câu mẫu → tự điền + banner N thông tin             TN_CTV_15 P0
│  │   ├─ Nói lại — ghi đè field                                 TN_CTV_16 P1
│  │   └─ Không mic / lỗi STT — báo rõ, form thủ công được       TN_CTV_17 P1
│  ├─ [CL]  Control form .......................................... 4
│  │   ├─ Preset tiền 100k…2tr                                   TN_CTV_18 P1
│  │   ├─ Tiền trả lại = khách đưa − số tiền (mặt)               TN_CTV_19 P0
│  │   ├─ Hủy — không tạo phiếu                                  TN_CTV_20 P1
│  │   └─ Xem trước — hiện preview                               TN_CTV_21 P2
│  ├─ [EG]  Double-submit Tạo phiếu ............................... 1
│  │   └─ Không tạo 2 mã phiếu                                   TN_CTV_22 P1
│  ├─ [ST]  Sau tạo — thành công / chờ CK ......................... 5
│  │   ├─ Tiền mặt/Hiện vật → màn thành công + In/Xem/Mới        TN_CTV_23 P0
│  │   ├─ CK → màn chờ + đồng bộ màn khách QR                    TN_CTV_24 P0
│  │   ├─ Xác nhận đã nhận tiền (thủ công) → thành công          TN_CTV_25 P0
│  │   ├─ Hủy phiếu khi đang chờ CK                              TN_CTV_26 P0
│  │   └─ Tạo lại mã QR khi đang chờ CK                          TN_CTV_27 P0
│  └─ [ET]  Charter ET-CTV · tiếp nhận · 30'
│
├─ UC-05  Màn hình khách quầy .................................... ~8 TC
│  ├─ [ST]  Chờ → QR → Thành công ................................. 4
│  │   ├─ Chờ khi chưa có phiếu CK                               KH_01  P0
│  │   ├─ Có phiếu CK → QR + số tiền + countdown                 KH_02  P0
│  │   ├─ Thanh toán xong → CÔNG ĐỨC THÀNH CÔNG                  KH_03  P0
│  │   └─ Auto về chờ sau 15s                                    KH_04  P1
│  ├─ [EP]  Nội dung QR ........................................... 2
│  │   ├─ Nội dung CK có mã phiếu + tên                          KH_05  P0
│  │   └─ Cảnh báo không sửa số tiền                             KH_06  P1
│  └─ [ET]  Charter ET-KH · màn khách · 15'
│
├─ UC-06  Mock VietinBank (dụng cụ) .............................. ~12 TC
│  ├─ [EP]  Login / Client ........................................ 3
│  │   ├─ Login vtb_sim_admin OK                                 MK_01  P0
│  │   ├─ Sai MK → không vào                                     MK_02  P1
│  │   └─ (Nếu đa client) chọn đúng client UAT                   MK_03  P0
│  ├─ [ST]  Auto-pay / Pay tay / Balance .......................... 5
│  │   ├─ Auto-pay ~3s sau QR công đức                           MK_04  P0
│  │   ├─ Tắt auto-pay + Pay tay                                 MK_05  P1
│  │   ├─ Balance CK khớp                                        MK_06  P1
│  │   ├─ Balance unmatched                                      MK_07  P1
│  │   └─ Trả Settings về mặc định sau case                      MK_08  P0
│  ├─ [EG]  Kịch bản lỗi (nếu Settings còn) ....................... 2
│  │   ├─ Notify lỗi / chữ ký — app không ghi nhận sai           MK_09  P2
│  │   └─ Control Settings thiếu → Not test                      MK_10  P2
│  └─ [ET]  (gộp charter thanh toán)
│
├─ UC-07  Admin / Quản trị smoke ................................. ~3 TC
│  ├─ [EP]  Prototype 0 artboard — chỉ smoke UAT Admin ............ 3
│  │   ├─ Login host_admin                                       AD_01  P1
│  │   ├─ Menu CÔNG ĐỨC mở được                                  AD_02  P1
│  │   └─ Chi tiết CMS Quản trị prototype → Not test             AD_03  P3  [PENDING]
│
└─ NGOÀI SCOPE đợt này
   ├─ Mua vé online / quầy bán vé (không có trong prototype) — archive sheet Mua-ve-QR
   ├─ % phân bổ TT-04 Điều 13 — chưa loại chủ thể
   ├─ In phôi layout — D-09 BLOCKED tới có file
   └─ Đồng Đăng QR happy path — D-12
```

## Đề xuất gộp / bỏ (QA đã ủy quyền chạy pipeline)

| # | Đề xuất | Lý do |
|---|---|---|
| A | Giữ đủ preset tiền trong CT_12 / TN_CTV_18 (không gộp 1 case) | Học wave1 Jordan: tách preset |
| B | Hiện vật: 3 case tối thiểu (chuẩn / Khác / multi) | Prototype có UI đầy đủ; lệch D-08 ghi questions |
| C | Voice: 3 case | Có checklist nhận diện giọng nói riêng |
| D | Archive sheet `Mua-ve-QR` + `Cong-duc-QR` cũ → không xóa Report | Phạm vi C theo prototype |
| E | BVA amount min/max: không bịa — chỉ case trống + preset | Q-P01 |

## Chỗ hở

Xem `questions_prototype_20261208.md` (Q-P01…Q-P07 + pending cũ liên quan).
