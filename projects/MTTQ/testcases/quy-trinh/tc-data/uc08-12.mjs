import { URL_DS, TIEN_QUYET_XEM_BUOC as TIEN_QUYET_XEM, TIEN_QUYET_SUA, TIEN_QUYET_XUAT_BAN, DATA_SUA, DATA_HO_SO, LANE_SECURITY, TK_DANG_GIU, sauCase, moCauHinh, donHoSo, pending } from './chung.mjs';

const UC8 = 'UC-08 Lưu nháp';
const UC9 = 'UC-09 Xuất bản phiên bản';
const UC10 = 'UC-10 Hiệu lực cấu hình lên hồ sơ';
const UC11 = 'UC-11 Phân quyền';
const UC12 = 'UC-12 An toàn thông tin';

// Khuôn tạo hồ sơ dùng lại từ INT-07 (testcases/huy-ho-so/tc-data/cases.mjs, R-30).
function taoHoSoXa(n) {
  return [
    `${n}. Đăng nhập QA-AT-mttq-xa-a, tạo hồ sơ tại /admin/Petitions/CreateManual:`,
    '    - Họ tên: QA-AUTOTEST Nguyễn Thị Hoà <TC_ID> <RUN_ID> · SĐT: 09 + 8 số cuối của <RUN_ID> · Email: qa-autotest-<TC_ID>-<RUN_ID>@example.com',
    '    - Địa chỉ: QA-AUTOTEST địa chỉ kiểm thử · Nguồn: Tiếp xúc cử tri · Lĩnh vực: LV00 - Chưa phân loại · Đối tượng: Nông dân',
    '    - Cấp thụ lý: Xã/phường · Địa bàn: xã của QA-AT-mttq-xa-a (QT_XA) · Thời gian tiếp nhận: 01/10/2026 08:00',
    '    - Nội dung: QA-AUTOTEST <TC_ID> <RUN_ID>; trường bắt buộc khác chọn giá trị đầu tiên (fillRequired của run-int06.mjs)',
    '    - Hiện popup nghi trùng: chép nguyên văn, bấm «Vẫn tạo hồ sơ này»; không tạo được thì Blocked (Q-MTTQ-102)',
    '    - Ghi mã hồ sơ <MA> và id <ID>',
  ].join('\n');
}

// Bước xuất bản dùng chung cho UC-10 — chỉ chạy khi Q-MTTQ-122 đã chốt.
function suaVaXuatBan(n, viec) {
  return [moCauHinh(n, 'QT_XA'), `${n + 1}. ${viec}`, `${n + 2}. Bấm Lưu nháp, rồi bấm Xuất bản, xác nhận nếu có hỏi; ghi số phiên bản mới`].join('\n');
}

function hoanNguyenXuatBan(n) {
  return `${n}. Sau case (chạy bất kể kết quả): đưa cấu hình QT_XA về đúng ảnh chụp ở tiên quyết, Lưu nháp, Xuất bản; báo người chịu trách nhiệm (Q-MTTQ-122) số phiên bản đã tạo. Không về được thì CLEANUP_FAILED + cảnh báo môi trường`;
}

const TIEN_QUYET_HIEU_LUC = TIEN_QUYET_XUAT_BAN + '\n- Có mật khẩu QA-AT-mttq-xa-a (account.md)';

export default [
  // ───────────── UC-08 ─────────────
  {
    group: `${UC8} › [EP] Happy path`, id: 'QT131', ref: 'UC-08 · KH-05 · KS-0810', priority: 'P0',
    caseName: 'Sửa một ô rồi Lưu nháp: thông báo thành công và danh sách có nhãn bản nháp',
    prerequisites: TIEN_QUYET_SUA, testData: `${DATA_SUA} Tên bước B4 QT_XA = «QA-AUTOTEST lưu nháp»`,
    steps: [moCauHinh(1, 'QT_XA'), '2. Bước B4: đổi tên thành «QA-AUTOTEST lưu nháp»', '3. Bấm Lưu nháp', `4. Mở ${URL_DS}`, '5. Mở lại cấu hình QT_XA', sauCase(6, 'tên bước B4')].join('\n'),
    expectedResult: '3. Thông báo lưu thành công bằng tiếng Việt, ở lại màn cấu hình hoặc về danh sách. Chép nguyên văn thông báo\n4. Dòng QT_XA có nhãn «BẢN NHÁP v…»; nhãn «ĐÃ XUẤT BẢN v…» không đổi số\n5. Bước B4 tên «QA-AUTOTEST lưu nháp»',
    technique: 'EP', coverage: 'Happy path',
  },
  {
    group: `${UC8} › [ST] Vòng đời bản nháp`, id: 'QT132', ref: 'UC-08 · Checklist §1 · test-design-engine §6c', priority: 'P1',
    caseName: 'Bản nháp còn nguyên sau khi đăng xuất rồi đăng nhập lại',
    prerequisites: TIEN_QUYET_SUA, testData: `${DATA_SUA} Tên bước B4 QT_XA = «QA-AUTOTEST vòng đời»`,
    steps: [moCauHinh(1, 'QT_XA'), '2. Bước B4: đổi tên «QA-AUTOTEST vòng đời», Lưu nháp', '3. Đăng xuất', '4. Đăng nhập lại admin_A, mở cấu hình QT_XA', sauCase(5, 'tên bước B4')].join('\n'),
    expectedResult: '4. Bước B4 vẫn tên «QA-AUTOTEST vòng đời»; danh sách vẫn có nhãn bản nháp',
    technique: 'ST', coverage: 'State transition',
  },
  {
    group: `${UC8} › [EG] Lưu nháp — đoán lỗi`, id: 'QT133', ref: 'UC-08 · Checklist §13.1', priority: 'P1',
    caseName: 'Double-click Lưu nháp chỉ lưu một lần, số phiên bản nháp không nhảy hai',
    prerequisites: TIEN_QUYET_SUA, testData: `${DATA_SUA} Tên bước B4 QT_XA = «QA-AUTOTEST double»`,
    steps: [`1. Mở ${URL_DS}, ghi nhãn phiên bản nháp của QT_XA (P)`, moCauHinh(2, 'QT_XA').replace(/^2\. /, '2. '), '3. Mở F12 tab Network, tick Preserve log (R-17)', '4. Bước B4: đổi tên «QA-AUTOTEST double», double-click Lưu nháp', `5. Mở ${URL_DS}, đọc nhãn nháp`, sauCase(6, 'tên bước B4')].join('\n'),
    expectedResult: '4. Network có 1 yêu cầu lưu, hoặc yêu cầu thứ hai bị chặn; nút khoá khi đang lưu; không lỗi 5xx\n5. Nhãn nháp bằng P hoặc P + 1, không phải P + 2',
    technique: 'EG', coverage: 'Error handling',
  },
  {
    group: `${UC8} › [EG] Lưu nháp — đoán lỗi`, id: 'QT134', ref: 'UC-08 · Checklist §1', priority: 'P2',
    caseName: 'Bấm Back của trình duyệt sau khi Lưu nháp không gửi lại yêu cầu lưu',
    prerequisites: TIEN_QUYET_SUA, testData: `${DATA_SUA} Tên bước B4 QT_XA = «QA-AUTOTEST back»`,
    steps: [moCauHinh(1, 'QT_XA'), '2. Mở F12 tab Network, tick Preserve log', '3. Bước B4: đổi tên «QA-AUTOTEST back», Lưu nháp', '4. Bấm Back của trình duyệt, rồi Forward', sauCase(5, 'tên bước B4')].join('\n'),
    expectedResult: '4. Không có yêu cầu lưu mới trong Network; không hiện hộp «Gửi lại biểu mẫu»; nhãn nháp không tăng thêm',
    technique: 'EG', coverage: 'Error handling',
  },
  {
    group: `${UC8} › [EG] Lưu nháp — đoán lỗi`, id: 'QT135', ref: 'UC-08 · KH-05', priority: 'P3',
    caseName: 'Bấm Lưu nháp khi không đổi gì',
    prerequisites: TIEN_QUYET_SUA, testData: 'Không sửa ô nào',
    steps: [`1. Mở ${URL_DS}, ghi nhãn phiên bản nháp của QT_XA`, moCauHinh(2, 'QT_XA'), '3. Không sửa gì, bấm Lưu nháp', `4. Mở ${URL_DS}`, sauCase(5, 'cấu hình QT_XA (không đổi gì nên chỉ cần mở lại xác nhận)')].join('\n'),
    expectedResult: '3. Không lỗi 5xx\n4. Ghi nhận nhãn nháp có tăng số không, có xuất hiện nhãn nháp khi trước đó chưa có không',
    technique: 'EG', coverage: 'Positive',
  },
  {
    group: `${UC8} › [EG] Lưu nháp — đoán lỗi`, id: 'QT136', ref: 'UC-08 · Checklist §1', priority: 'P2',
    caseName: 'Rời màn cấu hình khi chưa Lưu nháp',
    prerequisites: TIEN_QUYET_XEM, testData: 'Tên bước B4 QT_XA đổi thành «QA-AUTOTEST chưa lưu», không lưu',
    steps: [moCauHinh(1, 'QT_XA'), '2. Bước B4: đổi tên «QA-AUTOTEST chưa lưu», không lưu', '3. Bấm mục menu khác', '4. Quay lại cấu hình QT_XA'].join('\n'),
    expectedResult: '3. ' + pending('Q-MTTQ-136', 'Có hỏi xác nhận mất dữ liệu hay không') + '\n4. Bước B4 vẫn tên cũ (thay đổi chưa lưu không được ghi)',
    technique: 'EG', coverage: 'Error handling',
  },
  {
    group: `${UC8} › [EG] Lưu nháp — đoán lỗi`, id: 'QT137', ref: 'UC-08 · Checklist §18', priority: 'P2',
    caseName: 'Hai tab cùng sửa bản nháp, tab sau Lưu nháp',
    prerequisites: TIEN_QUYET_SUA, testData: `${DATA_SUA} Tab A: tên B4 «QA-AUTOTEST tab A»; Tab B: tên B3 «QA-AUTOTEST tab B»`,
    steps: [moCauHinh(1, 'QT_XA') + ' ở tab A', '2. Mở cấu hình QT_XA ở tab B', '3. Tab A: đổi tên B4, Lưu nháp', '4. Tab B (chưa tải lại): đổi tên B3, Lưu nháp', '5. Mở lại cấu hình QT_XA ở tab mới', sauCase(6, 'tên bước B3 và B4')].join('\n'),
    expectedResult: '4. ' + pending('Q-MTTQ-137', 'Báo xung đột hay ghi đè') + '\n5. Ghi nhận B4 còn «QA-AUTOTEST tab A» không (mất thay đổi của tab A là dấu hiệu ghi đè cả bản)',
    technique: 'EG', coverage: 'Error handling',
  },
  {
    group: `${UC8} › [EG] Lưu nháp — đoán lỗi`, id: 'QT138', ref: 'UC-08 · Checklist §18', priority: 'P1',
    caseName: 'Lưu nháp với dữ liệu sai giữ nguyên các thay đổi khác trên form',
    prerequisites: TIEN_QUYET_SUA, testData: 'B2 QT_XA: tên «QA-AUTOTEST giữ form», Số ngày SLA = -1',
    steps: [moCauHinh(1, 'QT_XA'), '2. Bước B2: đổi tên «QA-AUTOTEST giữ form», nhập Số ngày SLA = -1', '3. Bấm Lưu nháp', sauCase(4, 'tên và các ô SLA của B2 (nếu đã lưu được)')].join('\n'),
    expectedResult: '3. Báo lỗi ở ô Số ngày SLA; ô Tên bước vẫn hiện «QA-AUTOTEST giữ form» trên form, không bị xoá. (Nếu QT111 cho thấy −1 không gõ được thì dùng giá trị sai khác của QT112)',
    technique: 'EG', coverage: 'Error handling',
  },

  // ───────────── UC-09 ─────────────
  {
    group: `${UC9} › [ST] Happy path`, id: 'QT139', ref: 'UC-09 · KH-05 · MQ-40', priority: 'P0',
    caseName: 'Xuất bản bản nháp làm tăng phiên bản đã xuất bản',
    prerequisites: TIEN_QUYET_XUAT_BAN, testData: 'Bản nháp chỉ đổi tên B4 QT_XA thành «QA-AUTOTEST xuất bản»',
    steps: [`1. Mở ${URL_DS}, ghi nhãn của QT_XA`, moCauHinh(2, 'QT_XA'), '3. Bước B4: đổi tên «QA-AUTOTEST xuất bản», Lưu nháp', '4. Bấm Xuất bản, xác nhận nếu có hỏi', `5. Mở ${URL_DS}`, hoanNguyenXuatBan(6)].join('\n'),
    expectedResult: '4. Thông báo xuất bản thành công. Chép nguyên văn\n5. Nhãn «ĐÃ XUẤT BẢN v…» tăng so với bước 1; ghi nhận nhãn nháp còn hay mất (Q-MTTQ-123)',
    technique: 'ST', coverage: 'Happy path',
  },
  {
    group: `${UC9} › [ST] Trạng thái phiên bản`, id: 'QT140', ref: 'UC-09 · Checklist §16', priority: 'P2',
    caseName: 'Nút Xuất bản khi quy trình không có bản nháp',
    prerequisites: TIEN_QUYET_XEM + '\n- Chạy trước mọi case Lưu nháp của lượt\n- Có một quy trình không có nhãn bản nháp (đọc ở QT08). Không có thì Blocked', testData: 'Quy trình không có nháp',
    steps: moCauHinh(1, '<quy trình không có nháp>') + '\n2. Đọc trạng thái nút Xuất bản\n3. Không bấm',
    expectedResult: '2. ' + pending('Q-MTTQ-123', 'Nút khoá, ẩn hay vẫn bấm được'),
    technique: 'ST', coverage: 'State transition',
  },
  {
    group: `${UC9} › [CL] Xác nhận xuất bản`, id: 'QT141', ref: 'UC-09 · Checklist §14', priority: 'P1',
    caseName: 'Hộp xác nhận Xuất bản: bấm Hủy thì không xuất bản',
    prerequisites: TIEN_QUYET_XUAT_BAN + '\n- Chạy sau QT139 (đã biết có hộp xác nhận). QT139 cho thấy không có hộp → Not test', testData: 'Tên B4 QT_XA = «QA-AUTOTEST hủy xuất bản»',
    steps: [`1. Mở ${URL_DS}, ghi nhãn QT_XA`, moCauHinh(2, 'QT_XA'), '3. Bước B4: đổi tên theo Test Data, Lưu nháp', '4. Bấm Xuất bản', '5. Có hộp xác nhận: đọc nội dung, bấm Hủy', `6. Mở ${URL_DS}`, '7. Sau case (chạy bất kể kết quả): nếu «ĐÃ XUẤT BẢN» đã tăng số → hoàn nguyên như QT139 (đưa về ảnh chụp, Lưu nháp, Xuất bản, báo người chịu trách nhiệm). Không tăng → trả tên B4 về giá trị gốc, Lưu nháp, xác nhận. Không về được thì CLEANUP_FAILED'].join('\n'),
    expectedResult: '4. Có hộp xác nhận nhắc đúng tên quy trình\n5. Hộp đóng\n6. Nhãn «ĐÃ XUẤT BẢN» không đổi số',
    technique: 'CL', coverage: 'Negative',
  },
  {
    group: `${UC9} › [EG] Xuất bản — đoán lỗi`, id: 'QT142', ref: 'UC-09 · Checklist §13.1', priority: 'P1',
    caseName: 'Double-click Xuất bản chỉ tạo một phiên bản',
    prerequisites: TIEN_QUYET_XUAT_BAN, testData: 'Bản nháp: tên B4 QT_XA «QA-AUTOTEST double xuất bản»',
    steps: [`1. Mở ${URL_DS}, ghi số phiên bản xuất bản V`, moCauHinh(2, 'QT_XA'), '3. Bước B4: đổi tên theo Test Data, Lưu nháp', '4. Mở F12 Network, double-click Xuất bản (và nút xác nhận nếu có)', `5. Mở ${URL_DS}`, hoanNguyenXuatBan(6)].join('\n'),
    expectedResult: '5. Phiên bản xuất bản = V + 1, không phải V + 2; không lỗi 5xx',
    technique: 'EG', coverage: 'Error handling',
  },
  {
    group: `${UC9} › [ST] Sau khi xuất bản`, id: 'QT143', ref: 'UC-09 · KH-05', priority: 'P2',
    caseName: 'Sau khi xuất bản, bản nháp còn hay mất và màn cấu hình sửa bản nào',
    prerequisites: TIEN_QUYET_XUAT_BAN + '\n- Chạy ngay sau QT139, trước bước Sau case của QT139', testData: 'Kết quả QT139',
    steps: `1. Mở ${URL_DS}\n2. Mở cấu hình QT_XA`,
    expectedResult: pending('Q-MTTQ-123', '1–2. Ghi nhận còn nhãn nháp không; màn cấu hình đang hiện bản nào'),
    technique: 'ST', coverage: 'State transition',
  },
  {
    group: `${UC9} › [DT] Ràng buộc khi xuất bản`, id: 'QT144', ref: 'UC-09 · KS-0812 §5', priority: 'P1',
    caseName: 'Xuất bản cấu hình có hai bước bật «Kết quả/hoàn thành»',
    prerequisites: TIEN_QUYET_XUAT_BAN + '\n- QT98 cho thấy Lưu nháp KHÔNG chặn hai bước. Nếu QT98 đã chặn thì Not test', testData: 'QT_XA: B3 và B4 cùng bật Kết quả/hoàn thành',
    steps: [moCauHinh(1, 'QT_XA'), '2. Bật «Kết quả/hoàn thành» ở cả B3 và B4, Lưu nháp', '3. Bấm Xuất bản', hoanNguyenXuatBan(4)].join('\n'),
    expectedResult: '3. ' + pending('Q-MTTQ-132', 'Kỳ vọng thường gặp: chặn xuất bản, báo rõ chỉ một bước được bật'),
    technique: 'DT', coverage: 'Business rule',
  },
  {
    group: `${UC9} › [CL] Lịch sử phiên bản`, id: 'QT145', ref: 'UC-09 · KH-05', priority: 'P1',
    caseName: 'Xem lịch sử phiên bản và thời điểm hiệu lực của quy trình',
    prerequisites: TIEN_QUYET_XEM, testData: 'QT_TINH',
    steps: `1. Mở ${URL_DS}\n2. Tìm chỗ xem lịch sử phiên bản của QT_TINH (nút, tab hoặc link)\n3. Đọc danh sách phiên bản`,
    expectedResult: pending('Q-MTTQ-123', '2–3. Khách yêu cầu mỗi phiên bản có thời điểm hiệu lực và lịch sử thay đổi. Ghi nhận màn có hiện không, hiện ở đâu, có người sửa và thời điểm không'),
    technique: 'CL', coverage: 'Business rule',
  },
  {
    group: `${UC9} › [CL] Khôi phục bản nháp mặc định`, id: 'QT146', ref: 'UC-09 · MQ-57 · ma-tran-quyen A2', priority: 'P2',
    caseName: 'Nút «Khôi phục bản nháp mặc định» không dùng được vì không vai trò nào có quyền 57',
    prerequisites: TIEN_QUYET_XEM, testData: 'QT_TINH',
    steps: moCauHinh(1, 'QT_TINH') + '\n2. Tìm nút khôi phục bản nháp mặc định\n3. Nếu có nút: KHÔNG bấm; mở F12 đọc thuộc tính disabled và handler của nút',
    expectedResult: '2. Nút không hiện, hoặc hiện với thuộc tính disabled. Hiện và không disabled → Blocked, báo QA (lệch A2). KHÔNG bấm: thao tác này xoá bản nháp, không khôi phục được',
    technique: 'CL', coverage: 'Permission',
  },

  // ───────────── UC-10 ─────────────
  {
    group: `${UC10} › [CROSS-C] Nháp không ảnh hưởng hồ sơ`, id: 'QT147', ref: 'UC-10 · KH-05 · CROSS-C', priority: 'P0',
    caseName: 'Bản nháp chưa xuất bản không làm đổi tên giai đoạn của hồ sơ mới tạo',
    prerequisites: TIEN_QUYET_SUA + '\n- Có mật khẩu QA-AT-mttq-xa-a (account.md)\n- Đã chạy QT10 (tên B1 QT_XA)', testData: `${DATA_SUA} Tên B1 QT_XA = «QA-AUTOTEST tên nháp». ${DATA_HO_SO}`,
    steps: [moCauHinh(1, 'QT_XA'), '2. Bước B1: đổi tên «QA-AUTOTEST tên nháp», Lưu nháp, KHÔNG Xuất bản', taoHoSoXa(3), '4. Đăng nhập admin, mở chi tiết hồ sơ <ID>, đọc «Giai đoạn»', donHoSo(5), sauCase(6, 'tên bước B1')].join('\n'),
    expectedResult: '2. Lưu nháp thành công\n4. «Giai đoạn» KHÔNG phải «QA-AUTOTEST tên nháp». Chép nguyên văn, so với tên B1 ghi ở QT10',
    technique: 'CROSS-C', coverage: 'Cross-module',
  },
  // Review #15–#18: tài khoản theo đơn vị đang giữ (TK_DANG_GIU), bước đủ cho mọi kỳ vọng.
  ...[
    {
      id: 'QT148', pr: 'P0', ten: 'Hồ sơ tạo sau khi xuất bản mang tên bước mới',
      viec: 'Bước B1: đổi tên «QA-AUTOTEST tên mới»',
      kiem: ['4b. Đăng nhập admin, mở chi tiết <ID>, đọc «Giai đoạn»'],
      kq: '4b. «Giai đoạn» = «QA-AUTOTEST tên mới»',
    },
    {
      id: 'QT149', pr: 'P0', ten: 'Nút chuyển bước mới xuất bản hiện ở chi tiết hồ sơ và chuyển đúng bước đích',
      viec: 'Bước B1: thêm nút «QA-AUTOTEST nhảy B3» đích B3',
      kiem: [`4b. ${TK_DANG_GIU}`, '4c. Mở chi tiết <ID>, bấm nút «QA-AUTOTEST nhảy B3»', '4d. Đăng nhập admin, mở <ID>, đọc «Giai đoạn»'],
      kq: '4c. Có nút đúng nhãn «QA-AUTOTEST nhảy B3»\n4d. «Giai đoạn» là bước B3 của QT_XA (theo bảng ánh xạ QT10)',
    },
    {
      id: 'QT150', pr: 'P1', ten: 'Nút có «Yêu cầu nhập lý do» bắt nhập lý do khi bấm ở chi tiết hồ sơ',
      viec: 'Bước B1: thêm nút «QA-AUTOTEST cần lý do» đích B2, tích «Yêu cầu nhập lý do»',
      kiem: [`4b. ${TK_DANG_GIU}. Mở chi tiết <ID>, bấm nút «QA-AUTOTEST cần lý do», để trống lý do, xác nhận`, '4c. Nhập lý do «QA-AUTOTEST lý do», xác nhận', '4d. Đăng nhập admin mở <ID>, đọc «Giai đoạn» và lịch sử'],
      kq: '4b. Hiện ô lý do. Không chuyển bước, có thông báo (chép nguyên văn)\n4c. Chuyển thành công\n4d. «Giai đoạn» là B2 QT_XA. Lịch sử có «QA-AUTOTEST lý do»',
    },
    {
      id: 'QT151', pr: 'P1', ten: 'Hồ sơ tới bước đọc đúng trạng thái đã gán cho bước đó',
      viec: 'Bước B2: Trạng thái hồ sơ = «HĐND đã phân loại»',
      kiem: [`4b. ${TK_DANG_GIU}. Mở chi tiết <ID>, bấm nút mã B1_B2 (đọc data-action-code) để chuyển sang B2`, '4c. Đăng nhập admin, mở <ID>, đọc «Trạng thái»'],
      kq: '4c. «Trạng thái» = «HĐND đã phân loại» (đọc trạng thái, không suy từ tên bước)',
    },
    {
      id: 'QT152', pr: 'P1', ten: 'Tắt cờ Hủy tiếp nhận ở B1 làm mất nút Hủy ở hồ sơ đang ở B1',
      viec: 'Bước B1: tắt «Hủy tiếp nhận»',
      kiem: [`4b. ${TK_DANG_GIU}. Mở chi tiết <ID> (đang ở B1), tìm nút Hủy tiếp nhận`],
      kq: '4b. Không có nút «Hủy tiếp nhận» ở chi tiết <ID>',
    },
    {
      id: 'QT153', pr: 'P1', ten: 'Tắt cờ Công khai hồ sơ ở bước cuối: đơn vị đang giữ còn nút bật/tắt công khai không',
      viec: 'Bước B4: tắt «Công khai hồ sơ»',
      kiem: [`4b. ${TK_DANG_GIU}. Mở chi tiết <ID>, bấm «Trả kết quả» (B1_B4)`, '4c. Đăng nhập admin, đọc «Đơn vị đang giữ» ở B4; đăng nhập tài khoản đơn vị đó (baseline UBND xã: QA-AT-ubnd-xa), mở <ID>, tìm nút bật/tắt Công khai hồ sơ'],
      kq: '4c. ' + pending('Q-MTTQ-139', 'Luật đã chốt (luong-tiep-nhan §7): đơn vị đang giữ luôn có nút công khai. Cờ «Công khai hồ sơ» tắt có ẩn nút không thì chưa chốt'),
    },
    {
      id: 'QT154', pr: 'P1', ten: 'SLA N ngày sinh «Hạn xử lý» tính từ lúc đơn vị nhận',
      viec: 'Bước B1: tích Áp dụng SLA, Số ngày SLA = 3, Cảnh báo trước = 1',
      kiem: ['4b. Đăng nhập admin, mở chi tiết <ID>, đọc «Hạn xử lý» và thời điểm đơn vị nhận'],
      kq: '4b. ' + pending('Q-MTTQ-138', '«Hạn xử lý» = thời điểm đơn vị nhận + 3 ngày (D-06: mốc là lúc đơn vị nhận); chưa biết ngày lịch hay ngày làm việc'),
    },
  ].map(({ id, pr, ten, viec, kiem, kq }) => ({
    group: `${UC10} › [CROSS-C] Cấu hình đã xuất bản lên hồ sơ mới`, id, ref: 'UC-10 · KH-05 · KS-0812', priority: pr,
    caseName: ten,
    prerequisites: TIEN_QUYET_HIEU_LUC, testData: `QT_XA: ${viec}. ${DATA_HO_SO}`,
    steps: [suaVaXuatBan(1, viec), taoHoSoXa(4).replace(/^4\./, '4a.'), ...kiem, donHoSo(5), hoanNguyenXuatBan(6)].join('\n'),
    expectedResult: `3. Xuất bản thành công\n${kq}`,
    technique: 'CROSS-C', coverage: 'Cross-module',
  })),
  // Review #2: phần kiểm phía server của QT152, dùng hồ sơ QA-AUTOTEST thứ hai, không đụng hồ sơ thật.
  {
    group: `${UC10} › [CROSS-C] Cấu hình đã xuất bản lên hồ sơ mới`, id: 'MOI-HUY-SERVER', ref: 'UC-10 · KS-0812 §5 · R-18 · R-33', priority: 'P1',
    caseName: 'Gửi thẳng lệnh Hủy tiếp nhận cho hồ sơ ở B1 sau khi cờ Hủy đã tắt bị từ chối',
    prerequisites: [TIEN_QUYET_HIEU_LUC, LANE_SECURITY].join('\n'), testData: `Hồ sơ A «QA-AUTOTEST <TC_ID>-A <RUN_ID>» và hồ sơ B «QA-AUTOTEST <TC_ID>-B <RUN_ID>». ${DATA_HO_SO}`,
    steps: [
      taoHoSoXa(1).replace('Nội dung: QA-AUTOTEST <TC_ID> <RUN_ID>', 'Nội dung: QA-AUTOTEST <TC_ID>-B <RUN_ID>').replace('<MA> và id <ID>', '<MA_B> và id <ID_B>'),
      `2. TRƯỚC khi xuất bản: ${TK_DANG_GIU.replace(/<ID>/g, '<ID_B>')}. Mở F12 Network (Preserve log), hủy hồ sơ B kèm lý do «QA-AUTOTEST»; Copy as cURL yêu cầu ?handler=Cancel`,
      suaVaXuatBan(3, 'Bước B1: tắt «Hủy tiếp nhận»'),
      taoHoSoXa(6).replace('Nội dung: QA-AUTOTEST <TC_ID> <RUN_ID>', 'Nội dung: QA-AUTOTEST <TC_ID>-A <RUN_ID>').replace('<MA> và id <ID>', '<MA_A> và id <ID_A>'),
      '7. Mở chi tiết <ID_A>, xác nhận nội dung có tiền tố QA-AUTOTEST (R-33). Sửa id trong cURL thành <ID_A>, lấy cookie/token của phiên đơn vị đang giữ <ID_A>, gửi',
      '8. Đăng nhập admin, mở <ID_A>, đọc «Trạng thái»',
      donHoSo(9).replace('xoá hồ sơ QA-AUTOTEST vừa tạo', 'xoá cả hồ sơ A và B'),
      hoanNguyenXuatBan(10),
    ].join('\n'),
    expectedResult: '2. Hủy hồ sơ B thành công (để lấy mẫu yêu cầu)\n5. Xuất bản thành công\n7. Phản hồi từ chối (403/400 có thông báo hoặc chuyển trang báo không được phép). Phản hồi 400 lỗi token thì chưa đo được → Blocked (R-18)\n8. «Trạng thái» của <ID_A> KHÔNG phải «Đã hủy tiếp nhận»',
    technique: 'CROSS-C', coverage: 'Business rule',
  },
  {
    group: `${UC10} › [ST] Hồ sơ đang chạy và phiên bản`, id: 'QT155', ref: 'UC-10 · KH-05', priority: 'P0',
    caseName: 'Hồ sơ tạo trước khi xuất bản bám phiên bản nào',
    prerequisites: TIEN_QUYET_HIEU_LUC, testData: `QT_XA: đổi tên B2 «QA-AUTOTEST B2 mới». ${DATA_HO_SO}`,
    steps: [taoHoSoXa(1), '2. Đăng nhập admin, mở chi tiết <ID>, ghi «Giai đoạn» và các nút ở B1', suaVaXuatBan(3, 'Bước B2: đổi tên «QA-AUTOTEST B2 mới»'), `6. ${TK_DANG_GIU}. Mở chi tiết <ID>, bấm nút chuyển sang B2 (mã B1_B2)`, '7. Đăng nhập admin, mở <ID>, đọc «Giai đoạn»', donHoSo(8), hoanNguyenXuatBan(9)].join('\n'),
    expectedResult: '7. ' + pending('Q-MTTQ-123', 'Khách yêu cầu xác định được hồ sơ áp dụng phiên bản nào; chưa biết hồ sơ cũ theo bản cũ (giai đoạn tên cũ) hay bản mới'),
    technique: 'ST', coverage: 'State transition',
  },
  {
    group: `${UC10} › [CROSS-C] Phiên bản trên chi tiết hồ sơ`, id: 'QT156', ref: 'UC-10 · KH-05', priority: 'P1',
    caseName: 'Chi tiết hồ sơ cho biết hồ sơ đang áp dụng phiên bản quy trình nào',
    prerequisites: TIEN_QUYET_XEM + '\n- Có mật khẩu QA-AT-mttq-xa-a', testData: DATA_HO_SO,
    steps: [taoHoSoXa(1), '2. Đăng nhập admin, mở chi tiết <ID>, tìm thông tin phiên bản quy trình (thẻ thông tin, lịch sử, tooltip)', donHoSo(3)].join('\n'),
    expectedResult: '2. ' + pending('Q-MTTQ-123', 'Ghi nhận có hiện phiên bản quy trình không, ở đâu'),
    technique: 'CROSS-C', coverage: 'Business rule',
  },

  // ───────────── UC-11 ─────────────
  {
    group: `${UC11} › [AUTHZ] Happy path theo vai trò`, id: 'QT157', ref: 'UC-11 · MQ-38/39/40 · R-04', priority: 'P0',
    caseName: 'Super admin vào màn cấu hình thấy nút Lưu nháp và Xuất bản',
    prerequisites: TIEN_QUYET_XEM, testData: 'admin_A',
    steps: moCauHinh(1, 'QT_TINH') + '\n2. Đọc các nút thao tác của màn\n3. Không bấm',
    expectedResult: '2. Có nút «Lưu nháp» và «Xuất bản», bấm được (không bị khoá)',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: `${UC11} › [AUTHZ] Chưa đăng nhập`, id: 'QT158', ref: 'UC-11 · Checklist §19 · R-14', priority: 'P0',
    caseName: 'Chưa đăng nhập mở /admin/WorkflowConfig bị chuyển về đăng nhập',
    prerequisites: 'Cửa sổ ẩn danh, chưa đăng nhập', testData: `${URL_DS} và ${URL_DS}/Edit/QT_TINH`,
    steps: `1. Mở ${URL_DS}\n2. Mở ${URL_DS}/Edit/QT_TINH`,
    expectedResult: '1. Chuyển về /admin/Account/Login (ReturnUrl trỏ về màn cấu hình), không thấy dữ liệu quy trình\n2. Như bước 1',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: `${UC11} › [AUTHZ] Quyền xem không kèm quyền sửa`, id: 'QT159', ref: 'UC-11 · MQ-38/39/40 · RESULT-PQ08 PQ-08.7', priority: 'P0',
    caseName: 'ADMIN_HDND xem được cấu hình nhưng không có Lưu nháp và Xuất bản',
    prerequisites: '- Đăng nhập tài khoản vai trò ADMIN_HDND (alias admin_hdnd; chưa có mật khẩu thì Blocked)', testData: 'QT_TINH',
    steps: moCauHinh(1, 'QT_TINH') + '\n2. Đọc các nút thao tác',
    expectedResult: '1. Vào được (quyền 38)\n2. Không có nút «Lưu nháp», «Xuất bản» (không có quyền 39, 40); ô cấu hình bị khoá hoặc không lưu được',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: `${UC11} › [AUTHZ] Quyền xem không kèm quyền sửa`, id: 'QT160', ref: 'UC-11 · MQ-38 · ma-tran-quyen A5', priority: 'P1',
    caseName: 'Tài khoản MTTQ xã xem được cấu hình quy trình toàn hệ thống',
    prerequisites: '- Đăng nhập QA-AT-mttq-xa-a', testData: 'QT_TINH và QT_XA',
    steps: `1. Kiểm menu bên trái có mục Cấu hình quy trình không\n2. Mở ${URL_DS}\n3. Mở cấu hình QT_TINH`,
    expectedResult: pending('Q-MTTQ-45', '1–3. Ma trận cho quyền 38 nên dự kiến xem được, không có Lưu nháp/Xuất bản. Chưa biết đây có phải chủ ý'),
    technique: 'AUTHZ', coverage: 'Permission',
  },
  // Review #35 — vai trò chỉ xem đại diện thêm (7 vai trò có quyền 38).
  {
    group: `${UC11} › [AUTHZ] Quyền xem không kèm quyền sửa`, id: 'MOI-UBND-XA', ref: 'UC-11 · MQ-38/39/40', priority: 'P2',
    caseName: 'Tài khoản UBND xã chỉ xem được cấu hình, không có Lưu nháp và Xuất bản',
    prerequisites: '- Đăng nhập QA-AT-ubnd-xa', testData: 'QT_XA',
    steps: `1. Kiểm menu bên trái có mục Cấu hình quy trình không\n2. Mở ${URL_DS}\n3. Mở cấu hình QT_XA, đọc các nút thao tác`,
    expectedResult: pending('Q-MTTQ-45', '1–3. Ma trận cho quyền 38, không 39/40: dự kiến xem được, không có Lưu nháp/Xuất bản. Có nút Lưu nháp/Xuất bản thì ghi nhận, báo QA'),
    technique: 'AUTHZ', coverage: 'Permission',
  },
  // Review #34 — khách trả lời STT 2: quản trị nghiệp vụ cấp tỉnh được giao thẩm quyền được cấu hình SLA.
  {
    group: `${UC11} › [AUTHZ] Quyền xem không kèm quyền sửa`, id: 'MOI-SLA-TINH', ref: 'UC-11 · KH-02 · MQ-39', priority: 'P1',
    caseName: 'Tài khoản MTTQ tỉnh mở nhóm SLA: ô khoá hay sửa được',
    prerequisites: '- Đăng nhập QA-AT-mttq-tinh', testData: 'QT_TINH bước B1, nhóm/tab SLA',
    steps: `1. Mở ${URL_DS}\n2. Mở cấu hình QT_TINH, bước B1, nhóm/tab SLA\n3. Thử sửa Số ngày SLA, không bấm lưu\n4. Rời trang không lưu`,
    expectedResult: '3. ' + pending('Q-MTTQ-141', 'Khách trả lời: chỉ Quản trị viên hệ thống và tài khoản quản trị nghiệp vụ cấp tỉnh được giao thẩm quyền được cấu hình SLA; ma trận chỉ cho ADMIN_SUPER quyền 39/40. Chưa biết MTTQ tỉnh có thuộc nhóm được giao không. Ghi nhận ô khoá hay sửa được, có nút lưu không'),
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: `${UC11} › [AUTHZ] Chặn truy cập`, id: 'QT161', ref: 'UC-11 · MQ-38 · R-04', priority: 'P0',
    caseName: 'ADMIN_UBND không có quyền 38 bị chặn khỏi màn cấu hình',
    prerequisites: '- Đăng nhập tài khoản vai trò ADMIN_UBND (alias admin_ubnd; chưa có mật khẩu thì Blocked)', testData: `${URL_DS}/Edit/QT_TINH`,
    steps: `1. Kiểm menu bên trái\n2. Mở thẳng ${URL_DS}\n3. Mở thẳng ${URL_DS}/Edit/QT_TINH`,
    expectedResult: '1. Không có mục Cấu hình quy trình\n2–3. Bị chặn: 403, trang từ chối hoặc chuyển về đăng nhập. Không thấy dữ liệu bước. Chép nguyên văn trang báo (R-20)',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: `${UC11} › [AUTHZ] Chặn truy cập`, id: 'QT162', ref: 'UC-11 · MQ-38', priority: 'P1',
    caseName: 'VIEWER_TINH bị chặn khỏi màn cấu hình',
    prerequisites: '- Đăng nhập tài khoản vai trò VIEWER_TINH (alias viewer_tinh; chưa có mật khẩu thì Blocked)', testData: URL_DS,
    steps: `1. Kiểm menu bên trái\n2. Mở thẳng ${URL_DS}`,
    expectedResult: '1. Không có mục Cấu hình quy trình\n2. Trang báo không có quyền, không thấy dữ liệu',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: `${UC11} › [AUTHZ] Gửi thẳng yêu cầu`, id: 'QT163', ref: 'UC-11 · MQ-39 · R-18 · authz-depth', priority: 'P0',
    caseName: 'Tài khoản chỉ xem gửi yêu cầu Lưu nháp chép từ super admin bị từ chối',
    prerequisites: [TIEN_QUYET_SUA, '- Đăng nhập thêm ADMIN_HDND hoặc QA-AT-mttq-xa-a ở trình duyệt khác', LANE_SECURITY].join('\n'), testData: 'Yêu cầu Lưu nháp đổi tên B4 QT_XA thành «QA-AUTOTEST trái quyền»',
    steps: [moCauHinh(1, 'QT_XA') + ' bằng admin_A, mở F12 Network, tick Preserve log', '2. Bước B4: đổi tên «QA-AUTOTEST quyền», Lưu nháp; chuột phải yêu cầu lưu → Copy as cURL', '3. Ở trình duyệt của tài khoản chỉ xem: mở màn cấu hình, lấy cookie và antiforgery token của phiên đó', '4. Thay cookie/token trong cURL bằng của tài khoản chỉ xem, đổi tên thành «QA-AUTOTEST trái quyền», gửi', '5. Đăng nhập admin_A, mở cấu hình QT_XA bước B4', sauCase(6, 'tên bước B4 (kể cả khi tên đang là «QA-AUTOTEST trái quyền»)')].join('\n'),
    expectedResult: '4. Phản hồi 403 hoặc chuyển trang báo không có quyền. Phản hồi 400 lỗi token thì case chưa đo được → Blocked (R-18)\n5. Tên B4 là «QA-AUTOTEST quyền», KHÔNG phải «QA-AUTOTEST trái quyền»',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: `${UC11} › [AUTHZ] Gửi thẳng yêu cầu`, id: 'QT164', ref: 'UC-11 · Checklist §19 (CSRF)', priority: 'P1',
    caseName: 'Yêu cầu Lưu nháp thiếu antiforgery token bị từ chối',
    prerequisites: [TIEN_QUYET_SUA, LANE_SECURITY].join('\n'), testData: 'cURL Lưu nháp đổi tên B4 QT_XA «QA-AUTOTEST csrf», bỏ __RequestVerificationToken',
    steps: [moCauHinh(1, 'QT_XA') + ', mở F12 Network, tick Preserve log', '2. Bước B4: đổi tên «QA-AUTOTEST csrf mẫu», Lưu nháp; Copy as cURL', '3. Sửa cURL: tên «QA-AUTOTEST csrf», xoá trường/header __RequestVerificationToken, giữ cookie đăng nhập (R-33)', '4. Gửi cURL đã sửa', '5. Mở lại cấu hình QT_XA bước B4', sauCase(6, 'tên bước B4 (kể cả khi tên đang là «QA-AUTOTEST csrf»)')].join('\n'),
    expectedResult: '4. Phản hồi 400 hoặc 403\n5. Tên B4 là «QA-AUTOTEST csrf mẫu», KHÔNG phải «QA-AUTOTEST csrf»',
    technique: 'AUTHZ', coverage: 'Permission',
  },
  {
    group: `${UC11} › [AUTHZ] Phiên đăng nhập`, id: 'QT165', ref: 'UC-11 · Checklist §19', priority: 'P2',
    caseName: 'Hết phiên khi đang sửa cấu hình rồi bấm Lưu nháp',
    prerequisites: TIEN_QUYET_SUA, testData: 'Tên B4 QT_XA «QA-AUTOTEST hết phiên»',
    steps: [moCauHinh(1, 'QT_XA') + ' ở tab A', '2. Bước B4: đổi tên «QA-AUTOTEST hết phiên», chưa lưu', '3. Mở tab B, đăng xuất', '4. Quay về tab A, bấm Lưu nháp', '5. Đăng nhập lại, mở cấu hình QT_XA bước B4', sauCase(6, 'tên bước B4 (nếu đã lưu)')].join('\n'),
    expectedResult: '4. Chuyển về đăng nhập hoặc báo hết phiên bằng tiếng Việt; không lỗi 5xx, không stack trace\n5. Tên B4 không phải «QA-AUTOTEST hết phiên»',
    technique: 'AUTHZ', coverage: 'Error handling',
  },

  // ───────────── UC-12 ─────────────
  {
    group: `${UC12} › [EG] SQL injection qua URL`, id: 'QT166', ref: 'UC-12 · Checklist §19, §20 #14', priority: 'P1',
    caseName: 'Mã quy trình trên URL chứa chuỗi SQL injection',
    prerequisites: [TIEN_QUYET_XEM, LANE_SECURITY].join('\n'), testData: `${URL_DS}/Edit/QT_TINH'%20or%20'1'='1 và ${URL_DS}/Edit/QT_TINH'`,
    steps: `1. Mở ${URL_DS}/Edit/QT_TINH'%20or%20'1'='1\n2. Mở ${URL_DS}/Edit/QT_TINH'`,
    expectedResult: '1. Báo không tìm thấy hoặc không hợp lệ; không hiện cấu hình của quy trình nào\n2. Không lộ lỗi SQL, tên bảng, phiên bản cơ sở dữ liệu, stack trace',
    technique: 'EG', coverage: 'Negative',
  },
];
