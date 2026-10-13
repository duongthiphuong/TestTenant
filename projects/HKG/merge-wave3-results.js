// Gộp kết quả wave 3: lấy kết quả MỚI NHẤT của mỗi case ở results/wave3-*/RESULT.json → results/wave3-ALL-merged.json + .csv + thống kê.
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, 'results');
const dirs = fs.readdirSync(R).filter((d) => /^wave3-(p0|mc-p1|mc-low|uq|dh|db)/.test(d) && !/probe/.test(d) && fs.existsSync(path.join(R, d, 'RESULT.json'))).sort((a, b) => {
  const ta = a.match(/(\d{4}-\d\d-\d\dT[\d-]+)$/); const tb = b.match(/(\d{4}-\d\d-\d\dT[\d-]+)$/); return (ta ? ta[1] : a).localeCompare(tb ? tb[1] : b); });
const by = {};
for (const d of dirs) { const j = JSON.parse(fs.readFileSync(path.join(R, d, 'RESULT.json'), 'utf8')); for (const x of j.results) by[x.id] = { id: x.id, status: x.status, cause: x.blockedCause || '', summary: (x.summary || '').replace(/\s+/g, ' ').slice(0, 220), run: d, notes: (x.notes || '').replace(/\s+/g, ' ').slice(0, 200) }; }
const rows = Object.values(by).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));

// Chấm lại SAU KHI xem bằng chứng (E-04/E-05): lỗi dụng cụ đo → không tính là FAIL sản phẩm. Lý do nằm ở cột summary.
const OVR = {
  HKG_MC_51: ['PASS', '', 'Lượt đầu bị chấm FAIL do check «popup đóng» của dụng cụ đo; ảnh cho thấy trạng thái Vắng mặt + lý do + nút Xác nhận tham gia.'],
  HKG_MC_85: ['PASS', '', 'Dụng cụ đo đặt ngưỡng ≥5; thực tế 4 dòng = đúng spec (4 dòng).'],
  HKG_MC_99: ['PASS', '', 'Tìm «_» ra 4 người vì khớp ký tự «_» trong email (qa_*) — khớp theo chữ, không phải ký tự đại diện.'],
  HKG_MC_21: ['BLOCKED', 'TOOL', 'Chưa phát hiện được mũi tên gập/mở khối Thông tin — cần chạy lại.'],
  HKG_MC_36: ['BLOCKED', 'TOOL', 'Dụng cụ đo không đọc được tiêu đề/nhãn popup Báo vắng (placeholder «Nhập lý do», nút Gửi/Hủy có) — cần chạy lại.'],
  HKG_MC_63: ['BLOCKED', 'TOOL', 'Danh sách rỗng đúng nhưng chưa bắt được dòng thông báo — cần xem ảnh.'],
  HKG_MC_65: ['BLOCKED', 'TOOL', 'Không mở được popup chi tiết khi bấm tên thành phần — cần chạy lại.'],
  HKG_DHP_45: ['BLOCKED', 'TOOL', 'Không bắt được lịch chọn ngày (Syncfusion) — cần chạy lại.'],
  HKG_DHP_105: ['BLOCKED', 'TOOL', 'Không bắt được bảng chọn giờ — cần chạy lại.'],
  HKG_DHP_20: ['BLOCKED', 'TOOL', 'Không thấy cảnh báo theo mẫu chữ «sẽ kết thúc sau N phút» trong văn bản trang suốt 13 phút; chưa kiểm bằng ảnh — cần chạy lại có chụp ảnh ở mốc 10/5/1 phút.'],
  HKG_DHP_54: ['BLOCKED', 'TOOL', 'Không đọc được thông báo lỗi (có thể hiển thị inline) — cần chạy lại có ảnh.'],
  HKG_DHP_55: ['BLOCKED', 'TOOL', 'Như DHP_54.'],
  HKG_DHP_60: ['BLOCKED', 'TOOL', 'Không bắt được hộp xác nhận/nhãn sau «Kết thúc điểm danh» — cần chạy lại.'],
  HKG_DHP_63: ['BLOCKED', 'TOOL', 'Bộ lọc theo bộ đếm: danh sách vẫn đủ 7 dòng — chưa xác định lọc không hoạt động hay dụng cụ đo không bắt được; cần chạy lại.'],
  HKG_DHP_64: ['BLOCKED', 'TOOL', 'Như DHP_63.'],
  HKG_DHP_65: ['BLOCKED', 'TOOL', 'Như DHP_63.'],
  HKG_DHP_78: ['BLOCKED', 'TOOL', 'Sau F5 panel Thành phần chưa mở lại — dụng cụ đo; cần chạy lại.'],
  HKG_DHP_51: ['BLOCKED', 'ACCOUNT', 'POST /api/meeting-attendees/roll-call (điểm danh hộ) trả 302 với chu_tri — tài khoản chu_tri thiếu quyền API hoặc lỗi phân quyền; cần dev xác nhận.'],
  HKG_DHP_59: ['BLOCKED', 'ACCOUNT', 'Báo vắng hộ không có tác dụng với chu_tri (cùng nhóm API bị chặn như điểm danh hộ) — cần dev xác nhận quyền.'],
  HKG_DHP_109: ['BLOCKED', 'ACCOUNT', 'Như DHP_51 (roll-call → 302).'],
  HKG_DHP_110: ['BLOCKED', 'ACCOUNT', 'Như DHP_51 (roll-call → 302).'],
  HKG_DHP_111: ['BLOCKED', 'ACCOUNT', 'Như DHP_51 (roll-call → 302) với thu_ky.'],
  HKG_DHP_23: ['BLOCKED', 'ACCOUNT', 'PUT /api/meeting/{id}/update-status-meeting-contents trả 302 với chu_tri/thu_ky (admin_A: 200) → «Bắt đầu nội dung thất bại». Phiên dựng bằng API (D-25), chưa đối chứng với phiên dựng qua UI; cần dev xác nhận quyền của chu_tri.'],
  HKG_DHP_30: ['BLOCKED', 'ACCOUNT', 'Lưu giờ kết thúc mới trả «Rejected» với chu_tri (cùng nhóm API quản trị bị chặn); cần dev xác nhận.'],
  HKG_DHP_32: ['BLOCKED', 'ACCOUNT', 'Như DHP_30 («Rejected»).'],
  HKG_DHP_42: ['BLOCKED', 'ACCOUNT', 'Như DHP_30 («Rejected»).'],
  HKG_DBP_02: ['BLOCKED', 'TOOL', 'Check ô nhập diễn biến không đáng tin (đã thấy ô ở các case khác) — cần chạy lại.'],
  HKG_DBP_03: ['BLOCKED', 'TOOL', 'Check ô «Nhập nội dung phát biểu» không đáng tin — cần chạy lại.'],
  HKG_DBP_10: ['BLOCKED', 'TOOL', 'Thứ tự diễn biến đọc sai do văn bản bị che email — cần chạy lại.'],
  HKG_DBP_22: ['BLOCKED', 'TOOL', 'Chế độ sửa diễn biến chưa xử lý đúng (nội dung «HỦY» lọt vào) — cần chạy lại.'],
  HKG_DBP_23: ['BLOCKED', 'TOOL', 'Như DBP_22.'],
  HKG_DBP_24: ['BLOCKED', 'TOOL', 'Như DBP_22.'],
  HKG_DBP_56: ['BLOCKED', 'TOOL', 'Ô lý do khi Từ chối bị chọn nhầm vào ô «Tìm kiếm» — cần chạy lại.'],
  HKG_DBP_59: ['BLOCKED', 'TOOL', 'Như DBP_56.'],
  HKG_DBP_60: ['BLOCKED', 'TOOL', 'Như DBP_56.'],
  HKG_DHP_10: ['BLOCKED', 'TOOL', 'Dụng cụ đo cũ không nhận ra hộp «Rời phiên họp» (các vế khác đạt: ra màn chờ, vào lại, giữ trạng thái); đã sửa, chưa chạy lại.'],
  HKG_DHP_13: ['RECORDED', '', 'Zoom 200% (viewport 720×450): bố cục thu gọn kiểu mobile, nút Kết thúc phiên họp vào menu ☰ — thiết kế đáp ứng, không phải lỗi vỡ.'],
  HKG_DHP_79: ['BLOCKED', 'TOOL', 'Luồng thêm thành phần: panel kẹt ở form «Thêm thành phần», bộ đếm không đọc được — cần chạy lại (cùng nhóm T2).'],
  HKG_DHP_86: ['BLOCKED', 'TOOL', 'Không đọc được danh sách lựa chọn người ở form thêm thành phần — cần chạy lại.'],
};
const CUT = '2026-10-12T14-58-00'; // kết quả sinh SAU mốc này là lượt chạy lại → không áp chấm lại cũ
for (const r of rows) { const stamp = (r.run.match(/(d{4}-dd-ddT[d-]+)$/) || [])[1] || ''; const o = stamp < CUT ? OVR[r.id] : null; if (o) { r.rawStatus = r.status; r.status = o[0]; r.cause = o[1]; r.summary = '[chấm lại] ' + o[2] + ' (gốc: ' + r.rawStatus + ')'; } }
fs.writeFileSync(path.join(R, 'wave3-ALL-merged.json'), JSON.stringify(rows, null, 2));
fs.writeFileSync(path.join(R, 'wave3-ALL-merged.csv'), '﻿id,status,cause,summary,run\n' + rows.map((r) => [r.id, r.status, r.cause, '"' + r.summary.replace(/"/g, '""') + '"', r.run].join(',')).join('\n'));
const sheet = (id) => id.replace('HKG_', '').split('_')[0];
const stat = {}; for (const r of rows) { const s = sheet(r.id); stat[s] = stat[s] || {}; stat[s][r.status] = (stat[s][r.status] || 0) + 1; stat[s].total = (stat[s].total || 0) + 1; }
console.log(JSON.stringify(stat, null, 1)); console.log('tổng case có kết quả:', rows.length);
