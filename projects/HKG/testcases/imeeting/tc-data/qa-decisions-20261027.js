'use strict';
const rules={
  "HKG_MC_67": [
    "Bộ lọc vai trò mặc định chưa chọn, placeholder Lọc theo vai trò",
    "Mặc định hiện Lọc theo vai trò, không yêu cầu Chọn tất cả. Có Chủ trì, Thư ký, Người tham dự, Đơn vị tham dự, Khách mời, Hỗ trợ."
  ],
  "HKG_DHP_61": [
    "Kết thúc điểm danh thì không được điểm danh hộ nữa",
    "Sau Kết thúc điểm danh, Chủ trì không còn điểm danh hộ được; không cập nhật trạng thái bằng thao tác này. Áp mọi màn điểm danh hộ cùng phạm vi."
  ],
  "HKG_DHP_75": [
    null,
    "Dữ liệu đối chứng: ND1 có thanh_vien, ND2 có ho_tro; hai tập khác nhau. Lọc ND1 phải có thanh_vien và không có ho_tro. Phải verify phân công đã lưu trước khi đo UI."
  ],
  "HKG_DHP_76": [
    null,
    "Với ND1 có thanh_vien và ND2 có ho_tro, chọn cả hai phải có cả hai, không nhân đôi. Phải verify hai tập khác nhau trước khi đo."
  ],
  "HKG_DHP_84": [
    null,
    "Đọc trực tiếp giá trị mặc định và danh sách lựa chọn của ô Nội dung trong popup Thêm thành phần; không thay bằng regex trên toàn trang. Kỳ vọng mặc định trống theo case hiện tại; chụp bằng chứng đúng control."
  ],
  "HKG_DHP_85": [
    "Popup Thêm thành phần: Nội dung chỉ chọn một giá trị",
    "Ô Nội dung là chọn đơn: chọn mục khác thay mục cũ, không có hai lựa chọn đồng thời."
  ],
  "HKG_DBP_06": [
    "Mở rộng panel Diễn biến, không bắt buộc nút Trình chiếu riêng",
    "Có Mở rộng và thu về; không yêu cầu nút Trình chiếu riêng."
  ],
  "HKG_DBP_43": [
    "Không gửi đăng ký phát biểu rỗng",
    "Nội dung phát biểu bắt buộc. Rỗng không gửi được, không tạo đăng ký. Áp mọi màn gửi phát biểu cùng kiểu; khoảng trắng theo D-80."
  ],
  "HKG_DBP_54": [
    "Được duyệt thêm khi đang có người phát biểu",
    "Chủ trì được duyệt đăng ký khác trong lúc một người đang phát biểu. Không suy rằng hai người cùng Đang phát biểu; kiểm đúng thao tác Duyệt."
  ],
  "HKG_DBP_68": [
    "Được chỉ định người tiếp theo khi đang có người phát biểu",
    "Chủ trì được chỉ định người tiếp theo khi đang có người phát biểu. Phải dựng và đọc lại trạng thái người đang phát biểu trước thao tác."
  ],
  "HKG_DBP_69": [
    "Chỉ định phát biểu chỉ chọn người, không có ô nhập nội dung",
    "Chỉ định chỉ chọn người, không yêu cầu nhập nội dung; không thiếu chức năng vì không có ô nội dung."
  ],
  "HKG_DBP_73": [
    "Chỉ định phát biểu không có ô nội dung để nhập khoảng trắng",
    "Không yêu cầu ô nội dung chỉ định; kiểm lối chỉ định bằng chọn người, không tìm hoặc nhập vào ô không tồn tại."
  ],
  "HKG_DBP_75": [
    "Chỉ định phát biểu không có ô nội dung để nhập chuỗi dài",
    "Không yêu cầu ô nội dung chỉ định; không áp phép đo 5.000 ký tự lên ô không tồn tại."
  ],
  "HKG_LH_17": [
    "Year: bấm ngày chuyển sang chế độ Day",
    "Bấm ngày trong Year phải chuyển sang Day của đúng ngày được bấm."
  ],
  "HKG_LH_20": [
    "Lịch mặc định Tuần, tuần bắt đầu Chủ nhật, giờ 24h",
    "Mở lịch mặc định Week/Tuần; tuần bắt đầu Chủ nhật, giờ 24h theo R-11. Áp lịch cá nhân và lịch đơn vị cùng component."
  ],
  "HKG_LH_23": [
    "Chuyển Month sang Day giữ ngữ cảnh ngày đang xem",
    "Chuyển từ Month tháng sau sang Day giữ ngày thuộc ngữ cảnh tháng đang xem, không bắt buộc về hôm nay."
  ],
  "HKG_LH_25": [
    "F5 lịch đưa về Tuần hiện tại mặc định",
    "Sau Month và Next rồi F5, về Week/Tuần hiện tại mặc định; không bắt buộc giữ chế độ và tháng cũ. Áp lịch cá nhân và đơn vị."
  ],
  "HKG_LH_29": [
    "Giờ trên lịch hiển thị theo múi giờ máy",
    "Cùng thời điểm phiên: UTC+7 hiển thị 09:00-11:00 thì UTC hiển thị 02:00-04:00. Theo múi giờ máy, không cố định giờ Việt Nam. Trả múi giờ sau case, kể cả lỗi."
  ],
  "HKG_LH_30": [
    "Phiên qua đêm hiển thị trên cả hai ngày ở Week, Month và Agenda",
    "Phiên 22:00 đến 01:00 hôm sau phải hiện đủ trên cả hai ngày ở Week, Month và Agenda. Không kết luận mất sự kiện chỉ từ bộ đếm selector; đối chiếu đúng ngày, ID và ảnh."
  ],
  "HKG_LH_31": [
    "Phiên nhiều ngày hiển thị thành dải xuyên suốt các ngày",
    "Phiên nhiều ngày hiển thị thành dải bao phủ các ngày từ bắt đầu đến kết thúc ở Week và Month. Không yêu cầu một bản ghi lặp cho từng ngày; không mất sự kiện."
  ],
  "HKG_DBP_29": [
    "Phát biểu đã gửi không được Sửa, Thu hồi hoặc Hủy đăng ký",
    "Phát biểu chỉ gửi; sau gửi không có và không thực hiện được Sửa, Thu hồi hoặc Hủy đăng ký. Kiểm trên người gửi và màn Chủ trì đối với đăng ký đó. Không áp lên diễn biến thông thường do Chủ trì/Thư ký nhập."
  ],
  "HKG_DBP_30": [
    "Phát biểu đã gửi không được Sửa, Thu hồi hoặc Hủy đăng ký",
    "Phát biểu chỉ gửi; sau gửi không có và không thực hiện được Sửa, Thu hồi hoặc Hủy đăng ký. Kiểm trên người gửi và màn Chủ trì đối với đăng ký đó. Không áp lên diễn biến thông thường do Chủ trì/Thư ký nhập."
  ],
  "HKG_DBP_50": [
    "Phát biểu đã gửi không được Sửa, Thu hồi hoặc Hủy đăng ký",
    "Phát biểu chỉ gửi; sau gửi không có và không thực hiện được Sửa, Thu hồi hoặc Hủy đăng ký. Kiểm trên người gửi và màn Chủ trì đối với đăng ký đó. Không áp lên diễn biến thông thường do Chủ trì/Thư ký nhập."
  ],
  "HKG_DBP_95": [
    "Phát biểu đã gửi không được Sửa, Thu hồi hoặc Hủy đăng ký",
    "Phát biểu chỉ gửi; sau gửi không có và không thực hiện được Sửa, Thu hồi hoặc Hủy đăng ký. Kiểm trên người gửi và màn Chủ trì đối với đăng ký đó. Không áp lên diễn biến thông thường do Chủ trì/Thư ký nhập."
  ],
  "HKG_DBP_96": [
    "Phát biểu đã gửi không được Sửa, Thu hồi hoặc Hủy đăng ký",
    "Phát biểu chỉ gửi; sau gửi không có và không thực hiện được Sửa, Thu hồi hoặc Hủy đăng ký. Kiểm trên người gửi và màn Chủ trì đối với đăng ký đó. Không áp lên diễn biến thông thường do Chủ trì/Thư ký nhập."
  ],
  "HKG_DBP_99": [
    "Phát biểu đã gửi không được Sửa, Thu hồi hoặc Hủy đăng ký",
    "Phát biểu chỉ gửi; sau gửi không có và không thực hiện được Sửa, Thu hồi hoặc Hủy đăng ký. Kiểm trên người gửi và màn Chủ trì đối với đăng ký đó. Không áp lên diễn biến thông thường do Chủ trì/Thư ký nhập."
  ]
};
const speech=new Set(["HKG_DBP_29","HKG_DBP_30","HKG_DBP_50","HKG_DBP_95","HKG_DBP_96","HKG_DBP_99"]);
function apply(items){for(const t of items){const rule=rules[t.id];if(!rule)continue;const [title,expected]=rule;if(title)t.caseName=title;const old=String(t.expectedResult||'');const ci=old.indexOf('Đóng mọi cửa sổ');const cleanup=ci>=0?old.slice(ci):'Sau case dọn đúng dữ liệu QA-AUTOTEST của case bằng API, đọc lại 0; còn thì CLEANUP_FAILED.';t.expectedResult=expected+' (QA D-94, 27/10/2026 · đo/cập nhật TC 03/12/2026).\n'+cleanup;t.ref=String(t.ref||'')+' · D-94';if(speech.has(t.id)){const lines=String(t.steps||'').split('\n');let cut=lines.findIndex((s,i)=>i>3&&/More.*Chỉnh sửa|Hủy phát biểu|Hủy đăng ký|Thu hồi|sửa nội dung.*đăng ký|đăng ký đã.*hủy/i.test(s));if(cut<0)cut=lines.length;t.steps=lines.slice(0,cut).join('\n')+'\nKiểm trên dòng phát biểu đã gửi, mở menu nếu có: không có Sửa/Thu hồi/Hủy đăng ký; kiểm cả người gửi và Chủ trì; F5 đối chiếu nội dung gốc.';}if(['HKG_DBP_69','HKG_DBP_73','HKG_DBP_75'].includes(t.id))t.steps=String(t.steps).split('\n').filter(l=>!/(nhập.*nội dung.*chỉ định|nội dung.*5[.,]000|nội dung.*khoảng trắng)/i.test(l)).join('\n')+'\nChọn một người đủ điều kiện rồi Chỉ định phát biểu; kiểm không yêu cầu nhập nội dung.';}return items;}
module.exports={apply,rules};

// D94_CALENDAR_RELATED: cùng component trên lịch cá nhân/đơn vị.
const baseApply=module.exports.apply;
module.exports.apply=function(items){baseApply(items);for(const t of items)if(["HKG_LH_01","HKG_LH_52","HKG_LH_58"].includes(t.id)){t.ref+=' · D-94';t.expectedResult+='\nCùng component lịch theo D-94: mở mặc định Tuần; F5 về Tuần hiện tại; giờ hiển thị theo múi giờ máy. Phiên qua đêm phải hiện cả hai ngày, phiên nhiều ngày thành dải xuyên ngày. Không hỏi lại chỉ vì lịch đơn vị khác lịch cá nhân.';}return items;};
