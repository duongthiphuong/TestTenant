# Blueprint — Công cụ (`/cong-cu`)

> **Đợt 1 Tóm tắt:** `CCT_01`–`CCT_41` · N-03.
> **Đợt 2 Soạn thảo CV:** `CCS_001`–`CCS_145`.
> **Đợt 3 Trả lời CV:** `CCR_01`–`CCR_25`.
> **Đợt 4 Chính tả/NĐ30:** `CCK_01`–`CCK_20` (3 toggle × file|paste) — gen + chạy.
> **Đợt 5 Chuẩn hóa VP:** `CCP_01`–`CCP_44` — full PASS 44/44.
> **Đợt 6 Biên dịch:** `CCD_001`–`CCD_112` — full + `CCD_078` recheck PASS.
> **Đợt 7 Phân tích DL:** `CCA_01`–`CCA_17` — full PASS 17/17.
> **Đợt 8 Tác động CS:** `CTS_01`–`CTS_44` — full PASS (batch `CTS_26` timeout 180s → recheck alone PASS; chưa cổng bug).
> **Đợt 9 Góp ý CS:** `CGY_01`–`CGY_08` — full PASS (`CGY_04` batch timeout → recheck alone PASS; chưa cổng bug).
> **Đợt 10 Bản tin TB:** `CBT_01`–`CBT_24` — full PASS 24/24.
> **Đợt 11 BC Kinh doanh:** `CKD_01`–`CKD_20` — full PASS 20/20.
> **Đợt 12 Thư mời:** `CTM_001`–`CTM_188` — full PASS (ghép 3 lượt: env drop giữa chừng → resume `012` rồi `115`; không cổng bug).
> **Đợt 13 PA KT-XH:** `CPA_01`–`CPA_12` — full PASS 12/12.
> **Đợt 14 SL lĩnh vực:** `CSL_01`–`CSL_09` — full PASS (DT lần 1 FAIL do không fill «Lĩnh vực» → Automation Issue; recheck PASS).
> **Đợt 15 TH KT-XH:** `CTK_01`–`CTK_20` — full PASS 20/20.
> **Đợt 16 CT công tác:** `CQC_01`–`CQC_08` — full PASS 8/8.
> **Đợt 17 HS điều hành:** `CHS_01`–`CHS_12` — full PASS (một phần timeout do wait CTA; recheck PASS sau khi nhận diện Sao chép/Word).
> **Đợt 18 Bài phát biểu:** `CPB_001`–`CPB_104` — full PASS (batch 97/104; 4 timeout + 3 «Không tìm thấy công cụ» → recheck PASS; không cổng bug).
> **Đợt 19 BC công tác:** `CBC_01`–`CBC_20` — full PASS 20/20.
> **Đợt 20 Quyết định:** `CQD_01`–`CQD_38` — full PASS 38/38.
> **Đợt 21 Thư đối ngoại:** `CDN_001`–`CDN_184` — full PASS 184/184.
> **Đợt 22 Khẩu hiệu:** `CKH_01`–`CKH_16` — full PASS 16/16.
> **Đợt 23 Biên bản:** `CBB_01`–`CBB_39` — full PASS 39/39.
> **Đợt 24 FAQ:** `CFQ_01`–`CFQ_13` — full PASS 13/13.
> **Đợt 25 Đơn thư:** `CDT_01`–`CDT_38` — full PASS 38/38.
> **Đợt 26 BC GD-YT-DS:** `CGD_01`–`CGD_20` — full PASS 20/20.
> **Đợt 27 Chỉ tiêu VH-XH:** `CVH_01`–`CVH_08` — full PASS 8/8.
> **Đợt 28 Giảm nghèo:** `CGN_01`–`CGN_06` — full PASS 6/6.
> **Đợt 29 Website:** `CWS_01`–`CWS_24` — full PASS 24/24.
> **Đợt 30 KB sự kiện:** `CKS_01`–`CKS_08` — full PASS 8/8.
> **Đợt 31 KB tuyên truyền:** `CTT_01`–`CTT_09` — full PASS 9/9.
> **Đợt 32 Thông cáo:** `CTC_01`–`CTC_24` — full PASS 24/24.
> **Đợt 33–36:** KH truyền thông · Kiểm điểm ĐV · Họp chi bộ · Họp Đảng ủy — full PASS.
> **Đợt 37–41:** TH chính trị · KH TC · PT BC TC · BC KQ TC · CS KT-HT — full PASS.
> **Đợt 42–49:** GS thi công · TH KD · Dự toán NS · Vốn XD · Hạ tầng · Sử dụng vốn · Dân số nhà ở · VB TC — fan-out xong 2026-11-12.
>   · `CGS` 7/8 + `CCT2` 7/8 (`CGS_08`/`CCT2_08` neg cùng lỗi CTA thiếu đầu vào — gộp #8657 / L-08).
>   · `CVX`/`CSV` lần 1 FAIL do Automation Issue (không click «Dán văn bản» + `CSV` match nhầm tool vốn XD) → sửa runner/inventory → recheck PASS.
> **UC-01 Catalog:** `CC_01`–`CC_16` — full PASS 16/16 (`cc-catalog-2026-11-12T06-30-*`; runner `run-cc-catalog.js`).
> CCS timeout batch → recheck PASS — chưa cổng bug.
> Nguồn: `yeu-cau-cong-cu.md` · Probe UAT · chốt QA: folder data + mix đủ mức/định dạng + paste + lịch sử.
> Prefix: `CCT_` (Tóm tắt đợt 1) · sau này `CC_` catalog · tool khác theo seed

**Môi trường dự kiến:** `https://lumina-qctechnology.ddns.me` (UAT đã probe) — đổi bằng `LUMINA_BASE_URL` nếu cần (`E-02`).

---

## Sơ đồ phạm vi

```
                    ┌──────────────────────────────────────────┐
                    │  YC QA (In-scope)                        │
                    │  · Catalog /cong-cu                      │
                    │  · Mọi tool: upload file + paste         │
                    │  · Mix ĐỦ mọi mức × mọi định dạng UI     │
                    │  · Đánh giá chính xác + lịch sử          │
                    │  · Folder testdata/cong-cu bắt buộc      │
                    └──────────────────┬───────────────────────┘
                                       │
          ┌────────────────────────────┼────────────────────────────┐
          ▼                            ▼                            ▼
   [CC] Catalog                 [CCT] Chạy tool              [CCH] Lịch sử
   tìm · lọc · sao · trang     file × paste × config mix     đúng phiên vừa chạy
          │                            │                            │
          └────────────────────────────┼────────────────────────────┘
                                       ▼
                          ┌────────────────────────┐
                          │ Treo / hỏi Dev·PO      │
                          │ Q-LUM-32 CRUD          │
                          │ Q-LUM-33 ngưỡng % đúng │
                          │ Q-LUM-34 form từng tool │
                          └────────────────────────┘
```

**Không lẫn:** `#17 Công cụ kiểm thử tra cứu` · `/ai-studio` · Danh mục Mẫu Word / câu lệnh.

---

## FEATURE: Công cụ portal          prefix `CC_`/`CCT_`/`CCH_`          dự kiến ~xem ước lượng

```
FEATURE: Công cụ (/cong-cu)
│
├─ UC-01  Duyệt catalog .............................................. ~18 TC
│  ├─ [EG]  Mở /cong-cu, thấy danh sách + tổng số ≈48 ........ CC_01  P0
│  ├─ [EP]  Tìm công cụ (có kết quả / không kết quả) ......... CC_02..03  P1
│  ├─ [EP]  Lọc theo từng lĩnh vực (7 nhóm) .................. CC_04..10  P1
│  ├─ [ST]  Yêu thích: gắn sao → tab Yêu thích → bỏ sao ...... CC_11..13  P1
│  ├─ [EP]  Phân trang / đổi page size ....................... CC_14..16  P2
│  └─ [CL]  Control catalog (ô tìm, filter, tab) — checklist ✓
│
├─ UC-02  Chạy tool — mẫu chuẩn «Tóm tắt công văn» ........... ~40 TC
│  │   Control quan sát: mức độ {Tự động, Ngắn gọn, Trung bình, Chi tiết}
│  │                     định dạng {Tự động, Danh sách, Bảng, Đoạn văn}
│  │   → DT full: 4×4 = 16 tổ hợp × 2 đầu vào (file | paste) = 32
│  ├─ [DT]  Upload file × mọi mức × mọi định dạng ............ CCT_TOM_F_01..16  P0
│  ├─ [DT]  Paste nội dung × mọi mức × mọi định dạng ......... CCT_TOM_P_01..16  P0
│  ├─ [EG]  Chọn từ bộ dữ liệu (nếu bật) ..................... CCT_TOM_DS_01  P2  [PENDING Q-LUM-34]
│  ├─ [EG]  Kết quả hiện; thu artifact; ghi % đúng ........... (gắn mỗi DT)  P0
│  │         ⚠ ngưỡng PASS/FAIL → Q-LUM-33 (K-01 không tự chọn %)
│  └─ [CCH] Lịch sử phản ánh đúng lần chạy vừa rồi ........... CCH_TOM_01..02  P0
│
├─ UC-03  Áp cùng pattern cho TẤT CẢ tool còn lại (47) ....... ~theo form từng tool
│  │   Luật QA: không random một tổ hợp — mix hết mọi mức × định dạng
│  │            (hoặc mọi control cấu hình tương đương trên form tool đó)
│  │            + file + paste + lịch sử + đánh giá chính xác
│  ├─ [DT]  Mỗi tool: ma trận cấu hình UI × {file, paste} .... CCT_<seed>_…  P1
│  └─ ⚠0  Form khác Tóm tắt → dò control trước khi gen DT .... Q-LUM-34
│
├─ UC-04  Đầu vào biên / lỗi (thăm dò tổng hợp) .............. ~12 TC
│  ├─ [EP]  File hợp lệ / sai đuôi / rỗng / quá lớn .......... CCT_NEG_…  P1  [MAX → hỏi]
│  ├─ [EP]  Paste rỗng / rất dài / HTML·script ............... CCT_NEG_…  P2
│  └─ [EG]  Chạy khi chưa chọn nguồn ......................... CCT_NEG_…  P1
│
└─ ⚠ CHỖ HỞ
   ├─ Q-LUM-32  CRUD tool — Dev
   ├─ Q-LUM-33  Cách đo % chính xác + ngưỡng — PO/QA (⚠0 chấm PASS chất lượng)
   ├─ Q-LUM-34  Inventory control từng tool — Dev/dò UI
   └─ ○   MAX size upload — chưa có trong spec
```

### BẢNG HAPPY PATH (rút)

| UC | File hợp lệ | Paste hợp lệ | Vai trò | Ghi chú |
|---|---|---|---|---|
| UC-01 | – | – | user | catalog |
| UC-02 Tóm tắt | `CC-CV-01.docx` | `PASTE-CV-01.txt` | user | 16×2 DT |
| UC-03 tool khác | file theo loại tool | paste tương ứng | user | sau inventory form |
| UC-04 | `CC-BAD-*` | chuỗi thăm dò | user | negative |

### MA TRẬN CONTROL (tool Tóm tắt — mẫu)

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Nguồn: Chọn tệp | chưa chọn | `.docx` mẫu | `.pdf`/`.xlsx` | sai đuôi / 0 byte | MAX? |
| Nguồn: Dán VB | trống | đoạn công văn mẫu | dài / có bảng text | rỗng khi chạy | – |
| Mức độ tóm tắt | Tự động | Ngắn gọn | Trung bình, Chi tiết | – | **đủ 4 — không random** |
| Định dạng kết quả | Tự động | Danh sách | Bảng, Đoạn văn | – | **đủ 4 — không random** |
| Nút CTA (Tóm tắt) | enabled? | chạy sau đủ nguồn | – | chạy thiếu nguồn | – |
| Lịch sử | trống/list | sau chạy có mục mới | mở lại đúng | – | – |

Ma trận DT bắt buộc: **mọi ô mức × định dạng** có case riêng (file và paste).

### MA TRẬN PHỦ (dự kiến)

| UC | EP | BVA | DT | ST | EG | CL | ET |
|---|---|---|---|---|---|---|---|
| UC-01 Catalog | ✓ | – | – | ✓ sao | ✓ | ✓ | 1 charter |
| UC-02 Tóm tắt | ✓ | ⚠0 MAX | **16×2** | – | ✓ | ✓ | – |
| UC-03 47 tool | ✓ | ⚠0 | **theo form** | – | ✓ | ✓ | – |
| UC-04 Negative | ✓ | ⚠0 | – | – | ✓ | ✓ | – |

---

## Ước lượng

| Nhóm | Số case (ước) |
|---|---|
| Catalog UC-01 | ~18 |
| Tóm tắt full mix (file+paste) + lịch sử | ~34–40 |
| 47 tool còn lại (giả định cùng 4×4×2) | ~47 × 32 ≈ **1500** — chỉ gen sau Q-LUM-34 xác nhận form |
| Negative | ~12 |
| **Đợt 1 đề xuất gen ngay sau duyệt** | **Catalog + Tóm tắt full (~55–60)** |
| **Đợt 2** | Fan-out 47 tool theo inventory form |

> QA đã yêu cầu «tương tự tất cả tools» — blueprint **giữ** phạm vi đủ; **thứ tự gen/chạy** tách đợt để kiểm soát. Duyệt blueprint = đồng ý luật mix; có thể chọn «gen hết» hoặc «đợt 1 trước».

---

## Dữ liệu

Folder: `testdata/cong-cu/` (xem README + MANIFEST trong folder).

- File upload mẫu công văn / báo cáo / bảng số (thăm dò, tiền tố `QA-AUTOTEST-CC-`)
- File paste: `.txt` nội dung sẵn để copy
- File BAD: sai định dạng, 0 byte
- Gold/expected cho chấm %: **thiếu** đến Q-LUM-33 — case vẫn thu artifact, cột kết quả chất lượng = BLOCKED nếu chưa có rubric

Cleanup: lịch sử/phiên tool nếu tạo bản ghi — xác nhận với Dev (Q-LUM-32) cơ chế xoá; prefix `QA-AUTOTEST-CC-`.

---

## Quyết định cần từ Phuong (trả lời ngắn)

1. Duyệt blueprint nguyên trạng? (`ok` / sửa gì)
2. Gen/chạy **Đợt 1** (catalog + Tóm tắt full) trước, hay gen luôn ma trận mọi tool?
3. Q-LUM-33: có rubric chấm % chưa, hay chỉ thu artifact + mắt người?
