import { TIEN_QUYET_XEM_BUOC as TIEN_QUYET_XEM, TIEN_QUYET_SUA, DATA_SUA, DATA_SUA_KHONG_CHU, LANE_SECURITY, GHI_BAO_CAO, sauCase, moCauHinh, pending } from './chung.mjs';

const UC6 = 'UC-06 Hành động đặc biệt và chuyển quy trình';
const UC7 = 'UC-07 SLA của bước';

function moBuoc(n, qt, buoc) {
  return [moCauHinh(n, qt), `${n + 1}. Mở bước ${buoc}`].join('\n');
}

// Case bật-tắt-lưu cho một cờ hành động đặc biệt (dùng cho QT95, QT96).
function coBatTat(id, ten, buoc, qt) {
  return {
    group: `${UC6} › [EP] Cờ hành động đặc biệt`, id, ref: 'UC-06 · KS-0810 · KS-0812 §5', priority: 'P2',
    caseName: `Đổi cờ «${ten}» của ${buoc} ${qt} rồi Lưu nháp, sau đó đổi ngược lại`,
    prerequisites: TIEN_QUYET_SUA, testData: `${DATA_SUA_KHONG_CHU} Cờ «${ten}»`,
    steps: [moBuoc(1, qt, buoc), `3. Ghi trạng thái cờ «${ten}» (A), click đổi sang trạng thái ngược (B)`, '4. Bấm Lưu nháp, mở lại bước', '5. Click đổi về A, Lưu nháp, mở lại bước', sauCase(6, `cờ «${ten}» ${buoc}`)].join('\n'),
    expectedResult: '4. Lưu thành công, cờ ở trạng thái B\n5. Cờ ở trạng thái A',
    technique: 'EP', coverage: 'Happy path',
  };
}

// Bộ case ô số §2.7 cho Số ngày SLA.
function oSo(id, caseName, giaTri, kq, priority, coverage = 'Negative') {
  return {
    group: `${UC7} › [EP] ${coverage === 'Happy path' ? 'Happy path — ' : ''}Số ngày SLA`, id, ref: 'UC-07 · Checklist §2.7 · KS-0812 §5', priority,
    caseName, prerequisites: TIEN_QUYET_SUA + '\n- Bước B2 QT_XA đang tích «Áp dụng SLA» (nếu chưa thì tích trước)', testData: `${DATA_SUA_KHONG_CHU} Số ngày SLA = ${giaTri}`,
    steps: [moBuoc(1, 'QT_XA', 'B2'), giaTri === 'rỗng' ? '3. Mở nhóm/tab SLA, xoá hết số trong ô Số ngày SLA, để trống' : `3. Mở nhóm/tab SLA, nhập ${giaTri} vào ô Số ngày SLA`, '4. Bấm Lưu nháp', '5. Mở lại bước B2, đọc ô Số ngày SLA', sauCase(6, 'Số ngày SLA và «Áp dụng SLA» của B2')].join('\n'),
    expectedResult: kq, technique: 'EP', coverage,
  };
}

function oCanhBao(id, caseName, giaTri, kq, priority, coverage = 'Negative', technique = 'EP') {
  return {
    group: `${UC7} › [${technique}] ${coverage === 'Happy path' ? 'Happy path — ' : ''}Cảnh báo trước (ngày)`, id, ref: 'UC-07 · Checklist §2.7 · KS-0812 §5', priority,
    caseName, prerequisites: TIEN_QUYET_SUA + '\n- Bước B2 QT_XA đang tích «Áp dụng SLA», Số ngày SLA = 5 (đặt trong nháp nếu khác)', testData: `${DATA_SUA_KHONG_CHU} ${giaTri}`,
    steps: [moBuoc(1, 'QT_XA', 'B2'), giaTri.endsWith('rỗng') ? '3. Mở nhóm/tab SLA, xoá hết số trong ô Cảnh báo trước, để trống' : `3. Mở nhóm/tab SLA, nhập ${giaTri}`, '4. Bấm Lưu nháp', '5. Mở lại bước B2, đọc 2 ô SLA', sauCase(6, 'các ô SLA của B2')].join('\n'),
    expectedResult: kq, technique, coverage,
  };
}

export default [
  // ───────────── Cờ Hủy tiếp nhận — §6.1 đầy đủ ─────────────
  {
    group: `${UC6} › [CL] Bảy cờ hành động — mặc định`, id: 'QT89', ref: 'UC-06 · Checklist §6.1 · KS-0812 §5', priority: 'P2',
    caseName: 'Bảy cờ hành động đặc biệt của từng bước QT_TINH và QT_XA hiển thị trạng thái đang cấu hình',
    prerequisites: TIEN_QUYET_XEM, testData: 'QT_TINH B1–B6 · QT_XA B1–B4',
    steps: moCauHinh(1, 'QT_TINH') + '\n2. Mở lần lượt B1–B6 QT_TINH và B1–B4 QT_XA, đọc các cờ hành động đặc biệt và chú thích',
    expectedResult: `2. Mỗi cờ là checkbox, hiện rõ bật hoặc tắt ở mỗi bước\n    - Đủ 7 cờ: Hủy tiếp nhận · Công khai hồ sơ · Công khai kết quả trả lời · Phân loại hồ sơ · Chỉnh sửa hồ sơ · Chuyển xử lý chính · Xử lý kết quả hồ sơ\n    - Một quy trình được bật «Xử lý kết quả hồ sơ» ở nhiều bước (D-12)\n    - Chép bảng bước × 7 cờ và chú thích ${GHI_BAO_CAO}`,
    technique: 'CL', coverage: 'Validation',
  },
  {
    group: `${UC6} › [EP] Happy path — Cờ Hủy tiếp nhận`, id: 'QT90', ref: 'UC-06 · KS-0812 §5 · HS-02 IV', priority: 'P1',
    caseName: 'Tắt cờ «Hủy tiếp nhận» ở B1 QT_TINH rồi Lưu nháp',
    prerequisites: TIEN_QUYET_SUA + '\n- Cờ ở B1 QT_TINH đang bật (QT89). Đang tắt thì chọn bước khác đang bật, ghi tên bước (D-09: nút Hủy chỉ có ở B1)', testData: `${DATA_SUA_KHONG_CHU} B1: Hủy tiếp nhận bật → tắt`,
    steps: [moBuoc(1, 'QT_TINH', 'B1'), '3. Tắt cờ «Hủy tiếp nhận»', '4. Bấm Lưu nháp, mở lại B1, bấm F5', sauCase(5, 'cờ «Hủy tiếp nhận» B1 (bật lại)')].join('\n'),
    expectedResult: '4. Lưu thành công; cờ ở trạng thái tắt, kể cả sau F5',
    technique: 'EP', coverage: 'Happy path',
  },
  {
    group: `${UC6} › [EP] Cờ Hủy tiếp nhận`, id: 'QT91', ref: 'UC-06 · KS-0812 §5', priority: 'P2',
    caseName: 'Bật cờ «Hủy tiếp nhận» ở B2 QT_TINH (đang tắt) rồi Lưu nháp',
    prerequisites: TIEN_QUYET_SUA + '\n- Cờ ở B2 QT_TINH đang tắt (QT89). Đang bật thì chọn bước khác đang tắt, ghi tên bước', testData: `${DATA_SUA_KHONG_CHU} B2: tắt → bật`,
    steps: [moBuoc(1, 'QT_TINH', 'B2'), '3. Bật cờ «Hủy tiếp nhận»', '4. Bấm Lưu nháp, mở lại B2', sauCase(5, 'cờ «Hủy tiếp nhận» B2 (tắt lại)')].join('\n'),
    expectedResult: '4. Lưu thành công; cờ ở trạng thái bật',
    technique: 'EP', coverage: 'Positive',
  },
  {
    group: `${UC6} › [CL] Cờ Hủy tiếp nhận`, id: 'QT92', ref: 'UC-06 · Checklist §6.1', priority: 'P3',
    caseName: 'Click vào chữ nhãn và bấm Space đổi trạng thái cờ «Hủy tiếp nhận»',
    prerequisites: TIEN_QUYET_XEM, testData: 'QT_TINH B1',
    steps: moBuoc(1, 'QT_TINH', 'B1') + '\n3. Click vào chữ «Hủy tiếp nhận»\n4. Tab tới cờ, bấm Space\n5. Rời trang không lưu',
    expectedResult: '3. Cờ đổi trạng thái\n4. Cờ đổi về trạng thái ban đầu',
    technique: 'CL', coverage: 'Validation',
  },
  {
    group: `${UC6} › [CL] Cờ Hủy tiếp nhận`, id: 'QT93', ref: 'UC-06 · Checklist §6.1', priority: 'P3',
    caseName: 'Đổi cờ «Hủy tiếp nhận» rồi F5 khi chưa Lưu nháp',
    prerequisites: TIEN_QUYET_XEM, testData: 'QT_TINH B1',
    steps: moBuoc(1, 'QT_TINH', 'B1') + '\n3. Đổi cờ «Hủy tiếp nhận», không lưu\n4. Bấm F5, mở lại B1\n5. Bấm Ctrl+F5, mở lại B1',
    expectedResult: '4. Ghi nhận cờ về trạng thái đã lưu hay giữ trạng thái vừa đổi (tùy trình duyệt)\n5. Cờ về trạng thái đã lưu',
    technique: 'CL', coverage: 'Validation',
  },
  {
    group: `${UC6} › [CL] Cờ Hủy tiếp nhận`, id: 'QT94', ref: 'UC-06 · MQ-38/39 · R-04', priority: 'P1',
    caseName: 'Tài khoản chỉ có quyền xem cấu hình không đổi được cờ «Hủy tiếp nhận»',
    prerequisites: '- Đăng nhập tài khoản ADMIN_HDND hoặc QA-AT-mttq-xa-a (quyền 38, không có 39)\n- Chạy được nghĩa là QT159 hoặc QT160 vào được màn', testData: 'QT_TINH B1',
    steps: moBuoc(1, 'QT_TINH', 'B1') + '\n3. Click cờ «Hủy tiếp nhận»',
    expectedResult: '3. Cờ bị khoá hoặc không có nút Lưu nháp để lưu thay đổi. Ghi nhận cách màn thể hiện chế độ chỉ xem',
    technique: 'CL', coverage: 'Permission',
  },
  coBatTat('QT95', 'Công khai hồ sơ', 'B4', 'QT_XA'),
  coBatTat('QT96', 'Phân loại hồ sơ', 'B1', 'QT_XA'),
  {
    group: `${UC6} › [EP] Cờ hành động đặc biệt`, id: 'QT97', ref: 'UC-06 · KS-0812 §5', priority: 'P1',
    caseName: 'Chuyển cờ «Xử lý kết quả hồ sơ» từ B4 sang B3 QT_XA rồi Lưu nháp',
    prerequisites: TIEN_QUYET_SUA + '\n- Đọc trước bước nào đang bật «Xử lý kết quả hồ sơ» (baseline: B4)', testData: `${DATA_SUA_KHONG_CHU} Xử lý kết quả hồ sơ: B4 → B3`,
    steps: [moCauHinh(1, 'QT_XA'), '2. Bước B4: tắt «Xử lý kết quả hồ sơ»', '3. Bước B3: bật «Xử lý kết quả hồ sơ»', '4. Bấm Lưu nháp, mở lại B3 và B4', sauCase(5, 'cờ «Xử lý kết quả hồ sơ» (B4 bật, B3 tắt)')].join('\n'),
    expectedResult: '4. Lưu nháp thành công; B3 bật, B4 tắt',
    technique: 'EP', coverage: 'Happy path',
  },
  {
    group: `${UC6} › [DT] Nhiều bước bật «Xử lý kết quả hồ sơ»`, id: 'QT98', ref: 'UC-06 · KS-0812 §5 · D-12', priority: 'P1',
    caseName: 'Bật «Xử lý kết quả hồ sơ» ở thêm một bước trong cùng quy trình',
    prerequisites: TIEN_QUYET_SUA, testData: 'QT_XA: B4 đang bật, bật thêm B3',
    steps: [moCauHinh(1, 'QT_XA'), '2. Bước B3: bật «Xử lý kết quả hồ sơ», giữ B4 bật', '3. Bấm Lưu nháp', '4. Mở lại B3 và B4', sauCase(5, 'cờ «Xử lý kết quả hồ sơ» (trả về các bước bật như trước case)')].join('\n'),
    expectedResult: '3. Lưu nháp thành công, thông báo «Đã lưu bản nháp…»\n4. Mọi bước đã bật vẫn bật (D-12). Chép danh sách bước đang bật (05/10 QT_XA: B2P, B3P, B4)',
    technique: 'DT', coverage: 'Business rule',
  },
  {
    group: `${UC6} › [EP] Chuyển quy trình`, id: 'QT99', ref: 'UC-06 · KH-05 · KS-0810', priority: 'P1',
    caseName: 'Bật «Cho phép chuyển quy trình» từ trạng thái tắt ở B4 QT_XA, đích QT_TINH/B1, «Có lý do», rồi Lưu nháp',
    prerequisites: TIEN_QUYET_SUA + '\n- B4 QT_XA đang tắt chuyển quy trình (QT100). Đang bật thì chọn bước QT_XA đang tắt, ghi tên bước', testData: `${DATA_SUA} Đích Quy trình cấp tỉnh / B1, nhãn «QA-AUTOTEST Chuyển lên tỉnh», Có lý do`,
    steps: [moBuoc(1, 'QT_XA', 'B4'), '3. Bật «Cho phép chuyển quy trình», chọn đích Quy trình cấp tỉnh / B1, nhãn «QA-AUTOTEST Chuyển lên tỉnh», tích «Có lý do»', '4. Bấm Lưu nháp, mở lại B4', sauCase(5, 'cấu hình chuyển quy trình B4 (tắt cờ)')].join('\n'),
    expectedResult: '4. Lưu thành công; cờ bật, đích Quy trình cấp tỉnh / B1, nhãn «QA-AUTOTEST Chuyển lên tỉnh», «Có lý do» được tích',
    technique: 'EP', coverage: 'Happy path',
  },
  {
    group: `${UC6} › [CL] Chuyển quy trình`, id: 'QT100', ref: 'UC-06 · KS-0812 §3', priority: 'P2',
    caseName: 'Bước B4 QT_XA mặc định không có chuyển quy trình',
    prerequisites: TIEN_QUYET_XEM, testData: 'QT_XA B1–B4',
    steps: moCauHinh(1, 'QT_XA') + '\n2. Mở lần lượt B1–B4, đọc cờ «Cho phép chuyển quy trình»',
    expectedResult: `2. Chép bảng bước × cờ ${GHI_BAO_CAO}. Baseline 12/08: B1, B2, B3 có chuyển sang QT_TINH; B4 không có. Khác baseline thì ghi nhận, không chấm Failed`,
    technique: 'CL', coverage: 'Validation',
  },
  {
    group: `${UC6} › [DT] Chuyển quy trình`, id: 'QT101', ref: 'UC-06 · Checklist §3', priority: 'P2',
    caseName: 'Bật «Cho phép chuyển quy trình» mà không chọn đích',
    prerequisites: TIEN_QUYET_SUA, testData: 'QT_XA B4: bật cờ, đích trống',
    steps: [moBuoc(1, 'QT_XA', 'B4'), '3. Bật «Cho phép chuyển quy trình», không chọn quy trình/bước đích', '4. Bấm Lưu nháp', sauCase(5, 'cờ chuyển quy trình B4 (tắt)')].join('\n'),
    expectedResult: '4. ' + pending('Q-MTTQ-124', 'Nếu đích bắt buộc: không lưu, thông báo tiếng Việt'),
    technique: 'DT', coverage: 'Combination',
  },
  {
    group: `${UC6} › [DT] Chuyển quy trình`, id: 'QT102', ref: 'UC-06 · KH-05', priority: 'P2',
    caseName: 'Chọn đích chuyển quy trình là chính quy trình đang sửa',
    prerequisites: TIEN_QUYET_SUA, testData: 'QT_XA B2: đích QT_XA/B1',
    steps: [moBuoc(1, 'QT_XA', 'B2'), '3. Mở danh sách quy trình đích, tìm QT_XA', '4. Nếu có, chọn QT_XA/B1, Lưu nháp', sauCase(5, 'cấu hình chuyển quy trình B2')].join('\n'),
    expectedResult: '3. Ghi nhận danh sách đích có QT_XA không\n4. ' + pending('Q-MTTQ-131', 'Chưa biết cho phép hay chặn'),
    technique: 'DT', coverage: 'Combination',
  },
  {
    group: `${UC6} › [CL] Giao đơn vị phối hợp`, id: 'QT103', ref: 'UC-06 · KS-0812 §5', priority: 'P3',
    caseName: 'Nhóm hành động đặc biệt có cờ «Giao đơn vị phối hợp» hay không',
    prerequisites: TIEN_QUYET_XEM, testData: 'QT_TINH B4',
    steps: moBuoc(1, 'QT_TINH', 'B4') + '\n3. Đọc toàn bộ nhóm hành động đặc biệt',
    expectedResult: '3. Nhóm hành động đặc biệt có đúng 7 cờ như QT89, không có cờ «Giao đơn vị phối hợp» (D-15). Chép nguyên văn danh sách cờ',
    technique: 'CL', coverage: 'Validation',
  },

  // ───────────── UC-07 · Áp dụng SLA ─────────────
  {
    group: `${UC7} › [CL] Áp dụng SLA`, id: 'QT104', ref: 'UC-07 · Checklist §6.1, §8.3 · KS-0812 §5', priority: 'P2',
    caseName: 'Ô «Áp dụng SLA cho bước này» và hai ô số hiển thị đúng trạng thái đang cấu hình',
    prerequisites: TIEN_QUYET_XEM, testData: 'QT_XA B1–B4',
    steps: moCauHinh(1, 'QT_XA') + '\n2. Mở lần lượt B1–B4, vào nhóm/tab SLA',
    expectedResult: `2. Mỗi bước: ô «Áp dụng SLA» tích hoặc không; khi tích thì Số ngày SLA và Cảnh báo trước có giá trị. Chép bảng bước × 3 ô ${GHI_BAO_CAO}`,
    technique: 'CL', coverage: 'Validation',
  },
  {
    group: `${UC7} › [CL] Áp dụng SLA`, id: 'QT105', ref: 'UC-07 · Checklist §8.3', priority: 'P2',
    caseName: 'Bỏ tích «Áp dụng SLA» làm hai ô số bị khoá hoặc ẩn',
    prerequisites: TIEN_QUYET_XEM, testData: 'Bước đang tích Áp dụng SLA (từ QT104). Không có bước nào tích thì đặt SLA mẫu 5 ngày, cảnh báo 2 cho B2 QT_XA trong bản nháp, khôi phục sau case (D-11, D-16)',
    steps: moCauHinh(1, 'QT_XA') + '\n2. Mở bước đang tích Áp dụng SLA, bỏ tích\n3. Thử gõ vào Số ngày SLA\n4. Rời trang không lưu',
    expectedResult: '2. Hai ô số bị khoá hoặc ẩn, giá trị bị xoá (D-12 mục 7)\n3. Không gõ được vào Số ngày SLA',
    technique: 'CL', coverage: 'Validation',
  },
  {
    group: `${UC7} › [CL] Áp dụng SLA`, id: 'QT106', ref: 'UC-07 · Checklist §8.3', priority: 'P3',
    caseName: 'Tích lại «Áp dụng SLA» sau khi bỏ tích: giá trị cũ của hai ô số',
    prerequisites: TIEN_QUYET_XEM, testData: 'Bước đang tích Áp dụng SLA, ghi giá trị 2 ô số. Không có bước nào tích thì đặt SLA mẫu 5 ngày, cảnh báo 2 cho B2 QT_XA trong bản nháp, khôi phục sau case (D-11, D-16)',
    steps: moCauHinh(1, 'QT_XA') + '\n2. Mở bước đang tích, ghi Số ngày SLA và Cảnh báo trước\n3. Bỏ tích, rồi tích lại\n4. Rời trang không lưu',
    expectedResult: '3. Giá trị cũ của hai ô bị xoá, không tự hiện lại khi tích lại (D-12 mục 7). Chép nguyên văn giá trị sau khi tích lại',
    technique: 'CL', coverage: 'Validation',
  },
  {
    group: `${UC7} › [EP] Happy path — Áp dụng SLA`, id: 'QT107', ref: 'UC-07 · KH-05 · KS-0812 §5', priority: 'P1',
    caseName: 'Tích «Áp dụng SLA» kèm số ngày 5, cảnh báo 2, Lưu nháp; rồi bỏ tích, Lưu nháp',
    prerequisites: TIEN_QUYET_SUA, testData: `${DATA_SUA_KHONG_CHU} B3 QT_XA: SLA 5 ngày, cảnh báo 2`,
    steps: [moBuoc(1, 'QT_XA', 'B3'), '3. Tích «Áp dụng SLA», Số ngày SLA = 5, Cảnh báo trước = 2', '4. Bấm Lưu nháp, mở lại B3', '5. Bỏ tích, Lưu nháp, mở lại B3', sauCase(6, 'các ô SLA của B3')].join('\n'),
    expectedResult: '4. Lưu thành công; ô đang tích, Số ngày SLA 5, Cảnh báo trước 2\n5. Lưu thành công; ô không tích',
    technique: 'EP', coverage: 'Happy path',
  },

  // ───────────── Số ngày SLA — §2.7 ─────────────
  {
    group: `${UC7} › [CL] Số ngày SLA`, id: 'QT108', ref: 'UC-07 · Checklist §2.7', priority: 'P2',
    caseName: 'Ô Số ngày SLA hiển thị số đang cấu hình',
    prerequisites: TIEN_QUYET_XEM, testData: 'Bước đang tích Áp dụng SLA (QT104). Không có bước nào tích thì đặt SLA mẫu 5 ngày, cảnh báo 2 cho B2 QT_XA trong bản nháp, khôi phục sau case (D-11, D-16)',
    steps: moCauHinh(1, 'QT_XA') + '\n2. Mở bước đang tích Áp dụng SLA, đọc ô Số ngày SLA',
    expectedResult: '2. Ô hiện số nguyên, khớp bảng ghi ở QT104',
    technique: 'CL', coverage: 'Validation',
  },
  oSo('QT109', 'Nhập Số ngày SLA = 5 cho B2 QT_XA rồi Lưu nháp', '5', '4. Lưu thành công\n5. Ô hiện 5', 'P1', 'Happy path'),
  oSo('QT110', 'Nhập Số ngày SLA = 0', '0', '4. ' + pending('Q-MTTQ-134', 'Chưa biết 0 có hợp lệ'), 'P1', 'Boundary'),
  oSo('QT111', 'Nhập Số ngày SLA âm −1', '-1', '4. Không lưu số âm: báo lỗi tiếng Việt hoặc ô không nhận dấu trừ\n5. Ô không phải −1', 'P1'),
  oSo('QT112', 'Nhập chữ «abc» vào Số ngày SLA', 'abc', '3. Ô không nhận chữ\n5. Ô không chứa «abc»', 'P2'),
  oSo('QT113', 'Nhập ký tự đặc biệt «@#$%» vào Số ngày SLA', '@#$%', '3. Ô không nhận ký tự đặc biệt\n5. Ô không chứa ký tự đặc biệt', 'P2'),
  oSo('QT114', 'Nhập số thập phân 2.5 vào Số ngày SLA', '2.5', '4. ' + pending('Q-MTTQ-134', 'Làm tròn, cắt hay chặn số thập phân'), 'P2'),
  oSo('QT115', 'Nhập toàn khoảng trắng vào Số ngày SLA', '3 dấu cách', '4. Ô rỗng hoặc 0, xử lý giống QT116; không lỗi 5xx', 'P3'),
  oSo('QT116', 'Để trống Số ngày SLA khi đang tích Áp dụng SLA', 'rỗng', '4. ' + pending('Q-MTTQ-124', 'Nếu bắt buộc: không lưu, thông báo tiếng Việt, viền đỏ'), 'P1', 'Validation'),
  {
    group: `${UC7} › [EP] Số ngày SLA`, id: 'QT117', ref: 'UC-07 · Checklist §2.7 · KS-0812 §5', priority: 'P3',
    caseName: 'Nhập «1e5», «+5», «007» vào Số ngày SLA',
    prerequisites: TIEN_QUYET_SUA + '\n- Bước B2 QT_XA đang tích «Áp dụng SLA» (nếu chưa thì tích trước)', testData: `${DATA_SUA_KHONG_CHU} «1e5» · «+5» · «007»`,
    steps: [moBuoc(1, 'QT_XA', 'B2'), '3. Mở nhóm/tab SLA, nhập «1e5» vào Số ngày SLA, Lưu nháp, mở lại B2, đọc ô', '4. Lặp bước 3 với «+5»', '5. Lặp bước 3 với «007»', sauCase(6, 'Số ngày SLA và «Áp dụng SLA» của B2')].join('\n'),
    expectedResult: '3–5. ' + pending('Q-MTTQ-134', 'Chặn hay chuẩn hoá (vd 007 → 7). Mỗi giá trị chép nguyên văn kết quả'),
    technique: 'EP', coverage: 'Negative',
  },
  {
    group: `${UC7} › [EG] Số ngày SLA — đoán lỗi`, id: 'QT118', ref: 'UC-07 · Checklist §2.7', priority: 'P2',
    caseName: 'Nhập Số ngày SLA 2147483648 vượt giới hạn số nguyên 32 bit',
    prerequisites: TIEN_QUYET_SUA, testData: '2147483648',
    steps: [moBuoc(1, 'QT_XA', 'B2'), '3. Nhập 2147483648 vào Số ngày SLA', '4. Bấm Lưu nháp', '5. Mở lại B2', sauCase(6, 'các ô SLA của B2')].join('\n'),
    expectedResult: '4. Báo lỗi tiếng Việt hoặc chặn; không lỗi 5xx, không stack trace\n5. Không lưu thành một số khác (vd −2147483648, 0) một cách im lặng',
    technique: 'EG', coverage: 'Boundary',
  },
  {
    group: `${UC7} › [EG] Số ngày SLA — đoán lỗi`, id: 'QT119', ref: 'UC-07 · Checklist §2.7 · R-28', priority: 'P2',
    caseName: 'Nhập Số ngày SLA rất lớn 999999999999',
    prerequisites: TIEN_QUYET_SUA, testData: '999999999999',
    steps: [moBuoc(1, 'QT_XA', 'B2'), '3. Nhập 999999999999 vào ô Số ngày SLA', '4. Bấm Lưu nháp', '5. Mở lại B2', sauCase(6, 'các ô SLA của B2')].join('\n'),
    expectedResult: '4. Báo lỗi hoặc lưu được — chép nguyên văn, gắn Q-MTTQ-134. Sàn: không 5xx, không stack trace\n5. Không lưu sai giá trị im lặng',
    technique: 'EG', coverage: 'Boundary',
  },
  {
    group: `${UC7} › [EG] Số ngày SLA — đoán lỗi`, id: 'QT120', ref: 'UC-07 · Checklist §2.7, §19', priority: 'P1',
    caseName: 'Bỏ ràng buộc min của ô Số ngày SLA bằng DevTools rồi gửi −1',
    prerequisites: TIEN_QUYET_SUA + '\n- Chạy sau QT111\n' + LANE_SECURITY, testData: '-1 sau khi xoá thuộc tính min/pattern',
    steps: [moBuoc(1, 'QT_XA', 'B2'), '3. Mở F12 tab Network, tick Preserve log (R-17)', '4. Inspect ô Số ngày SLA, xoá thuộc tính min, type="number"/pattern nếu có, nhập -1', '5. Bấm Lưu nháp, mở lại B2', sauCase(6, 'các ô SLA của B2')].join('\n'),
    expectedResult: '5. Server từ chối (4xx hoặc thông báo lỗi); ô không phải −1. Không lỗi 5xx',
    technique: 'EG', coverage: 'Negative',
  },

  // ───────────── Cảnh báo trước ─────────────
  {
    group: `${UC7} › [CL] Cảnh báo trước (ngày)`, id: 'QT121', ref: 'UC-07 · Checklist §2.7', priority: 'P2',
    caseName: 'Ô Cảnh báo trước hiển thị số đang cấu hình',
    prerequisites: TIEN_QUYET_XEM, testData: 'Bước đang tích Áp dụng SLA (QT104). Không có bước nào tích thì đặt SLA mẫu 5 ngày, cảnh báo 2 cho B2 QT_XA trong bản nháp, khôi phục sau case (D-11, D-16)',
    steps: moCauHinh(1, 'QT_XA') + '\n2. Mở bước đang tích Áp dụng SLA, đọc ô Cảnh báo trước (ngày)',
    expectedResult: '2. Ô hiện số nguyên, khớp bảng ghi ở QT104',
    technique: 'CL', coverage: 'Validation',
  },
  oCanhBao('QT122', 'Số ngày SLA 5, Cảnh báo trước 2 rồi Lưu nháp', 'Cảnh báo trước = 2', '4. Lưu thành công\n5. Số ngày SLA 5, Cảnh báo trước 2', 'P1', 'Happy path'),
  oCanhBao('QT123', 'Cảnh báo trước = 0', 'Cảnh báo trước = 0', '4. ' + pending('Q-MTTQ-134', 'Chưa biết 0 có nghĩa «không cảnh báo» hay bị chặn'), 'P2', 'Boundary'),
  oCanhBao('QT124', 'Cảnh báo trước âm −1', 'Cảnh báo trước = -1', '4. Không lưu số âm: báo lỗi tiếng Việt hoặc ô không nhận dấu trừ\n5. Ô không phải −1', 'P2'),
  oCanhBao('QT125', 'Nhập chữ «abc» vào Cảnh báo trước', 'Cảnh báo trước = abc', '3. Ô không nhận chữ', 'P3'),
  oCanhBao('QT126', 'Nhập số thập phân 1.5 vào Cảnh báo trước', 'Cảnh báo trước = 1.5', '4. ' + pending('Q-MTTQ-134', 'Làm tròn, cắt hay chặn'), 'P3'),
  oCanhBao('QT127', 'Để trống Cảnh báo trước khi đang tích Áp dụng SLA', 'Cảnh báo trước = rỗng', '4. ' + pending('Q-MTTQ-124', 'Bắt buộc hay cho trống'), 'P2', 'Validation'),
  oCanhBao('QT128', 'Cảnh báo trước bằng Số ngày SLA (5 = 5)', 'Cảnh báo trước = 5', '4. ' + pending('Q-MTTQ-135', 'Cảnh báo ngay lúc vào bước có hợp lệ không'), 'P1', 'Boundary', 'DT'),
  oCanhBao('QT129', 'Cảnh báo trước lớn hơn Số ngày SLA (6 > 5)', 'Cảnh báo trước = 6', '4. ' + pending('Q-MTTQ-135', 'Kỳ vọng thường gặp: chặn, báo cảnh báo phải nhỏ hơn số ngày SLA'), 'P1', 'Combination', 'DT'),
  {
    group: `${UC7} › [DT] Áp dụng SLA × giá trị cũ`, id: 'QT130', ref: 'UC-07 · Checklist §8.3', priority: 'P3',
    caseName: 'Bước đang có SLA 5 ngày, bỏ tích Áp dụng SLA rồi Lưu nháp: số cũ còn lưu không',
    prerequisites: TIEN_QUYET_SUA, testData: `${DATA_SUA_KHONG_CHU} B3 QT_XA: SLA 5, cảnh báo 2 → bỏ tích`,
    steps: [moBuoc(1, 'QT_XA', 'B3'), '3. Tích Áp dụng SLA, nhập 5 và 2, Lưu nháp', '4. Bỏ tích, Lưu nháp', '5. Mở lại B3, tích lại Áp dụng SLA (không lưu)', sauCase(6, 'các ô SLA của B3')].join('\n'),
    expectedResult: '5. ' + pending('Q-MTTQ-133', 'Hai ô hiện 5 và 2 hay rỗng'),
    technique: 'DT', coverage: 'Combination',
  },
  // Review #33 — phát sinh ngoài blueprint, QA chọn «tất cả» ngày 2026-10-05.
  {
    group: `${UC7} › [CL] Nhật ký thay đổi SLA`, id: 'MOI-SLA-LOG', ref: 'UC-07 · KH-02', priority: 'P1',
    caseName: 'Đổi Số ngày SLA từ 5 sang 6 rồi tìm nhật ký thay đổi SLA',
    prerequisites: TIEN_QUYET_SUA + '\n- Bước B2 QT_XA đang tích «Áp dụng SLA», Số ngày SLA = 5 (đặt trong nháp nếu khác)', testData: `${DATA_SUA_KHONG_CHU} Số ngày SLA B2 QT_XA: 5 → 6`,
    steps: [moBuoc(1, 'QT_XA', 'B2'), '3. Mở nhóm/tab SLA, đổi Số ngày SLA từ 5 thành 6. Nếu màn có ô lý do thì nhập «QA-AUTOTEST đổi SLA»', '4. Bấm Lưu nháp', '5. Tìm nhật ký thay đổi SLA: trên màn cấu hình, lịch sử phiên bản, rồi /admin/AuditLogs lọc theo thời điểm vừa lưu', sauCase(6, 'các ô SLA của B2')].join('\n'),
    expectedResult: '5. ' + pending('Q-MTTQ-140', 'Khách yêu cầu nhật ký có: người thay đổi, nội dung trước (5) và sau (6), thời gian áp dụng, lý do. Ghi nhận nhật ký ở đâu, ghi lúc Lưu nháp hay Xuất bản, có đủ 5 thông tin không'),
    technique: 'CL', coverage: 'Business rule',
  },
];
