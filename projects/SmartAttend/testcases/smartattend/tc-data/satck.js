'use strict';
/**
 * SATCK — Chấm công E2E (ca web + giả lập Terminals)
 * Blueprint: blueprint_CK_20261218.md · QA ok 2026-12-18 · D-08
 * Jordan #1–#9 · QA `tất cả` 2026-12-18
 */

const PRE = [
  '- Đăng nhập web alias `admin_A` (`account.md`) · BASE `https://i-attendance.ddns.net/sgddtlangson`',
  '- Giả lập Terminals: `https://qc-gialap.ddns.net/Terminals` · alias `terminal_sim_A` (key, không ghi báo cáo)',
  '- Trường: **Trường học của Trang** · mã trường **00000000**',
  '- Seed ca (trừ khi case ghi khác): Bắt đầu **08:00** · Muộn từ **08:15** · Về sớm **10:30** · Kết thúc **11:00** · Loại Sáng',
  '- Nhãn D-08: đúng giờ · muộn · ngoài ca · về sớm · Đi sớm (`t <` Bắt đầu) = **ngoài ca**',
  '- Verify: `/bao-cao/diem-danh` + `/giam-sat/truc-tiep` · nếu chưa thấy bản ghi: F5 / chờ ≤60s rồi mới Fail',
  '- Tiền tố `QA-AUTOTEST-CK-` · cleanup `SATCK_99` **cuối batch** (D-01/D-02)',
  '- fixture(CK1, SATCK_01, SATCK_99): TB + Ca seed + (HS/FP theo từng case)',
].join('\n');

const PRE_SEED = PRE + [
  '',
  '- **Chuỗi:** `SATCK_01`→`03` PASS trước; `SATCK_10`→`11` PASS trước mọi case chấm đã map',
  '- `SATCK_01`/`02`/`03`/`10`/`11` Failed hoặc Blocked → case phụ thuộc **BLOCKED** (không Fail oan)',
  '- Tạo mới trong case / chuỗi, tiền tố QA-AUTOTEST, không dùng bản ghi có sẵn (R-38)',
].join('\n');

const REF = 'D-08 · blueprint_CK';
const VERIFY = [
  'Nếu chưa thấy bản ghi: F5 hoặc chờ ≤60s rồi kiểm lại — hết hạn mới Fail «không thấy»',
  'Mở `/bao-cao/diem-danh` lọc HS/ngày — có bản ghi khớp giờ giả lập + nhãn kỳ vọng',
  'Mở `/giam-sat/truc-tiep` — cùng sự kiện (thời điểm / HS / nhãn) không mâu thuẫn',
  'Không 5xx · không trắng trang',
].join('\n');

function tc(partial) {
  return {
    ref: REF,
    prerequisites: PRE_SEED,
    coverage: partial.coverage || 'Happy path',
    ...partial,
  };
}

/** @type {Array<object>} */
const TEST_CASES = [
  // —— UC-01 Seed (cleanup ở cuối file = SATCK_99) ——
  tc({
    group: 'UC-01 Seed TB+Ca+HS › [EG] Thiết bị gắn trường 00000000',
    id: 'SATCK_01',
    caseName: 'Tạo thiết bị mới gắn Trường học của Trang (mã trường 00000000)',
    priority: 'P0',
    prerequisites: PRE + '\n- Đầu chuỗi CK1 · tạo mới',
    testData: 'Tạo mới · mã/tên TB=`QA-AUTOTEST-CK-TB-{ts}` · gắn trường mã 00000000 · không dùng TB có sẵn',
    steps: [
      '1. Đăng nhập admin_A · topbar chọn Trường học của Trang',
      '2. Mở /thiet-lap/thiet-bi → Thêm mới',
      '3. Chọn/gắn đúng trường có mã 00000000',
      '4. Điền mã/tên TB tiền tố QA-AUTOTEST-CK-TB-{ts} + field * tối thiểu',
      '5. Lưu · ghi nhận mã TB dùng cho chuỗi (không xóa giữa batch)',
    ].join('\n'),
    expectedResult: [
      'Lưu OK · TB hiện trên lưới thuộc đúng trường',
      'F12 không silent 4xx/5xx',
      'Không nhầm 00000000 là mã TB',
    ].join('\n'),
    technique: 'EG',
    coverage: 'Setup',
  }),
  tc({
    group: 'UC-01 Seed TB+Ca+HS › [EG] Ca Sáng seed',
    id: 'SATCK_02',
    caseName: 'Tạo ca Sáng seed 08:00 / 08:15 / 10:30 / 11:00 cho trường Trang',
    priority: 'P0',
    prerequisites: PRE + '\n- SATCK_01 PASS (có TB) · Failed/Blocked → BLOCKED',
    testData: 'Tên=`QA-AUTOTEST-CK-CA-{ts}` · Sáng · 08:00 · 08:15 · 10:30 · 11:00 · Trường học của Trang',
    steps: [
      '1. Mở /thiet-lap/ca · phạm vi trường Trang',
      '2. Thêm mới · điền đủ 4 mốc giờ seed + tên QA-AUTOTEST-CK-CA-{ts}',
      '3. Lưu · xác nhận lưới',
    ].join('\n'),
    expectedResult: 'Lưu OK · lưới đúng 4 mốc · không 5xx. ★ Giữ đến cuối chuỗi (dọn ở SATCK_99).',
    technique: 'EG',
    coverage: 'Setup',
  }),
  tc({
    group: 'UC-01 Seed TB+Ca+HS › [EG] Học sinh mới',
    id: 'SATCK_03',
    caseName: 'Tạo học sinh mới QA-AUTOTEST-CK-HS để map định danh',
    priority: 'P0',
    prerequisites: PRE + '\n- SATCK_01–02 PASS · Failed/Blocked → BLOCKED',
    testData: 'HS=`QA-AUTOTEST-CK-HS-{ts}` · lớp thuộc Trường học của Trang · tạo mới',
    steps: [
      '1. Mở màn Học sinh · chọn đúng trường/lớp',
      '2. Thêm mới · mã/tên QA-AUTOTEST-CK-HS-{ts} + field *',
      '3. Lưu · ghi mã HS cho chuỗi',
    ].join('\n'),
    expectedResult: 'Lưu OK · HS thuộc đúng trường. Thiếu lớp danh mục → BLOCKED DATA.',
    technique: 'EG',
    coverage: 'Setup',
  }),

  // —— UC-02 Map ——
  tc({
    group: 'UC-02 Giả lập + ánh xạ › [EG] Terminals điểm danh',
    id: 'SATCK_10',
    caseName: 'Đăng nhập giả lập Terminals — chọn vân tay, nhập mã, điểm danh',
    priority: 'P0',
    prerequisites: PRE_SEED + '\n- SATCK_01 PASS (TB trường Trang)',
    testData: 'URL Terminals · alias terminal_sim_A · mã=`QA-AUTOTEST-FP-{ts}` · giờ giả lập bất kỳ trong ngày',
    steps: [
      '1. Mở qc-gialap…/Terminals · đăng nhập bằng key (alias)',
      '2. Đặt giờ giả lập (ghi rõ giờ đã đặt)',
      '3. Chọn vân tay · nhập mã QA-AUTOTEST-FP-{ts}',
      '4. Bấm Điểm danh',
    ].join('\n'),
    expectedResult: 'Điểm danh thành công trên giả lập (toast/UI OK). Không chọn được vân tay → BLOCKED TOOL.',
    technique: 'EG',
    coverage: 'Happy path',
  }),
  tc({
    group: 'UC-02 Giả lập + ánh xạ › [EG] Gán chưa ánh xạ',
    id: 'SATCK_11',
    caseName: 'Định danh chưa ánh xạ — gán đúng HS QA-AUTOTEST-CK vừa tạo',
    priority: 'P0',
    prerequisites: PRE_SEED + '\n- SATCK_03 + SATCK_10 PASS · Failed/Blocked → BLOCKED',
    testData: 'Sau SATCK_10 · HS từ SATCK_03 · /khai-bao/chua-anh-xa',
    steps: [
      '1. Web admin_A · mở /khai-bao/chua-anh-xa',
      '2. Tìm định danh/mã QA-AUTOTEST-FP-{ts} (F5 / chờ ≤60s nếu chưa thấy)',
      '3. Gán vào đúng HS QA-AUTOTEST-CK-HS-{ts} trường Trang',
      '4. Lưu · xác nhận không còn «chưa ánh xạ» (hoặc trạng thái đã map)',
    ].join('\n'),
    expectedResult: 'Gán OK · định danh gắn đúng HS. Không thấy bản ghi chưa map sau 60s → BLOCKED đồng bộ.',
    technique: 'EG',
    coverage: 'Happy path',
  }),
  tc({
    group: 'UC-02 Giả lập + ánh xạ › [EG] Trước khi gán',
    id: 'SATCK_12',
    caseName: 'Sau điểm danh giả lập — bản ghi xuất hiện ở Định danh chưa ánh xạ',
    priority: 'P1',
    prerequisites: PRE_SEED + '\n- SATCK_01 PASS',
    testData: 'Chấm mới mã FP khác · chưa gán HS · tạo mới trong case',
    steps: [
      '1. Terminals: chấm với mã QA-AUTOTEST-FP-UNMAP-{ts}',
      '2. Web: mở /khai-bao/chua-anh-xa',
      '3. F5 / chờ ≤60s · tìm mã vừa chấm',
    ].join('\n'),
    expectedResult: 'Có dòng chưa ánh xạ tương ứng. Không có sau 60s → Fail hoặc BLOCKED môi trường đồng bộ.',
    technique: 'EG',
    coverage: 'State',
  }),
  tc({
    group: 'UC-02 Giả lập + ánh xạ › [EG] Gán sai trường',
    id: 'SATCK_13',
    caseName: 'Gán định danh sang HS trường khác — từ chối hoặc không map',
    priority: 'P2',
    prerequisites: PRE_SEED + '\n- Có sẵn **ít nhất 1 HS thuộc trường khác** «Trường học của Trang» (tạo `QA-AUTOTEST-CK-HS-OTHER-{ts}` nếu được) · không có → **BLOCKED DATA**',
    testData: 'Định danh chưa map · HS trường khác · không bịa mã HS',
    steps: [
      '1. Xác nhận có HS trường khác; không có → dừng BLOCKED DATA',
      '2. /khai-bao/chua-anh-xa · chọn định danh QA-AUTOTEST-FP-*',
      '3. Thử gán HS trường khác (nếu UI cho chọn)',
      '4. Lưu · quan sát',
    ].join('\n'),
    expectedResult: 'Không map thành công sang HS sai trường (chặn UI/API có message). UI không cho chọn HS khác trường → Not test + ghi.',
    technique: 'EG',
    coverage: 'Negative',
  }),

  // —— UC-03 Vào ——
  ...[
    ['SATCK_20', 'EP', 'P0', '07:30', 'ngoài ca', 'Đi sớm 07:30 — nhãn ngoài ca'],
    ['SATCK_21', 'EP', 'P0', '08:05', 'đúng giờ', 'Vào 08:05 — nhãn đúng giờ'],
    ['SATCK_22', 'EP', 'P0', '08:20', 'muộn', 'Vào 08:20 — nhãn muộn'],
    ['SATCK_23', 'BVA', 'P0', '07:59', 'ngoài ca', 'Biên 07:59 — ngoài ca'],
    ['SATCK_24', 'BVA', 'P0', '08:00', 'đúng giờ', 'Biên 08:00 — đúng giờ'],
    ['SATCK_25', 'BVA', 'P0', '08:14', 'đúng giờ', 'Biên 08:14 — đúng giờ'],
    ['SATCK_26', 'BVA', 'P0', '08:15', 'muộn', 'Biên 08:15 — muộn'],
    ['SATCK_27', 'BVA', 'P1', '08:16', 'muộn', 'Biên 08:16 — muộn'],
  ].map(([id, tech, pri, time, label, title]) => tc({
    group: `UC-03 VÀO › [${tech}] Mốc ${time}`,
    id,
    caseName: `Chấm VÀO lúc ${time} → kỳ vọng nhãn «${label}» — ${title}`,
    priority: pri,
    prerequisites: PRE_SEED + '\n- SATCK_01,02,03,10,11 PASS · Failed/Blocked → BLOCKED\n- Nên dùng HS+FP riêng `QA-AUTOTEST-CK-HS-' + id + '-{ts}` nếu chạy song song nhiều mốc (tránh nhiễu lịch sử)',
    testData: `Giờ giả lập=${time} · map theo SATCK_11 hoặc HS/FP mới trong case · ca seed SATCK_02 · Tạo mới dữ liệu chấm`,
    steps: [
      '1. Đảm bảo seed ca + TB + HS đã map (01–11 OK)',
      `2. Terminals: đặt giờ giả lập = ${time} · chọn vân tay · điểm danh`,
      '3. Web: F5 / chờ ≤60s · kiểm /bao-cao/diem-danh + /giam-sat/truc-tiep',
    ].join('\n'),
    expectedResult: [
      `Nhãn kết quả = «${label}» (D-08)`,
      VERIFY,
    ].join('\n'),
    technique: tech,
    coverage: tech === 'BVA' ? 'Boundary' : 'Happy path',
  })),

  // —— UC-04 Ra ——
  ...[
    ['SATCK_30', 'EP', 'P0', '10:00', 'về sớm', 'Ra 10:00 — về sớm'],
    ['SATCK_31', 'EP', 'P0', '10:45', 'đúng giờ', 'Ra 10:45 — đúng giờ'],
    ['SATCK_32', 'EP', 'P0', '11:15', 'ngoài ca', 'Ra 11:15 — ngoài ca'],
    ['SATCK_33', 'BVA', 'P0', '10:29', 'về sớm', 'Biên 10:29 — về sớm'],
    ['SATCK_34', 'BVA', 'P0', '10:30', 'đúng giờ', 'Biên 10:30 — đúng giờ'],
    ['SATCK_35', 'BVA', 'P0', '11:00', 'đúng giờ', 'Biên 11:00 — đúng giờ'],
    ['SATCK_36', 'BVA', 'P0', '11:01', 'ngoài ca', 'Biên 11:01 — ngoài ca'],
  ].map(([id, tech, pri, time, label, title]) => tc({
    group: `UC-04 RA › [${tech}] Mốc ${time}`,
    id,
    caseName: `Chấm RA lúc ${time} (đã có vào đúng giờ trước) → «${label}» — ${title}`,
    priority: pri,
    prerequisites: PRE_SEED + '\n- SATCK_01,02 PASS · Failed/Blocked → BLOCKED\n- **Mỗi case tạo HS+FP mới** `QA-AUTOTEST-CK-HS-' + id + '-{ts}` + map trước khi vào/ra (tránh nhiễu lịch sử chung)',
    testData: `HS+FP mới trong case · vào 08:05 rồi ra ${time} · ca seed · tạo mới`,
    steps: [
      `1. Tạo HS+FP mới · map (như SATCK_03+10+11) cho đúng case ${id}`,
      '2. Terminals: đặt 08:05 → điểm danh VÀO (nhãn đúng giờ)',
      `3. Đặt giờ = ${time} → điểm danh RA`,
      '4. F5 / ≤60s · verify 2 màn',
    ].join('\n'),
    expectedResult: [
      'Bản ghi vào 08:05 = đúng giờ',
      `Bản ghi ra ${time} = «${label}»`,
      VERIFY,
    ].join('\n'),
    technique: tech,
    coverage: tech === 'BVA' ? 'Boundary' : 'Happy path',
  })),

  // —— UC-05 DT ——
  tc({
    group: 'UC-05 DT vào×ra › [DT] Đúng giờ + về sớm',
    id: 'SATCK_40',
    caseName: 'Tổ hợp: vào 08:05 (đúng giờ) + ra 10:00 (về sớm)',
    priority: 'P1',
    prerequisites: PRE_SEED + '\n- SATCK_01,02 PASS · HS+FP mới trong case · 01/02 fail → BLOCKED',
    testData: 'HS+FP mới · Vào=08:05 · Ra=10:00 · ca seed',
    steps: [
      '1. Tạo+map HS/FP mới',
      '2. Terminals vào 08:05',
      '3. Terminals ra 10:00',
      '4. F5 / ≤60s · verify 2 màn',
    ].join('\n'),
    expectedResult: 'Vào=đúng giờ · Ra=về sớm · ' + VERIFY,
    technique: 'DT',
    coverage: 'Decision',
  }),
  tc({
    group: 'UC-05 DT vào×ra › [DT] Muộn + ra đúng giờ',
    id: 'SATCK_41',
    caseName: 'Tổ hợp: vào 08:20 (muộn) + ra 10:45 (đúng giờ)',
    priority: 'P1',
    prerequisites: PRE_SEED + '\n- SATCK_01,02 PASS · HS+FP mới · fail seed → BLOCKED',
    testData: 'HS+FP mới · Vào=08:20 · Ra=10:45',
    steps: [
      '1. Tạo+map HS/FP mới',
      '2. Vào 08:20',
      '3. Ra 10:45',
      '4. Verify 2 màn',
    ].join('\n'),
    expectedResult: 'Vào=muộn · Ra=đúng giờ · ' + VERIFY,
    technique: 'DT',
    coverage: 'Decision',
  }),
  tc({
    group: 'UC-05 DT vào×ra › [DT] Ngoài ca + ngoài ca',
    id: 'SATCK_42',
    caseName: 'Tổ hợp: vào 07:30 (ngoài ca) + ra 11:15 (ngoài ca)',
    priority: 'P2',
    prerequisites: PRE_SEED + '\n- SATCK_01,02 PASS · HS+FP mới · fail seed → BLOCKED',
    testData: 'HS+FP mới · Vào=07:30 · Ra=11:15',
    steps: [
      '1. Tạo+map HS/FP mới',
      '2. Vào 07:30',
      '3. Ra 11:15',
      '4. Verify 2 màn',
    ].join('\n'),
    expectedResult: 'Cả vào và ra = ngoài ca · ' + VERIFY,
    technique: 'DT',
    coverage: 'Decision',
  }),

  // —— UC-06 ——
  tc({
    group: 'UC-06 Lặp chấm + EG › [EP] Chấm lần 2',
    id: 'SATCK_50',
    caseName: 'Cùng HS trong ngày — chấm lần 2 vẫn ghi nhận (D-08 cho phép)',
    priority: 'P0',
    prerequisites: PRE_SEED + '\n- SATCK_01,02,03,10,11 PASS · fail → BLOCKED',
    testData: 'HS đã map · vào 08:05 lần 1 · chấm lại 08:10 lần 2',
    steps: [
      '1. Chấm lần 1 lúc 08:05',
      '2. Chấm lần 2 lúc 08:10 (cùng định danh)',
      '3. F5 / ≤60s · lịch sử đủ 2 bản ghi',
    ].join('\n'),
    expectedResult: 'Có ≥2 bản ghi cùng HS/ngày · không bị nuốt lần 2 · ' + VERIFY,
    technique: 'EP',
    coverage: 'Happy path',
  }),
  tc({
    group: 'UC-06 Lặp chấm + EG › [EG] Ngoài ca xa',
    id: 'SATCK_51',
    caseName: 'Vào lúc 14:00 (ngoài ca Sáng duy nhất) → ngoài ca',
    priority: 'P1',
    prerequisites: PRE_SEED + '\n- SATCK_01,02,11 PASS · chỉ 1 ca Sáng seed · fail → BLOCKED',
    testData: 'Giờ=14:00 · HS map · ca Sáng duy nhất',
    steps: [
      '1. Đặt giờ 14:00 · điểm danh',
      '2. F5 / ≤60s · verify nhãn',
    ].join('\n'),
    expectedResult: 'Nhãn = ngoài ca · ' + VERIFY,
    technique: 'EG',
    coverage: 'Error guessing',
  }),
  tc({
    group: 'UC-06 Lặp chấm + EG › [EG] Thiết bị sai trường',
    id: 'SATCK_52',
    caseName: 'Điểm danh khi thiếu TB hợp lệ / chỉ còn TB trường khác — không đụng TB seed CK1',
    priority: 'P1',
    prerequisites: PRE_SEED + '\n- **Cấm** xóa/tắt TB `QA-AUTOTEST-CK-TB-*` của SATCK_01 giữa batch\n- Cách an toàn: (a) có TB phụ trường khác rồi tạm bỏ gắn trường Trang trên giả lập, hoặc (b) Not test nếu không tái hiện thiếu TB mà không phá seed',
    testData: 'Không phá TB seed · ưu tiên TB phụ / cấu hình giả lập · không tái hiện → Not test',
    steps: [
      '1. Chọn cách an toàn (TB phụ hoặc cấu hình) — ghi rõ; không xóa TB SATCK_01',
      '2. Chấm trên Terminals',
      '3. Quan sát giả lập + web',
      '4. Khôi phục cấu hình nếu đã đổi',
    ].join('\n'),
    expectedResult: 'Chặn hoặc bản ghi lỗi rõ · không 5xx im lặng. Không tái hiện an toàn → **Not test** (không Fail). Phá seed TB → Automation Issue.',
    technique: 'EG',
    coverage: 'Error guessing',
  }),
  tc({
    group: 'UC-06 Lặp chấm + EG › [EG] Không chọn vân tay',
    id: 'SATCK_53',
    caseName: 'Giả lập — không chọn vân tay rồi bấm Điểm danh',
    priority: 'P2',
    prerequisites: PRE,
    testData: 'Một giá trị sai: không chọn vân tay · mã vẫn điền QA-AUTOTEST-FP-NEG-{ts}',
    steps: [
      '1. Terminals: để trống/không chọn vân tay',
      '2. Điền mã · bấm Điểm danh',
    ].join('\n'),
    expectedResult: 'Không tạo điểm danh thành công · có báo UI.',
    technique: 'EG',
    coverage: 'Negative',
  }),
  tc({
    group: 'UC-06 Lặp chấm + EG › [EG] Mã tùy nhập rỗng',
    id: 'SATCK_53b',
    caseName: 'Giả lập — đã chọn vân tay nhưng mã tùy nhập để trống rồi Điểm danh',
    priority: 'P2',
    prerequisites: PRE,
    testData: 'Một giá trị sai: mã rỗng · vân tay đã chọn (tách khỏi SATCK_53 — Jordan #6)',
    steps: [
      '1. Terminals: chọn vân tay',
      '2. Để trống ô mã · bấm Điểm danh',
    ].join('\n'),
    expectedResult: 'Không tạo điểm danh thành công · có báo UI (hoặc UI chặn nút). Silent thành công → Fail.',
    technique: 'EG',
    coverage: 'Negative',
  }),
  tc({
    group: 'UC-06 Lặp chấm + EG › [EG] Đồng bộ 2 màn',
    id: 'SATCK_54',
    caseName: 'Một bản ghi vào đúng giờ — lịch sử và giám sát trực tiếp khớp nhau',
    priority: 'P0',
    prerequisites: PRE_SEED + '\n- SATCK_01,02,11 PASS · fail → BLOCKED',
    testData: 'Vào 08:05 · HS map',
    steps: [
      '1. Chấm vào 08:05',
      '2. F5 / ≤60s · chụp/ghi dòng trên /bao-cao/diem-danh',
      '3. Đối chiếu /giam-sat/truc-tiep',
    ].join('\n'),
    expectedResult: 'Cùng HS · cùng mốc giờ · cùng nhãn đúng giờ trên cả hai màn · không mâu thuẫn.',
    technique: 'EG',
    coverage: 'Cross-module',
  }),

  // —— UC-07 Chồng ca ——
  tc({
    group: 'UC-07 Ca chồng chéo › [EG] Tạo 2 ca giao nhau',
    id: 'SATCK_60',
    caseName: 'Tạo Ca-A 08:00–11:00 và Ca-B 10:00–12:00 cùng trường Trang',
    priority: 'P0',
    prerequisites: PRE + '\n- SATCK_01 PASS · fail → BLOCKED',
    testData: 'Ca-A=`QA-AUTOTEST-CK-CA-A-{ts}` 08:00/08:15/10:30/11:00 · Ca-B=`…-CA-B-{ts}` **Bắt đầu 10:00 · Muộn 10:15 · Về sớm 11:30 · Kết thúc 12:00** · tạo mới',
    steps: [
      '1. /thiet-lap/ca · tạo Ca-A seed chuẩn',
      '2. Tạo Ca-B đúng test data (muộn 10:15)',
      '3. Xác nhận cả hai trên lưới',
    ].join('\n'),
    expectedResult: 'Cả hai ca lưu được. Một ca bị chặn → ghi message · Fail nếu kỳ vọng cho phép tạo chồng.',
    technique: 'EG',
    coverage: 'Setup',
  }),
  tc({
    group: 'UC-07 Ca chồng chéo › [DT] Giờ giao nhau 10:30',
    id: 'SATCK_61',
    caseName: 'Chấm lúc 10:30 khi Ca-A và Ca-B chồng — nhãn/ca theo hệ',
    priority: 'P0',
    prerequisites: PRE_SEED + '\n- SATCK_60 PASS · fail → BLOCKED · HS map',
    testData: 'Giờ=10:30 · sau SATCK_60 · ASSUMPTION A2 (ca nào được gắn)',
    steps: [
      '1. Đảm bảo Ca-A + Ca-B đang hiệu lực',
      '2. Terminals đặt 10:30 · điểm danh',
      '3. F5 / ≤60s · ghi nhãn + ca (nếu UI hiện) trên 2 màn',
    ].join('\n'),
    expectedResult: [
      '**Sàn Pass/Fail:** có bản ghi · không 5xx · nhãn ∈ {đúng giờ, muộn, ngoài ca, về sớm} · khớp cả 2 màn verify',
      '**Observation (không Fail):** hệ gắn Ca-A hay Ca-B — ghi nguyên văn UI',
    ].join('\n'),
    technique: 'DT',
    coverage: 'Decision',
  }),
  tc({
    group: 'UC-07 Ca chồng chéo › [DT] Chỉ Ca-A 09:00',
    id: 'SATCK_62',
    caseName: 'Chấm 09:00 (chỉ trong Ca-A) — muộn theo Ca-A (muộn từ 08:15)',
    priority: 'P1',
    prerequisites: PRE_SEED + '\n- SATCK_60 PASS · fail → BLOCKED',
    testData: 'Giờ=09:00 · Ca-A: Bắt đầu 08:00 · Muộn từ **08:15** → 09:00 = muộn',
    steps: [
      '1. Đặt 09:00 · điểm danh',
      '2. Verify nhãn',
    ].join('\n'),
    expectedResult: 'Nhãn = muộn (Ca-A, sau 08:15) · ' + VERIFY + '\nUI khác → ghi nhận + không Pass theo nhãn tự đặt.',
    technique: 'DT',
    coverage: 'Decision',
  }),
  tc({
    group: 'UC-07 Ca chồng chéo › [DT] Chỉ Ca-B 11:30',
    id: 'SATCK_63',
    caseName: 'Chấm 11:30 (chỉ trong Ca-B) — muộn theo Ca-B (muộn từ 10:15)',
    priority: 'P1',
    prerequisites: PRE_SEED + '\n- SATCK_60 PASS · fail → BLOCKED',
    testData: 'Giờ=11:30 · Ca-B: Bắt đầu **10:00** · Muộn từ **10:15** · Kết thúc **12:00** → 11:30 = muộn (còn trong ca B)',
    steps: [
      '1. Đặt 11:30 · điểm danh',
      '2. Verify nhãn theo Ca-B',
    ].join('\n'),
    expectedResult: 'Nhãn = muộn (theo Ca-B muộn 10:15) · không gắn nhầm chỉ rule Ca-A · ' + VERIFY,
    technique: 'DT',
    coverage: 'Decision',
  }),
  tc({
    group: 'UC-07 Ca chồng chéo › [EG] Hai ca trùng khung',
    id: 'SATCK_64',
    caseName: 'Tạo hai ca trùng nguyên khung giờ — cho phép hoặc chặn có message',
    priority: 'P2',
    prerequisites: PRE + '\n- SATCK_01 PASS · có ít nhất 1 ca seed',
    testData: 'Ca1 và Ca2 cùng 08:00–11:00 cùng trường · tên khác QA-AUTOTEST-CK-DUP-{ts}',
    steps: [
      '1. Đã có Ca-A seed',
      '2. Thêm ca thứ hai trùng 4 mốc giờ · Lưu',
      '3. Quan sát UI/API',
    ].join('\n'),
    expectedResult: 'Hoặc lưu được cả hai · hoặc chặn kèm message tiếng Việt. Silent 4xx → Fail (SA-002). Ghi nhận nhánh thực tế.',
    technique: 'EG',
    coverage: 'Error guessing',
  }),

  // —— Cleanup cuối (Jordan #1) ——
  tc({
    group: 'UC-01 Seed TB+Ca+HS › [EG] Cleanup chuỗi',
    id: 'SATCK_99',
    caseName: 'Dọn toàn bộ fixture QA-AUTOTEST-CK của chuỗi (TB, ca, HS, map) — chạy cuối batch',
    priority: 'P1',
    prerequisites: PRE + '\n- **Chạy sau cùng** mọi SATCK_* trong batch · kể cả khi case giữa FAIL/BLOCKED',
    testData: 'Mọi bản ghi tiền tố QA-AUTOTEST-CK- / FP đã tạo trong batch',
    steps: [
      '1. Gỡ ánh xạ định danh nếu UI có',
      '2. Xóa HS QA-AUTOTEST-CK-HS-* · verify mất (tick đã xóa + Lọc nếu có)',
      '3. Xóa ca QA-AUTOTEST-CK-CA-* (kể cả A/B/DUP) · verify',
      '4. Xóa TB QA-AUTOTEST-CK-TB-* · verify',
    ].join('\n'),
    expectedResult: 'Không còn fixture QA-AUTOTEST-CK trên lưới (cả chế độ đã xóa nếu có). Thiếu bước → CLEANUP_FAILED.',
    technique: 'EG',
    coverage: 'Cleanup',
  }),
];

function validate(cases = TEST_CASES) {
  const ids = cases.map((c) => c.id);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) throw new Error('ID trùng: ' + [...new Set(dup)].join(', '));
  const last = ids[ids.length - 1];
  if (last !== 'SATCK_99') throw new Error('SATCK_99 phải đứng cuối file, hiện: ' + last);
  return { count: cases.length, ids };
}

module.exports = { TEST_CASES, validate, PRE };
