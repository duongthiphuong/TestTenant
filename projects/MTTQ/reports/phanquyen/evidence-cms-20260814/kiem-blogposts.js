'use strict';
// Kiểm phân quyền màn /admin/Cms/BlogPosts — CHỈ ĐỌC (GET + POST đăng nhập). Không mutate.
//
// Kỳ vọng (do QA nêu trong lượt yêu cầu 2026-08-14): CHỈ super admin thấy mục menu và mở được
// màn; mọi vai trò khác vừa không thấy menu vừa không truy cập được link trực tiếp.
//
// Đăng nhập qua /api/account/login vì trang /admin/Account/Login đang trả HTTP 500.
// Mật khẩu đọc từ MTTQ/qa/account.md, không in ra.

const fs = require('fs');
const path = require('path');

// Đường dẫn TƯƠNG ĐỐI, không hardcode gốc kho: bố cục đã đổi hai lần (2026-08-18 sang
// projects/, 2026-08-19 sang testcases|reports|automation) và bản hardcode gãy im lặng cả hai lần.
const DU_AN = path.resolve(__dirname, '..', '..', '..');  // -> projects/MTTQ
const { Client, isDenied } = require(path.join(DU_AN, 'automation', 'lib', 'client.js'));
const { plain } = require(path.join(DU_AN, 'automation', 'phanquyen', 'lib', 'dom.js'));

const DICH = '/admin/Cms/BlogPosts';
const API = '/api/cms-kit-admin/blog-posts?MaxResultCount=1';

function biMat() {
  const s = fs.readFileSync(path.join(DU_AN, 'automation', 'qa', 'account.md'), 'utf8');
  const h = s.split(/\r?\n/).find((l) => /^\|\s*`/.test(l) && /khách cấp/i.test(l));
  const o = h ? [...h.matchAll(/`([^`]+)`/g)].map((m) => m[1]) : [];
  const q = s.match(/Mật khẩu chung[^`]*`[^`]*`[^`]*`([^`]+)`/);
  if (!o[0] || !o[1] || !q) throw new Error('không parse được account.md');
  return { adminUser: o[0], adminPass: o[1], qaPass: q[1] };
}

const B = biMat();
const DS = JSON.parse(fs.readFileSync(path.join(DU_AN, 'automation', 'tai-khoan', 'tai-khoan.json'), 'utf8')).accounts;

/** Tài khoản khách (super admin thật) + 19 tài khoản fixture. */
const CAN_KIEM = [
  { user: B.adminUser, pass: B.adminPass, vaiTro: 'ADMIN_SUPER', ghi: 'tài khoản gốc của khách' },
  ...DS.map((a) => ({
    user: a.username ?? a.tenDangNhap ?? a.user,
    pass: B.qaPass,
    vaiTro: a.vaiTro ?? a.role ?? '(không vai trò)',
    ghi: a.donVi ?? a.ghiChu ?? '',
  })),
];

const laSuperAdmin = (v) => /ADMIN_SUPER/.test(v || '');

async function kiem(tk) {
  const c = new Client(tk.user);
  await c.get('/');
  const lg = await c.json('POST', '/api/account/login', {
    userNameOrEmailAddress: tk.user,
    password: tk.pass,
    rememberMe: false,
  });
  if (lg.status !== 200 || lg.data?.result !== 1) {
    return { ...tk, dangNhap: false, lyDo: `login status ${lg.status} result ${lg.data?.result ?? '?'} ${lg.data?.description ?? ''}` };
  }

  // 1) Menu trên UI
  const home = await c.get('/admin/Home');
  const hHome = await home.text();
  const menuThay = /id="MenuItem_Cms_BlogPosts"/.test(hHome) || /href="\/admin\/Cms\/BlogPosts"/.test(hHome);
  const nhomTinBai = /id="MenuItem_Cms"/.test(hHome);

  // 2) Truy cập link trực tiếp
  const r = await c.get(DICH);
  const h = await r.text();
  const chan = isDenied(r) || r.status >= 400;
  const tieuDe = (h.match(/<title>([\s\S]*?)<\/title>/i) || [, ''])[1];
  const coManHinh = /Đăng bài mới|MenuItem_Cms_BlogPosts|blogPostsTable|abp-table/i.test(plain(h)) || /Đăng bài/.test(plain(tieuDe));

  // 3) API dữ liệu đứng sau màn
  const api = await c.json('GET', API);

  return {
    ...tk,
    dangNhap: true,
    menuThay,
    nhomTinBai,
    status: r.status,
    finalUrl: r.finalUrl.replace('https://ubmattran-caobang.ddns.net', ''),
    chan,
    tieuDe: plain(tieuDe).trim(),
    coManHinh,
    apiStatus: api.status,
    apiCoData: !!(api.data && (api.data.items || api.data.totalCount !== undefined)),
  };
}

(async () => {
  const kq = [];
  for (const tk of CAN_KIEM) {
    try {
      const r = await kiem(tk);
      kq.push(r);
      const nhan = laSuperAdmin(r.vaiTro) ? 'SUPER' : '     ';
      if (!r.dangNhap) console.log(`${nhan} ${r.user.padEnd(30)} ĐĂNG NHẬP HỎNG — ${r.lyDo}`);
      else console.log(
        `${nhan} ${r.user.padEnd(30)} menu=${r.menuThay ? 'CÓ ' : 'không'} · GET ${String(r.status).padEnd(3)} ${r.chan ? 'CHẶN ' : 'VÀO ĐƯỢC'} · màn=${r.coManHinh ? 'render' : '—'} · api=${r.apiStatus}`);
    } catch (e) {
      console.log(`      ${tk.user.padEnd(30)} LỖI: ${e.message}`);
      kq.push({ ...tk, loi: e.message });
    }
  }

  fs.writeFileSync('ket-qua-blogposts.json', JSON.stringify({ chayLuc: new Date().toISOString(), dich: DICH, ketQua: kq }, null, 2));

  // ---- chấm ----
  console.log('\n================ CHẤM ================');
  const vp = [];
  for (const r of kq.filter((x) => x.dangNhap)) {
    const sa = laSuperAdmin(r.vaiTro);
    if (sa) {
      if (!r.menuThay) vp.push(`${r.user} (SUPER) KHÔNG thấy menu — lẽ ra phải thấy`);
      if (r.chan) vp.push(`${r.user} (SUPER) bị chặn — lẽ ra phải vào được`);
    } else {
      if (r.menuThay) vp.push(`${r.user} [${r.vaiTro}] THẤY menu — lẽ ra không được thấy`);
      if (!r.chan) vp.push(`${r.user} [${r.vaiTro}] VÀO ĐƯỢC màn (HTTP ${r.status}) — lẽ ra bị chặn`);
      if (r.apiStatus === 200 && r.apiCoData) vp.push(`${r.user} [${r.vaiTro}] gọi được API dữ liệu (HTTP 200) — lẽ ra bị chặn`);
    }
  }
  const hong = kq.filter((x) => x.dangNhap === false);
  console.log(`Đăng nhập được: ${kq.filter((x) => x.dangNhap).length}/${CAN_KIEM.length}${hong.length ? ` (hỏng: ${hong.map((x) => x.user).join(', ')})` : ''}`);
  if (vp.length) {
    console.log(`\n✗ ${vp.length} vi phạm kỳ vọng:`);
    for (const v of vp) console.log('   - ' + v);
  } else {
    console.log('\n✓ Không có vi phạm — đúng kỳ vọng "chỉ super admin".');
  }
})().catch((e) => { console.error('LỖI:', e.message); process.exit(1); });
