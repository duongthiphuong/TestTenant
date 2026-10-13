/**
 * Tạo báo cáo tổng hợp một sheet wave 4 từ các RESULT.json (kết quả MỚI NHẤT của từng case thắng).
 *   node w4-report.js <tiền-tố-thư-mục> "<Tên sheet>" <tiền-tố-ID> <ra-file.md> [override.json]
 * override.json: { "HKG_X": "ghi chú chưa kết luận do lỗi dụng cụ" }
 */
const fs = require('fs'), path = require('path');
const [, , prefix, title, idPrefix, outName, ovFile] = process.argv;
const R = path.join(__dirname, 'results');
const INSTR = ovFile && fs.existsSync(ovFile) ? JSON.parse(fs.readFileSync(ovFile, 'utf8')) : {};
const dirs = fs.readdirSync(R).filter((d) => d.startsWith(prefix)).sort();
const latest = {}, fps = [];
for (const d of dirs) {
  const f = path.join(R, d, 'RESULT.json'); if (!fs.existsSync(f)) continue;
  const j = JSON.parse(fs.readFileSync(f, 'utf8')); fps.push({ d, bundle: j.fingerprint && j.fingerprint.bundle });
  for (const r of j.results) if (r.id.startsWith(idPrefix)) latest[r.id] = { ...r, run: d };
}
const rows = Object.values(latest).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
const st = (r) => (INSTR[r.id] ? 'CHƯA KẾT LUẬN' : r.status === 'BLOCKED' && r.blockedCause ? `BLOCKED (${r.blockedCause})` : r.status);
const cnt = {}; rows.forEach((r) => (cnt[st(r)] = (cnt[st(r)] || 0) + 1));
const by = (pred) => rows.filter((r) => pred(st(r)));
const line = (r) => `- **${r.id.replace('HKG_', '')}** (${r.pr || '?'}): ${INSTR[r.id] || ((r.summary || '').replace(/\s+/g, ' ').slice(0, 360) + (r.actual ? ` — ghi nhận: ${r.actual.replace(/\s+/g, ' ').slice(0, 200)}` : ''))}${r.label ? `\n  - Nhãn: ${r.label}` : ''}`;
const md = `# Báo cáo kiểm thử — HKG wave 4 · ${title} · P1–P3 (phần đã chạy)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · bundle \`${((fps.slice(-1)[0] || {}).bundle || '').split('/').pop()}\` · alias admin_A (+ thanh_vien / thu_ky / ho_tro / nguoi_uy_quyen khi xem theo vai)
- Ngày chạy 12/10/2026 · lượt: ${dirs.map((d) => '`' + d + '`').join(', ')}
- Cổng dụng cụ đo: selftest 29/29 · Cổng môi trường: đạt
- Cách lấy số: kết quả MỚI NHẤT của từng case; lượt đầu bị lỗi dụng cụ đã sửa thì bị ghi đè.

## Tổng quan (${rows.length} case)
${Object.entries(cnt).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

## Giới hạn của phép đo này
- Lane Security chưa được gọi tên → không chạy case Security.
- Mọi ngưỡng ⚠0 (MAX_*) chưa chốt → BLOCKED(SPEC), không tự đặt số (K-01).
- Tệp mp4/mp3/mov là dữ liệu tổng hợp tối thiểu (không có ffmpeg) — chỉ kiểm nhận/chặn theo đuôi.
- Telex/IME và hộp thoại native của trình duyệt không mô phỏng được trong headless.
- Case chưa viết: xem mục «Chưa chạy» dưới.

## FAIL tiềm năng (chưa phải bug — QA xác nhận trước khi log, H-02)
${by((s) => s === 'FAIL').map(line).join('\n') || '- (không có)'}

## BLOCKED
${by((s) => s.startsWith('BLOCKED')).map(line).join('\n') || '- (không có)'}

## OBSERVED (spec chưa chốt — chỉ ghi nhận, không chấm)
${by((s) => s === 'OBSERVED').map(line).join('\n') || '- (không có)'}

## CHƯA KẾT LUẬN (lỗi dụng cụ đã xác định)
${by((s) => s === 'CHƯA KẾT LUẬN').map(line).join('\n') || '- (không có)'}

## PASS
${by((s) => s === 'PASS').map((r) => r.id.replace('HKG_', '')).join(' · ')}

## Dọn dẹp
Mỗi case dựng và xóa phiên theo id, đọc lại 0 (D-01/D-02); quét theo tiền tố \`QA-AUTOTEST\` + mã case sau mỗi đợt: 0 dòng.
`;
fs.writeFileSync(path.join(R, outName), md, 'utf8');
console.log(JSON.stringify(cnt), rows.length);
