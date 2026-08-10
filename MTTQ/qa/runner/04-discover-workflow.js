'use strict';
// Dò cấu hình quy trình + cơ chế chuyển bước. CHỈ ĐỌC — không chuyển bước hồ sơ nào.
//
// Phải chạy trước 05-walk-workflow.js: bộ chuyển bước là dữ liệu cấu hình động
// (/admin/WorkflowConfig), không phải dãy bước cố định — đoán là sai ngay.
//
//   MTTQ_ADMIN_PASS=... node 04-discover-workflow.js
//   MTTQ_ADMIN_PASS=... node 04-discover-workflow.js --petition=<guid>

const fs = require('fs');
const path = require('path');
const { Client, decodeEntities, isDenied } = require('./lib/client');

const args = process.argv.slice(2);
const PET = (args.find((a) => a.startsWith('--petition=')) || '').split('=')[1] || null;

const PASS = process.env.MTTQ_ADMIN_PASS;
if (!PASS) { console.error('Thiếu MTTQ_ADMIN_PASS.'); process.exit(1); }

const plain = (h) => decodeEntities(String(h || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');

(async () => {
  const c = new Client();
  const login = await c.login(process.env.MTTQ_ADMIN_USER || 'admin', PASS);
  if (!login.ok) { console.error('Đăng nhập thất bại:', login.reason); process.exit(1); }

  const out = { at: new Date().toISOString(), workflows: {}, petition: null };

  for (const code of ['QT_XA', 'QT_TINH']) {
    const res = await c.get(`/admin/WorkflowConfig/Edit/${code}`);
    const html = await res.text();
    const t = plain(html);

    // Danh sách bước: khối "Các bước" liệt kê "<n> <tên bước>"
    const stepsBlock = t.slice(t.indexOf('Các bước'), t.indexOf('Thông tin bước'));
    const steps = [...stepsBlock.matchAll(/(\d+)\s+([^0-9⋮]{6,90}?)(?=\s+⋮|\s+\d+\s+[A-ZĐÀ-Ỹ]|$)/g)]
      .map((m) => ({ so: Number(m[1]), ten: m[2].trim() }))
      .filter((s) => s.so >= 1 && s.so <= 20);

    out.workflows[code] = {
      tieuDe: (t.match(new RegExp(`${code}\\s*·\\s*([^\\n]{5,60}?)\\s+B\\d`)) || [])[1] || null,
      moTa: (t.match(/(B\d[^\n]{0,80}?)(?:\s+Danh sách|\s+Thêm…)/) || [])[1] || null,
      phienBan: {
        daXuatBan: (t.match(/ĐÃ XUẤT BẢN\s+(v[\d.]+)/) || [])[1] || null,
        banNhap: (t.match(/BẢN NHÁP\s+(v[\d.]+)/) || [])[1] || null,
        soChuyenQT: (t.match(/CHUYỂN QT\s+(\d+)/) || [])[1] || null,
      },
      buoc: steps,
      // Chuyển bước hiển thị cho bước đang mở (mặc định B1)
      chuyenBuocB1: [...t.matchAll(/([A-ZĐ][^⋮]{4,60}?)\s*→\s*(B\d+)\s*—\s*([^⋮]{4,60}?)(?=\s+⋮|\s+Chuyển quy trình|$)/g)]
        .map((m) => ({ nut: m[1].trim(), tới: m[2], tenBuoc: m[3].trim() })),
    };
    console.log(`✓ ${code}: ${steps.length} bước — ${steps.map((s) => s.ten).join(' → ')}`);
  }

  // ---- Cơ chế chuyển bước trên chi tiết hồ sơ ----
  let pid = PET;
  if (!pid) {
    const f = path.join(__dirname, 'results', 'created-petitions.json');
    if (fs.existsSync(f)) pid = (JSON.parse(fs.readFileSync(f, 'utf8')).find((p) => p.id) || {}).id;
  }
  if (pid) {
    const res = await c.get(`/admin/Petitions/Detail/${pid}`);
    if (isDenied(res) || res.status === 404) {
      console.warn(`⚠ Không mở được hồ sơ ${pid} (status ${res.status})`);
    } else {
      const html = await res.text();
      const t = plain(html);
      // Mỗi nút chuyển bước là 1 form POST — lấy action + các hidden field
      const forms = [...html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi)].map((m) => {
        const attrs = m[1];
        const inner = m[2];
        const action = (attrs.match(/action="([^"]*)"/) || [])[1] || '(chính trang này)';
        const method = ((attrs.match(/method="([^"]*)"/) || [])[1] || 'get').toUpperCase();
        const inputs = [...inner.matchAll(/<input\b[^>]*name="([^"]+)"[^>]*>/gi)].map((i) => i[1]);
        const submitText = plain((inner.match(/<button[\s\S]*?<\/button>/i) || [''])[0]).trim();
        return { method, action, inputs: [...new Set(inputs)], nut: submitText.slice(0, 40) };
      }).filter((f) => f.method === 'POST');

      out.petition = {
        id: pid,
        maHoSo: (t.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || null,
        giaiDoan: (t.match(/Giai đoạn\s+(.+?)\s+Trạng thái/) || [])[1] || null,
        trangThai: (t.match(/Trạng thái\s+(.+?)\s+Hạn xử lý/) || [])[1] || null,
        donViDangGiu: (t.match(/Đơn vị đang giữ\s+(.+?)\s+Giai đoạn/) || [])[1] || null,
        congKhai: (t.match(/Công khai hồ sơ\s+(\S+(?:\s\S+)?)\s+Cấp thụ lý/) || [])[1] || null,
        formPost: forms,
      };
      console.log(`\n✓ Hồ sơ ${out.petition.maHoSo} — bước "${out.petition.giaiDoan}" — ${forms.length} form POST:`);
      forms.forEach((f) => console.log(`    ${f.action.padEnd(52)} [${f.inputs.join(', ')}]  nút="${f.nut}"`));
    }
  } else {
    console.warn('⚠ Chưa có hồ sơ test — chạy 01-create-petitions.js trước.');
  }

  const dst = path.join(__dirname, 'results', 'workflow-config.json');
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, JSON.stringify(out, null, 2), 'utf8');
  console.log(`\nĐã ghi ${path.relative(process.cwd(), dst)}`);
})();
