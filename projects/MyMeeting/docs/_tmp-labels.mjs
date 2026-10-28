const js = await (await fetch('https://mymeeting.vn/assets/index-B_4l8gBv.js')).text();
const labels = [
  'Người dùng',
  'Vai trò',
  'Tài khoản',
  'phân quyền',
  'Tổ chức',
  'Mẫu tóm tắt',
  'Biên bản',
  'Thương hiệu',
  'Loại cuộc họp',
  'tri thức',
  'phân tách',
  'Hộp thư',
  'Hướng dẫn',
  'Trợ lý',
  'Ứng dụng',
  'Nhật ký',
  'bảo trì',
  'Đăng nhập',
];
for (const label of labels) {
  const i = js.indexOf(label);
  console.log('\n==', label, i);
  if (i >= 0) console.log(js.slice(Math.max(0, i - 180), i + 220).replace(/\n/g, ' '));
}
