'use strict';
// Verify đầu-cuối trên hồ sơ MỚI: tạo → đi từng bước → sau MỖI bước kiểm ranh giới quyền
// của mọi tài khoản trong luồng.
//
// Vì sao cần: kiểm trên hồ sơ có sẵn giữa luồng không chứng minh được "đơn vị SAU KHI chuyển
// đi thì mất quyền ghi" — phải chứng kiến chính lúc chuyển. Hồ sơ cũ cũng có thể đã bị thao
// tác bởi người khác trên UAT.
//
// !!! TẠO + CHUYỂN BƯỚC hồ sơ thật — đòi MTTQ_ALLOW_CREATE=1 và MTTQ_ALLOW_ADVANCE=1 !!!
//
//   MTTQ_ADMIN_PASS=... MTTQ_QA_PASS=... MTTQ_ALLOW_CREATE=1 MTTQ_ALLOW_ADVANCE=1 \
//     node verify-flow.js --ward="Phường Thục Phán"

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { Client, decodeEntities, extractToken, isDenied, BASE } = require('./lib/client');

const args = process.argv.slice(2);
const val = (f, d) => { const a = args.find((x) => x.startsWith(`--${f}=`)); return a ? a.split('=')[1] : d; };
const WARD = val('ward', 'Phường Thục Phán');

const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS;
const QA_PASS = process.env.MTTQ_QA_PASS;
if (!ADMIN_PASS || !QA_PASS) { console.error('Cần MTTQ_ADMIN_PASS và MTTQ_QA_PASS.'); process.exit(1); }
if (process.env.MTTQ_ALLOW_CREATE !== '1' || process.env.MTTQ_ALLOW_ADVANCE !== '1') {
  console.error('Cần cả MTTQ_ALLOW_CREATE=1 và MTTQ_ALLOW_ADVANCE=1 (script tạo và chuyển bước hồ sơ thật).');
  process.exit(1);
}

const plain = (h) => decodeEntities(String(h || '')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');

function khaNangGhi(html) {
  const co = (h) => html.includes(`handler=${h}`);
  return {
    chuyenBuoc: [...new Set([...html.matchAll(/data-action-code="(B\d+_B\d+)"/g)].map((m) => m[1]))],
    tienDo: co('StartAssignment'), suaKQ: co('UpsertPetitionResult'),
    congKhai: co('SetVisibilityPublic'), huy: co('Cancel'),
    giaoPH: co('AddCoordinator'), chuyenQT: co('CrossHandoff'),
  };
}
const tomTat = (kn) => [
  kn.chuyenBuoc.length ? `chuyển:${kn.chuyenBuoc.join('/')}` : null,
  kn.tienDo ? 'tiến-độ' : null, kn.suaKQ ? 'sửa-KQ' : null,
  kn.congKhai ? 'CÔNG-KHAI' : null, kn.huy ? 'HỦY' : null,
  kn.giaoPH ? 'giao-PH' : null, kn.chuyenQT ? 'CHUYỂN-QT' : null,
].filter(Boolean).join(' · ') || 'chỉ đọc';

(async () => {
  const admin = new Client();
  if (!(await admin.login(process.env.MTTQ_ADMIN_USER || 'admin', ADMIN_PASS)).ok) {
    console.error('Đăng nhập admin thất bại.'); process.exit(1);
  }

  // ---- 1. Tạo hồ sơ MỚI ----
  console.log('① Tạo hồ sơ mới cấp xã…');
  execFileSync(process.execPath, [path.join(__dirname, 'fixture-petitions.js'), '--count=1', '--level=xa'],
    { stdio: 'inherit', env: process.env });
  const ds = JSON.parse(fs.readFileSync(path.join(__dirname, 'results', 'created-petitions.json'), 'utf8'));
  const hs = ds[ds.length - 1];
  console.log(`   → ${hs.code}\n`);

  // Tài khoản trong luồng, theo địa bàn của hồ sơ
  const ke = WARD.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')
    .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
  const luong = [`QA-AT-mttq-${ke}`, `QA-AT-hdnd-${ke}`, `QA-AT-ubnd-${ke}`];
  const phien = new Map();
  for (const u of luong) {
    const c = new Client(u);
    phien.set(u, (await c.login(u, QA_PASS)).ok ? c : null);
  }

  const viPham = [];
  for (let buoc = 0; buoc < 6; buoc++) {
    const r = await admin.get(`/admin/Petitions/Detail/${hs.id}`);
    if (isDenied(r) || r.status === 404) { console.error('Admin không mở được hồ sơ.'); break; }
    const html = await r.text();
    const t = plain(html);
    const i = t.indexOf('Mã tra cứu');
    const b = i >= 0 ? t.slice(i, i + 1200) : t;
    const giaiDoan = (b.match(/Giai đoạn\s+(.{3,70}?)\s+Trạng thái/) || [])[1];
    const giu = (b.match(/Đơn vị đang giữ\s+(.{3,70}?)\s+Giai đoạn/) || [])[1];

    console.log(`${'─'.repeat(76)}`);
    console.log(`② Bước ${buoc}: ${giaiDoan}   ·   đơn vị đang giữ: ${giu}`);

    for (const u of luong) {
      const c = phien.get(u);
      if (!c) { console.log(`   ${u.padEnd(30)} (đăng nhập lỗi)`); continue; }
      const d = await c.get(`/admin/Petitions/Detail/${hs.id}`);
      if (isDenied(d) || d.status === 404) { console.log(`   ${u.padEnd(30)} ${d.status} — ngoài phạm vi`); continue; }
      const kn = khaNangGhi(await d.text());
      const laChuGiu = giu && u.includes(ke) && (
        (u.includes('mttq') && /MTTQ/i.test(giu)) || (u.includes('hdnd') && /HĐND/i.test(giu)) || (u.includes('ubnd') && /UBND/i.test(giu))
      );
      const coGhi = kn.chuyenBuoc.length || kn.tienDo || kn.suaKQ || kn.congKhai || kn.huy || kn.giaoPH || kn.chuyenQT;
      const nhan = laChuGiu ? 'ĐANG GIỮ' : 'đã/chưa tới lượt';
      console.log(`   ${u.padEnd(30)} [${nhan.padEnd(16)}] ${tomTat(kn)}`);
      if (!laChuGiu && coGhi) viPham.push(`bước ${buoc} (${giaiDoan}): ${u} không giữ hồ sơ mà còn ${tomTat(kn)}`);
    }

    // Chuyển sang bước kế
    const codes = [...html.matchAll(/data-action-code="(B(\d+)_B(\d+))"/g)]
      .map((m) => ({ c: m[1], from: +m[2], to: +m[3] })).filter((x) => x.to > x.from)
      .sort((a, b2) => a.to - b2.to);
    if (!codes.length) { console.log('   → hết bước tiến, dừng.'); break; }
    const post = await admin.postMultipart(`/admin/Petitions/Detail/${hs.id}?handler=ExecuteTransition`,
      { ActionCode: codes[0].c, PrimaryOrganizationUnitId: '', __RequestVerificationToken: extractToken(html) },
      { Referer: `${BASE}/admin/Petitions/Detail/${hs.id}` });
    if (post.status >= 400) { console.log(`   ✗ chuyển bước thất bại (${post.status})`); break; }
    console.log(`   → chuyển ${codes[0].c}`);
  }

  console.log(`${'─'.repeat(76)}`);
  console.log(viPham.length
    ? `✗ ${viPham.length} VI PHẠM:\n   ${viPham.join('\n   ')}`
    : '✓ ĐẠT — mọi bước: chỉ đơn vị đang giữ có chức năng ghi, các đơn vị khác chỉ đọc.');
  console.log(`\nHồ sơ ${hs.code} vẫn còn trên hệ thống — dọn bằng: node cleanup.js --confirm --what=petitions`);
})();
