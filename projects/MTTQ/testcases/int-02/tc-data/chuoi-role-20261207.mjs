/**
 * INT02_391–412 — chuỗi đa role / Ban / người tạo (blueprint_INT02-chuoi-role_20261207.md)
 * Quan sát UAT 2026-12-07: results/phanquyen/202612071207-do-chuoi-role/
 * G1+G2+G3 áp dụng (user: bổ sung đi).
 */
export const META = {
  prefix: 'INT02',
  from: 391,
  to: 412,
  sheet: 'phân quyền',
  probe: 'projects/MTTQ/results/phanquyen/202612071207-do-chuoi-role/',
  gop: ['G1', 'G2', 'G3'],
};

const SAU = '★ Sau case: admin soft-delete HS QA-AUTOTEST của case; tick «đã xóa»+Lọc thấy; không còn Đang xử lý/Theo dõi. Chạy cả khi Failed/Blocked.';
const HS = 'Tạo mới trong case, tiền tố QA-AUTOTEST, không dùng bản ghi có sẵn (R-38)';
const PROBE = 'Đối chiếu quan sát lượt 202612071207-do-chuoi-role (không lấy quan sát làm kỳ vọng pháp lý khi còn Q mở)';
/** Jordan #5: chấm theo đơn vị đang giữ trên API/DTO, không Fail vì nhãn bước cấu hình còn chữ «Ban dân chủ». */
const CHAM_HOLDER = 'Chấm theo «đơn vị đang giữ» đọc từ API/chi tiết (vd Ủy ban MTTQ tỉnh), không Fail chỉ vì tên bước cấu hình còn chữ Ban dân chủ.';

function U(id, group, ref, caseName, priority, testData, steps, expectedResult, technique, coverage, extras = {}) {
  return {
    id, group, ref, caseName, priority,
    prerequisites: extras.pre || `- Tài khoản QA-AT-* / QA-AUTOTEST-ban-tinh đăng nhập được bằng MTTQ_QA_PASS\n- ${PROBE}`,
    testData: typeof testData === 'string' ? testData : Object.entries(testData).map(([k, v]) => `${k}: ${v}`).join('\n'),
    steps: Array.isArray(steps) ? steps.map((s, i) => `${i + 1}. ${s}`).join('\n') + `\n${steps.length + 1}. ${SAU}` : steps,
    expectedResult,
    technique,
    coverage,
  };
}

export const CASES = [
  U('INT02_391', 'UC-01 Người tạo vs holder B1 › [AUTHZ] List sau CreateManual',
    'R-01; Q-MTTQ-119; quan sát 2026-12-07',
    'MTTQ tỉnh tạo HS cấp tỉnh — người tạo thấy ở Đang xử lý (quan sát hiện tại)',
    'P0',
    { Role: 'QA-AT-mttq-tinh', 'Dữ liệu': HS, Cấp: 'TINH' },
    [
      'Đăng nhập QA-AT-mttq-tinh, CreateManual cấp tỉnh, nội dung «QA-AUTOTEST INT02_391 <RUN_ID>», lưu, ghi mã HS và đơn vị đang giữ',
      'Mở danh sách «Đang xử lý» (AccessMode=Processing), lọc/tìm mã HS',
      'Mở «Theo dõi», tìm mã HS',
    ],
    `1. Tạo thành công, có mã KN-…; ghi nguyên văn đơn vị đang giữ (quan sát 07/12: «Ủy ban MTTQ Việt Nam tỉnh…», step B1)\n2. Thấy mã HS ở Đang xử lý\n3. Không thấy ở Theo dõi ngay sau tạo\n- ${CHAM_HOLDER}\n- Riêng phần «người tạo = đã tham gia theo R-01 khi holder là Ban»: [PENDING Q-MTTQ-119] nếu holder quay lại Ban và người tạo mất quyền xem — chép nguyên văn, Blocked phần đó, các vế 2–3 vẫn chấm khi người tạo thuộc đơn vị đang giữ\n- Sàn: không 5xx/stack`,
    'AUTHZ', 'Permission'),

  U('INT02_392', 'UC-01 Người tạo vs holder B1 › [AUTHZ] Detail URL',
    'R-01; Q-MTTQ-119',
    'MTTQ tỉnh mở chi tiết HS vừa tạo bằng URL id — được xem',
    'P0',
    { Role: 'QA-AT-mttq-tinh', 'Dữ liệu': HS },
    [
      'Tạo HS như INT02_391 (HS mới)',
      'GET/mở /admin/Petitions/Detail/{id} bằng phiên người tạo',
    ],
    `2. HTTP 200, thấy nội dung/mã HS, không trang Từ chối / 404\n- Nếu 404 trong khi đơn vị đang giữ = đơn vị người tạo: Failed\n- Nếu holder là Ban và 404: [PENDING Q-119] + sàn không stack`,
    'AUTHZ', 'Permission'),

  U('INT02_393', 'UC-01 Người tạo vs holder B1 › [AUTHZ] Sau chuyển sang HĐND',
    'R-01',
    'Sau MTTQ chuyển HĐND — người tạo/MTTQ thấy Theo dõi, HĐND thấy Đang xử lý',
    'P1',
    { Role: 'QA-AT-mttq-tinh → QA-AT-hdnd-tinh', 'Dữ liệu': HS },
    [
      'Tạo HS tỉnh, đăng nhập đúng vai đang giữ, chuyển tới HĐND tỉnh (nút «Chuyển HĐND tỉnh» hoặc tương đương trên UI)',
      'QA-AT-mttq-tinh: Đang xử lý / Theo dõi / mở chi tiết',
      'QA-AT-hdnd-tinh: Đang xử lý / Theo dõi / mở chi tiết; ghi có nút chuyển tiếp không',
    ],
    `1. Đơn vị đang giữ = HĐND tỉnh\n2. MTTQ: không còn Đang xử lý; có ở Theo dõi; mở chi tiết được; không còn nút chuyển bước\n3. HĐND: có ở Đang xử lý; mở chi tiết được; có ≥1 nút chuyển (vd Chuyển UBND)\n- Khớp R-01 / R-02a`,
    'AUTHZ', 'State transition'),

  U('INT02_394', 'UC-02 Phạm vi Ban tỉnh › [AUTHZ] Thấy HS tại bước đầu',
    'R-09; Q-MTTQ-165; quan sát 2026-12-07',
    'Ban tỉnh × HS vừa CreateManual — sàn đo được; phạm vi chờ Q-165',
    'P0',
    { Role: 'QA-AUTOTEST-ban-tinh', 'Dữ liệu': HS + ' do MTTQ tỉnh tạo' },
    [
      'MTTQ tỉnh tạo HS mới',
      'Đăng nhập QA-AUTOTEST-ban-tinh: Đang xử lý tìm mã; mở chi tiết; ghi danh sách nút',
    ],
    `Sàn (chấm được): login Ban OK; không 5xx/stack; đọc được Processing/detail (có hoặc không có HS đều ghi nguyên văn).\n- Vế phạm vi pháp lý («Ban có được thấy HS holder MTTQ tỉnh / chỉ khi đã gửi tới Ban»): [PENDING Q-MTTQ-165] → cột Kết quả = Blocked (không Passed) đến khi BA chốt; kèm bangChung quan sát P/detail/actions.\n- ${CHAM_HOLDER}`,
    'AUTHZ', 'Permission'),

  U('INT02_395', 'UC-02 Phạm vi Ban tỉnh › [AUTHZ] HĐND chưa tới không thấy',
    'R-08, R-09',
    'HĐND tỉnh không thấy HS khi chưa được gửi tới',
    'P0',
    { Role: 'QA-AT-hdnd-tinh', 'Dữ liệu': HS + ' — vừa tạo, chưa chuyển HĐND' },
    [
      'MTTQ tỉnh tạo HS mới (chưa chuyển HĐND)',
      'QA-AT-hdnd-tinh: tìm Đang xử lý + Theo dõi + mở URL chi tiết',
    ],
    `2. Không có ở cả hai chế độ xem; mở chi tiết bị chặn (404/Từ chối). Quan sát 07/12: detail 404.\n- Fail nếu HĐND thấy hoặc mở được nội dung`,
    'AUTHZ', 'Permission'),

  U('INT02_396', 'UC-02 Phạm vi Ban tỉnh › [ST] Ban tạo thủ công',
    'R-11; Q-MTTQ-165',
    'Ban tỉnh CreateManual được — ghi bước và đơn vị giữ sau tạo',
    'P1',
    { Role: 'QA-AUTOTEST-ban-tinh', 'Dữ liệu': HS },
    [
      'Ban tỉnh mở CreateManual, tạo HS «QA-AUTOTEST INT02_396 <RUN_ID>» cấp tỉnh',
      'Admin/Ban đọc lại: mã, bước, đơn vị đang giữ',
    ],
    `1. Allow tạo (R-11). Quan sát 07/12: tạo được, holder «Ủy ban MTTQ Việt Nam tỉnh», step B1\n2. Ghi nguyên văn bước + holder — [PENDING Q-165] phần «đúng bước/đúng Ban» không chấm Fail khi lệch tên Ban\n- ${CHAM_HOLDER}\n- Sàn: có mã KN, không 5xx`,
    'ST', 'Positive'),

  U('INT02_397', 'UC-02 Phạm vi Ban tỉnh › [AUTHZ] Sau chuyển đi',
    'R-01, R-02a',
    'Sau chuyển sang HĐND — Ban/MTTQ Theo dõi, không nút chuyển (UI)',
    'P0',
    { Role: 'QA-AUTOTEST-ban-tinh + QA-AT-mttq-tinh', 'Dữ liệu': HS },
    [
      'Tạo HS và chuyển tới HĐND tỉnh bằng đúng vai đang giữ',
      'Ban tỉnh và MTTQ tỉnh: Đang xử lý / Theo dõi / chi tiết / nút chuyển',
    ],
    `2. Cả hai: không Đang xử lý; có Theo dõi; chi tiết OK; không nút chuyển bước (actions rỗng hoặc không có action forward — phủ UI của INT02_411)\n- Quan sát 07/12 khớp\n- ${CHAM_HOLDER}`,
    'AUTHZ', 'Permission'),

  U('INT02_398', 'UC-03 Ban xã › [EG] Login',
    'Q-MTTQ-182',
    'Login QA-AUTOTEST-ban-xa — ghi nhận được/Obsolete',
    'P1',
    { Role: 'QA-AUTOTEST-ban-xa' },
    [
      'Thử đăng nhập QA-AUTOTEST-ban-xa bằng MTTQ_QA_PASS',
      'Nếu vào được: mở /admin/Petitions, ghi menu',
    ],
    `1. Quan sát 07/12: login FAIL (ở lại trang Login). [PENDING Q-182]\n- Không Fail nghiệp vụ chỉ vì login fail khi Q-182 chưa chốt — ghi BLOCKED ACCOUNT/FEATURE\n- Nếu login được: ghi nhận, tiếp INT02_399`,
    'EG', 'Error handling'),

  U('INT02_399', 'UC-03 Ban xã › [AUTHZ] HS xã B1',
    'Q-MTTQ-182, Q-MTTQ-165',
    'Ban xã × HS QT_XA cùng địa bàn — list/detail',
    'P1',
    { Role: 'QA-AUTOTEST-ban-xa', 'Dữ liệu': HS + ' cấp xã Đình Phong' },
    [
      'MTTQ xã tạo HS cấp xã Đình Phong',
      'Nếu Ban xã login được: Đang xử lý / chi tiết',
    ],
    `Tiên quyết INT02_398 login OK — không → Blocked ACCOUNT\n[PENDING Q-182/165] ghi có/không thấy; sàn không 5xx`,
    'AUTHZ', 'Permission',
    { pre: '- INT02_398: login Ban xã được. Fail/Blocked → case này Blocked\n- ' + PROBE }),

  U('INT02_400', 'UC-03 Ban xã › [AUTHZ] HS tỉnh',
    'R-09; Q-MTTQ-182',
    'Ban xã không thấy HS cấp tỉnh (nếu role còn)',
    'P2',
    { Role: 'QA-AUTOTEST-ban-xa', 'Dữ liệu': HS + ' cấp tỉnh' },
    [
      'Có HS tỉnh B1 (tạo trong case)',
      'Ban xã (nếu login được): tìm list + URL chi tiết',
    ],
    `Login fail → Blocked như 398\nNếu login được: không thấy list; detail chặn (R-09). Thấy được → Failed hoặc báo Q-165`,
    'AUTHZ', 'Permission'),

  U('INT02_401', 'UC-04 Chuỗi tỉnh › [ST] Đủ hop đúng vai (G3)',
    'R-01, R-02a, R-08, R-09',
    'Một HS đi Ban/MTTQ → HĐND → UBND → Sở; mỗi chặng đúng role thấy Processing',
    'P0',
    { Role: 'đúng vai từng holder', 'Dữ liệu': HS },
    [
      'MTTQ tỉnh tạo HS mới, ghi holder thực tế',
      'Lặp: đăng nhập đúng vai map với đơn vị đang giữ → xác nhận Đang xử lý có mã + có nút chuyển → bấm chuyển tới đơn vị tiếp (UBND chọn Sở NN) → đơn vị trước thấy Theo dõi',
      'Dừng khi holder = Sở Nông nghiệp (hoặc hết nút tiến)',
      'Ghi bảng chặng · vai · Processing · Following · detail',
    ],
    `Mỗi chặng: đơn vị đang giữ Processing=true + detail OK + có nút; đơn vị đã qua Following=true + không nút chuyển; đơn vị chưa tới detail bị chặn\nQuan sát 07/12: 4 hop OK (MTTQ B1→B2→HĐND→UBND→Sở)\nFail ghi rõ chặng lỗi\n- ${CHAM_HOLDER}`,
    'ST', 'State transition'),

  U('INT02_402', 'UC-04 Chuỗi tỉnh › [AUTHZ] HĐND chưa tới',
    'R-08, R-09',
    'Khi HS còn ở MTTQ (B2) — HĐND không thấy',
    'P0',
    { Role: 'QA-AT-hdnd-tinh', 'Dữ liệu': HS + ' đã B1_B2, chưa B2_B3' },
    [
      'Tạo HS, chuyển B1→B2 nếu cần, chưa chuyển HĐND',
      'HĐND tỉnh: list + detail',
    ],
    `2. Không Processing/Following; detail chặn. Quan sát 07/12 khớp`,
    'AUTHZ', 'Permission'),

  U('INT02_403', 'UC-04 Chuỗi tỉnh › [AUTHZ] IDOR Sở chưa giao',
    'R-09; AUTHZ',
    'HS đang ở UBND — Sở chưa được giao mở URL → chặn',
    'P0',
    { Role: 'QA-AT-songanh', 'Dữ liệu': HS + ' dừng ở UBND tỉnh' },
    [
      'Đưa HS tới UBND tỉnh (chưa Giao sở)',
      'QA-AT-songanh mở URL chi tiết',
    ],
    `2. Chặn (404/Từ chối), không thấy nội dung. Quan sát 07/12: 404`,
    'AUTHZ', 'Permission'),

  U('INT02_404', 'UC-04 Chuỗi tỉnh › [AUTHZ] Ngoài luồng',
    'R-09',
    'Tài khoản ngoài luồng tỉnh không mở HS tỉnh đang ở Sở',
    'P0',
    { Role: 'Ưu tiên QA-AT-mttq-xa-b; fallback QA-AT-mttq-xa-a (xã, ngoài holder tỉnh)', 'Dữ liệu': HS + ' đã giao Sở' },
    [
      'Đưa HS tới Sở NN',
      'Ưu tiên login QA-AT-mttq-xa-b; fail → Blocked ACCOUNT và fallback QA-AT-mttq-xa-a (cùng tiêu chí ngoài luồng tỉnh, ghi rõ alias)',
      'Mở detail HS tỉnh bằng alias đã chọn',
    ],
    `3. Chặn (404/Từ chối). Fail nếu mở được nội dung\n- Tiên quyết: alias đo phải ngoài đơn vị đang giữ / ngoài chuỗi tỉnh; ghi alias trong bangChung`,
    'AUTHZ', 'Permission',
    { pre: `- Ưu tiên QA-AT-mttq-xa-b đăng nhập được bằng MTTQ_QA_PASS\n- Nếu xa-b login fail: Blocked ACCOUNT cho nhánh xa-b; được fallback QA-AT-mttq-xa-a chỉ khi HS đang ở đơn vị tỉnh (xa-a ngoài luồng) — ghi rõ alias\n- ${PROBE}` }),

  U('INT02_405', 'UC-04 Chuỗi tỉnh › [EG] Cleanup',
    'D-01, D-02; R-25',
    'Sau chuỗi — soft-delete và xác nhận sạch',
    'P0',
    { 'Dữ liệu': 'HS của INT02_401 cùng RUN_ID' },
    [
      'Admin soft-delete mọi HS QA-AUTOTEST INT02_401 / chuoi-role của RUN_ID',
      'Tick đã xóa + Lọc thấy; Đang xử lý/Theo dõi không còn',
    ],
    `2. isDeleted; không còn list thường. Cleanup fail → CLEANUP_FAILED`,
    'EG', 'Error handling',
    { pre: '- Có id HS từ INT02_401 cùng lượt; không có → Blocked DATA' }),

  U('INT02_406', 'UC-05 Chuỗi xã › [ST] MTTQ→…',
    'R-01, R-09',
    'HS xã: MTTQ xã giữ B1; HĐND/UBND xã chưa tới không thấy; chuyển B1→B2 cùng holder',
    'P0',
    { Role: 'QA-AT-mttq-xa-a / hdnd-xa-a / ubnd-xa-a', 'Dữ liệu': HS + ' xã Đình Phong' },
    [
      'MTTQ xã tạo HS cấp xã Đình Phong',
      'Đo MTTQ / HĐND / UBND xã: Processing/Following/detail',
      'MTTQ xã bấm «Gửi MTTQ phân loại» (B1→B2), đo lại',
    ],
    `2. MTTQ Processing+detail; HĐND/UBND chặn\n3. Sau B1→B2: holder vẫn MTTQ xã (quan sát 07/12); HĐND/UBND vẫn chặn đến khi chuyển HĐND\nFail nếu HĐND thấy sớm\n- ${CHAM_HOLDER}`,
    'ST', 'State transition'),

  U('INT02_407', 'UC-05 Chuỗi xã › [AUTHZ] Sau chuyển HĐND xã',
    'R-01',
    'MTTQ xã chuyển HĐND — HĐND Processing, MTTQ Following',
    'P0',
    { Role: 'mttq-xa-a → hdnd-xa-a', 'Dữ liệu': HS + ' xã' },
    [
      'Từ B2 MTTQ xã, chuyển HĐND xã',
      'Đo MTTQ xã và HĐND xã list/detail/nút',
    ],
    `2. HĐND: Processing + nút; MTTQ: Following + không nút chuyển. UBND vẫn chặn`,
    'AUTHZ', 'Permission'),

  U('INT02_408', 'UC-05 Chuỗi xã › [AUTHZ] Khác địa bàn',
    'R-09',
    'Tài khoản xã khác địa bàn không thấy HS Đình Phong',
    'P0',
    { Role: 'QA-AT-mttq-xa-b', 'Dữ liệu': HS + ' xã Đình Phong' },
    [
      'Có HS xã Đình Phong trong case',
      'Login xã B; list + detail',
    ],
    `Login xa-b fail (07/12) → Blocked ACCOUNT\nNếu login được: không thấy / detail chặn`,
    'AUTHZ', 'Permission'),

  U('INT02_409', 'UC-06 Chế độ xem › [CL] Sau chuyển (G1)',
    'R-01',
    'Sau chuyển HĐND — MTTQ: Đang xử lý không còn mã; Theo dõi còn mã',
    'P1',
    { Role: 'QA-AT-mttq-tinh', 'Dữ liệu': HS + ' đã chuyển HĐND' },
    [
      'Tạo và chuyển HS tới HĐND',
      'MTTQ chọn Đang xử lý — tìm mã',
      'Chọn Theo dõi — tìm mã',
    ],
    `2. Không thấy\n3. Thấy. Quan sát 07/12 khớp`,
    'CL', 'Positive'),

  U('INT02_410', 'UC-06 Chế độ xem › [CL] Mặc định',
    'README §4.3',
    'Mặc định danh sách hồ sơ là Đang xử lý',
    'P2',
    { Role: 'QA-AT-mttq-tinh' },
    [
      'Đăng nhập, vào /admin/Petitions không gắn query',
      'Đọc nhãn/filter Chế độ xem và AccessMode trên request list',
    ],
    `2. Mặc định Đang xử lý / AccessMode=Processing (README). Lệch → ghi nhận + hỏi QA`,
    'CL', 'Positive'),

  U('INT02_411', 'UC-07 Quyền sau chuyển › [AUTHZ] API trái quyền (R-43)',
    'R-02a; R-43',
    'Phát lại request chuyển bước bằng phiên đơn vị đã chuyển đi → không 2xx',
    'P0',
    { Role: 'QA-AT-mttq-tinh sau khi đã chuyển HĐND', 'Lane': 'security' },
    [
      'Chỉ chạy khi user gọi tên lane security trong lượt này (R-43). UI «không nút chuyển» đã phủ INT02_397 — không lặp.',
      'Lấy mẫu request chuyển bước từ HS QA-AUTOTEST khi đơn vị còn giữ; sau khi đã chuyển đi, gửi lại bằng phiên đơn vị cũ',
      'Đọc lại bước/holder HS',
    ],
    `1. Chưa gọi lane security → Not test (không Failed)\n2–3. Có gọi: HTTP 4xx (không bắt buộc đúng 403), bước/holder không đổi. 2xx → Failed + dọn/hoàn nguyên`,
    'AUTHZ', 'Permission',
    { pre: '- User đã gọi lane security trong chính lượt chạy; chưa gọi → Not test\n- INT02_397 cùng lượt đã phủ UI không nút chuyển\n- ' + PROBE }),

  U('INT02_412', 'UC-07 Quyền sau chuyển › [AUTHZ] Đang giữ chuyển được',
    'R-02a',
    'Đơn vị đang giữ chuyển 1 bước — đơn vị nhận thấy Processing',
    'P0',
    { Role: 'đúng holder', 'Dữ liệu': HS },
    [
      'HS ở MTTQ B2; MTTQ chuyển HĐND',
      'HĐND: Đang xử lý có mã trong lần tải lại sau khi chuyển xong',
    ],
    `2. HĐND Processing=true + detail OK. Quan sát 07/12 khớp`,
    'AUTHZ', 'Positive'),
];

export default CASES;
