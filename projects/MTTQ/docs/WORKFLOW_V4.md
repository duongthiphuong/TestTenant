# Quy trình xử lý hồ sơ V4
**Cổng thông tin điện tử tiếp nhận ý kiến phản ánh và kiến nghị của cử tri**
*Cập nhật: 2026-05-31*

---

## Mục lục

1. [Tổng quan luồng xử lý](#1-tổng-quan-luồng-xử-lý)
2. [Bảng workflow stages](#2-bảng-workflow-stages)
3. [Chi tiết từng bước](#3-chi-tiết-từng-bước)
4. [Luồng đặc biệt](#4-luồng-đặc-biệt)
5. [Trạng thái nội bộ (status_global)](#5-trạng-thái-nội-bộ-status_global)
6. [Nhãn công khai trên Dashboard](#6-nhãn-công-khai-trên-dashboard)
7. [Quy tắc hiển thị công khai](#7-quy-tắc-hiển-thị-công-khai)

---

## 1. Tổng quan luồng xử lý

```
┌─────────────────────────────────────────────────────────────────┐
│                         NGƯỜI DÂN                               │
│  Gửi hồ sơ qua MobileForm, chọn cấp thụ lý (Tỉnh / Xã/phường) │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼ Tự động vào đơn vị MTTQ đúng cấp
┌─────────────────────────────────────────────────────────────────┐
│  BƯỚC 1: MTTQ TIẾP NHẬN & PHÂN LOẠI (B1)                       │
│  ─ MTTQ xem xét hồ sơ                                           │
│  ─ Xác nhận lĩnh vực, phân loại thẩm quyền                     │
│  ─ Có thể hủy tiếp nhận nếu không đúng                         │
│  ─ Hoặc phân loại và giải quyết ngay (nếu thẩm quyền MTTQ)     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  BƯỚC 2: HĐND PHÂN LOẠI (B2)                                    │
│  ─ HĐND xác định hướng xử lý cụ thể                             │
│  ─ Chuyển sang UBND xử lý                                       │
│  ─ Hoặc chuyển Trung ương (chỉ HĐND tỉnh)                       │
│  ─ Hoặc trả lại MTTQ nếu không hợp lệ                          │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  BƯỚC 3: UBND TIẾP NHẬN & XỬ LÝ                                │
│  ─ UBND xác nhận tiếp nhận                                      │
│  ─ Giao sở/ngành (nếu cần, chỉ UBND tỉnh)                      │
│  ─ Sở/ngành cập nhật tiến độ, nộp kết quả                      │
│  ─ Hoặc UBND xã trực tiếp xử lý và nộp kết quả                 │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  BƯỚC 4: HĐND PHÊ DUYỆT & CÔNG KHAI KẾT QUẢ                   │
│  ─ HĐND nhận kết quả xử lý                                      │
│  ─ Phê duyệt nội dung trả lời                                   │
│  ─ Công khai lên Dashboard                                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Bảng workflow stages

| Stage code | Đơn vị đang xử lý | Trạng thái nội bộ | Công khai? |
|-----------|------------------|-------------------|-----------|
| `MTTQ_CHO_PHAN_LOAI_B1` | MTTQ | `MOI_TIEP_NHAN` | ❌ Không |
| `HDND_CHO_PHAN_LOAI_B2` | HĐND | `DANG_PHAN_LOAI` | ⚠️ Có (sau B1) |
| `UBND_TIEP_NHAN` | UBND | `DANG_XU_LY` | ⚠️ Có |
| `UBND_GIAO_SO_NGANH` | UBND/Sở ngành | `DANG_XU_LY` | ⚠️ Có |
| `SO_NGANH_XU_LY` | Sở/ngành | `DANG_XU_LY` | ⚠️ Có |
| `HDND_CHO_DUYET_TRA_LOI` | HĐND | `DA_CO_KET_QUA` | ⚠️ Có |
| `TRUNG_UONG_THEO_DOI` | HĐND tỉnh | `CHUYEN_CAP_TREN` | ⚠️ Có |
| `DA_GIAI_QUYET` | — (kết thúc) | `DA_GIAI_QUYET` | ✅ Có |
| `DA_DONG` | — (kết thúc) | `DA_GIAI_QUYET` | ✅ Có |
| `HUY_TIEP_NHAN` | — (kết thúc) | `HUY_TIEP_NHAN` | ❌ Không |

---

## 3. Chi tiết từng bước

### Bước 0 — Gửi hồ sơ (MobileForm)

**Actor:** Người dân  
**Hàm:** `submitPetition` (04_PublicApi.gs)

Người dân điền form và chọn:
- **Cấp thụ lý:** Tỉnh hoặc Xã/phường cụ thể
- **Lĩnh vực** (tùy chọn)
- Thông tin cá nhân hoặc ẩn danh
- File đính kèm (tùy chọn)

Hệ thống tự động:
- Tạo `petition_id` và `tracking_code` (mã tra cứu)
- Xác định đơn vị MTTQ tiếp nhận đúng cấp
- Ghi `workflow_stage = MTTQ_CHO_PHAN_LOAI_B1`
- Ghi vào `Petition_Routing_History`
- **Hồ sơ chưa hiển thị công khai** ở bước này

---

### Bước 1 — MTTQ phân loại B1

**Actor:** Cán bộ MTTQ (tỉnh hoặc xã/phường)  
**Hàm:** `classifyPetitionMTTQ` (06_WorkflowV4.gs)  
**Hàm đặc biệt:** `classifyAndSubmitResultMTTQ` — phân loại và giải quyết ngay

**Điều kiện:** Stage = `MTTQ_CHO_PHAN_LOAI_B1`, body_type = MTTQ, đơn vị đang sở hữu hồ sơ

MTTQ thực hiện:
- Xác nhận lĩnh vực (category)
- Ghi nhận thẩm quyền giải quyết
- Thêm ghi chú phân loại
- Quyết định: chuyển HĐND hoặc giải quyết ngay (nếu thuộc thẩm quyền MTTQ)

Kết quả:
- Chuyển sang HĐND → stage = `HDND_CHO_PHAN_LOAI_B2`, status = `DANG_PHAN_LOAI`
- **Hồ sơ BẮT ĐẦU hiển thị công khai** từ đây (trạng thái: "Đang xử lý")

---

### Bước 2 — HĐND phân loại B2

**Actor:** Cán bộ HĐND (tỉnh hoặc xã/phường)  
**Hàm:** `classifyPetitionHDND` (06_WorkflowV4.gs)

**Điều kiện:** Stage = `HDND_CHO_PHAN_LOAI_B2`, body_type = HDND, đơn vị đang sở hữu hồ sơ

HĐND thực hiện:
- Xác định đơn vị UBND xử lý cụ thể
- Thêm ghi chú hướng xử lý

Kết quả:
- Chuyển sang UBND → stage = `UBND_TIEP_NHAN`, status = `DANG_XU_LY`
- Hoặc chuyển Trung ương (chỉ HĐND tỉnh)

---

### Bước 3a — UBND tiếp nhận và giao sở/ngành (Cấp tỉnh)

**Actor:** Cán bộ UBND tỉnh  
**Hàm:** `routePetitionToUBND`, sau đó `assignToAgency`

**Bước 3a.1 — UBND tỉnh tiếp nhận:**
- Hàm: `routePetitionToUBND`
- Stage: `UBND_TIEP_NHAN`

**Bước 3a.2 — Giao sở/ngành:**
- Hàm: `assignToAgency`
- Stage: `UBND_GIAO_SO_NGANH` → `SO_NGANH_XU_LY`

**Bước 3a.3 — Sở/ngành cập nhật tiến độ:**
- Hàm: `updatePetitionProgress`
- Stage: `SO_NGANH_XU_LY`

**Bước 3a.4 — Sở/ngành nộp kết quả:**
- Hàm: `submitPetitionResult`
- Stage chuyển sang: `HDND_CHO_DUYET_TRA_LOI`, status = `DA_CO_KET_QUA`

---

### Bước 3b — UBND xã xử lý trực tiếp

**Actor:** Cán bộ UBND xã/phường  
**Hàm:** `routePetitionToUBND` + `submitPetitionResult`

UBND xã tiếp nhận và tự xử lý, trả lời trực tiếp không qua sở/ngành.

---

### Bước 4 — HĐND phê duyệt và công khai kết quả

**Actor:** Cán bộ HĐND  
**Hàm:** `approvePetitionReplyHDND` (06_WorkflowV4.gs)

**Điều kiện:** Stage = `HDND_CHO_DUYET_TRA_LOI` hoặc status_global = `DA_CO_KET_QUA`

HĐND xem xét nội dung trả lời, phê duyệt và công khai lên Dashboard:
- Stage chuyển sang: `DA_GIAI_QUYET`, status = `DA_GIAI_QUYET`
- `public_visible = true`
- Email thông báo gửi đến người dân (nếu có email)

---

## 4. Luồng đặc biệt

### Chuyển Trung ương
**Hàm:** `transferToCentral` (06_WorkflowV4.gs)  
**Điều kiện:** HĐND tỉnh, stage = `HDND_CHO_PHAN_LOAI_B2`

- Hồ sơ không thuộc thẩm quyền tỉnh → chuyển Trung ương theo dõi
- Stage: `TRUNG_UONG_THEO_DOI`, status: `CHUYEN_CAP_TREN`
- HĐND tỉnh tiếp tục theo dõi và cập nhật tiến độ

### Hủy tiếp nhận
**Hàm:** `cancelPetitionIntakeMTTQ` (06_WorkflowV4.gs)  
**Điều kiện:** MTTQ, stage = `MTTQ_CHO_PHAN_LOAI_B1`

- Hồ sơ không hợp lệ (sai địa bàn, không đúng đối tượng...)
- Stage kết thúc: `HUY_TIEP_NHAN`
- **Không hiển thị trên Dashboard công khai**

### Trả lại bước trước
**Hàm:** `returnPetitionToPreviousStep` (06_WorkflowV4.gs)

| Từ | Về | Actor |
|----|-----|-------|
| HĐND B2 | MTTQ B1 | HĐND |
| UBND tiếp nhận | HĐND B2 | UBND |
| Sở/ngành xử lý | UBND | Sở/ngành |
| HĐND chờ duyệt | Đơn vị xử lý | HĐND |

### Phân loại và giải quyết ngay (MTTQ)
**Hàm:** `classifyAndSubmitResultMTTQ` (06_WorkflowV4.gs)

MTTQ vừa phân loại B1 vừa nộp kết quả ngay trong một bước (dành cho hồ sơ đơn giản thuộc thẩm quyền MTTQ). Hồ sơ bỏ qua HĐND B2 và UBND, chuyển thẳng sang `HDND_CHO_DUYET_TRA_LOI`.

---

## 5. Trạng thái nội bộ (status_global)

| Mã trạng thái | Tên hiển thị | Ý nghĩa |
|---------------|-------------|---------|
| `MOI_TIEP_NHAN` | Mới tiếp nhận | Vừa nhận, MTTQ chưa phân loại |
| `DANG_PHAN_LOAI` | Đang phân loại | MTTQ đã phân loại, HĐND đang xem xét |
| `DANG_XU_LY` | Đang xử lý | UBND/Sở ngành đang xử lý |
| `DA_CO_KET_QUA` | Đã có kết quả | Có kết quả, chờ HĐND phê duyệt |
| `DA_GIAI_QUYET` | Đã giải quyết | HĐND đã phê duyệt, công khai |
| `CHUYEN_CAP_TREN` | Chuyển cấp trên | Đã chuyển Trung ương |
| `HUY_TIEP_NHAN` | Hủy tiếp nhận | Đã hủy, không xử lý |
| `DA_DONG` | Đã đóng | Đóng hồ sơ sau khi giải quyết |

Trạng thái legacy (giữ tương thích V3):
| `DANG_PHAN_LOAI` | `DA_CHUYEN_XU_LY` | `YEU_CAU_BO_SUNG` | `KHONG_THUOC_THAM_QUYEN` | `TAM_DUNG` |

---

## 6. Nhãn công khai trên Dashboard

Người dân tra cứu theo mã hồ sơ sẽ thấy nhãn công khai:

| status_global nội bộ | Nhãn hiển thị công khai |
|---------------------|------------------------|
| `MOI_TIEP_NHAN` | Đang tiếp nhận |
| `DANG_PHAN_LOAI` | Đang xử lý |
| `DANG_XU_LY` | Đang xử lý |
| `DA_CO_KET_QUA` | Đang xử lý |
| `DA_GIAI_QUYET` | Đã giải quyết |
| `CHUYEN_CAP_TREN` | Đã chuyển cơ quan có thẩm quyền |
| `HUY_TIEP_NHAN` | — (không hiển thị) |

> **Lưu ý:** Nhãn công khai được thiết kế đơn giản hóa để người dân dễ hiểu, không phản ánh chi tiết stage nội bộ.

---

## 7. Quy tắc hiển thị công khai

### Hồ sơ được hiển thị trên Dashboard công khai khi
- `public_visible = true` **VÀ**
- `status_global` ≠ `MOI_TIEP_NHAN` (đã qua B1) **VÀ**
- `status_global` ≠ `HUY_TIEP_NHAN`

### Hồ sơ KHÔNG được hiển thị khi
- Chưa qua MTTQ phân loại B1 (stage = `MTTQ_CHO_PHAN_LOAI_B1`)
- Đã bị hủy tiếp nhận
- `sensitive_level` cao (Cần xác minh — có thể ẩn theo cấu hình)

### Thông tin ẩn danh trên Dashboard
Nếu `is_anonymous = true`:
- **Ẩn:** `citizen_name`, `citizen_phone`, `citizen_email`, `citizen_address`
- **Hiển thị:** lĩnh vực, nội dung kiến nghị (đã làm sạch), trạng thái, đơn vị xử lý

> Hàm `sanitizePublicPetition_()` trong `04_PublicApi.gs` chịu trách nhiệm lọc trước khi trả ra frontend.
