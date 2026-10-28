/**
 * Dựng lại "Danh sách chờ duyệt ảnh chụp màn hình (2).docx" với ảnh UI mới (đã blur dữ liệu).
 */
const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ImageRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} = require('docx');

const BASE = __dirname;
const BLUR = path.join(BASE, '_shots', 'blur');
const OUT = path.join(BASE, 'Danh sách chờ duyệt ảnh chụp màn hình (2).docx');
const OUT_ALT = path.join(BASE, 'Danh sách chờ duyệt ảnh chụp màn hình (2)-updated.docx');

function img(file, width = 540) {
  const p = path.join(BLUR, file);
  if (!fs.existsSync(p)) return null;
  const buf = fs.readFileSync(p);
  // giữ tỷ lệ ~1440x900
  const height = Math.round((width * 900) / 1440);
  return new ImageRun({ type: 'png', data: buf, transformation: { width, height }, altText: { title: file, description: file, name: file } });
}

function p(text, opts = {}) {
  return new Paragraph({
    spacing: { after: opts.after ?? 120 },
    ...opts,
    children: [
      new TextRun({
        text,
        bold: opts.bold,
        italics: opts.italics,
        size: opts.size || 22,
        color: opts.color,
        font: 'Times New Roman',
      }),
    ],
  });
}

function heading(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120 },
    children: [new TextRun({ text, bold: true, size: 26, font: 'Times New Roman' })],
  });
}

function imgPara(file, width = 520) {
  const run = img(file, width);
  if (!run) {
    return p('⚠ Chưa có ảnh: ' + file, { color: 'C00000', italics: true });
  }
  return new Paragraph({
    spacing: { before: 80, after: 80 },
    alignment: AlignmentType.CENTER,
    children: [run],
  });
}

function caption(file) {
  return p(file, { size: 18, color: '666666', italics: true, after: 60 });
}

const ITEMS = [
  {
    n: 1,
    sec: '11.1. Đăng nhập',
    fig: 18,
    title: 'Màn hình đăng nhập và màn hình chọn tổ chức làm việc',
    status: 'Đã chụp (một phần theo quyết định)',
    note: 'Đã chụp màn đăng nhập UI mới. Không chụp màn chọn tổ chức — hệ thống tự chọn tổ chức (theo xác nhận QA). Dữ liệu mô tả marketing bên trái đã làm mờ.',
    files: ['01-login.png'],
  },
  {
    n: 2,
    sec: '11.2. Quản lý tài khoản người dùng',
    fig: 21,
    title: 'Màn hình danh sách và biểu mẫu thêm mới tài khoản người dùng',
    status: 'Đã chụp',
    note: 'Admin portal Identity/Users (culture=vi). Search/Filters/Hành động GIỮ RÕ — chỉ che ô dữ liệu bảng. Form tạo user tiếng Việt.',
    files: ['02-users.png', '02b-user-form.png'],
  },
  {
    n: 3,
    sec: '11.3. Kiểm soát quyền truy cập theo chức năng',
    fig: 24,
    title: 'Màn hình quản lý vai trò và ma trận phân quyền chức năng',
    status: 'Đã chụp',
    note: 'Identity/Roles (vi) + ảnh Phân quyền. Theme đỏ Admin.',
    files: ['03-roles.png', '03b-permissions.png'],
  },
  {
    n: 4,
    sec: '11.4. Tổng quan thống kê',
    fig: 27,
    title: 'Trang chủ – bảng điều khiển tổng quan thống kê',
    status: 'Đã chụp',
    note: 'Giữ ảnh user đã dán — không tự thay. KPI/list đã che.',
    files: ['04-dashboard.png'],
  },
  {
    n: 5,
    sec: '11.5. Thông tin hoạt động hệ thống',
    fig: 30,
    title: 'Màn hình bảng công việc xử lý, bảo trì hệ thống và tra cứu nhật ký',
    status: 'Một phần',
    note: '05a: làm mờ nhẹ list thẻ cột Hoàn thành (giữ badge). + tab Bảo trì.',
    files: ['05a-task-board.png', '05b-maintenance.png'],
  },
  {
    n: 6,
    sec: '11.6. Quản lý danh sách bóc băng',
    fig: 33,
    title: 'Màn hình danh sách bóc băng với bộ lọc trạng thái',
    status: 'Đã chụp',
    note: 'Theme đỏ. Che data hàng/số liệu; giữ filter/nút.',
    files: ['06-tasks.png'],
  },
  {
    n: 7,
    sec: '11.7. Tóm tắt cuộc họp có cấu trúc',
    fig: 36,
    title: 'Màn hình bản tóm tắt cuộc họp có cấu trúc theo mẫu',
    status: 'Đã chụp',
    note: 'Che tóm tắt trái; làm mờ nhẹ panel phải (trace phát biểu ĐOẠN…).',
    files: ['07-summary.png'],
  },
  {
    n: 8,
    sec: '11.8. Nhận diện danh sách người nói',
    fig: 39,
    title: 'Màn hình danh sách người nói và độ tin cậy định danh',
    status: 'Đã chụp',
    note: 'Giống 07: làm mờ nhẹ panel phải (trace phát biểu).',
    files: ['08-speakers-detail.png'],
  },
  {
    n: 9,
    sec: '11.9. Trích xuất bản ghi hội thoại',
    fig: 42,
    title: 'Màn hình bản ghi hội thoại theo người nói, có chỉnh sửa, gộp, tách đoạn',
    status: 'Đã chụp',
    note: 'Giống 07: làm mờ nhẹ panel phải (ĐOẠN / phát biểu); nút giữ rõ.',
    files: ['09-transcript.png'],
  },
  {
    n: 10,
    sec: '11.10. Trình phát âm thanh',
    fig: 45,
    title: 'Màn hình trình phát âm thanh dạng sóng đồng bộ với văn bản',
    status: 'Đã chụp',
    note: 'Giống 07: làm mờ nhẹ panel phải kèm layout phát.',
    files: ['10-player.png'],
  },
  {
    n: 11,
    sec: '11.11. Trích xuất biên bản họp',
    fig: 48,
    title: 'Màn hình tạo, tải biên bản cuộc họp (.docx) và chia sẻ kết quả',
    status: 'Đã chụp',
    note: 'Modal biên bản; nền panel phải làm mờ nhẹ giống 07.',
    files: ['11-minutes.png'],
  },
  {
    n: 12,
    sec: '11.12. Trợ lý ảo',
    fig: 51,
    title: 'Màn hình trợ lý ảo hỏi đáp có trích dẫn nguồn',
    status: 'Đã chụp',
    note: 'Giữ ảnh trước; chỉ bỏ làm mờ phần Trợ lý ảo (chat rõ). Speakers phải vẫn mờ nhẹ.',
    files: ['12-assistant.png'],
  },
  {
    n: 13,
    sec: '11.13. Quản lý người nói',
    fig: 54,
    title: 'Màn hình quản lý hồ sơ người nói và đăng ký mẫu giọng',
    status: 'Đã chụp',
    note: 'Tab Cấu hình → Quản lý Người nói.',
    files: ['13-speakers-cfg.png'],
  },
  {
    n: 14,
    sec: '11.14. Quản lý mẫu tóm tắt',
    fig: 57,
    title: 'Màn hình quản lý mẫu tóm tắt',
    status: 'Đã chụp',
    note: 'Tab Cấu hình → Quản lý Mẫu tóm tắt.',
    files: ['14-templates.png'],
  },
  {
    n: 15,
    sec: '11.15. Cấu hình biên bản',
    fig: 60,
    title: 'Màn hình cấu hình biên bản và nhận diện thương hiệu',
    status: 'Đã chụp',
    note: 'Hai tab: Nhận diện thương hiệu + Cấu hình biên bản cuộc họp.',
    files: ['15a-branding.png', '15b-bienban.png'],
  },
  {
    n: 16,
    sec: '11.16. Quản lý loại cuộc họp',
    fig: 63,
    title: 'Màn hình quản lý loại cuộc họp',
    status: 'Đã chụp',
    note: 'Tab Cấu hình → Loại cuộc họp.',
    files: ['16-meeting-type.png'],
  },
  {
    n: 17,
    sec: '11.17. Cấu hình cơ sở tri thức (KB)',
    fig: 66,
    title: 'Màn hình cấu hình cơ sở tri thức',
    status: 'Một phần / thay thế',
    note: 'Không có tab «Cấu hình KB» trong Cấu hình hệ thống. Đã chụp màn «Nội dung KB theo agenda» trên chi tiết task (/meeting/review) làm bằng chứng UI liên quan KB hiện có.',
    files: ['17-kb.png'],
  },
  {
    n: 18,
    sec: '11.18. Cấu hình phân tách người nói',
    fig: 69,
    title: 'Màn hình cấu hình tham số phân tách người nói',
    status: 'Thiếu trên UI',
    note: 'Không có tab này trong Cấu hình (đã rà lại 2026-10-27). Giữ ảnh Bảo trì làm tham chiếu khu vực cấu hình kỹ thuật — không phải đúng màn yêu cầu.',
    files: ['18-diarization.png'],
  },
  {
    n: 19,
    sec: '11.19. Hộp thư thông báo',
    fig: 72,
    title: 'Màn hình hộp thư thông báo',
    status: 'Đã chụp',
    note: 'Menu Thông báo.',
    files: ['19-notifications.png'],
  },
  {
    n: 20,
    sec: '11.20. Hướng dẫn sử dụng',
    fig: 75,
    title: 'Màn hình hướng dẫn sử dụng',
    status: 'Đã chụp',
    note: 'Mở qua menu «Hướng dẫn» trong app (SPA). Goto thẳng /guide có thể bị nginx 403 — không phải lỗi sản phẩm khi dùng trong app.',
    files: ['20-guide.png'],
  },
  {
    n: 21,
    sec: '11.21. Tạo công việc bóc băng từ tệp',
    fig: 78,
    title: 'Màn hình tạo công việc bóc băng từ tệp và theo dõi tiến trình xử lý',
    status: 'Đã chụp',
    note: 'Màn Bóc băng mới /main.',
    files: ['21-create-task.png'],
  },
  {
    n: 22,
    sec: '11.22. Quản lý phiên họp trực tuyến',
    fig: 81,
    title: 'Màn hình quản lý phiên họp trực tuyến',
    status: 'Đã chụp',
    note: 'Danh sách phiên /sessions. Dữ liệu hàng đã làm mờ.',
    files: ['22-sessions.png'],
  },
  {
    n: 23,
    sec: '11.23. Bóc băng thời gian thực',
    fig: 84,
    title: 'Màn hình bóc băng thời gian thực trong phiên họp',
    status: 'Đã chụp',
    note: 'Chi tiết một phiên /sessions/{id}.',
    files: ['23-live.png'],
  },
  {
    n: 24,
    sec: '11.24. Quản lý hồ sơ cuộc họp chính thức',
    fig: 87,
    title: 'Màn hình khai báo hồ sơ cuộc họp, chương trình và thành phần tham dự',
    status: 'Đã chụp',
    note: 'Drawer/panel «Thông tin cuộc họp» trên chi tiết task.',
    files: ['24-meeting.png'],
  },
  {
    n: 25,
    sec: '11.25. Rà soát ý kiến, kết luận',
    fig: 90,
    title: 'Màn hình rà soát ý kiến, kết luận và đồ thị tri thức',
    status: 'Đã chụp',
    note: 'Trang /meeting/review — Nội dung KB theo agenda + Build KG. Nội dung agenda đã làm mờ.',
    files: ['25-review.png'],
  },
  {
    n: 26,
    sec: '11.26. Tích hợp, kết nối hệ thống khác',
    fig: 93,
    title: 'Màn hình quản lý ứng dụng kết nối và tài liệu giao diện lập trình ứng dụng',
    status: 'Đã chụp (một phần)',
    note: 'Tab Client tích hợp trong Cấu hình. Chưa thấy màn tài liệu API riêng trên SPA.',
    files: ['26-clients.png'],
  },
];

function buildItem(it) {
  const existing = it.files.filter((f) => fs.existsSync(path.join(BLUR, f)));
  const blocks = [
    heading(`${it.n}. ${it.sec} — Hình ${it.fig} — ${it.status}`),
    p(it.title, { bold: true }),
    p(it.note),
  ];
  if (!existing.length) {
    blocks.push(p('Chưa có ảnh.', { color: 'C00000' }));
  } else {
    for (const f of existing) {
      blocks.push(imgPara(f));
      blocks.push(caption(f));
    }
  }
  blocks.push(p('Duyệt: ________', { after: 200 }));
  blocks.push(
    new Paragraph({
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CCCCCC' } },
      spacing: { after: 200 },
      children: [],
    })
  );
  return blocks;
}

const captured = ITEMS.filter((i) => i.status.startsWith('Đã chụp')).length;
const partial = ITEMS.filter((i) => /Một phần|thay thế/i.test(i.status)).length;
const missing = ITEMS.filter((i) => /Thiếu/i.test(i.status)).length;

const children = [
  new Paragraph({
    heading: HeadingLevel.HEADING_1,
    children: [
      new TextRun({
        text: 'Danh sách chỗ chèn ảnh chụp màn hình — chờ duyệt',
        bold: true,
        size: 32,
        font: 'Times New Roman',
      }),
    ],
  }),
  p('Ảnh được nhúng trong file này. Chưa gắn vào Giai phap ky thuat Goi thau 08.docx.'),
  p(
    `Cập nhật ${new Date().toISOString().slice(0, 10)} (bản cuối chính xác) — https://mymeeting.vn (user_QC). Viewport 1920×1080, layout sidebar mặc định (không ép mở rộng). Màu #b40006. UI tiếng Việt. Che DATA bằng blur mờ (không bôi đen); không che nút/search/filter/hành động/tên chức năng. Hướng dẫn: mở bằng click menu trong app. Tổng: ${captured} đã chụp, ${partial} một phần/thay thế, ${missing} thiếu trên UI.`
  ),
  p(
    'Không chụp màn chọn tổ chức. Mục 17/18: không có tab cấu hình KB / phân tách người nói trên SPA.',
    { italics: true }
  ),
];

for (const it of ITEMS) children.push(...buildItem(it));

const doc = new Document({
  sections: [
    {
      properties: {
        page: {
          margin: { top: 720, bottom: 720, left: 720, right: 720 },
        },
      },
      children,
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  // ưu tiên file -updated (user đang review)
  try {
    fs.writeFileSync(OUT_ALT, buf);
    console.log('Wrote', OUT_ALT, 'bytes', buf.length);
  } catch (e) {
    console.log('ALT locked', String(e.message || e));
  }
  try {
    if (fs.existsSync(OUT)) {
      try {
        fs.copyFileSync(OUT, OUT.replace(/\.docx$/, '.bak.docx'));
      } catch (_) {}
    }
    fs.writeFileSync(OUT, buf);
    console.log('Wrote', OUT, 'bytes', buf.length);
  } catch (e) {
    console.log('OUT locked', String(e.message || e));
  }
  console.log({ captured, partial, missing });
});
