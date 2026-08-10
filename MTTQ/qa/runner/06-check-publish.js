'use strict';
// Kiểm bước cuối "Công khai kết quả": ai công khai được, công khai bằng cơ chế nào,
// và hồ sơ có thực sự ra cổng công khai không.
//
// Trả lời câu hỏi nghiệp vụ: luồng "tạo → duyệt → công khai" có đi hết được không,
// hay tắc ở bước cuối vì không vai trò nào vừa giữ bước vừa có quyền công khai.
//
//   MTTQ_ADMIN_PASS=... node 06-check-publish.js --dry                       # chỉ đọc
//   MTTQ_ADMIN_PASS=... MTTQ_ALLOW_ADVANCE=1 node 06-check-publish.js        # thử công khai bằng admin
//   MTTQ_QA_PASS=... MTTQ_ALLOW_ADVANCE=1 node 06-check-publish.js --as=QA-AT-hdnd-xa-a

const fs = require('fs');
const path = require('path');
const { Client, decodeEntities, extractToken, isDenied, BASE } = require('./lib/client');

const args = process.argv.slice(2);
const val = (f, d) => { const a = args.find((x) => x.startsWith(`--${f}=`)); return a ? a.split('=')[1] : d; };
const DRY = args.includes('--dry');
const AS = val('as', null);
const PET_ARG = val('petition', null);

const plain = (h) => decodeEntities(String(h || '')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');

function infoBlock(html) {
  const t = plain(html);
  const i = t.indexOf('Mã tra cứu');
  return i >= 0 ? t.slice(i, i + 1400) : t;
}
function readInfo(html) {
  const b = infoBlock(html);
  return {
    maHoSo: (plain(html).match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || null,
    maTraCuu: (plain(html).match(/TC-\d{8}-[A-F0-9]+/) || [])[0] || null,
    giaiDoan: (b.match(/Giai đoạn\s+(.{3,70}?)\s+Trạng thái/) || [])[1] || null,
    trangThai: (b.match(/Trạng thái\s+(.{3,40}?)(?=\s+Hạn xử lý|\s+Lĩnh vực|\s+Nguồn)/) || [])[1] || null,
    congKhai: (b.match(/Công khai hồ sơ\s+(Không công khai|Công khai)/) || [])[1] || null,
    donViDangGiu: (b.match(/Đơn vị đang giữ\s+(.{3,70}?)\s+Giai đoạn/) || [])[1] || null,
  };
}
async function publicLookup(maTraCuu) {
  if (!maTraCuu) return { thayHoSo: false, ghiChu: 'không có mã tra cứu' };
  const anon = new Client('anon');
  const res = await anon.get(`/tra-cuu?code=${encodeURIComponent(maTraCuu)}`);
  const t = plain(await res.text());
  return { status: res.status, thayHoSo: /KN-\d{8}/.test(t), coNoiDungQA: t.includes('QA-AUTOTEST') };
}

(async () => {
  const asQa = !!AS;
  const user = AS || process.env.MTTQ_ADMIN_USER || 'admin';
  const pass = asQa ? process.env.MTTQ_QA_PASS : process.env.MTTQ_ADMIN_PASS;
  if (!pass) { console.error(`Thiếu ${asQa ? 'MTTQ_QA_PASS' : 'MTTQ_ADMIN_PASS'}.`); process.exit(1); }

  const c = new Client();
  const login = await c.login(user, pass);
  if (!login.ok) { console.error(`Đăng nhập ${user} thất bại:`, login.reason); process.exit(1); }
  console.log(`Đăng nhập: ${user}\n`);

  const file = path.join(__dirname, 'results', 'created-petitions.json');
  const created = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const pid = PET_ARG || (created.find((p) => p.id) || {}).id;
  if (!pid) { console.error('Không có hồ sơ test.'); process.exit(1); }

  const res = await c.get(`/admin/Petitions/Detail/${pid}`);
  if (isDenied(res) || res.status === 404) {
    console.log(`Không mở được hồ sơ (status ${res.status}) — tài khoản này ngoài phạm vi.`);
    process.exit(0);
  }
  const html = await res.text();
  const before = readInfo(html);
  const pubBefore = await publicLookup(before.maTraCuu);

  console.log(`Hồ sơ ${before.maHoSo} · ${before.maTraCuu}`);
  console.log(`  bước         : ${before.giaiDoan}`);
  console.log(`  trạng thái   : ${before.trangThai}`);
  console.log(`  đơn vị giữ   : ${before.donViDangGiu}`);
  console.log(`  công khai    : ${before.congKhai}`);
  console.log(`  cổng công khai: ${pubBefore.thayHoSo ? 'TRA CỨU RA' : 'chưa ra'}`);

  // Cơ chế công khai không phải chuyển bước — là handler riêng (Hành động đặc biệt của bước)
  const handlers = [...new Set([...html.matchAll(/\?handler=([A-Za-z]+)/g)].map((m) => m[1]))];
  const hasVisibility = handlers.includes('SetVisibilityPublic');
  const actions = [...new Map([...html.matchAll(/data-action-code="([^"]+)"[^>]*data-action-label="([^"]+)"/g)]
    .map((m) => [m[1], decodeEntities(m[2])])).entries()];

  console.log(`\n  handler khả dụng : ${handlers.join(', ') || '(không)'}`);
  console.log(`  chuyển bước      : ${actions.map(([c2, l]) => `${c2} (${l})`).join(' · ') || '(không)'}`);
  console.log(`  form công khai   : ${hasVisibility ? 'CÓ (SetVisibilityPublic)' : 'KHÔNG'}`);

  if (DRY || !hasVisibility) {
    if (!hasVisibility) console.log('\n→ Bước này không có cơ chế công khai. Hồ sơ không thể ra cổng công khai từ đây.');
    else console.log('\n(dry) không thực hiện gì.');
    return;
  }
  if (process.env.MTTQ_ALLOW_ADVANCE !== '1') {
    console.log('\nCần MTTQ_ALLOW_ADVANCE=1 để thử công khai thật.');
    return;
  }

  console.log('\n→ POST SetVisibilityPublic (VisibilityPublic=true)');
  const post = await c.postMultipart(`/admin/Petitions/Detail/${pid}?handler=SetVisibilityPublic`,
    { VisibilityPublic: 'true', __RequestVerificationToken: extractToken(html) },
    { Referer: `${BASE}/admin/Petitions/Detail/${pid}` });
  console.log(`  status ${post.status} → ${(post.finalUrl || '').replace(BASE, '')}`);

  const after = readInfo(await (await c.get(`/admin/Petitions/Detail/${pid}`)).text());
  const pubAfter = await publicLookup(after.maTraCuu);
  console.log(`\nSau khi công khai:`);
  console.log(`  công khai    : ${before.congKhai} → ${after.congKhai}`);
  console.log(`  trạng thái   : ${before.trangThai} → ${after.trangThai}`);
  console.log(`  cổng công khai: ${pubBefore.thayHoSo ? 'ra' : 'chưa ra'} → ${pubAfter.thayHoSo ? 'TRA CỨU RA' : 'vẫn chưa ra'}`);

  const verdict = [];
  if (after.congKhai === before.congKhai) verdict.push('cờ công khai KHÔNG đổi');
  if (!pubAfter.thayHoSo) verdict.push('hồ sơ KHÔNG ra cổng công khai');
  if (after.trangThai === before.trangThai) verdict.push('trạng thái KHÔNG đổi (kỳ vọng sang "Đã xử lý")');
  console.log(`\nKết luận: ${verdict.length ? '⚠ ' + verdict.join(' | ') : '✓ công khai thành công, hồ sơ ra cổng công khai'}`);
})();
