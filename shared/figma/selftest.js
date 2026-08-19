'use strict';
/**
 * SELF-TEST cho `keo-design.js` — luật `E-01a`: dụng cụ đo phải tự chứng minh trước khi dùng.
 *
 *   node shared/figma/selftest.js
 *
 * Chạy hoàn toàn offline bằng một cây design giả. Không cần token, không gọi mạng.
 *
 * VÌ SAO CẦN: bộ đọc cây Figma hỏng KHÔNG làm script chết. Nó vẫn ghi ra file .md sạch sẽ, có
 * bảng, có link — chỉ thiếu mất mấy màn hoặc mấy chuỗi văn bản. Rồi TC viết theo bản thiếu đó,
 * và không ai biết cho tới lúc sản phẩm lên UAT. Đúng dạng hỏng mà `E-01` sinh ra để chặn.
 */

const { tachFileKey, slug, gomVanBan, gomComponent, demNode, idUrl, donSnapshot, dungMarkdown } = require('./keo-design');

let dat = 0;
let truot = 0;
const kiem = (ten, thucTe, duKien) => {
  const a = JSON.stringify(thucTe);
  const b = JSON.stringify(duKien);
  if (a === b) {
    dat++;
  } else {
    truot++;
    console.log(`  ✗ ${ten}\n      nhận: ${a}\n      cần : ${b}`);
  }
};
const kiemCo = (ten, chuoi, manh) => kiem(ten, String(chuoi).includes(manh), true);

// ---------- Cây design giả ----------
// Cố tình dựng đủ các bẫy thật: TEXT lồng 3 tầng, frame rỗng, node ngoài danh sách màn,
// chữ có xuống dòng, INSTANCE trùng tên, và một trang không có frame gốc nào.
const FILE_GIA = {
  name: 'Hệ thống Đăng ký — v2',
  version: '123456789',
  lastModified: '2026-08-19T03:00:00Z',
  thumbnailUrl: 'https://s3.figma.com/ky-so-doi-moi-lan-goi',
  document: {
    id: '0:0',
    type: 'DOCUMENT',
    children: [
      {
        id: '0:1',
        name: 'Trang Đăng nhập',
        type: 'CANVAS',
        children: [
          {
            id: '1:2',
            name: 'Màn Đăng nhập',
            type: 'FRAME',
            children: [
              { id: '1:3', name: 'Tiêu đề', type: 'TEXT', characters: 'Đăng nhập' },
              {
                id: '1:4',
                name: 'Nhóm',
                type: 'GROUP',
                children: [
                  { id: '1:5', name: 'Nhãn', type: 'TEXT', characters: 'Mật khẩu' },
                  {
                    id: '1:6',
                    name: 'Nút',
                    type: 'INSTANCE',
                    children: [{ id: '1:7', name: 'Chữ', type: 'TEXT', characters: 'Tiếp tục\nngay' }],
                  },
                ],
              },
              { id: '1:8', name: 'Nút phụ', type: 'INSTANCE', children: [] },
              { id: '1:9', name: 'Ảnh nền', type: 'RECTANGLE' },
            ],
          },
          { id: '2:1', name: 'Màn rỗng', type: 'FRAME', children: [] },
          { id: '2:2', name: 'Ghi chú rời', type: 'TEXT', characters: 'không phải màn' },
        ],
      },
      { id: '0:2', name: 'Trang nháp', type: 'CANVAS', children: [] },
    ],
  },
};

console.log('SELF-TEST shared/figma/keo-design.js\n');

// ---------- 1. Tách file key ----------
kiem('link /design', tachFileKey('https://www.figma.com/design/abc123XYZ0/Ten-File'), 'abc123XYZ0');
kiem('link /file (dạng cũ)', tachFileKey('https://www.figma.com/file/abc123XYZ0/Ten'), 'abc123XYZ0');
kiem('link kèm node-id', tachFileKey('https://www.figma.com/design/abc123XYZ0/Ten?node-id=1-23&t=x'), 'abc123XYZ0');
kiem('key trần', tachFileKey('abc123XYZ0def'), 'abc123XYZ0def');
kiem('có nháy bao ngoài', tachFileKey('"https://www.figma.com/design/abc123XYZ0/T"'), 'abc123XYZ0');
kiem('rỗng → null', tachFileKey(''), null);
kiem('rác ngắn → null', tachFileKey('abc'), null);

// ---------- 2. Slug ----------
kiem('bỏ dấu tiếng Việt', slug('Hệ thống Đăng ký — v2'), 'he-thong-dang-ky-v2');
kiem('chữ đ', slug('Đơn đăng ký'), 'don-dang-ky');
kiem('toàn ký tự lạ → mặc định', slug('///'), 'figma');

// ---------- 3. Đọc cây ----------
const man = FILE_GIA.document.children[0].children[0];
kiem('gom văn bản lồng nhiều tầng', gomVanBan(man), ['Đăng nhập', 'Mật khẩu', 'Tiếp tục ⏎ ngay']);
kiem('xuống dòng thành ⏎', gomVanBan(man)[2], 'Tiếp tục ⏎ ngay');
kiem('đếm node cả nhánh', demNode(man), 8);
kiem('gom INSTANCE', [...gomComponent(man).entries()], [['Nút', 1], ['Nút phụ', 1]]);
kiem('id API → id URL', idUrl('1:23'), '1-23');

// ---------- 4. Dựng markdown ----------
const vtGia = { urlThucTe: 'https://api.figma.com/v1/files/abc123', commit: 'deadbee', nhanh: 'test', banCay: false, taiKhoan: 'fig***', thoiDiem: '2026-08-19T00:00:00Z' };
const md = dungMarkdown(FILE_GIA, 'abc123XYZ0', vtGia, 'node ... --file=abc123XYZ0');

kiemCo('có dấu vân tay môi trường (E-02)', md, 'Dấu vân tay môi trường');
kiemCo('có file key', md, '`abc123XYZ0`');
kiemCo('có version', md, '`123456789`');
kiemCo('có lastModified', md, '2026-08-19T03:00:00Z');
kiemCo('đếm đúng 2 trang', md, '| **Số trang** | 2 |');
kiemCo('đếm đúng 2 màn (bỏ TEXT rời)', md, '| **Số màn (frame gốc)** | 2 |');
kiemCo('đếm đúng 3 chuỗi văn bản', md, '| **Số chuỗi văn bản** | 3 |');
kiemCo('có tên trang', md, '## Trang — Trang Đăng nhập');
kiemCo('có tên màn', md, '### Màn Đăng nhập');
kiemCo('link node-id dùng gạch ngang', md, 'node-id=1-2');
kiemCo('màn rỗng được nói rõ', md, '_Không có chuỗi văn bản nào._');
kiemCo('trang không frame được nói rõ', md, '_Trang này không có frame gốc nào._');
kiemCo('có lệnh sinh lại', md, 'Sinh lại:');
kiem('KHÔNG nuốt mất chữ nào', ['Đăng nhập', 'Mật khẩu', 'Tiếp tục ⏎ ngay'].every((t) => md.includes(t)), true);

// ---------- 5. Dọn snapshot ----------
// Bẫy dễ mắc nhất: `thumbnailUrl` là link ký số đổi mỗi lần gọi. Lọt vào snapshot thì lượt kéo
// nào `git diff` cũng bẩn, người ta ngừng đọc diff, và snapshot mất sạch tác dụng.
// Kiểm trên chính JSON sẽ ghi ra đĩa — kiểm trên .md thì đạt vì lý do sai (bản .md vốn không
// bao giờ in trường đó ra, dù có xoá hay không).
const sach = donSnapshot(JSON.parse(JSON.stringify(FILE_GIA)));
kiem('thumbnailUrl bị xoá khỏi JSON', 'thumbnailUrl' in sach, false);
kiem('dọn xong vẫn còn document', typeof sach.document, 'object');
kiem('dọn xong vẫn còn version', sach.version, '123456789');
kiem('thumbnailUrl không lọt vào .md', md.includes('s3.figma.com'), false);

console.log(`\n${truot === 0 ? '✓ ĐẠT' : '✗ TRƯỢT'} — ${dat} đạt, ${truot} trượt`);
if (truot > 0) {
  console.log('\nTrượt thì KHÔNG kéo design về dùng: bộ đọc cây đang sai, file .md sinh ra sẽ thiếu');
  console.log('mà vẫn trông như đủ. Sửa keo-design.js trước.');
  process.exit(1);
}
