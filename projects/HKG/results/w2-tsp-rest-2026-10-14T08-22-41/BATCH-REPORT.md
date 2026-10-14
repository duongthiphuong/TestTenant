# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: bddf120 | Tài khoản: admin_A
- Thời điểm: 2026-10-14T08:22:48.822Z → 2026-10-14T08:28:29.780Z
- Run ID: 202610141522 | Môi trường: stag
- Tiến độ: 99/99 · PASS 2 · FAIL 2 · BLOCKED 7 · RECORDED 2 · INVALIDATED 0 · NOT-RUN 86
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 99 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610141522. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_18
- [HKG_TSP_18] lưới Hoạt động (0)=[] · ô Loại (7) xếp chữ cái=true
- Bằng chứng: evidence\HKG_TSP_18\HKG_TSP_18__ket-qua.png

### HKG_TSP_44
- [HKG_TSP_44] phòng Hoạt động trên lưới=0 · ô Địa điểm=10 · chữ cái=true
- Bằng chứng: evidence\HKG_TSP_44\HKG_TSP_44__ket-qua.png

## BLOCKED
### HKG_TSP_02
- [HKG_TSP_02] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_03
- [HKG_TSP_03] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_04
- [HKG_TSP_04] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_05
- [HKG_TSP_05] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_07
- [HKG_TSP_07] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_156
- [HKG_TSP_156] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_159
- [HKG_TSP_159] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

## RECORDED
### HKG_TSP_22
- [HKG_TSP_22] Q-HKG-76: gõ «thuong ky» → ["Thường kỳ"] · gõ «THƯỜNG KỲ» → ["Thường kỳ"]
- Bằng chứng: evidence\HKG_TSP_22\HKG_TSP_22__ket-qua.png

### HKG_TSP_52
- [HKG_TSP_52] dropdown Địa điểm có chữ timeline/lịch=false · đoạn: f703243a-b0cd-71ce-01dd-2694e7c68c8f ac07243a-dbea-c20a-8ec1-bb3d0687bddd Chính Hội trường Đa năng Tầng 2 (500 chỗ) Phòng A Phòng họp Ban Thường vụ (Phòng 101) Phòng họp Chuyển đổi
- Bằng chứng: evidence\HKG_TSP_52\HKG_TSP_52__ket-qua.png

## INVALIDATED
—

## NOT-RUN
### HKG_TSP_54
- [HKG_TSP_54] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_55
- [HKG_TSP_55] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_56
- [HKG_TSP_56] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_57
- [HKG_TSP_57] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_61
- [HKG_TSP_61] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_62
- [HKG_TSP_62] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_67
- [HKG_TSP_67] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_68
- [HKG_TSP_68] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_76
- [HKG_TSP_76] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_79
- [HKG_TSP_79] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_80
- [HKG_TSP_80] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_83
- [HKG_TSP_83] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_85
- [HKG_TSP_85] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_89
- [HKG_TSP_89] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_92
- [HKG_TSP_92] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_94
- [HKG_TSP_94] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_95
- [HKG_TSP_95] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_98
- [HKG_TSP_98] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_100
- [HKG_TSP_100] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_102
- [HKG_TSP_102] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_103
- [HKG_TSP_103] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_104
- [HKG_TSP_104] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_108
- [HKG_TSP_108] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_109
- [HKG_TSP_109] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_113
- [HKG_TSP_113] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_122
- [HKG_TSP_122] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_124
- [HKG_TSP_124] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_125
- [HKG_TSP_125] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_130
- [HKG_TSP_130] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_131
- [HKG_TSP_131] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_11
- [HKG_TSP_11] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_13
- [HKG_TSP_13] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_14
- [HKG_TSP_14] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_17
- [HKG_TSP_17] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_24
- [HKG_TSP_24] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_25
- [HKG_TSP_25] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_31
- [HKG_TSP_31] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_32
- [HKG_TSP_32] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_35
- [HKG_TSP_35] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_38
- [HKG_TSP_38] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_39
- [HKG_TSP_39] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_40
- [HKG_TSP_40] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_41
- [HKG_TSP_41] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_42
- [HKG_TSP_42] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_43
- [HKG_TSP_43] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_45
- [HKG_TSP_45] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_50
- [HKG_TSP_50] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_64
- [HKG_TSP_64] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_65
- [HKG_TSP_65] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_66
- [HKG_TSP_66] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_91
- [HKG_TSP_91] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_96
- [HKG_TSP_96] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_107
- [HKG_TSP_107] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_114
- [HKG_TSP_114] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_115
- [HKG_TSP_115] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_116
- [HKG_TSP_116] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_117
- [HKG_TSP_117] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_118
- [HKG_TSP_118] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_119
- [HKG_TSP_119] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_120
- [HKG_TSP_120] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_121
- [HKG_TSP_121] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_123
- [HKG_TSP_123] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_126
- [HKG_TSP_126] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_127
- [HKG_TSP_127] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_128
- [HKG_TSP_128] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_129
- [HKG_TSP_129] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_132
- [HKG_TSP_132] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_133
- [HKG_TSP_133] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_93
- [HKG_TSP_93] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_136
- [HKG_TSP_136] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_137
- [HKG_TSP_137] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_138
- [HKG_TSP_138] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_139
- [HKG_TSP_139] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_140
- [HKG_TSP_140] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_141
- [HKG_TSP_141] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_142
- [HKG_TSP_142] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_143
- [HKG_TSP_143] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_146
- [HKG_TSP_146] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_147
- [HKG_TSP_147] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_148
- [HKG_TSP_148] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_149
- [HKG_TSP_149] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_157
- [HKG_TSP_157] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_158
- [HKG_TSP_158] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_161
- [HKG_TSP_161] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_162
- [HKG_TSP_162] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_163
- [HKG_TSP_163] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
HKG_TSP_21, HKG_TSP_48

## Dọn dẹp
- HKG_TSP_02: còn 0 · []
- HKG_TSP_03: còn 0 · []
- HKG_TSP_04: còn 0 · []
- HKG_TSP_05: còn 0 · []
- HKG_TSP_07: còn 0 · []
- HKG_TSP_156: còn 0 · []
- HKG_TSP_159: còn 0 · []
- HKG_TSP_18: còn 0 · []
- HKG_TSP_21: còn 0 · []
- HKG_TSP_22: còn 0 · []
- HKG_TSP_44: còn 0 · []
- HKG_TSP_48: còn 0 · []
- HKG_TSP_52: còn 0 · []
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
### Q1 — Q-HKG-76 lọc Loại không dấu / HOA
### Q2 — Q timeline phòng họp có trên ô Địa điểm hay không
