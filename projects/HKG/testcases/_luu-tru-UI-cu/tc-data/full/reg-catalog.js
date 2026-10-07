'use strict';
/** Metadata 290 TC HKG_REG — blueprint full 20260828 + 4 D-17 UI probe (QA chốt 2026-08-28) */
module.exports = function regCatalog() {
  const M = [];
  const push = (o) => M.push(o);

  function deltaSm(sm, note) {
    return (
      '- Quan hệ: **mở rộng `HKG_' +
      sm +
      '`** — case này chỉ đo phần delta' +
      (note ? ' (' + note + ')' : '') +
      ', không chạy lại phần smoke đã PASS'
    );
  }

  const F01 = 'MOD-F01';
  const F01T = 'Cấu hình phiên họp';
  const phi = 'QA-AUTOTEST-REG-PHIEN';

  // ── F01 ST vòng đời (14) ──
  const stLife = [
    ['Nháp ──gửi duyệt──► Chờ duyệt ──duyệt──► Công bố', 'High', {}],
    ['Chờ duyệt ──từ chối(+lý do)──► Nháp ──sửa──► gửi lại', 'High', { actor: 'quan_ly + người tạo' }],
    ['Công bố ──bắt đầu──► Đang diễn ra ──kết thúc──► Đã kết thúc', 'High', { plat: 'Both', scheduler: true, meeting: true }],
    ['✗ Bắt đầu phiên từ Nháp / Chờ duyệt', 'Medium', { invalid: true }],
    ['✗ Sửa phiên khi trạng thái Đã kết thúc (D-09)', 'Medium', { invalid: true }],
    ['✗ Khôi phục khi Đã hủy (D-09)', 'Medium', { invalid: true }],
    ['Hủy phiên (người tạo) + quan sát thông báo', 'High', {}],
    ['Hủy phiên (QL lịch đơn vị)', 'High', { actor: 'quan_ly', needsRole: 'quan_ly (QL lịch đơn vị)' }],
    ['Sửa sau Công bố → phải duyệt lại', 'High', {}],
    ['Sao chép phiên → tiêu đề trống (UC) · nhập tiêu đề → Bản nháp', 'Medium', {}],
    ['✗ Gửi duyệt khi thiếu field bắt buộc', 'Medium', { invalid: true }],
    ['✗ Duyệt phiên khi user không có quyền QL lịch đơn vị', 'High', { invalid: true, actor: 'thanh_vien' }],
    ['Quan sát thông báo khi duyệt / từ chối / hủy phiên', 'Medium', { blocked: 'spec' }],
    ['Badge trạng thái phiên khớp D-08 trên list và chi tiết', 'Medium', { plat: 'Both' }],
  ];
  stLife.forEach(([name, pri, extra], i) =>
    push({ id: 1 + i, mod: F01, modTitle: F01T, tag: 'ST', branch: 'Vòng đời phiên', name, pri, plat: 'Web', phi, ...extra })
  );

  // F01 DT toggle công bố (4)
  const dtToggle = [
    ['off → chuẩn bị TL trước và sau công bố', 'High'],
    ['on → chuẩn bị TL chỉ sau công bố', 'High'],
    ['✗ Thêm TL trước công bố khi toggle on', 'High'],
    ['✗ Gửi duyệt TL trước công bố khi toggle on', 'High'],
  ];
  dtToggle.forEach(([name, pri], i) =>
    push({
      id: 15 + i,
      mod: F01,
      modTitle: F01T,
      tag: 'DT',
      branch: 'Toggle Công bố × tài liệu',
      name,
      pri,
      plat: 'Web',
      invalid: name.startsWith('✗'),
      needsRole: 'chuẩn bị tài liệu + duyệt TL (Q-HKG-01)',
    })
  );

  // F01 EP thành phần (10)
  const epTp = [
    ['Thêm cá nhân + đơn vị + nhóm người dùng vào phiên', 'High'],
    ['Thêm khách mời vào phiên', 'High', 'khách mời (Q-HKG-01)'],
    ['Gán chủ trì · thư ký · hỗ trợ · quản trị phiên', 'High'],
    ['Gán người duyệt/chuẩn bị TL theo chủ đề', 'High', 'duyệt TL + chuẩn bị TL'],
    ['Xóa thành phần trước khi Công bố', 'Medium'],
    ['✗ Xóa chủ trì duy nhất', 'Medium'],
    ['Phiên nhiều nội dung — thêm 2 nội dung + thứ tự', 'High'],
    ['Bắt đầu và kết thúc từng nội dung trong phiên', 'High', null, 'Both'],
    ['Gắn phiếu vào phiên (cấu hình, chưa khởi chạy)', 'High'],
    ['Cấu hình giấy mời (nội dung + phát hành)', 'Medium'],
  ];
  epTp.forEach(([name, pri, role, plat], i) =>
    push({
      id: 19 + i,
      mod: F01,
      modTitle: F01T,
      tag: 'EP',
      branch: 'Thành phần & cấu hình',
      name,
      pri,
      plat: plat || 'Web',
      invalid: name.startsWith('✗'),
      needsRole: role || undefined,
      meeting: name.includes('Bắt đầu và kết thúc từng nội dung'),
      scheduler: name.includes('Bắt đầu và kết thúc từng nội dung'),
    })
  );

  // F01 EP lên lịch (6)
  [
    ['Phiên qua ngày (bắt đầu hôm nay, kết thúc ngày mai)', 'Medium'],
    ['Đổi giờ sau Công bố — quan sát có cần duyệt lại', 'Medium', 'spec'],
    ['Múi giờ / hiển thị lịch đơn vị', 'Low'],
    ['✗ Trùng phòng cùng khung giờ (nếu hệ chặn)', 'Medium', 'spec'],
    ['Filter/tìm phiên trên grid cấu hình', 'Low'],
    ['Export/in giấy mời từ cấu hình (nếu có nút)', 'Low'],
  ].forEach(([name, pri, blocked], i) =>
    push({
      id: 29 + i,
      mod: F01,
      modTitle: F01T,
      tag: 'EP',
      branch: 'Lên lịch / thời gian',
      name,
      pri,
      plat: 'Web',
      blocked: blocked === 'spec' ? 'spec' : undefined,
      invalid: name.startsWith('✗'),
    })
  );

  // F01 EG mail (4)
  [
    ['Bật gửi mail mời — quan sát (Untest report)', 'Low', 'spec'],
    ['Bật SMS mời — quan sát', 'Low', 'spec'],
    ['✗ Template mail trống / thiếu placeholder', 'Medium'],
    ['✗ Gửi thử mail/SMS khi chưa Công bố', 'Medium'],
  ].forEach(([name, pri, blocked], i) =>
    push({
      id: 35 + i,
      mod: F01,
      modTitle: F01T,
      tag: 'EG',
      branch: 'Mail/SMS cấu hình',
      name,
      pri,
      plat: 'Web',
      blocked: blocked === 'spec' ? 'spec' : undefined,
      invalid: i < 2 ? false : name.startsWith('✗'),
      observe: i < 2,
      qCode: i < 2 ? 'Q-HKG-25' : undefined,
    })
  );

  // ── F02 Tài liệu (30) id 39-68 ──
  const F02 = 'MOD-F02';
  const F02T = 'Vòng đời tài liệu phiên họp';
  const stDoc = [
    ['Thành viên thêm TL → Chờ duyệt → Duyệt → hiện người dự', 'High'],
    ['Chủ trì/thư ký thêm TL → mặc định Đã duyệt', 'High', 'chu_tri'],
    ['Từ chối duyệt (+ lý do) → có thể xóa', 'High', 'duyệt TL'],
    ['Thu hồi (người gửi) → sửa → gửi lại', 'High'],
    ['✗ Xóa TL đang Chờ duyệt (phải thu hồi trước)', 'High'],
    ['✗ Sửa file TL đã Duyệt không qua thu hồi', 'High'],
    ['Duyệt viên duyệt đúng chủ đề được gán', 'High', 'duyệt TL'],
    ['✗ Duyệt viên B duyệt chủ đề không thuộc quyền', 'High'],
    ['Chuỗi gửi → thu hồi → gửi → duyệt', 'High'],
    ['Tab Tài liệu Phiên họp / Cá nhân trên mobile', 'Medium', null, 'Mobile'],
    ['Chọn TL từ thư viện dùng chung vào phiên', 'High'],
    ['✗ Upload file sai định dạng', 'Medium'],
  ];
  stDoc.forEach(([name, pri, role, plat], i) =>
    push({
      id: 39 + i,
      mod: F02,
      modTitle: F02T,
      tag: name.startsWith('✗') ? 'EG' : 'ST',
      branch: 'Chu trình tài liệu',
      groupTag: 'ST/EG',
      name,
      pri,
      plat: plat || 'Web',
      invalid: name.startsWith('✗'),
      needsRole: role || undefined,
      objectLabel: 'tài liệu',
      phi: 'QA-AUTOTEST-REG-F02-TL',
      fixture: i === 0 ? { name: 'REG-TL-01', from: 'HKG_REG_039', to: 'HKG_REG_047' } : undefined,
      extraPre: i === 8 ? deltaSm('SM_21', 'tab mobile TL') : i === 10 ? undefined : undefined,
    })
  );

  const dtDoc = [
    ['Người dự: chỉ TL phiên đã duyệt + TL của mình', 'High', 'thanh_vien'],
    ['Đại diện đơn vị: + TL mọi người trong đơn vị gửi lên', 'High', 'quan_ly'],
    ['Duyệt viên: thấy hàng chờ chủ đề mình', 'High', 'duyệt TL'],
    ['Quản trị/chủ trì/thư ký: thấy tất cả TL', 'High', 'chu_tri'],
    ['✗ Người dự không thấy TL Chờ duyệt của người khác', 'High'],
    ['✗ Khách mời không thấy TL nội bộ chưa duyệt', 'Medium', 'khách mời'],
    ['Hỗ trợ: xem được, không thêm/sửa TL cuộc họp', 'High', 'ho_tro'],
    ['Quản trị phiên: sửa TL mọi trạng thái', 'High'],
    ['Ghi chú cá nhân đồng bộ chú thích TL (nếu có)', 'Medium', 'Both'],
    ['Tải xuống / in TL đã duyệt', 'Medium', 'Both'],
    ['Version/history TL (nếu UI có)', 'Low', 'spec'],
    ['✗ Truy cập link TL phiên khác (IDOR)', 'High'],
  ];
  dtDoc.forEach(([name, pri, roleOrPlat, plat2], i) => {
    const plat = plat2 || (roleOrPlat === 'Both' ? 'Both' : 'Web');
    const role = ['Both', 'Web', 'Mobile'].includes(roleOrPlat) ? undefined : roleOrPlat;
    push({
      id: 51 + i,
      mod: F02,
      modTitle: F02T,
      tag: 'DT',
      branch: 'Ai thấy gì',
      name,
      pri,
      plat,
      invalid: name.startsWith('✗'),
      needsRole: role,
      blocked: name.includes('Version') ? 'spec' : undefined,
    });
  });

  [
    ['Tên file trùng trong cùng phiên', 'Medium', { invalid: false, observe: true }],
    ['✗ Gửi duyệt khi chưa chọn chủ đề duyệt', 'Medium'],
    ['✗ Từ chối duyệt bỏ trống lý do (nếu bắt buộc)', 'Medium'],
    ['Upload file 0 byte', 'Medium', { invalid: false, observe: true }],
    ['Upload PDF hỏng (shared fixture)', 'Medium', { invalid: false, observe: true }],
    ['✗ Upload vượt ngưỡng dung lượng (chờ Q-HKG-26)', 'Medium', 'spec'],
  ].forEach(([name, pri, blockedOrExtra, blocked2], i) => {
    const blocked = blocked2 === 'spec' || blockedOrExtra === 'spec' ? 'spec' : undefined;
    const extra = typeof blockedOrExtra === 'object' ? blockedOrExtra : {};
    push({
      id: 63 + i,
      mod: F02,
      modTitle: F02T,
      tag: 'EG',
      branch: 'Biên upload',
      name,
      pri,
      plat: 'Web',
      invalid: name.startsWith('✗'),
      blocked,
      objectLabel: 'tài liệu',
      ...extra,
    });
  });

  // ── F03 Màn chờ (26) id 69-94 ──
  const F03 = 'MOD-F03';
  const F03T = 'Màn hình chờ';
  const f03ep = [
    ['Xem chi tiết phiên (thời gian, địa điểm, TP)', 'High'],
    ['Xác nhận tham gia trên màn chờ', 'High'],
    ['Báo vắng trên màn chờ', 'Medium'],
    ['Xem giấy mời trên màn chờ', 'Medium'],
    ['Tài liệu cá nhân trên màn chờ', 'High'],
    ['Sơ đồ chỗ ngồi trên màn chờ (web)', 'Medium', 'spec'],
    ['Deep link thông báo [Mời] → màn chờ', 'High', 'q18'],
    ['Mobile màn chờ (D-07 ngoài APK — Not test nếu thiếu)', 'Medium', null, 'Mobile'],
  ];
  f03ep.forEach(([name, pri, blocked, plat], i) =>
    push({
      id: 69 + i,
      mod: F03,
      modTitle: F03T,
      tag: 'EP',
      branch: 'Thông tin & thao tác',
      name,
      pri,
      plat: plat || 'Web',
      blocked: blocked === 'spec' ? 'spec' : blocked === 'q18' ? 'q18' : undefined,
      readOnly: name.includes('Xem chi tiết'),
      cleanup: name.includes('Xem chi tiết') ? false : undefined,
      extraPre:
        i === 1 ? deltaSm('SM_40') : i === 2 ? deltaSm('SM_41') : i === 3 ? deltaSm('SM_93') : i === 6 ? deltaSm('SM_72') : undefined,
      qCode: i === 6 ? 'Q-HKG-20' : undefined,
    })
  );

  [
    ['Chưa xác nhận → Xác nhận → badge đổi', 'High'],
    ['Chưa xác nhận → Báo vắng', 'Medium'],
    ['✗ Báo vắng sau khi đã xác nhận (quan sát)', 'Medium', 'spec'],
    ['✗ Xác nhận sau khi đã báo vắng', 'Medium', 'spec'],
    ['Phiên đã hủy — màn chờ không thao tác', 'High'],
    ['Phiên đã kết thúc — chỉ xem', 'Medium'],
  ].forEach(([name, pri, blocked], i) =>
    push({
      id: 77 + i,
      mod: F03,
      modTitle: F03T,
      tag: 'ST',
      branch: 'Trạng thái tham dự',
      groupTag: 'ST/EG',
      name,
      pri,
      plat: 'Web',
      invalid: name.startsWith('✗'),
      blocked: blocked === 'spec' ? 'spec' : undefined,
      observe: blocked === 'spec' || name.includes('quan sát'),
      qCode: name.includes('Báo vắng sau') ? 'Q-HKG-29' : name.includes('Xác nhận sau') ? 'Q-HKG-29' : undefined,
    })
  );

  const f03uy = [
    ['Người tham dự tạo ủy quyền từ màn chờ', 'High'],
    ['Người nhận đồng ý → quyền như người dự', 'High'],
    ['Người nhận từ chối → phiên biến mất khỏi lịch họ', 'High'],
    ['Huỷ ủy quyền đã gửi', 'Medium'],
    ['✗ Biểu quyết khi ủy quyền chưa đồng ý', 'High'],
    ['✗ Khởi chạy phiếu khi chưa xác nhận/ủy quyền', 'High'],
    ['✗ Xem kết quả phiếu khi chưa xác nhận', 'High'],
    ['Menu ủy quyền global vs trong phiên (quan sát)', 'Medium', 'spec'],
  ];
  f03uy.forEach(([name, pri, blocked], i) =>
    push({
      id: 83 + i,
      mod: F03,
      modTitle: F03T,
      tag: name.includes('✗') ? 'EG' : 'EP',
      branch: 'Ủy quyền màn chờ',
      groupTag: 'EP/EG',
      name,
      pri,
      plat: 'Web',
      invalid: name.startsWith('✗'),
      blocked: blocked === 'spec' ? 'spec' : undefined,
      extraPre:
        i === 0 ? deltaSm('SM_59') : i === 4 ? deltaSm('SM_42') : i === 5 ? deltaSm('SM_28') : i === 6 ? deltaSm('SM_39') : undefined,
    })
  );

  [
    ['✗ Ủy quyền cho chính mình', 'Medium'],
    ['✗ Ủy quyền cho người ngoài phạm vi (nếu chặn)', 'Medium'],
    ['Phiên không được mời — không vào màn chờ', 'High'],
    ['Deadline xác nhận trước giờ họp (nếu có)', 'Low', 'spec'],
  ].forEach(([name, pri, blocked], i) =>
    push({
      id: 91 + i,
      mod: F03,
      modTitle: F03T,
      tag: 'EG',
      branch: 'Biên màn chờ',
      name,
      pri,
      plat: 'Web',
      invalid: i === 2 ? false : name.startsWith('✗'),
      blocked: blocked === 'spec' ? 'spec' : undefined,
      observe: i === 2 || i === 3,
      extraPre: i === 2 ? deltaSm('SM_07') : undefined,
      qCode: i === 3 ? 'Q-HKG-30' : undefined,
    })
  );

  // ── F04 Ủy quyền ma trận (16) id 95-110 ──
  const F04 = 'MOD-F04';
  const F04T = 'Ủy quyền ma trận';
  const combos = [
    'Combo 1: cá nhân → cá nhân đã mời',
    'Combo 2: cá nhân → cá nhân chưa mời',
    'Combo 3: cá nhân → đơn vị đã mời',
    'Combo 4: cá nhân → đơn vị chưa mời',
    'Combo 5: đơn vị → thành viên (QL lịch)',
    'Combo 6: hai đơn vị cùng mời — QL đơn vị A ủy quyền',
    'Combo 7: nhận nhiều ủy quyền — đồng ý một → hủy còn lại',
    'Combo 8: đa nguồn + từ chối một nhánh',
  ];
  combos.forEach((name, i) => {
    const rid = 95 + i;
    push({
      id: rid,
      mod: F04,
      modTitle: F04T,
      tag: 'DT',
      branch: '8 tổ hợp sheet Phân tích ủy quyền',
      name,
      pri: rid === 101 ? 'High' : i < 6 ? 'High' : 'Medium',
      plat: 'Web',
      needsRole: '≥2 user + 2 đơn vị (Q-HKG-01)',
      extraPre: rid === 101 ? undefined : undefined,
      depends: rid === 101 ? { id: 'HKG_SM_89', note: 'dựng 2 ủy quyền A→C và B→C trước bước đo delta lịch đơn vị' } : undefined,
    });
  });

  // removed duplicate pad usage above
  [
    ['QL lịch đơn vị ủy quyền thành viên trong đơn vị', 'High'],
    ['Thành viên đồng ý → đi họp thay đơn vị', 'High'],
    ['✗ Thành viên ngoài đơn vị (nếu chặn)', 'Medium'],
    ['Huỷ ủy quyền kiểu 2 + thông báo', 'Medium'],
  ].forEach(([name, pri], i) =>
    push({
      id: 103 + i,
      mod: F04,
      modTitle: F04T,
      tag: 'ST',
      branch: 'Kiểu 2 — QL lịch đơn vị',
      name,
      pri,
      plat: 'Web',
      invalid: name.startsWith('✗'),
      actor: 'quan_ly',
    })
  );

  [
    ['✗ Ủy quyền khi đã báo vắng', 'Medium'],
    ['✗ Ủy quyền vòng A→B→C (quan sát)', 'Medium', 'spec'],
    ['✗ Đồng ý ủy quyền sau khi phiên đã bắt đầu', 'Medium'],
    ['Lịch cá nhân người nhận hiển thị tên cả hai', 'Medium'],
  ].forEach(([name, pri, blocked], i) =>
    push({
      id: 107 + i,
      mod: F04,
      modTitle: F04T,
      tag: 'EG',
      branch: 'Biên ủy quyền',
      name,
      pri,
      plat: 'Web',
      invalid: i === 3 ? false : name.startsWith('✗'),
      blocked: blocked === 'spec' ? 'spec' : undefined,
      observe: blocked === 'spec',
      qCode: i === 1 ? 'Q-HKG-31' : undefined,
    })
  );

  // ── F05 Tham dự (28) id 111-138 ──
  const F05 = 'MOD-F05';
  const F05T = 'Tham gia phiên — điều hành & phát biểu';
  const f05st = [
    ['Bắt đầu phiên → bắt đầu nội dung 1 → kết thúc nội dung', 'High', 'Both'],
    ['Chuyển sang nội dung 2 trong cùng phiên', 'High', 'Both'],
    ['Kết thúc điểm danh (nếu tách bước trên UI)', 'Medium', 'Web', 'spec'],
    ['✗ Bắt đầu nội dung khi phiên chưa bắt đầu', 'Medium'],
    ['✗ Kết thúc phiên khi còn nội dung đang mở', 'Medium', 'Web', 'spec'],
    ['Thư ký điểm danh hộ', 'High'],
    ['Quản trị phiên điểm danh hộ', 'High'],
    ['Điểm danh tự động (toggle) — quan sát', 'Low', 'Web', 'd17'],
  ];
  f05st.forEach(([name, pri, plat, blocked], i) =>
    push({
      id: 111 + i,
      mod: F05,
      modTitle: F05T,
      tag: 'ST',
      branch: 'Điều hành chương trình',
      name,
      pri,
      plat: plat || 'Web',
      invalid: name.startsWith('✗'),
      blocked: blocked === 'spec' ? 'spec' : blocked === 'd17' ? 'd17' : undefined,
      meeting: true,
      scheduler: true,
    })
  );

  const f05pb = [
    ['Đăng ký → duyệt → thực hiện → kết thúc phát biểu', 'High', 'Both'],
    ['Chỉ định phát biểu từ danh sách TP', 'High', 'Web', 'q16'],
    ['Chỉ định phát biểu từ sơ đồ chỗ ngồi', 'Medium', 'Web', 'spec'],
    ['Chỉ định vắng mặt (điều hành)', 'Medium'],
    ['Huỷ đăng ký phát biểu trước khi duyệt', 'Medium', 'Both'],
    ['✗ Phát biểu khi chưa được duyệt', 'High', 'Both'],
    ['Thứ tự phát biểu / hàng đợi', 'Medium', 'Both'],
    ['Feed diễn biến ghi sự kiện biểu quyết', 'Medium', 'Both'],
    ['Hỗ trợ: thực hiện hỗ trợ, không sửa TL', 'High'],
    ['Mobile wizard phát biểu (nếu khác web)', 'Medium', 'Mobile'],
  ];
  f05pb.forEach(([name, pri, plat, extra], i) =>
    push({
      id: 119 + i,
      mod: F05,
      modTitle: F05T,
      tag: name.includes('✗') ? 'EG' : 'EP',
      branch: 'Phát biểu',
      groupTag: 'EP/EG',
      name,
      pri,
      plat: plat || 'Web',
      invalid: name.startsWith('✗'),
      blocked: extra === 'spec' ? 'spec' : extra === 'q16' ? undefined : undefined,
      extraPre:
        extra === 'q16'
          ? '- Q-HKG-16: không thấy «Chỉ định phát biểu» → **Blocked**'
          : i === 0
            ? deltaSm('SM_13–16')
            : i === 3
              ? deltaSm('SM_94')
              : i === 4
                ? deltaSm('SM_14')
                : i === 7
                  ? deltaSm('SM_18')
                  : undefined,
      meeting: true,
    })
  );

  const f05dd = [
    ['Thống kê theo đơn vị (nếu UI có)', 'Medium'],
    ['Khách mời điểm danh cá nhân', 'High', 'khách mời'],
    ['✗ Vote khi đã báo vắng', 'High', null, 'Both'],
    ['✗ Điểm danh hộ khi không có quyền', 'High'],
    ['Export danh sách TP (nếu có)', 'Low'],
    ['Badge ✓/✗ trên danh sách TP khớp thao tác', 'Medium', null, 'Both'],
  ];
  f05dd.forEach(([name, pri, role, plat], i) =>
    push({
      id: 129 + i,
      mod: F05,
      modTitle: F05T,
      tag: name.includes('✗') ? 'EG' : 'EP',
      branch: 'Điểm danh & thống kê',
      groupTag: 'EP/EG',
      name,
      pri,
      plat: plat || 'Web',
      invalid: name.startsWith('✗'),
      needsRole: role || undefined,
      meeting: true,
    })
  );

  [
    ['Vào phiên qua nút Tham gia từ màn chờ', 'High', 'Both', 'q18'],
    ['✗ Vào phiên khi chưa Công bố', 'High'],
    ['Reload trang giữ trạng thái phiên', 'Medium', 'Both'],
    ['Hai tab cùng user cùng phiên — quan sát', 'Low'],
  ].forEach(([name, pri, plat, blocked], i) =>
    push({
      id: 135 + i,
      mod: F05,
      modTitle: F05T,
      tag: 'EG',
      branch: 'Biên tham dự',
      groupTag: 'EP/EG',
      name,
      pri,
      plat: plat || 'Web',
      invalid: i === 0 || i === 2 || i === 3 ? false : name.startsWith('✗'),
      blocked: blocked === 'q18' ? 'q18' : undefined,
      meeting: true,
      observe: i === 2 || i === 3,
    })
  );

  // ── F06 Quản trị phiên (22) id 139-160 ──
  const F06 = 'MOD-F06';
  const F06T = 'Quản trị phiên họp';
  const f06blocks = [
    ['Thêm/xóa TP trên tab Quản trị', 'EP', 'Quản trị TP', 'High'],
    ['Đổi vai trò TP (chủ trì ↔ thư ký)', 'EP', 'Quản trị TP', 'High'],
    ['Chỉ định vắng mặt hàng loạt', 'EP', 'Quản trị TP', 'Medium'],
    ['✗ User không quản trị không vào tab Quản trị', 'EG', 'Quản trị TP', 'High'],
    ['Sửa trạng thái tham dự TP', 'EP', 'Quản trị TP', 'High'],
    ['Gửi thông báo nhắc TP (nếu có)', 'EP', 'Quản trị TP', 'Low'],
    ['Lọc/tìm TP trên tab Quản trị', 'EP', 'Quản trị TP', 'Low'],
    ['✗ Xóa chủ trì duy nhất trên tab QT', 'EG', 'Quản trị TP', 'Medium'],
    ['Thêm TL mới trên tab Quản trị', 'EP', 'Quản trị TL', 'High'],
    ['Sửa metadata TL trên tab QT', 'EP', 'Quản trị TL', 'Medium'],
    ['Duyệt/từ chối TL trên tab QT', 'EP', 'Quản trị TL', 'High'],
    ['Thu hồi TL thay người gửi trên tab QT', 'EP', 'Quản trị TL', 'High'],
    ['Xóa TL ở trạng thái được phép', 'EP', 'Quản trị TL', 'Medium'],
    ['✗ Thư ký không có tab QT (nếu chỉ quản trị)', 'EG', 'Quản trị TL', 'Medium'],
    ['Upload TL trực tiếp tab QT', 'EP', 'Quản trị TL', 'High'],
    ['Gắn TL vào nội dung cụ thể', 'EP', 'Quản trị TL', 'Medium'],
    ['Gắn/bỏ phiếu trên tab QT', 'EP', 'Quản trị phiếu', 'High'],
    ['Khởi chạy phiếu từ tab QT', 'EP', 'Quản trị phiếu', 'High', 'd04'],
    ['Kết thúc/công bố phiếu từ tab QT', 'EP', 'Quản trị phiếu', 'High'],
    ['✗ Khởi chạy khi chưa gắn phiếu', 'EG', 'Quản trị phiếu', 'Medium'],
    ['Xem kết quả tổng hợp tab QT', 'EP', 'Quản trị phiếu', 'High'],
    ['✗ Thành viên thường không thấy tab Quản trị', 'EG', 'Quản trị phiếu', 'High'],
  ];
  f06blocks.forEach(([name, tag, branch, pri, blocked], i) => {
    const id = 139 + i;
    const negIds = [142, 152, 158, 160];
    const isNeg = negIds.includes(id);
    const meetingCases = [155, 156, 157, 158, 159, 160];
    push({
      id,
      mod: F06,
      modTitle: F06T,
      tag,
      branch,
      groupTag: 'EP/EG',
      name,
      pri,
      plat: 'Web',
      invalid: name.startsWith('✗'),
      blocked: blocked === 'd04' ? 'd04' : undefined,
      meeting: meetingCases.includes(id),
      actor: isNeg ? 'thanh_vien' : 'quản trị cuộc họp (Q-HKG-01) hoặc chu_tri',
      objectLabel: branch.includes('phiếu') ? 'phiếu' : branch.includes('TL') ? 'tài liệu' : 'phiên',
      phi: branch.includes('phiếu') ? 'QA-AUTOTEST-REG-phieu-01' : 'QA-AUTOTEST-REG-F06',
      extraPre: id === 147 ? deltaSm('SM_73') : id === 142 ? undefined : undefined,
    });
  });

  // ── F07 Phiếu (31) id 161-191 ──
  const F07 = 'MOD-F07';
  const F07T = 'Phiếu biểu quyết — admin & vòng đời';
  const f07mau = [
    'Tạo mẫu phiếu mới',
    'Sửa mẫu — thêm/xóa câu hỏi',
    'Sao chép mẫu phiếu',
    'Xóa mẫu không còn dùng',
    '✗ Xóa mẫu đang gắn phiếu active',
    'Kích hoạt/vô hiệu mẫu',
    'Tìm/lọc mẫu phiếu',
    '✗ Tên mẫu trùng',
  ];
  f07mau.forEach((name, i) =>
    push({
      id: 161 + i,
      mod: F07,
      modTitle: F07T,
      tag: 'EP',
      branch: 'Mẫu phiếu CRUD',
      name,
      pri: ['High', 'High', 'Medium', 'Medium', 'High', 'Medium', 'Low', 'Medium'][i],
      plat: 'Web',
      invalid: name.startsWith('✗'),
      actor: 'admin_A',
      objectLabel: 'mẫu phiếu',
    })
  );

  const f07st = [
    ['Tạo phiếu từ mẫu', 'High'],
    ['Sửa phiếu trạng thái Nháp/Hoàn thành', 'High'],
    ['Khởi chạy → Đang biểu quyết', 'High'],
    ['Kết thúc → Công bố kết quả (D-12: Công bố/Công khai)', 'High', 'Web'],
    ['✗ Công bố khi chưa kết thúc', 'High'],
    ['Huỷ công khai kết quả (mobile/web nếu có)', 'Low', 'Both'],
    ['✗ Sửa phiếu admin khi đang Đang biểu quyết', 'High'],
    ['Xóa phiếu chưa chạy', 'Medium'],
    ['✗ Xóa phiếu đã có vote', 'High'],
    ['Phiếu độc lập (ngoài phiên) — chạy full vòng', 'Medium'],
  ];
  f07st.forEach(([name, pri, plat], i) =>
    push({
      id: 169 + i,
      mod: F07,
      modTitle: F07T,
      tag: 'ST',
      branch: 'Vòng đời phiếu admin',
      name,
      pri,
      plat: plat || 'Web',
      invalid: name.startsWith('✗'),
      actor: 'admin_A',
      objectLabel: 'phiếu',
      phi: 'QA-AUTOTEST-REG-phieu-01',
      extraPre:
        i === 2 ? deltaSm('SM_26') : i === 3 ? deltaSm('SM_34–35 · D-12') : i === 4 ? deltaSm('SM_37') : i === 5 ? deltaSm('SM_36') : undefined,
    })
  );

  const f07vote = [
    ['Phiếu nhiều câu — web một form', 'High', 'Web'],
    ['Phiếu nhiều câu — mobile wizard', 'High', 'Mobile'],
    ['Phiếu chọn một / chọn nhiều (nếu có loại)', 'Medium', 'Both', 'spec'],
    ['Sửa vote khi còn Đang biểu quyết', 'Medium', 'Both'],
    ['✗ Vote sau khi kết thúc phiếu', 'High', 'Both'],
    ['Kết quả: đối chiếu số vote vs nhật ký', 'High', 'Both'],
    ['✗ Xem kết quả trước công bố', 'High', 'Web'],
  ];
  f07vote.forEach(([name, pri, plat, blocked], i) =>
    push({
      id: 179 + i,
      mod: F07,
      modTitle: F07T,
      tag: name.includes('✗') ? 'EG' : 'EP',
      branch: 'Vote & kết quả',
      groupTag: 'EP/EG',
      name,
      pri,
      plat: plat || 'Web',
      invalid: name.startsWith('✗'),
      blocked: blocked === 'spec' ? 'spec' : undefined,
      objectLabel: 'phiếu',
      extraPre: i === 3 ? deltaSm('SM_33') : undefined,
      qCode: i === 2 ? 'Q-HKG-34' : undefined,
    })
  );

  [
    ['✗ Khởi chạy phiếu trống câu hỏi', 'High', 'Web'],
    ['✗ Gửi vote bỏ trống câu bắt buộc', 'High', 'Both'],
    ['Phiếu gắn phiên — khởi chạy từ trong phiên (D-04)', 'High', 'Both', 'd04'],
    ['✗ Khởi chạy từ phiên khi chưa tích hợp Meeting', 'High', 'Both', 'd04'],
    ['Timeout/tự kết thúc phiếu (nếu có timer)', 'Low', 'Web', 'spec'],
    ['Song song 2 phiếu trên 1 phiên', 'Medium', 'Both'],
  ].forEach(([name, pri, plat, blocked], i) =>
    push({
      id: 186 + i,
      mod: F07,
      modTitle: F07T,
      tag: 'EG',
      branch: 'Biên phiếu',
      groupTag: 'EP/EG',
      name,
      pri,
      plat: plat || 'Web',
      invalid: i === 2 || i === 4 || i === 5 ? false : name.startsWith('✗'),
      blocked: blocked === 'spec' ? 'spec' : blocked === 'd04' ? 'd04' : undefined,
      meeting: name.includes('phiên') || i >= 4,
      observe: i === 4 || i === 5,
      extraPre: i === 3 ? deltaSm('SM_27') : undefined,
      qCode: i === 4 ? 'Q-HKG-35' : undefined,
      objectLabel: 'phiếu',
    })
  );

  // ── F08 Loại phiên & Phòng (28) id 192-219 ──
  const F08 = 'MOD-F08';
  const F08T = 'Loại phiên & Phòng họp';
  [
    'Tạo loại phiên mới',
    'Sửa tên/mô tả loại phiên',
    'Vô hiệu hóa loại phiên',
    '✗ Xóa loại đang gắn phiên active',
    'Tìm/lọc danh sách loại phiên',
    '✗ Tên loại phiên trùng',
    '✗ Bỏ trống tên loại phiên bắt buộc',
    'Gán loại phiên khi tạo phiên mới',
    'Đổi loại phiên trên phiên Nháp',
    '✗ Đổi loại trên phiên đã Công bố',
  ].forEach((name, i) => {
    const priList = ['High', 'Medium', 'Medium', 'High', 'Low', 'Medium', 'Medium', 'High', 'High', 'Medium'];
    push({
      id: 192 + i,
      mod: F08,
      modTitle: F08T,
      tag: name.startsWith('✗') ? 'EG' : 'EP',
      branch: 'Loại phiên họp',
      groupTag: 'EP/EG',
      name,
      pri: priList[i],
      plat: 'Web',
      invalid: name.startsWith('✗'),
      actor: 'admin_A',
      objectLabel: 'loại phiên',
      extraPre: i === 4 ? deltaSm('SM_95') : undefined,
    });
  });

  const phongNames = [
    'Tạo phòng họp mới',
    'Sửa sức chứa/địa điểm phòng',
    'Upload sơ đồ phòng từ thư viện',
    'Gán phòng cho phiên',
    '✗ Xóa phòng đang gắn phiên tương lai',
    'Vô hiệu phòng họp',
    'Tìm/lọc phòng họp',
    '✗ Trùng mã/tên phòng',
    'Cấu hình thiết bị phòng (nếu có UI)',
    '✗ Sức chứa = 0 hoặc âm',
    'Phòng ảo / không địa điểm',
    'Liên kết nhiều phiên cùng phòng — quan sát',
    'Export danh sách phòng (nếu có)',
    '✗ User thường không CRUD phòng',
  ];
  const phongPri = ['High', 'Medium', 'Medium', 'High', 'High', 'Medium', 'Low', 'Medium', 'Low', 'Medium', 'Medium', 'Medium', 'Low', 'High'];
  phongNames.forEach((name, i) => {
    const blocked = name.includes('thiết bị') ? 'spec' : undefined;
    const isBva = i === 9;
    push({
      id: 202 + i,
      mod: F08,
      modTitle: F08T,
      tag: isBva ? 'BVA' : name.startsWith('✗') ? 'EG' : 'EP',
      branch: 'Phòng họp',
      groupTag: 'EP/EG',
      name,
      pri: phongPri[i],
      plat: 'Web',
      invalid: name.startsWith('✗'),
      blocked,
      actor: i === 13 ? 'thanh_vien' : 'admin_A',
      objectLabel: 'phòng',
      extraPre: i === 6 ? deltaSm('SM_96') : undefined,
      qCode: i === 8 ? 'Q-HKG-36' : undefined,
    });
  });

  ['Tạo khách mời', 'Gán khách vào phiên', '✗ Email khách sai định dạng', 'Vô hiệu khách mời'].forEach(
    (name, i) =>
      push({
        id: 216 + i,
        mod: F08,
        modTitle: F08T,
        tag: name.includes('✗') ? 'EG' : 'EP',
        branch: 'Khách mời admin',
        groupTag: 'EP/EG',
        name,
        pri: i === 3 ? 'Medium' : 'High',
        plat: 'Web',
        invalid: name.startsWith('✗'),
        needsRole: 'khách mời (Q-HKG-01)',
        actor: 'admin_A',
        extraPre: i === 0 ? deltaSm('SM_97') : undefined,
      })
  );

  // ── F09 Sơ đồ (12) id 220-231 ──
  const F09 = 'MOD-F09';
  const F09T = 'Sơ đồ chỗ ngồi';
  [
    'Mở editor sơ đồ trên phiên',
    'Gán ghế cho thành phần tham dự',
    'Đổi ghế / xóa gán ghế',
    'Lưu & hiển thị sơ đồ trên màn chờ',
    'Hiển thị sơ đồ trong phiên (web)',
    '✗ Gán trùng một ghế cho 2 người',
    'Import sơ đồ từ phòng (nếu có)',
    '✗ Sửa sơ đồ khi phiên đang diễn ra',
    'Phiên không cấu hình sơ đồ — UI graceful',
    'TP không có ghế — vẫn vào phiên',
    '✗ Chỉ định phát biểu từ ghế trống',
    'In/export sơ đồ (Untest report — Not test nếu thiếu)',
  ].forEach((name, i) =>
    push({
      id: 220 + i,
      mod: F09,
      modTitle: F09T,
      tag: name.includes('✗') ? 'EG' : 'EP',
      branch: 'Sơ đồ chỗ ngồi',
      groupTag: 'EP/EG',
      name,
      pri: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((j) =>
        j < 5 ? 'High' : 'Medium'
      )[i],
      plat: 'Web',
      invalid: name.startsWith('✗'),
      blocked: i <= 7 || i >= 10 ? 'spec' : undefined,
      qCode: i <= 7 || i >= 10 ? 'Q-HKG-28' : undefined,
      extraPre:
        i === 0
          ? '0. Mở phiên `QA-AUTOTEST-REG-F09` › tab/nút **Sơ đồ chỗ ngồi**. Ghi: có nút không · editor kéo-thả hay ảnh tĩnh · có Lưu không. Ảnh bắt buộc.\n→ Không có control: REG_220…227 + REG_230…231 → **Blocked** (Q-HKG-28); REG_228/229 vẫn chạy.'
          : undefined,
      phi: 'QA-AUTOTEST-REG-F09',
    })
  );

  // ── F10 Thư viện (14) id 232-245 ──
  const F10 = 'MOD-F10';
  const F10T = 'Thư viện tài liệu';
  [
    'Upload file vào thư viện dùng chung',
    'Tìm/lọc thư viện dùng chung',
    'Xóa file thư viện (tick đã xóa + Lọc)',
    'Tải xuống file thư viện',
    '✗ Upload sai định dạng vào thư viện',
    '✗ Upload vượt ngưỡng dung lượng thư viện (Q-HKG-26)',
    'Upload file thư viện cá nhân',
    'Chọn từ thư viện cá nhân vào phiên',
    '✗ User A không thấy thư viện cá nhân của B',
    'Xóa file thư viện cá nhân',
    'Mở danh sách cấu hình biểu mẫu',
    'Tạo/sửa biểu mẫu (nếu có UI)',
    '✗ User không quyền admin biểu mẫu',
    'Gán biểu mẫu giấy mời',
  ].forEach((name, i) => {
    const f10Pri = ['High', 'High', 'Medium', 'Medium', 'Medium', 'Medium', 'Medium', 'High', 'High', 'Medium', 'Low', 'Medium', 'High', 'High'];
    const blocked =
      name.includes('ngưỡng') || name.includes('biểu mẫu (nếu') ? 'spec' : undefined;
    const branch = i < 6 ? 'Thư viện dùng chung' : i < 10 ? 'Thư viện cá nhân' : 'Cấu hình biểu mẫu';
    push({
      id: 232 + i,
      mod: F10,
      modTitle: F10T,
      tag: name.includes('✗') ? 'EG' : 'EP',
      branch,
      groupTag: 'EP/EG',
      name,
      pri: f10Pri[i],
      plat: 'Web',
      invalid: name.startsWith('✗'),
      blocked,
      actor: i === 8 ? 'thanh_vien' : i === 12 ? 'thanh_vien' : 'admin_A',
      extraPre: i === 0 ? deltaSm('SM_100') : i === 10 ? deltaSm('SM_101') : undefined,
    });
  });

  // ── F11 Lịch (12) id 246-257 ──
  const F11 = 'MOD-F11';
  const F11T = 'Lịch cá nhân & đơn vị';
  [
    ['Xem lịch theo tháng/tuần/ngày', 'High', 'Both'],
    ['Lọc lịch theo trạng thái phiên', 'Medium', 'Both'],
    ['Phân biệt phiên được mời vs phiên mình tạo', 'Medium'],
    ['Phiên nhận ủy quyền hiển thị đúng trên lịch', 'High'],
    ['AccessDenied /admin/scheduler — ghi Blocked (Q-HKG-18)', 'High', 'Web', 'q18'],
    ['Export lịch (nếu có nút)', 'Low'],
    ['QL lịch xem lịch đơn vị', 'High', 'quan_ly'],
    ['Duyệt phiên từ lịch đơn vị', 'High', 'quan_ly'],
    ['✗ Thành viên thường không vào lịch đơn vị', 'High'],
    ['Lọc phiên Chờ duyệt trên lịch đơn vị', 'Medium', 'quan_ly'],
    ['Phiên qua nửa đêm hiển thị đúng slot lịch', 'Medium', 'Both'],
    ['Đổi locale/i18n — hiển thị lịch (Q-HKG-21)', 'Low', 'Both', 'spec'],
  ].forEach(([name, pri, platOrRole, blocked], i) => {
    const plat = ['Both', 'Web', 'Mobile'].includes(platOrRole) ? platOrRole : 'Web';
    const role = plat === platOrRole ? undefined : platOrRole;
    push({
      id: 246 + i,
      mod: F11,
      modTitle: F11T,
      tag: name.includes('✗') ? 'EG' : 'EP',
      branch: i < 6 ? 'Lịch cá nhân' : i < 10 ? 'Lịch đơn vị' : 'Biên lịch',
      groupTag: i < 10 ? 'EP/EG' : undefined,
      name,
      pri,
      plat,
      invalid: name.startsWith('✗'),
      needsRole: role,
      blocked: blocked === 'q18' ? 'q18' : blocked === 'spec' ? 'spec' : undefined,
      extraPre: i === 0 ? deltaSm('SM_04–06') : i === 7 ? deltaSm('SM_67') : undefined,
      qCode: i === 11 ? 'Q-HKG-21' : undefined,
    });
  });

  // ── F12 Admin (14) id 258-271 ──
  const F12 = 'MOD-F12';
  const F12T = 'Quản trị hệ thống';
  [
    'Mở quản lý người dùng',
    'Tạo user QA-AUTOTEST + gán quyền (★ cleanup)',
    '✗ User thường không vào quản lý user',
    'Cơ cấu tổ chức — thêm đơn vị con QA-AUTOTEST',
    'Gán quyền QL lịch đơn vị cho user test',
    '✗ Gỡ quyền MANAGER_PERSONAL_SCHEDULE — quan sát',
    'Trang tải APK',
    'Nhật ký thao tác — lọc theo user',
    'Nhật ký ghi thao tác tạo phiên QA-AUTOTEST',
    '✗ User thường không xem nhật ký hệ thống',
    'Toggle EN/VI — phạm vi i18n (Q-HKG-21)',
    'Theme sáng/tối/nửa tối',
    'Đăng xuất + không back-cache phiên nhạy cảm',
    'Trang 404 → Trang chủ',
  ].forEach((name, i) => {
    const f12Pri = ['Medium', 'High', 'High', 'Medium', 'High', 'Medium', 'Low', 'Medium', 'Medium', 'High', 'Medium', 'Low', 'High', 'Low'];
    const readOnly = [0, 6, 12, 13].includes(i);
    push({
      id: 258 + i,
      mod: F12,
      modTitle: F12T,
      tag: name.includes('✗') ? 'EG' : i >= 10 ? 'CL' : 'EP',
      branch: i < 6 ? 'Người dùng & phân quyền' : i < 10 ? 'APK & nhật ký' : 'Shell',
      groupTag: i < 10 ? 'EP/EG' : undefined,
      name,
      pri: f12Pri[i],
      plat: 'Web',
      invalid: name.startsWith('✗'),
      blocked: name.includes('i18n') ? 'spec' : undefined,
      actor: [2, 9].includes(i) ? 'thanh_vien' : 'admin_A',
      readOnly,
      cleanup: readOnly ? false : undefined,
      extraPre:
        name.includes('★')
          ? '★ Tạo user QA-AUTOTEST — bắt buộc cleanup user sau case (D-01)'
          : i === 0
            ? deltaSm('SM_102')
            : i === 3
              ? deltaSm('SM_103')
              : i === 6
                ? deltaSm('SM_104')
                : i === 7
                  ? deltaSm('SM_105')
                  : i === 10
                    ? deltaSm('SM_78')
                    : i === 11
                      ? deltaSm('SM_79')
                      : undefined,
      qCode: i === 10 ? 'Q-HKG-21' : undefined,
    });
  });

  // ── F13 Auth (15) id 272-286 ──
  const F13 = 'MOD-F13';
  const F13T = 'Đăng nhập & bảo mật delta';
  [
    ['Session timeout idle (Q-HKG-39)', 'Medium', 'spec'],
    ['✗ Truy cập URL admin không quyền', 'High'],
    ['✗ IDOR mở phiên bằng ID người khác', 'High'],
    ['Tài khoản của tôi / đổi mật khẩu', 'Medium'],
    ['Hai user cùng phiên — thao tác độc lập', 'Medium'],
    ['OTP hết hạn — quan sát (D-13)', 'Medium', 'Both', 'spec'],
    ['✗ OTP sai', 'Medium', 'Both'],
    ['✗ Lock account sau N lần sai (Q-HKG-40)', 'Low', 'Both', 'spec'],
    ['Reset MK thành công → login MK mới', 'Medium', 'Both'],
    ['Tên phiên chứa `<script>` — không execute', 'Medium'],
    ['Lý do từ chối chứa `<img onerror>` — không execute', 'Medium'],
    ['Ghi chú cá nhân emoji unicode hiển thị đúng', 'Low', 'Both'],
    ['✗ SQL inject chuỗi tìm kiếm grid', 'Medium'],
    ['Upload file .exe disguised (nếu chặn)', 'Medium'],
    ['Header security — quan sát DevTools (lane security, cổng QA)', 'Low', 'spec'],
  ].forEach(([name, pri, plat, blocked], i) => {
    const p = plat || 'Web';
    const isInject = name.includes('inject');
    const isXss = name.includes('<script>') || name.includes('<img');
    const is285 = name.includes('.exe');
    push({
      id: 272 + i,
      mod: F13,
      modTitle: F13T,
      tag: name.startsWith('✗') || isInject ? 'EG' : 'EP',
      branch: i < 5 ? 'Session & phân quyền' : i < 9 ? 'Quên MK / OTP' : 'Inject & security',
      groupTag: 'EP/EG',
      name,
      pri,
      plat: p,
      invalid: isXss || is285 ? false : name.startsWith('✗') || isInject,
      blocked: blocked === 'spec' ? 'spec' : undefined,
      observe: isXss || is285 || name.includes('Header security'),
      qCode:
        name.includes('Q-HKG-39')
          ? 'Q-HKG-39'
          : name.includes('Q-HKG-40')
            ? 'Q-HKG-40'
            : name.includes('D-13')
              ? 'Q-HKG-13'
              : undefined,
      extraPre:
        name.includes('security')
          ? '- Lane security: chỉ chạy khi QA gọi tên trong lượt; UAT dữ liệu thật → Blocked'
          : i === 4
            ? deltaSm('SM_81')
            : undefined,
    });
  });

  // ── F14 D-17 UI probe (4) id 287-290 — QA: có UI thì test ──
  const F14 = 'MOD-F14';
  const F14T = 'D-17 — probe UI (có thì test)';
  [
    ['Điểm danh theo tọa độ / GPS (toggle + quan sát)', 'Low'],
    ['Kết luận phiên — tạo công văn/văn bản đến-đi', 'Medium'],
    ['Kết luận phiên — giao việc', 'Medium'],
    ['Chat / biểu tượng cảm xúc trong phiên', 'Low'],
  ].forEach(([name, pri], i) =>
    push({
      id: 287 + i,
      mod: F14,
      modTitle: F14T,
      tag: 'EP',
      branch: 'Probe UI D-17',
      name,
      pri,
      plat: 'Web',
      blocked: 'd17',
      meeting: true,
    })
  );

  if (M.length !== 290) {
    throw new Error('reg-catalog count=' + M.length + ' expected 290');
  }
  return M;
};
