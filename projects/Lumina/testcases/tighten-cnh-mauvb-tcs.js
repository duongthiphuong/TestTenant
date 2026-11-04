/**
 * Siết bộ TC CNH/MAUVB: reset Pass giả, sửa expected vi phạm K-01,
 * bổ sung case theo UI thật + blueprint CROSS.
 *
 *   node projects/Lumina/testcases/tighten-cnh-mauvb-tcs.js
 */
'use strict';

const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const REVIEW = path.join(__dirname, '..', 'docs', 'REVIEW-TIGHTEN-CNH-MAUVB-2026-10-29.md');

const H = [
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
  'Kết quả thực tế',
];

function cellText(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.text) return String(v.text);
  if (typeof v === 'object' && v.richText) return v.richText.map((x) => x.text).join('');
  return String(v);
}

function applyFixes(ws, fixesById) {
  let n = 0;
  ws.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const id = cellText(row.getCell(1).value);
    const fix = fixesById[id];
    if (!fix) return;
    for (const [col, val] of Object.entries(fix)) {
      row.getCell(Number(col)).value = val;
    }
    n++;
  });
  return n;
}

function resetKL(ws) {
  let n = 0;
  ws.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const id = cellText(row.getCell(1).value);
    if (!id || !/^(CNH_|MAUVB_|CROSS_)/.test(id)) return;
    row.getCell(11).value = null;
    row.getCell(12).value = null;
    n++;
  });
  return n;
}

function appendCases(ws, cases) {
  let last = ws.rowCount;
  for (const c of cases) {
    last += 1;
    const row = ws.getRow(last);
    const vals = [c.id, c.ref, c.name, c.pri, c.pre, c.data, c.steps, c.exp, c.tech, c.cov, null, null];
    vals.forEach((v, i) => {
      row.getCell(i + 1).value = v;
    });
    row.commit();
  }
}

(async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const cnh = wb.getWorksheet('Cá nhân hóa AI');
  const mau = wb.getWorksheet('Mẫu văn bản Word');
  if (!cnh || !mau) throw new Error('Thiếu sheet CNH/MAUVB');

  const resetCnh = resetKL(cnh);
  const resetMau = resetKL(mau);

  const cnhFixes = {
    CNH_15: {
      3: 'Chuyên môn nghiệp vụ: chuỗi dài thăm dò — quan sát (không tự BVA số)',
      4: 'P2',
      6: 'Chuỗi thăm dò ~500–2000 ký tự (không lấy làm ngưỡng sản phẩm)',
      8:
        '[PENDING Q&A Q-LUM-26] Spec chưa chốt MAX chuyên môn. Chấm: không 500; lưu được hoặc có message rõ. Không Pass/Fail theo số 1000/2000 tự đặt. Cột K = Blocked đến khi có MAX.',
      9: 'EP',
      10: 'Validation',
    },
    CNH_40: {
      5:
        '- Đăng nhập user_A\n- Công tắc thông tin cá nhân/chuyên môn BẬT và đã Lưu\n- Dùng trợ lý scope=personal, access_origin=owned (KHÔNG dùng trợ lý team shared/viewer — đã quan sát lỗi sinh trên [AI] QC Technology)',
      8:
        'AI trả lời xong (không báo «Đã có lỗi khi sinh…»). Nội dung có dấu hiệu dùng hồ sơ đang bật (họ tên và/hoặc chức vụ/chuyên môn). [PENDING Q-LUM-27] Không chấm «đủ chuyên ngành» nếu PO chưa tiêu chí — thu artifact.',
    },
    CNH_41: {
      5:
        '- Công tắc cá nhân hóa đang TẮT và đã Lưu\n- Trợ lý personal/owned\n- Cùng kiểu câu hỏi với CNH_40',
      8:
        'AI trả lời được. Không nêu đúng họ tên/SĐT/ngày sinh từ hồ sơ đã tắt. [PENDING Q-LUM-27] Mức «trung tính» ghi quan sát, không Pass cứng theo checklist nghề.',
    },
    CNH_43: {
      8:
        'Thu 2 artifact A/B cùng câu hỏi. Có phân hóa góc nhìn hoặc ít nhất không lẫn lịch sử phiên. [PENDING Q-LUM-27/29] Không Pass «đủ chuyên ngành» khi chưa tiêu chí PO — cột K Blocked phần chấm chất lượng nếu chỉ có artifact.',
    },
  };

  const mauFixes = {
    MAUVB_03: {
      3: 'Tải lên mẫu Word hợp lệ (.docx nhỏ thăm dò) qua «+ Thêm mẫu»',
      5: '- Đăng nhập quyền tạo mẫu\n- Có file .docx thăm dò tiền tố QA-AUTOTEST\n- Mở /danh-muc/mau-word',
      6: 'Tạo mới trong case, tiền tố QA-AUTOTEST, không dùng bản ghi có sẵn. File .docx < vài MB thăm dò (không lấy 10MB làm MAX sản phẩm).',
      7:
        '1. Bấm «+ Thêm mẫu»\n2. Chọn/upload file .docx hợp lệ\n3. Nhập tên QA-AUTOTEST-*\n4. Lưu\n5. Đọc lại danh sách',
      8: 'Mẫu xuất hiện trong danh mục với tên đã đặt. Không lỗi 5xx. Sau case: xóa QA-AUTOTEST-* và đọc lại xác nhận mất (D-02) trừ khi SKIP_CLEANUP.',
    },
    MAUVB_10: {
      3: 'Upload mẫu vượt dung lượng tối đa — bị từ chối',
      4: 'P2',
      6: '[PENDING Q&A Q-LUM-23] Chưa có MAX_SIZE trong spec — không bịa 50MB',
      7:
        '1. Xác nhận MAX_SIZE từ PO/Dev (Q-LUM-23)\n2. Nếu chưa có số → dừng, ghi Blocked\n3. Nếu có số: tải file MAX+1 byte / đúng đuôi .docx',
      8: 'Blocked đến khi Q-LUM-23 chốt MAX_SIZE. Khi đã có số: từ chối rõ, không lưu mẫu rác, không treo UI.',
      9: 'EP',
      10: 'Validation',
    },
    MAUVB_17: {
      7:
        '1. Mở trợ lý personal/owned, hội thoại mới\n2. Focus ô chat\n3. Gõ «/»\n4. Quan sát menu Lệnh nhanh',
      8:
        'Hiện menu Lệnh nhanh có mục liên quan mẫu (vd /mau — Mẫu Word). Không bắt buộc liệt kê hết tên mẫu ngay tại cấp «/» (UI thực tế: / → /mau → loại VB).',
    },
    MAUVB_21: {
      7:
        '1. Gõ «/» rồi chọn «/mau» (hoặc gõ /mau)\n2. Chọn một loại/mẫu (vd Công văn / Giấy nghỉ phép)\n3. Quan sát ô chat\n4. Không click suggestion «Báo cáo tình hình kinh doanh» (điều hướng sang Công cụ)',
      8: 'Chip/Tag mẫu (hoặc loại mẫu) hiện trong ô chat, có thể hủy bằng (X). Vẫn ở /tro-chuyen.',
    },
    MAUVB_24: {
      3: 'Cung cấp đủ thông tin: AI sinh VB theo mẫu đã chọn và cho tải file',
      5:
        '- Trợ lý personal/owned\n- Đã chọn mẫu/chip (MAUVB_21)\n- Công tắc cá nhân hóa theo data case\n- Không assert NĐ 30 từ trí nhớ (thiếu legal_refs)',
      8:
        'AI hoàn tất (không «Đã có lỗi khi sinh…»). Có dấu hiệu file/tải .docx hoặc nội dung VB điền ngày/lý do đã cung cấp. [PENDING legal_refs / Q-LUM-23] Không Pass cứng «đúng thể thức NĐ 30/2020» nếu chưa trích điều khoản trong repo.',
    },
    MAUVB_27: {
      8:
        'Tải được file .docx, mở được (Word/WPS/LibreOffice), không báo file hỏng. [PENDING Q-LUM-23 / legal_refs] Font/căn lề/NĐ 30 chỉ ghi quan sát, không Pass pháp lý khi chưa có tiêu chí trong legal_refs.',
    },
  };

  const n1 = applyFixes(cnh, cnhFixes);
  const n2 = applyFixes(mau, mauFixes);

  const newCnh = [
    {
      id: 'CNH_46',
      ref: 'YC-2 · UI Tag',
      name: 'Chức vụ/Lĩnh vực dạng Tag/Select: chọn gợi ý và lưu thành công',
      pri: 'P0',
      pre: '- Mở modal Hồ sơ cá nhân hóa\n- Ô Chức vụ là tag/select (không phải input thuần)',
      data: 'Chọn từ gợi ý hoặc nhập tag «Kế toán viên QA-AUTOTEST»',
      steps:
        '1. Mở hồ sơ\n2. Thêm/chọn tag Chức vụ\n3. Thêm/chọn tag Lĩnh vực\n4. Lưu\n5. Mở lại modal',
      exp: 'Lưu thành công; tag hiển thị lại đúng. Không Fail vì không tìm thấy input[placeholder*=chức vụ].',
      tech: 'CL',
      cov: 'UI Control',
    },
    {
      id: 'CNH_47',
      ref: 'YC-2 · E-02 bot',
      name: 'Điều kiện chạy AI CNH: trợ lý personal/owned trả lời được; ghi nhận bot team shared nếu lỗi sinh',
      pri: 'P0',
      pre: '- Có ≥1 trợ lý personal owned\n- Có thể quan sát [AI] QC Technology (team/shared/viewer) nếu còn trên tenant',
      data: 'Cùng 1 câu: «Xin chào, tôi là ai?»',
      steps:
        '1. Chat trên trợ lý personal/owned → ghi kết quả\n2. (Tuỳ chọn) Chat cùng câu trên trợ lý team shared\n3. So sánh',
      exp: 'Personal/owned: có phản hồi hợp lệ (không lỗi sinh hệ thống). Nếu team shared lỗi sinh → ghi Potential Failure + chat_id, không đổ oan cho CNH hồ sơ.',
      tech: 'EG',
      cov: 'Environment / Isolation',
    },
  ];

  const newMau = [
    {
      id: 'MAUVB_31',
      ref: 'YC-1 · UI /mau',
      name: 'Luồng lệnh nhanh: «/» → «/mau» → chọn loại văn bản',
      pri: 'P0',
      pre: '- Trợ lý personal/owned\n- Hội thoại mới',
      data: 'Gõ / rồi /mau; chọn «Công văn» hoặc «Giấy nghỉ phép»',
      steps:
        '1. Gõ /\n2. Chọn /mau\n3. Chọn một loại trong danh sách\n4. Xác nhận chip trên ô chat',
      exp: 'Sau /mau hiện danh sách loại/mẫu; chọn xong có chip; không điều hướng sang /cong-cu.',
      tech: 'CL',
      cov: 'UI Control',
    },
    {
      id: 'MAUVB_32',
      ref: 'YC-1 · B1',
      name: 'Nút «+ Thêm mẫu» mở form/modal upload (không lộ input file sẵn trên bảng)',
      pri: 'P1',
      pre: '- /danh-muc/mau-word',
      data: '—',
      steps:
        '1. Quan sát bảng danh mục\n2. Bấm «+ Thêm mẫu»\n3. Quan sát form/modal và input file',
      exp: 'Hiện form thêm mẫu; có chỗ chọn file .docx. Không Blocked chỉ vì trang list không có input[type=file] lộ sẵn.',
      tech: 'CL',
      cov: 'UI Control',
    },
    {
      id: 'CROSS_01',
      ref: 'Blueprint C1',
      name: 'Xuất mẫu khi công tắc chuyên môn BẬT: nội dung phản ánh hồ sơ (họ tên/chức vụ) nếu mẫu có chỗ người làm đơn',
      pri: 'P0',
      pre: '- CNH công tắc chuyên môn/cá nhân BẬT\n- MAUVB đã chọn mẫu\n- Trợ lý personal/owned',
      data: 'Yêu cầu nghỉ phép đủ ngày + lý do; hồ sơ đã có chức vụ',
      steps:
        '1. Bật cá nhân hóa + Lưu\n2. /mau chọn mẫu\n3. Gửi yêu cầu đủ thông tin\n4. Đọc nội dung/file',
      exp: 'Có phản hồi hoàn tất. Nếu có trường người làm đơn: thấy họ tên hoặc chức vụ từ hồ sơ, hoặc AI hỏi xác nhận. Không lỗi sinh hệ thống.',
      tech: 'CROSS',
      cov: 'Integration',
    },
    {
      id: 'CROSS_02',
      ref: 'Blueprint C2 · D-02',
      name: 'Cleanup: xóa mẫu QA-AUTOTEST-* sau case và đọc lại xác nhận đã mất',
      pri: 'P1',
      pre: '- Đã tạo ≥1 mẫu tên QA-AUTOTEST-* trong lượt chạy\n- Trừ khi user nói SKIP_CLEANUP trong lượt',
      data: 'Prefix QA-AUTOTEST-',
      steps:
        '1. Xóa từng mẫu QA-AUTOTEST-* (UI hoặc API)\n2. Lọc/tìm lại đúng tên\n3. Ghi số còn sót',
      exp: 'Không còn bản ghi đúng tên. Còn sót → CLEANUP_FAILED. SKIP_CLEANUP thì cột K = Not test + ghi rõ.',
      tech: 'ST',
      cov: 'Data Integrity',
    },
  ];

  // tránh trùng ID nếu chạy lại script
  const existing = new Set();
  cnh.eachRow((row, n) => {
    if (n > 1) existing.add(cellText(row.getCell(1).value));
  });
  mau.eachRow((row, n) => {
    if (n > 1) existing.add(cellText(row.getCell(1).value));
  });

  appendCases(
    cnh,
    newCnh.filter((c) => !existing.has(c.id))
  );
  appendCases(
    mau,
    newMau.filter((c) => !existing.has(c.id))
  );

  // Tổng quan — cập nhật số lượng, xóa Pass 100% giả
  const tong = wb.getWorksheet('Tổng quan');
  if (tong) {
    let cnhCount = 0;
    let mauCount = 0;
    cnh.eachRow((row, n) => {
      if (n > 1 && /^CNH_/.test(cellText(row.getCell(1).value))) cnhCount++;
    });
    mau.eachRow((row, n) => {
      if (n > 1 && /^(MAUVB_|CROSS_)/.test(cellText(row.getCell(1).value))) mauCount++;
    });
    tong.getRow(2).getCell(2).value = cnhCount;
    tong.getRow(2).getCell(3).value = 0;
    tong.getRow(2).getCell(4).value = 0;
    tong.getRow(2).getCell(5).value = 0;
    tong.getRow(2).getCell(6).value = cnhCount;
    tong.getRow(2).getCell(7).value = '0% (chưa chạy lại sau siết TC)';
    tong.getRow(3).getCell(2).value = mauCount;
    tong.getRow(3).getCell(3).value = 0;
    tong.getRow(3).getCell(4).value = 0;
    tong.getRow(3).getCell(5).value = 0;
    tong.getRow(3).getCell(6).value = mauCount;
    tong.getRow(3).getCell(7).value = '0% (chưa chạy lại sau siết TC)';
    tong.getRow(4).getCell(2).value = cnhCount + mauCount;
    tong.getRow(4).getCell(3).value = 0;
    tong.getRow(4).getCell(7).value = 'Chờ run 2026-10-29';
  }

  // Tránh Excel mở trắng: ExcelJS đôi khi ghi defaultRowHeight=0.
  wb.eachSheet((ws) => {
    ws.properties.defaultRowHeight = 18;
  });

  // Ghi thẳng vào workbook chính (temp → rename) — không tạo bản .tightened song song.
  const tmp = XLSX + '.tmp.xlsx';
  await wb.xlsx.writeFile(tmp);
  try {
    fs.renameSync(tmp, XLSX);
  } catch (e) {
    try {
      fs.copyFileSync(tmp, XLSX);
      fs.unlinkSync(tmp);
    } catch (e2) {
      console.error('FAILED_WRITE_MAIN', XLSX, e2.message, '(giữ temp:', tmp + ')');
      throw e2;
    }
  }
  console.log('OVERWROTE', XLSX);

  const review = `# Review siết TC CNH/MAUVB — 2026-10-29

User yêu cầu: review chặt + bổ sung rồi run lại (ủy quyền sửa trong cùng lượt).

## Phát hiện đã sửa vào Excel

| # | Mức | Vấn đề | Sửa |
|---|---|---|---|
| 1 | Critical | 75/75 cột K = Passed (Pass giả) | Reset K/L trống toàn bộ CNH/MAUVB/CROSS |
| 2 | Major | MAUVB_10 tự ngưỡng 50MB | Expected Blocked đến Q-LUM-23 |
| 3 | Major | MAUVB_03 tự «< 10MB» | Đổi thành file thăm dò; upload qua «+ Thêm mẫu» |
| 4 | Major | MAUVB_24/27 assert NĐ 30 không legal_refs | Bỏ Pass pháp lý; PENDING |
| 5 | Major | CNH_15 BVA 1000–2000 không spec | EP + Blocked đến Q-LUM-26 |
| 6 | Major | CNH_40/41/43 expected «đủ nghề» | Artifact + Q-LUM-27; pre: trợ lý personal |
| 7 | Major | MAUVB_17/21 lệch UI thật (/ → /mau) | Sửa steps/expected theo UI |
| 8 | Gap | Thiếu CROSS_01/02, Tag chức vụ, nút Thêm mẫu, bot personal vs team | Thêm CNH_46/47, MAUVB_31/32, CROSS_01/02 |

## Reset
- CNH K/L: ${resetCnh} dòng
- MAUVB K/L: ${resetMau} dòng
- Fixes áp: CNH ${n1} · MAUVB ${n2}

## Case mới
- CNH_46, CNH_47
- MAUVB_31, MAUVB_32, CROSS_01, CROSS_02

## Chưa mở rộng (đúng blueprint Đề xuất)
A6–A7, B4–B5, B8–B10 vẫn Not test / treo Q-LUM.
`;

  fs.writeFileSync(REVIEW, review, 'utf8');
  console.log(review);
  console.log('Wrote', XLSX, '(nguồn chính duy nhất)');
  console.log('Wrote', REVIEW);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
