'use strict';
const base = require('../_chung');

const BASE = base.BASE_URL;
const AUTH_HINT = 'SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID';

const PRE_APP = [
  base.PRE_LOGIN,
  `- Đăng nhập qua ${AUTH_HINT}`,
  `- Đã vào app (URL chứa ${BASE}/…)`,
].join('\n');

const openScreen = (path, h1) =>
  `1. Đăng nhập admin_A qua SSO local nếu chưa\n2. Mở ${BASE}${path}\n3. Xác nhận tiêu đề/H1 chứa «${h1}»`;

module.exports = {
  ...base,
  BASE,
  AUTH_HINT,
  PRE_APP,
  openScreen,
};
