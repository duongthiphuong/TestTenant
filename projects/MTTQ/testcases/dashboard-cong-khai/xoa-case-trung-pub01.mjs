/**
 * Tìm và xoá case trùng trên sheet «Dashboard công khai».
 * Trùng = giống hệt cả Điều kiện tiên quyết, Test Data, Các bước, Kết quả mong đợi (so trên nội dung đủ của sheet).
 * Giữ case có ID nhỏ nhất trong nhóm, xoá các case còn lại.
 *
 *   node xoa-case-trung-pub01.mjs           # chỉ liệt kê + chạy thử lệnh xoá
 *   node xoa-case-trung-pub01.mjs --xoa     # xoá thật, đọc lại xác nhận
 * Cần bản Code.gs có docVung.dayDu và xoaCaseTheoId.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const TAB = 'Dashboard công khai';
const XOA = process.argv.includes('--xoa');
const here = path.dirname(fileURLToPath(import.meta.url));
const chuan = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

async function docHet() {
  const meta = await ghiSheet('xemSheet', { chucNang: TAB });
  const cot = meta.meta.headers.map((h) => h.toLowerCase());
  const c = (ten) => cot.indexOf(ten);
  const idx = { id: c('id'), ten: c('tên test case (scenario)'), pre: c('điều kiện tiên quyết'), data: c('test data'), buoc: c('các bước thực hiện'), kv: c('kết quả mong đợi'), st: c('kết quả dev') };
  if (Object.values(idx).some((i) => i < 0)) throw new Error(`Không thấy đủ cột: ${JSON.stringify(idx)} · ${meta.meta.headers.join(' | ')}`);
  const ds = [];
  for (let tu = meta.meta.headerRow + 1; tu <= meta.last; tu += 60) {
    const r = await ghiSheet('docVung', { chucNang: TAB, tuDong: tu, denDong: Math.min(tu + 59, meta.last), soCot: 12, dayDu: true });
    for (const d of r.dong) {
      const id = String(d.o[idx.id] || '').trim();
      if (!/^PUB01_\d+$/.test(id)) continue;
      ds.push({ dong: d.dong, id, ten: d.o[idx.ten], pre: d.o[idx.pre], data: d.o[idx.data], buoc: d.o[idx.buoc], kv: d.o[idx.kv], st: d.o[idx.st] });
    }
  }
  return { meta, ds };
}

const { meta, ds } = await docHet();
const dai = ds.filter((x) => x.kv.length > 50 || x.buoc.length > 50).length;
if (dai === 0) throw new Error('Mọi ô ≤ 50 ký tự — Code.gs chưa có docVung.dayDu, dừng để khỏi so trên chuỗi bị cắt');
console.log(`Sheet: ${ds.length} case PUB01 · ${JSON.stringify(meta.dem)}`);

const nhom = {};
for (const x of ds) (nhom[[x.pre, x.data, x.buoc, x.kv].map(chuan).join('§')] ||= []).push(x);
const trung = Object.values(nhom).filter((g) => g.length > 1).map((g) => g.sort((a, b) => a.id.localeCompare(b.id)));
const xoa = trung.flatMap((g) => g.slice(1));
for (const g of trung) console.log(`- giữ ${g[0].id} (${g[0].st}) · xoá ${g.slice(1).map((x) => `${x.id} dòng ${x.dong} (${x.st})`).join(', ')} | ${g[0].ten.slice(0, 80)}`);
console.log(`Tổng xoá: ${xoa.length}`);
if (!xoa.length) process.exit(0);

const ids = xoa.map((x) => x.id);
const thu = await ghiSheet('xoaCaseTheoId', { chucNang: TAB, ids, thu: true });
console.log('Chạy thử xoá:', thu.dong.map((d) => `${d.id}@${d.dong}`).join(', '));
const out = path.join(here, `xoa-case-trung-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}Z.json`);
const ghiLog = (extra) => fs.writeFileSync(out, JSON.stringify({ tab: TAB, at: new Date().toISOString(), xoa: XOA, nhom: trung.map((g) => ({ giu: g[0].id, xoa: g.slice(1).map((x) => x.id), ten: g[0].ten, buoc: g[0].buoc, kv: g[0].kv, data: g[0].data, pre: g[0].pre, trangThai: g.map((x) => `${x.id}:${x.st}`) })), ...extra }, null, 1));
if (!XOA) { ghiLog({}); console.log('Chưa xoá (thiếu --xoa). Log:', path.relative(process.cwd(), out)); process.exit(0); }

const kq = await ghiSheet('xoaCaseTheoId', { chucNang: TAB, ids });
const sau = await docHet();
const con = sau.ds.filter((x) => ids.includes(x.id)).map((x) => x.id);
const giu = trung.map((g) => g[0].id).filter((id) => !sau.ds.some((x) => x.id === id));
ghiLog({ daXoa: kq.dong, truoc: meta.dem, sau: sau.meta.dem, conSot: con, mat: giu });
console.log(`Đã xoá ${kq.dong.length} dòng. Sheet sau: ${sau.ds.length} case · ${JSON.stringify(sau.meta.dem)}`);
if (con.length || giu.length) { console.log('LỖI xác nhận — còn sót:', con, '· mất case giữ:', giu); process.exit(1); }
console.log('Đọc lại: không còn case đã xoá, case giữ còn đủ. Log:', path.relative(process.cwd(), out));
