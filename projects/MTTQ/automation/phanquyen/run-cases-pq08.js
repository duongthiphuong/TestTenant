'use strict';
// Runner riêng cho nhóm PQ-08 — nhóm DUY NHẤT trong phanquyen/script/ có mutate.
//
// Vì sao tách khỏi run-cases.js: file kia khai báo "CHỈ ĐỌC" ngay ở header và cả bộ case của nó
// giữ đúng bất biến đó. Nhét case mutate vào chung sẽ làm câu khai báo kia thành lời nói dối,
// và người sau đọc header rồi chạy trên môi trường nhạy cảm sẽ tưởng là an toàn.
//
//   MTTQ_ADMIN_PASS=... MTTQ_QA_PASS=... MTTQ_ALLOW_CREATE=1 node --use-system-ca run-cases-pq08.js
//   ... --only=PQ-08.1,PQ-08.5
//
// Mọi tài khoản tạo ra mang tiền tố QA-AUTOTEST-ph và bị dọn trong `finally` + sweeper quét lại
// theo tiền tố. Batch không được coi là xong khi sweeper còn thấy sót (AGENTS.md luật 8).

const fs = require('fs');
const path = require('path');
const { Client, BASE } = require('../../lib/client');
const { val, bienBatBuoc, dung } = require('../../lib/cli');
const CASES = require('./cases/pq-08');

const ONLY = val('only')?.split(',').map((s) => s.trim());
const ADMIN_PASS = bienBatBuoc('MTTQ_ADMIN_PASS', 'Xem ../tai-khoan/mat-khau.md.');
const QA_PASS = bienBatBuoc('MTTQ_QA_PASS', 'Xem ../tai-khoan/mat-khau.md.');
// Không có chế độ --dry: nhóm này chỉ có ý nghĩa khi ghi thật (cả điểm cần chứng minh là backend
// có cho ghi hay không). Nên cổng là nhị phân, không có đường vòng xem trước.
if (process.env.MTTQ_ALLOW_CREATE !== '1') {
  dung('Nhóm PQ-08 TẠO/SỬA/XOÁ tài khoản thật (kể cả một tài khoản ADMIN_SUPER tạm thời).\n'
     + 'Đặt MTTQ_ALLOW_CREATE=1 để chạy. Mọi tài khoản tạo ra sẽ bị dọn trong finally + sweeper.');
}

const PREFIX = 'QA-AUTOTEST';
const stamp = new Date().toISOString().replace(/[-:T]/g, '').replace(/^(\d{8})(\d{6}).*$/, '$1-$2');
const OUT = path.join(__dirname, 'results');
const OUT_MD = path.join(__dirname, '..', '..', 'reports', 'phanquyen', 'RESULT-PQ08.md');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });

  const admin = new Client();
  if (!(await admin.login(process.env.MTTQ_ADMIN_USER || 'admin', ADMIN_PASS)).ok) {
    console.error('Đăng nhập admin thất bại.'); process.exit(1);
  }

  const cache = new Map();
  const ctx = {
    admin, base: BASE, qaPass: QA_PASS,
    soDon: [],                       // sổ dọn — mọi tài khoản tạo ra ghi vào đây NGAY
    donVi: (await admin.json('GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [],
    superMoi: null,
    async dangNhap(user) {
      if (cache.has(user)) return cache.get(user);
      const c = new Client(user);
      const v = (await c.login(user, QA_PASS)).ok ? c : null;
      cache.set(user, v);
      return v;
    },
    /** Thử đăng nhập tài khoản vừa tạo. `traVe=true` → trả client, ngược lại trả boolean. */
    async thuDangNhap(user, traVe = false) {
      const c = new Client(user);
      const ok = (await c.login(user, QA_PASS)).ok;
      return traVe ? (ok ? c : null) : ok;
    },
  };
  console.log(`Môi trường: ${BASE} · ${ctx.donVi.length} đơn vị\n`);

  const chay = CASES.filter((c) => !ONLY || ONLY.includes(c.id));
  const kq = [];
  try {
    for (const c of chay) {
      let r;
      const t0 = Date.now();
      try { r = await c.run(ctx); }
      catch (e) { r = { status: 'BLOCKED', kyVong: '—', thucTe: `lỗi khi chạy case: ${String(e).slice(0, 160)}`, bangChung: null }; }
      const dong = { ...c, ...r, giay: ((Date.now() - t0) / 1000).toFixed(1) };
      delete dong.run;
      kq.push(dong);
      const icon = r.status === 'PASS' ? '✓' : r.status === 'FAIL' ? '✗' : '·';
      console.log(`${icon} ${c.id.padEnd(10)} ${c.ten.slice(0, 58).padEnd(60)} ${r.status}`);
      if (r.status !== 'PASS') console.log(`             ${r.thucTe}`);
    }
  } finally {
    // ---- DỌN: sổ dọn trước, rồi sweeper quét theo tiền tố ----
    console.log('\n=== DỌN DẸP ===');
    let xoa = 0;
    for (const m of ctx.soDon) {
      if (m.daXoa) continue;
      const d = await admin.json('DELETE', `/api/identity/users/${m.id}`);
      if (d.status < 400 || d.status === 404) { xoa++; m.daXoa = true; }
      else console.log(`  ⚠ không xoá được ${m.ten} — status ${d.status}`);
    }
    const sot = ((await admin.json('GET', `/api/identity/users?Filter=${PREFIX}&MaxResultCount=1000`)).data?.items || [])
      .filter((u) => u.userName.startsWith(PREFIX));
    for (const u of sot) {
      const d = await admin.json('DELETE', `/api/identity/users/${u.id}`);
      console.log(`  sweeper xoá thêm ${u.userName} → ${d.status}  (có case dọn hụt)`);
      if (d.status < 400) xoa++;
    }
    const con = ((await admin.json('GET', `/api/identity/users?Filter=${PREFIX}&MaxResultCount=1000`)).data?.items || [])
      .filter((u) => u.userName.startsWith(PREFIX));
    console.log(`Đã xoá ${xoa} tài khoản · sweeper dọn thêm ${sot.length} · CÒN SÓT ${con.length}${con.length ? ' → ' + con.map((u) => u.userName).join(', ') : ' (sạch)'}`);

    fs.writeFileSync(OUT_MD, render(kq, xoa, sot.length, con));
    fs.writeFileSync(path.join(OUT, `RESULT-PQ08-${stamp}.json`),
      JSON.stringify({ base: BASE, at: new Date().toISOString(), ketQua: kq, donDep: { xoa, sweeper: sot.length, sot: con.map((u) => u.userName) } }, null, 2));

    const dem = (s) => kq.filter((x) => x.status === s).length;
    console.log(`\nPASS ${dem('PASS')} · FAIL ${dem('FAIL')} · BLOCKED ${dem('BLOCKED')}`);
    console.log(`Báo cáo: ${path.relative(path.join(__dirname, '..', '..', '..'), OUT_MD)}`);
  }
})();

function render(kq, xoa, sweeper, sot) {
  const dem = (s) => kq.filter((x) => x.status === s).length;
  const L = [];
  L.push('# Kết quả chạy nhóm PQ-08 — Quản trị tài khoản của ADMIN_HDND / ADMIN_UBND', '');
  L.push(`Ngày: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · Môi trường: \`${BASE}\``);
  L.push(`Nguồn case: \`../testcase/testcase.md\` (nhóm PQ-08) · Runner: \`script/run-cases-pq08.js\` (**CÓ MUTATE**)`, '');
  L.push(`**PASS ${dem('PASS')} · FAIL ${dem('FAIL')} · BLOCKED ${dem('BLOCKED')}** trên tổng ${kq.length} case`, '');
  L.push('> Nhóm này chấm theo `R-07` bản **2026-08-17**: hai vai trò tạo/sửa/xoá tài khoản **không giới hạn');
  L.push('> phạm vi** (mọi đơn vị cha/con/khác khối, mọi vai trò kể cả `ADMIN_SUPER`). Đây là hành vi **đúng**.');
  L.push('> Ai cầm bản `R-07` cũ sẽ chấm FAIL oan cả nhóm.', '');

  L.push('## Tổng hợp', '');
  L.push('| Case | Ưu tiên | Loại | Tên | Kết quả |');
  L.push('|---|---|---|---|---|');
  for (const c of kq) {
    const icon = c.status === 'PASS' ? '✓ PASS' : c.status === 'FAIL' ? '**✗ FAIL**' : '· BLOCKED';
    L.push(`| \`${c.id}\` | ${c.uuTien} | ${c.loai} | ${c.ten} | ${icon} |`);
  }

  for (const [ten, loc] of [['FAIL — chi tiết để log lỗi', 'FAIL'], ['BLOCKED — thiếu căn cứ, KHÔNG kết luận', 'BLOCKED']]) {
    const ds = kq.filter((c) => c.status === loc);
    if (!ds.length) continue;
    L.push('', `## Case ${ten}`, '');
    for (const c of ds) {
      L.push(`### \`${c.id}\` · ${c.ten}`, '');
      if (loc === 'FAIL') L.push(`- **Kỳ vọng:** ${c.kyVong}`);
      L.push(`- **Thực tế:** ${c.thucTe}`);
      if (c.bangChung) L.push(`- **Bằng chứng:** \`${c.bangChung}\``);
      L.push('');
    }
  }

  const p = kq.filter((c) => c.status === 'PASS');
  if (p.length) {
    L.push('', '## Case PASS — kèm bằng chứng', '');
    L.push('| Case | Thực tế | Bằng chứng |');
    L.push('|---|---|---|');
    for (const c of p) L.push(`| \`${c.id}\` | ${c.thucTe} | \`${c.bangChung ?? '—'}\` |`);
  }

  L.push('', '## Dọn dẹp', '');
  L.push(`- Đã xoá: **${xoa}** tài khoản \`${PREFIX}\``);
  L.push(`- Sweeper dọn thêm: **${sweeper}**${sweeper > 0 ? ' — có case dọn hụt, xem lại' : ''}`);
  L.push(`- Còn sót: **${sot.length}**${sot.length ? ' → `' + sot.map((u) => u.userName).join('`, `') + '` — BATCH CHƯA ĐÓNG' : ' (sạch)'}`);
  return L.join('\n');
}
