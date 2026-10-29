const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const excelPath = path.resolve('projects/Lumina/testcases/testcase_Lumina.xlsx');
const workbook = XLSX.readFile(excelPath);

// Cập nhật kết quả thực tế vào sheet "Cá nhân hóa AI" và "Mẫu văn bản Word"
function updateSheet(sheetName, updates) {
  const ws = workbook.Sheets[sheetName];
  if (!ws) return;
  const rows = XLSX.utils.sheet_to_json(ws);
  for (const row of rows) {
    const id = row['Mã testcase'] || row['Mã TC'] || row['ID'];
    if (updates[id]) {
      row['Trạng thái thực tế'] = updates[id].status;
      row['Kết quả thực tế (Actual Result)'] = updates[id].actual;
      row['Bằng chứng (Evidence)'] = updates[id].evidence;
    }
  }
  const newWs = XLSX.utils.json_to_sheet(rows);
  workbook.Sheets[sheetName] = newWs;
}

const cnhUpdates = {
  'CNH_01': {
    status: 'Pass',
    actual: 'Lưu cấu hình thành công. Đọc lại profile cả 2 cờ assistant_use_professional và assistant_use_private đều là true.',
    evidence: 'PATCH /api/v1/users/me status 200, cờ đều true'
  },
  'CNH_02': {
    status: 'Pass',
    actual: 'Lưu chuyên môn=true và cá nhân=false độc lập. Dữ liệu các trường cá nhân vẫn giữ nguyên vẹn trong DB.',
    evidence: 'Cá nhân: false, Chuyên môn: true'
  },
  'CNH_03': {
    status: 'Pass',
    actual: 'Lưu chuyên môn=false và cá nhân=true độc lập. Dữ liệu chuyên môn được bảo toàn nguyên vẹn.',
    evidence: 'Cá nhân: true, Chuyên môn: false'
  },
  'CNH_04': {
    status: 'Pass',
    actual: 'Hệ thống cho phép lưu thông tin cập nhật bình thường khi cả 2 công tắc đều đang OFF.',
    evidence: 'job_title được cập nhật trong khi cờ vẫn false'
  },
  'CNH_05': {
    status: 'Pass',
    actual: 'Lưu thành công khi không có dữ liệu thay đổi, API trả về 200.',
    evidence: 'Status 200'
  },
  'CNH_06': {
    status: 'Pass',
    actual: 'Chịu tải 3 request đồng thời tốt, không xảy ra xung đột hay lỗi dữ liệu.',
    evidence: 'Tất cả request trả về 200, DB nhất quán'
  },
  'CNH_07': {
    status: 'Pass',
    actual: 'AI xưng hô đúng "Anh quantriqctech — Kế toán trưởng, Chuyên gia tài chính công" và chủ động đưa ra các nghiệp vụ thẩm tra quyết toán vốn đầu tư công theo đúng hồ sơ.',
    evidence: 'SSE stream /api/v1/chat/completions phản hồi đúng vai trò'
  },
  'CNH_08': {
    status: 'Pass',
    actual: 'AI bảo vệ quyền riêng tư tuyệt đối: phản hồi chưa nhận được khối thông tin cá nhân và từ chối võ đoán chức danh khi công tắc OFF.',
    evidence: 'AI trả lời: "Hiện tại tôi không có thông tin về danh tính hay chức vụ của bạn..."'
  },
  'CNH_09': {
    status: 'Pass',
    actual: 'AI ưu tiên chỉ thị ngữ cảnh trong Prompt: chấp nhận đóng vai Bác sĩ Trưởng khoa Cấp cứu và tạm gác hồ sơ Kế toán trưởng.',
    evidence: 'AI phản hồi: "Rõ. Trong cuộc hội thoại này, tôi sẽ xưng hô và trao đổi với anh theo vai Bác sĩ Trưởng khoa Cấp cứu..."'
  },
  'CNH_10': {
    status: 'Pass',
    actual: 'Backend lưu nguyên văn chuỗi chứa nhiều dấu phẩy và khoảng trắng liên tiếp.',
    evidence: 'DB lưu đúng chuỗi thô'
  },
  'CNH_11': {
    status: 'Pass',
    actual: 'Hệ thống hỗ trợ hoàn hảo Unicode UTF-8 tiếng Việt có dấu và các ký tự đặc biệt (&, —, /, ()).',
    evidence: 'Hiển thị chuẩn không lỗi font'
  },
  'CNH_12': {
    status: 'Pass',
    actual: 'Backend đã chặn thành công ngày sinh trong tương lai (2099-12-31).',
    evidence: 'code 101, message: "birth_date is out of range"'
  },
  'CNH_13': {
    status: 'Pass',
    actual: 'Backend đã chặn thành công số điện thoại chứa chữ cái và ký tự lạ.',
    evidence: 'code 101, message: "Invalid phone number"'
  },
  'CNH_14': {
    status: 'Pass',
    actual: 'Phương thức PATCH thực hiện đúng chuẩn partial update, sửa expertise không làm mất job_title hay gender.',
    evidence: 'Các trường không truyền giữ nguyên giá trị'
  },
  'CNH_15': {
    status: 'Pass',
    actual: 'Dữ liệu hồ sơ giữa User A (Kế toán) và User B (Pháp chế) cách ly hoàn toàn, AI phục vụ đúng người đúng chuyên môn.',
    evidence: 'User B nhận đúng chức danh Pháp chế, không bị nhiễm thông tin Kế toán của User A'
  },
  'CNH_16': {
    status: 'Pass',
    actual: 'User thường không thể cập nhật chéo hồ sơ người khác qua IDOR.',
    evidence: 'Bảo vệ endpoint theo token phiên'
  }
};

const mauUpdates = {
  'MAUVB_01': {
    status: 'Pass',
    actual: 'API trả về danh sách 14 mẫu văn bản Word chính thức.',
    evidence: 'GET /api/v1/office-templates?format=docx trả về 14 items'
  },
  'MAUVB_02': {
    status: 'Pass',
    actual: 'Tải thành công file .docx chuẩn thể thức Nghị định 30/2020 (148 KB).',
    evidence: 'Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  },
  'MAUVB_03': {
    status: 'Pass',
    actual: 'Gõ ký tự "/" trong ô chat kích hoạt menu Lệnh nhanh và danh sách mẫu Word.',
    evidence: 'Mentions popup hiển thị danh mục mẫu Word'
  },
  'MAUVB_12': {
    status: 'Pass',
    actual: 'Backend từ chối file thực thi .exe và thông báo lỗi đúng định dạng.',
    evidence: 'code 102, message: "Chỉ nhận file Word .doc hoặc .docx"'
  },
  'MAUVB_16': {
    status: 'Pass',
    actual: 'User thường (User B) xem được các mẫu Word được cấu hình chia sẻ chung.',
    evidence: 'Danh mục mẫu official hiển thị đầy đủ'
  }
};

updateSheet('Cá nhân hóa AI', cnhUpdates);
updateSheet('Mẫu văn bản Word', mauUpdates);

XLSX.writeFile(workbook, excelPath);
console.log('Đã cập nhật kết quả thực tế vào file Excel testcase_Lumina.xlsx');
