/** Shared R-97 case list for CongDuc QC admin lists. */
export const BASE = 'https://congduc-qc.qchub.vn';
export const B_PATH = '/Admin/Merit/CongDuc/Dashboard';
export const B_NAME = 'Tổng quan công đức';
export const KEYWORD = 'R97KHONGCO';

export const CASES = [
  { id: 'CDR97_01', name: 'Quản lý công đức', path: '/Admin/Merit/CongDuc/CongDuc', sheet: 'Quan-tri-CongDuc' },
  { id: 'CDR97_02', name: 'Bảng vàng công đức', path: '/Admin/Merit/CongDuc/BangVang', sheet: 'Quan-tri-CongDuc' },
  { id: 'CDR97_03', name: 'Tổng quan thu chi', path: '/Admin/Merit/CongDuc/ThuChi', sheet: 'Quan-tri-Thu-Chi-Quy' },
  { id: 'CDR97_04', name: 'Quản lý thu', path: '/Admin/Merit/CongDuc/Thu', sheet: 'Quan-tri-Thu-Chi-Quy' },
  { id: 'CDR97_05', name: 'Quản lý chi', path: '/Admin/Merit/CongDuc/Chi', sheet: 'Quan-tri-Thu-Chi-Quy' },
  { id: 'CDR97_06', name: 'Tổng quan hiện vật', path: '/Admin/Merit/CongDuc/HienVat/TongQuan', sheet: 'Quan-tri-Hien-Vat-Kho' },
  { id: 'CDR97_07', name: 'Loại hiện vật', path: '/Admin/Merit/CongDuc/HienVat', sheet: 'Quan-tri-Hien-Vat-Kho' },
  { id: 'CDR97_08', name: 'Báo cáo tài chính', path: '/Admin/Merit/CongDuc/BaoCao', sheet: 'Quan-tri-Thu-Chi-Quy' },
  { id: 'CDR97_09', name: 'Các mục Nội dung', path: '/Admin/Contents/ContentItems', sheet: 'Quan-tri-Noi-Dung-CMS' },
  { id: 'CDR97_10', name: 'Menu', path: '/Admin/Contents/ContentItems/Menu', sheet: 'Quan-tri-Noi-Dung-CMS' },
  { id: 'CDR97_11', name: 'Loại Nội dung', path: '/Admin/ContentTypes/List', sheet: 'CTT-HeThong-CaiDat' },
  { id: 'CDR97_12', name: 'Phần Nội dung', path: '/Admin/ContentTypes/ListParts', sheet: 'CTT-HeThong-CaiDat' },
  { id: 'CDR97_13', name: 'Quảng cáo', path: '/Admin/Contents/ContentItems/Advertisement', sheet: 'Quan-tri-Noi-Dung-CMS' },
  { id: 'CDR97_14', name: 'Chiến dịch', path: '/Admin/Contents/ContentItems/AdvertisingCampaign', sheet: 'Quan-tri-Noi-Dung-CMS' },
  { id: 'CDR97_15', name: 'Văn bản / Tư liệu', path: '/Admin/VanBan', sheet: 'Quan-tri-Noi-Dung-CMS' },
  { id: 'CDR97_16', name: 'Tin tức', path: '/Admin/TinTuc', sheet: 'Quan-tri-Noi-Dung-CMS' },
  { id: 'CDR97_17', name: 'Bình luận', path: '/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index', sheet: 'Quan-tri-Noi-Dung-CMS' },
  { id: 'CDR97_18', name: 'Email bị chặn', path: '/Admin/Portal.Core.Modules.Comment/BlockedEmailAdmin/Index', sheet: 'Quan-tri-Noi-Dung-CMS' },
  { id: 'CDR97_19', name: 'Indexes', path: '/Admin/indexing', sheet: 'CTT-HeThong-CaiDat' },
  { id: 'CDR97_20', name: 'All Queries', path: '/Admin/Queries/Index', sheet: 'CTT-HeThong-CaiDat' },
  { id: 'CDR97_21', name: 'Hỏi đáp', path: '/Admin/HoiDap', sheet: 'Quan-tri-Noi-Dung-CMS' },
  { id: 'CDR97_22', name: 'Thống kê nhuận bút', path: '/Admin/NhuanBut/ThongKe', sheet: 'CTT-BienTap-NhuanBut' },
  { id: 'CDR97_23', name: 'Nhuận bút bài viết', path: '/Admin/NhuanBut/BaiViet', sheet: 'CTT-BienTap-NhuanBut' },
  { id: 'CDR97_24', name: 'Cộng tác viên', path: '/Admin/NhuanBut/CongTacVien', sheet: 'CTT-BienTap-NhuanBut' },
  { id: 'CDR97_25', name: 'Đơn giá nhuận bút', path: '/Admin/NhuanBut/DonGia', sheet: 'CTT-BienTap-NhuanBut' },
  { id: 'CDR97_26', name: 'Vai trò nhuận bút', path: '/Admin/NhuanBut/VaiTro', sheet: 'CTT-BienTap-NhuanBut' },
  { id: 'CDR97_27', name: 'Đồng bộ nội dung', path: '/Admin/DongBo/NoiDung', sheet: 'CTT-BienTap-NhuanBut' },
  { id: 'CDR97_28', name: 'Nội dung đơn vị cấp dưới', path: '/Admin/DonVi/NoiDung', sheet: 'CTT-BienTap-NhuanBut' },
  { id: 'CDR97_29', name: 'Người dùng', path: '/Admin/Users/Index', sheet: 'Phan-quyen-Va-Audit' },
  { id: 'CDR97_30', name: 'Vai trò', path: '/Admin/Roles/Index', sheet: 'Phan-quyen-Va-Audit' },
  { id: 'CDR97_31', name: 'Inventory', path: '/Admin/Devices', sheet: 'Host-ThietBi-IoT' },
  { id: 'CDR97_32', name: 'Tra cứu', path: '/Admin/PaymentEvents', sheet: 'Cau-hinh-Va-Van-Hanh' },
  { id: 'CDR97_33', name: 'Thư viện', path: '/Admin/Media', sheet: 'CTT-HeThong-CaiDat' },
  { id: 'CDR97_34', name: 'Hồ sơ tài nguyên', path: '/Admin/MediaProfiles', sheet: 'CTT-HeThong-CaiDat' },
  { id: 'CDR97_35', name: 'Công thức', path: '/Admin/Recipes', sheet: 'CTT-HeThong-CaiDat' },
  { id: 'CDR97_36', name: 'Lịch sử hoạt động', path: '/Admin/AuditTrail', sheet: 'Phan-quyen-Va-Audit' },
  { id: 'CDR97_37', name: 'Tác vụ Chạy nền', path: '/Admin/BackgroundTasks', sheet: 'CTT-HeThong-CaiDat' },
  { id: 'CDR97_38', name: 'Tính năng', path: '/Admin/Features', sheet: 'CTT-HeThong-CaiDat' },
];

export function tcRow(c) {
  return {
    id: c.id,
    ref: 'R-97 / checklist 13.2 · mục 20 #16',
    caseName: `[${c.name}] Lọc/search rồi sang màn khác, quay lại → bộ lọc về mặc định`,
    priority: 'P1',
    prerequisites: 'Đã đăng nhập quản trị alias host_admin_qc trên https://congduc-qc.qchub.vn',
    testData: `Từ khóa thăm dò ${KEYWORD}; hoặc chọn giá trị lọc khác mặc định`,
    steps: [
      `1. Mở màn «${c.name}» bằng menu trái.`,
      '2. Ghi nhận ô tìm / bộ lọc / danh sách mặc định.',
      `3. Nhập từ khóa ${KEYWORD} hoặc đổi bộ lọc khác mặc định, áp dụng lọc.`,
      `4. Sang màn «${B_NAME}» bằng menu.`,
      `5. Quay lại màn «${c.name}» bằng menu.`,
      '6. Quan sát ô tìm, bộ lọc, danh sách và trang.',
    ].join('\n'),
    expectedResult: 'Về A: ô tìm trống, mọi bộ lọc về mặc định ban đầu, danh sách chưa lọc, trang về trang đầu.',
    technique: 'CL',
    coverage: 'State / Filter persist',
  };
}
