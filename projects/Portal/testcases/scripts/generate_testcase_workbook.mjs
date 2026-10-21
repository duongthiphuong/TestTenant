import fs from 'node:fs';
import path from 'node:path';
import XLSX from 'xlsx';

const JSON_PATH = 'projects/Portal/docs/Danh_Muc_chuc_nang_CongTT_GD_LSN.json';
const OUTPUT_PATH = 'projects/Portal/testcases/testcase_Portal.xlsx';

const rawData = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));

const TC_HEADERS = [
  'ID',
  'Requirement / Rule Ref',
  'Tên Test Case (scenario)',
  'Độ ưu tiên',
  'Điều kiện tiên quyết',
  'Test Data',
  'Các bước thực hiện',
  'Kết quả mong đợi',
  'Kỹ thuật',
  'Coverage Category',
  'Kết quả Dev',
  'Kết quả thực tế'
];

const TC_WIDTHS = [18, 16, 45, 10, 35, 30, 50, 50, 10, 18, 14, 30];

// Map subsystems to waves
// Wave 1: Subsystems I, II, VII (Tòa soạn & Nội dung)
// Wave 2: Subsystems X, XI (Đề thi & Thời khóa biểu)
// Wave 3: Subsystems III, IV, V, VI, VIII, IX (Quản trị, Tương tác & Giám sát)

function getPriority(name, groupName) {
  const n = name.toLowerCase();
  const g = groupName.toLowerCase();
  if (n.includes('thêm mới') || n.includes('tạo') || n.includes('soạn') || n.includes('duyệt') || n.includes('xuất bản') || n.includes('làm bài') || n.includes('đăng nhập')) {
    return 'P0';
  }
  if (n.includes('sửa') || n.includes('xóa') || n.includes('xếp') || n.includes('chấm') || n.includes('nộp bài') || n.includes('chuyển đổi trạng thái')) {
    return 'P1';
  }
  if (n.includes('xem') || n.includes('tìm kiếm') || n.includes('sắp xếp') || n.includes('xuất excel') || n.includes('đồng bộ')) {
    return 'P1';
  }
  return 'P2';
}

function getTechnique(name) {
  const n = name.toLowerCase();
  if (n.includes('trạng thái') || n.includes('duyệt') || n.includes('luồng') || n.includes('làm bài') || n.includes('nộp bài')) {
    return 'ST';
  }
  if (n.includes('tìm kiếm') || n.includes('sắp xếp') || n.includes('lọc')) {
    return 'DT';
  }
  if (n.includes('xem') || n.includes('chi tiết') || n.includes('giao diện') || n.includes('font')) {
    return 'CL';
  }
  return 'EP';
}

function getCoverageCategory(name) {
  const n = name.toLowerCase();
  if (n.includes('trạng thái') || n.includes('duyệt')) return 'State transition';
  if (n.includes('xuất') || n.includes('in') || n.includes('báo cáo')) return 'Output conformance';
  if (n.includes('phân quyền') || n.includes('tài khoản')) return 'Permission';
  return 'Happy path';
}

function generateCasesForSubsystems(subsystemIds, wavePrefix) {
  const rows = [];
  let seq = 1;

  for (const sub of rawData.subsystems) {
    if (!subsystemIds.includes(sub.stt)) continue;

    if (!sub.groups || sub.groups.length === 0) {
      continue;
    }

    for (const grp of sub.groups) {
      if (!grp.features || grp.features.length === 0) {
        // Create 1 case for group if no detailed features (e.g. Subsystem IX)
        const caseId = `${wavePrefix}-${String(seq).padStart(3, '0')}`;
        seq++;
        rows.push([
          caseId,
          `${sub.stt}.${grp.stt}`,
          `Kiểm tra thông tin [${grp.name}] hiển thị chính xác`,
          'P2',
          'Đăng nhập tài khoản Quản trị viên vào trang quản trị Portal',
          'Dữ liệu hệ thống',
          `1. Truy cập trang Quản trị\n2. Mở mục [${grp.name}]\n3. Kiểm tra thông tin hiển thị`,
          `Hệ thống hiển thị đúng thông số và trạng thái của [${grp.name}], không phát sinh lỗi`,
          'CL',
          'Happy path',
          '',
          ''
        ]);
        continue;
      }

      for (const feat of grp.features) {
        const caseId = `${wavePrefix}-${String(seq).padStart(3, '0')}`;
        seq++;
        const p = getPriority(feat.name, grp.name);
        const tech = getTechnique(feat.name);
        const cat = getCoverageCategory(feat.name);
        const ref = `${sub.stt}.${grp.stt}.${feat.stt}`;
        
        let precondition = 'Đăng nhập tài khoản quản trị / người dùng có thẩm quyền tương ứng';
        let testData = 'QA-AUTOTEST hợp lệ';
        let steps = `1. Điều hướng đến chức năng [${grp.name}] > [${feat.name}]\n2. Thực hiện thao tác hợp lệ theo luồng chuẩn\n3. Xác nhận xử lý`;
        let expected = `Hệ thống thực hiện [${feat.name}] thành công, cập nhật trạng thái và hiển thị dữ liệu chính xác`;

        if (feat.name.toLowerCase().includes('thêm mới') || feat.name.toLowerCase().includes('tạo')) {
          steps = `1. Vào mục [${grp.name}]\n2. Bấm nút [${feat.name}]\n3. Điền các trường thông tin hợp lệ (tiền tố QA-AUTOTEST)\n4. Bấm Lưu/Xác nhận`;
          expected = `Bản ghi mới được tạo thành công, xuất hiện trên danh sách với đầy đủ thông tin`;
        } else if (feat.name.toLowerCase().includes('sửa')) {
          steps = `1. Vào mục [${grp.name}]\n2. Chọn bản ghi cần sửa\n3. Cập nhật thông tin hợp lệ\n4. Bấm Cập nhật/Lưu`;
          expected = `Hệ thống lưu thành công thông tin cập nhật và thông báo hoàn tất`;
        } else if (feat.name.toLowerCase().includes('xóa')) {
          steps = `1. Vào mục [${grp.name}]\n2. Chọn bản ghi cần thao tác [${feat.name}]\n3. Bấm Xóa và xác nhận trên hộp thoại`;
          expected = `Bản ghi được xóa khỏi danh sách thành công, không còn xuất hiện trên giao diện`;
        } else if (feat.name.toLowerCase().includes('tìm kiếm') || feat.name.toLowerCase().includes('lọc')) {
          steps = `1. Vào mục [${grp.name}]\n2. Nhập từ khóa/tiêu chí tìm kiếm hợp lệ\n3. Bấm Tìm kiếm/Lọc`;
          expected = `Hệ thống trả về danh sách kết quả khớp chính xác với tiêu chí tìm kiếm`;
        } else if (feat.name.toLowerCase().includes('xuất excel') || feat.name.toLowerCase().includes('xuất file')) {
          steps = `1. Vào mục [${grp.name}]\n2. Bấm nút [${feat.name}]\n3. Chờ hệ thống tải xuống tệp`;
          expected = `Tệp Excel tải về thành công, mở được và chứa đầy đủ dữ liệu theo danh sách`;
        } else if (feat.name.toLowerCase().includes('xem') || feat.name.toLowerCase().includes('danh sách')) {
          steps = `1. Truy cập mục [${grp.name}]\n2. Xem hiển thị giao diện [${feat.name}]\n3. Kiểm tra phân trang và các cột thông tin`;
          expected = `Danh sách tải thành công, dữ liệu hiển thị rõ ràng, đúng phân trang`;
        }

        rows.push([
          caseId,
          ref,
          `[${grp.name}] - ${feat.name}`,
          p,
          precondition,
          testData,
          steps,
          expected,
          tech,
          cat,
          '',
          ''
        ]);
      }
    }
  }

  return rows;
}

const wave1Rows = generateCasesForSubsystems(['I', 'II', 'VII'], 'PORTAL-W1');
const wave2Rows = generateCasesForSubsystems(['X', 'XI'], 'PORTAL-W2');
const wave3Rows = generateCasesForSubsystems(['III', 'IV', 'V', 'VI', 'VIII', 'IX'], 'PORTAL-W3');

console.log(`Wave 1: ${wave1Rows.length} test cases`);
console.log(`Wave 2: ${wave2Rows.length} test cases`);
console.log(`Wave 3: ${wave3Rows.length} test cases`);
console.log(`Total: ${wave1Rows.length + wave2Rows.length + wave3Rows.length} test cases`);

const wb = XLSX.utils.book_new();

// Sheet Tổng quan
const num = (f) => ({ t: 'n', v: 0, f });
const str = (f) => ({ t: 's', v: '', f });

const OVERVIEW_HEADERS = [
  'STT', 'Wave / Cụm phân hệ', 'Phân hệ bao gồm', 'Tên Sheet',
  'Tổng số Case', 'Passed', 'Failed', 'Blocked', 'Not test', 'Lần chạy cuối', 'Môi trường'
];

const overviewData = [
  OVERVIEW_HEADERS,
  [
    1,
    'Wave 1: Tòa soạn & Nội dung cốt lõi',
    'Phân hệ I, II, VII',
    'Wave 1 - Toa soan',
    num(`COUNTIF('Wave 1 - Toa soan'!A2:A${wave1Rows.length + 1}, "*_*")`),
    num(`COUNTIF('Wave 1 - Toa soan'!K2:K${wave1Rows.length + 1}, "Passed")`),
    num(`COUNTIF('Wave 1 - Toa soan'!K2:K${wave1Rows.length + 1}, "Failed")`),
    num(`COUNTIF('Wave 1 - Toa soan'!K2:K${wave1Rows.length + 1}, "Blocked")`),
    num(`COUNTIF('Wave 1 - Toa soan'!K2:K${wave1Rows.length + 1}, "") + COUNTIF('Wave 1 - Toa soan'!K2:K${wave1Rows.length + 1}, "Not test")`),
    '',
    ''
  ],
  [
    2,
    'Wave 2: Đề thi & Thời khóa biểu',
    'Phân hệ X, XI',
    'Wave 2 - De thi TKB',
    num(`COUNTIF('Wave 2 - De thi TKB'!A2:A${wave2Rows.length + 1}, "*_*")`),
    num(`COUNTIF('Wave 2 - De thi TKB'!K2:K${wave2Rows.length + 1}, "Passed")`),
    num(`COUNTIF('Wave 2 - De thi TKB'!K2:K${wave2Rows.length + 1}, "Failed")`),
    num(`COUNTIF('Wave 2 - De thi TKB'!K2:K${wave2Rows.length + 1}, "Blocked")`),
    num(`COUNTIF('Wave 2 - De thi TKB'!K2:K${wave2Rows.length + 1}, "") + COUNTIF('Wave 2 - De thi TKB'!K2:K${wave2Rows.length + 1}, "Not test")`),
    '',
    ''
  ],
  [
    3,
    'Wave 3: Quản trị, Tương tác & Giám sát',
    'Phân hệ III, IV, V, VI, VIII, IX',
    'Wave 3 - Quan tri',
    num(`COUNTIF('Wave 3 - Quan tri'!A2:A${wave3Rows.length + 1}, "*_*")`),
    num(`COUNTIF('Wave 3 - Quan tri'!K2:K${wave3Rows.length + 1}, "Passed")`),
    num(`COUNTIF('Wave 3 - Quan tri'!K2:K${wave3Rows.length + 1}, "Failed")`),
    num(`COUNTIF('Wave 3 - Quan tri'!K2:K${wave3Rows.length + 1}, "Blocked")`),
    num(`COUNTIF('Wave 3 - Quan tri'!K2:K${wave3Rows.length + 1}, "") + COUNTIF('Wave 3 - Quan tri'!K2:K${wave3Rows.length + 1}, "Not test")`),
    '',
    ''
  ]
];

const wsOverview = XLSX.utils.aoa_to_sheet(overviewData);
wsOverview['!cols'] = [6, 32, 25, 22, 14, 10, 10, 10, 10, 20, 30].map(wch => ({ wch }));
XLSX.utils.book_append_sheet(wb, wsOverview, 'Tổng quan');

// Function sheet helper
function createTcSheet(name, rows) {
  const data = [TC_HEADERS, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = TC_WIDTHS.map(wch => ({ wch }));
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };
  XLSX.utils.book_append_sheet(wb, ws, name);
}

createTcSheet('Wave 1 - Toa soan', wave1Rows);
createTcSheet('Wave 2 - De thi TKB', wave2Rows);
createTcSheet('Wave 3 - Quan tri', wave3Rows);

// Report sheet
const REPORT_HEADERS = [
  'Thời điểm chạy', 'Môi trường (URL)', 'Tài khoản (alias)', 'Wave / Phân hệ',
  'ID case', 'Trạng thái', 'Mã bug / Link Azure', 'Ghi chú'
];
const wsReport = XLSX.utils.aoa_to_sheet([REPORT_HEADERS]);
wsReport['!cols'] = [20, 32, 18, 22, 18, 12, 30, 40].map(wch => ({ wch }));
wsReport['!freeze'] = { xSplit: 0, ySplit: 1 };
XLSX.utils.book_append_sheet(wb, wsReport, 'Report');

// Write workbook
XLSX.writeFile(wb, OUTPUT_PATH);
console.log(`Successfully generated ${OUTPUT_PATH}`);
