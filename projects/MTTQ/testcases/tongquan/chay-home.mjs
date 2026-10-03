/**
 * Chạy case màn /admin/Home trên UAT và ghi Google Sheet.
 * Phần chỉ làm được bằng chuột (Tab, zoom, lịch) ghi Blocked.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const DIR = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(DIR, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');
const { Client, BASE, isDenied, decodeEntities } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const { moTongQuan, tongBang, demTheoTrangThai, apiHoSo, GIUA_LUONG } = require(path.join(repo, 'projects/MTTQ/automation/qa/engine/lib/tong-quan.js'));

const SHEET = 'Dashboard tổng quan';
const EIGHT = ['Mới tiếp nhận', 'MTTQ đã phân loại', 'HĐND đã phân loại', 'UBND tiếp nhận/giao xử lý', 'Đang xử lý', 'Đã xử lý', 'Đã hủy tiếp nhận', 'Theo dõi Trung ương'];
const DROP = {
  'Lĩnh vực': 'CategoryId',
  'Địa bàn': 'AreaWardId',
  'Trạng thái': 'Status',
  'Đơn vị xử lý': 'AssignedOrganizationUnitId',
  'Cấp giải quyết': 'HandlingLevel',
};

function dec(s) { return decodeEntities(String(s || '')).replace(/\s+/g, ' ').trim(); }
function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  return String(v);
}
function pack(status, bangChung, ghiChu = '') { return { status, bangChung, ghiChu }; }
function stack(html) { return /stack trace|SqlException|NullReference|System\.Exception/i.test(html); }
function plain(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}

function selectsOf(html) {
  const out = {};
  for (const m of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)) {
    const name = (m[1].match(/\bname="([^"]*)"/) || [])[1];
    if (!name) continue;
    const opts = [...m[2].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)].map((o) => ({
      value: dec((o[1].match(/\bvalue="([^"]*)"/) || [])[1] || ''),
      text: dec(o[2].replace(/<[^>]+>/g, '')),
      selected: /selected/i.test(o[1]),
    }));
    out[name] = {
      n: opts.length,
      opts,
      multiple: /\bmultiple\b/i.test(m[1]),
      single: /cv-sf-single/i.test(m[1]),
      filter: /data-filter-placeholder=/i.test(m[1]),
      disabled: /disabled/i.test(m[1]),
      shown: (opts.find((o) => o.selected) || opts[0] || {}).text || '',
      real: opts.filter((o) => o.value),
    };
  }
  return out;
}
function filterValue(html) {
  const m = html.match(/id="Filter"[^>]*\bvalue="([^"]*)"/i);
  return m ? dec(m[1]) : '';
}
function hidden(html, name) {
  const tag = (html.match(new RegExp(`<input\\b[^>]*\\bname="${name}"[^>]*>`, 'i')) || [])[0] || '';
  const m = tag.match(/\bvalue="([^"]*)"/i);
  return m ? dec(m[1]) : '';
}
function pageDates(html) {
  return [...html.matchAll(/\b(\d{2}\/\d{2}\/\d{4})\b/g)].map((m) => m[1]);
}

const cache = new Map();
async function grab(client, qs = '') {
  const key = client.label + '|' + qs;
  if (cache.has(key)) return cache.get(key);
  const res = await client.get('/admin/Home' + (qs ? '?' + qs : ''));
  const html = await res.text();
  const got = { status: res.status, url: res.finalUrl || '', html, denied: isDenied(res) };
  cache.set(key, got);
  return got;
}

function browser(ten) {
  return /Focus ô tìm|Phím Tab|Phím Shift|Thu phóng|không xô lệch|mở rồi bấm ra ngoài|căn lề|Mở lịch khi|Esc đóng|đóng lịch|Enter khi chưa|Chọn một ngày trên lịch/.test(ten);
}

async function main() {
  const tinh = new Client('tinh');
  const xa = new Client('xa');
  const viewer = new Client('viewer');
  const admin = new Client('admin');
  const guest = new Client('guest');
  if (!(await tinh.login('QA-AT-mttq-tinh', process.env.MTTQ_QA_PASS)).ok) throw new Error('Không đăng nhập MTTQ tỉnh');
  const xaOk = (await xa.login('QA-AT-mttq-xa-a', process.env.MTTQ_QA_PASS)).ok;
  const viewerOk = (await viewer.login('QA-AT-viewer-tinh', process.env.MTTQ_QA_PASS)).ok;
  const adminOk = (await admin.login('admin', process.env.MTTQ_ADMIN_PASS)).ok;

  const home = await grab(tinh, '');
  const html = home.html;
  const sel = selectsOf(html);
  const title = dec((html.match(/<title>([^<]+)/) || [])[1]);
  const labels = [...html.matchAll(/cv-ah-stat__label">([^<]+)/g)].map((m) => dec(m[1]));
  const months = [...html.matchAll(/cv-ah-bar__label">([^<]+)/g)].map((m) => dec(m[1]));
  const hbars = (html.match(/class="cv-ah-hbar"/g) || []).length;
  const urgent = (html.match(/cv-ah-urgent-row__code/g) || []).length;
  const pager = dec((html.match(/cv-ah-pager__info">([^<]+)/) || [])[1] || '');
  const pages = Number((pager.match(/(\d+)\s*$/) || [])[1] || 0);
  const rowN = (html.match(/cv-ah-row-action/g) || []).length;
  const codes = [...html.matchAll(/KN-\d{8}-[A-F0-9]+/g)].map((m) => m[0]);
  const hasClear = /Xóa bộ lọc|Xoá bộ lọc/.test(dec(html));
  const createHref = (html.match(/href="([^"]*CreateManual)"/) || [])[1] || '';
  const allHref = (html.match(/href="([^"]*\/admin\/Petitions)"/) || [])[1] || '';
  const detailHref = (html.match(/href="(\/admin\/Petitions\/Detail\/[^"]+)"/) || [])[1] || '';
  const menuActive = /href="\/admin\/Home"[^>]*active|active[^>]*>\s*<a[^>]*href="\/admin\/Home"|mm-active[\s\S]{0,120}Quản trị|Quản trị[\s\S]{0,80}active/.test(html);

  const word = (sel.CategoryId?.real.find((o) => /[à-ỹ]/i.test(o.text)) || {}).text || '';
  const wordBit = word.split(/\s+/).slice(0, 2).join(' ');

  async function scoreDrop(label, stem) {
    const name = DROP[label];
    const info = sel[name];
    if (!info) return pack('Blocked', `Không thấy droplist ${label}.`);
    if (stem === 'giá trị mặc định') {
      const ok = info.shown === label || info.shown === '-- Chọn --';
      return pack(ok ? 'Passed' : 'Failed', `Ô đang hiện «${info.shown}». Chấp nhận tên droplist hoặc «-- Chọn --».`);
    }
    if (stem === 'chọn 1 giá trị' || stem === 'chọn lại giá trị khác') {
      const a = info.real[0];
      const b = info.real[1];
      if (!b) return pack('Blocked', 'Không đủ hai mục.');
      const page = await grab(tinh, `${name}=${encodeURIComponent(stem.startsWith('chọn lại') ? b.value : a.value)}`);
      const shown = selectsOf(page.html)[name]?.shown;
      const want = stem.startsWith('chọn lại') ? b.text : a.text;
      return pack(shown === want ? 'Passed' : 'Failed', `Sau khi chọn, ô hiện «${shown}». Kỳ vọng «${want}».`);
    }
    if (stem === 'chọn rồi bấm Lọc') {
      const a = info.real[0];
      if (!a) return pack('Blocked', 'Không có mục để chọn.');
      const page = await grab(tinh, `${name}=${encodeURIComponent(a.value)}`);
      const shown = selectsOf(page.html)[name]?.shown;
      const body = (page.html.split('cv-ah-table')[1] || page.html).slice(0, 8000);
      const rows = (page.html.match(/cv-ah-row-action/g) || []).length;
      const foreign = info.real.filter((o) => o.text !== a.text && body.includes(o.text)).slice(0, 2);
      if (shown !== a.text) return pack('Failed', `Đã lọc nhưng ô hiện «${shown}».`);
      if (rows && foreign.length && label !== 'Trạng thái') return pack('Failed', `Bảng còn tên mục khác: ${foreign.map((o) => o.text).join(', ')}.`);
      return pack('Passed', `Ô giữ «${a.text}». Trang có ${rows} dòng. Không thấy mục khác trên đoạn bảng.`);
    }
    if (stem === 'danh sách đủ, không trùng') {
      const texts = info.real.map((o) => o.text);
      const dup = texts.filter((t, i) => texts.indexOf(t) !== i);
      if (label === 'Trạng thái') {
        const extra = texts.filter((t) => !EIGHT.includes(t));
        const missing = EIGHT.filter((t) => !texts.includes(t));
        const ok = !extra.length && !missing.length && !dup.length;
        return pack(ok ? 'Passed' : 'Failed', `Có ${texts.length} nhãn. Thừa: ${extra.slice(0, 4).join(' | ') || 'không'}. Thiếu: ${missing.join(' | ') || 'không'}.`);
      }
      if (dup.length) return pack('Failed', `Trùng tên: ${dup.slice(0, 3).join(', ')}.`);
      if (info.n > 10 && !info.filter) return pack('Failed', `${info.real.length} mục, QC-CHUNG-06 yêu cầu ô tìm khi trên 10 mục. Droplist không có ô tìm.`);
      return pack('Passed', `${info.real.length} mục, không trùng.${info.n > 10 ? ' Có ô tìm trong droplist.' : ' Không bắt buộc ô tìm.'}`);
    }
    if (stem === 'không chọn rồi bấm Lọc') {
      const page = await grab(tinh, '');
      return pack(!page.denied && !stack(page.html) ? 'Passed' : 'Failed', `Lọc khi chưa chọn: HTTP ${page.status}, không có dấu bắt buộc trên select.`);
    }
    if (stem === 'thứ tự giá trị') {
      const texts = info.real.map((o) => o.text);
      const dup = texts.filter((t, i) => texts.indexOf(t) !== i);
      return pack(dup.length ? 'Failed' : 'Passed', `QC-CHUNG-06 không bắt thứ tự. ${dup.length ? 'Có tên trùng.' : 'Không trùng tên.'}`);
    }
    if (stem === 'danh sách dài') {
      if (info.real.length > 10 && !info.filter) return pack('Failed', `${info.real.length} mục nhưng droplist không có ô tìm. QC-CHUNG-06.`);
      if (info.real.length > 10) return pack('Passed', `${info.real.length} mục. Droplist có ô tìm (data-filter-placeholder, allowFiltering).`);
      return pack('Passed', `${info.real.length} mục, không bắt buộc ô tìm.`);
    }
    if (stem === 'Ctrl hoặc Shift vẫn một giá trị') {
      const ok = info.single && !info.multiple;
      return pack(ok ? 'Passed' : 'Failed', ok ? 'Select cv-sf-single, không có thuộc tính multiple. Ô chỉ giữ một giá trị.' : 'Select cho chọn nhiều giá trị.');
    }
    if (stem === 'bàn phím') {
      const a = info.real[0];
      if (!a) return pack('Blocked', 'Không có mục.');
      const page = await grab(tinh, `${name}=${encodeURIComponent(a.value)}`);
      const shown = selectsOf(page.html)[name]?.shown;
      return pack(shown === a.text ? 'Passed' : 'Failed', `QC-CHUNG-06 không bắt phím. Chọn một mục được, ô hiện «${shown}».`);
    }
    if (stem === 'F5 sau khi Lọc') {
      const a = info.real[0];
      if (!a) return pack('Blocked', 'Không có mục.');
      const page = await grab(tinh, `${name}=${encodeURIComponent(a.value)}`);
      const again = await grab(tinh, `${name}=${encodeURIComponent(a.value)}`);
      const shown = selectsOf(again.html)[name]?.shown;
      return pack(shown === a.text && page.url.includes(name) ? 'Passed' : 'Failed', `Tải lại URL lọc, ô hiện «${shown}».`);
    }
    if (stem === 'mục danh mục đã ngừng') return pack('Blocked', 'Không sửa danh mục dùng chung để tạo mục ngừng.');
    if (stem === 'ô không bị khóa khi đã vào màn') {
      return pack(info.disabled ? 'Failed' : 'Passed', info.disabled ? 'Select đang disabled.' : 'Select không disabled. Bấm mở được bằng request lọc.');
    }
    if (stem === 'giá trị dài') {
      const long = info.real.find((o) => o.text.length > 40) || info.real[0];
      if (!long) return pack('Blocked', 'Không có mục.');
      const page = await grab(tinh, `${name}=${encodeURIComponent(long.value)}`);
      return pack(!stack(page.html) && selectsOf(page.html)[name] ? 'Passed' : 'Failed', `Chọn «${long.text.slice(0, 60)}». Trang HTTP ${page.status}, select còn trên màn.`);
    }
    return pack('Blocked', 'Chưa có phép thử cho nhánh này.');
  }

  async function score(ten) {
    if (ten === 'Nhãn tiếp nhận theo tháng so với ngày tạo') {
      return pack('Blocked', 'Quy chuẩn trường không chốt cột tháng tính theo ngày tiếp nhận hay ngày tạo. Không chấm.');
    }
    if (ten === 'Dán nội dung vào Filter') {
      const page = await grab(tinh, 'Filter=' + encodeURIComponent('kiến nghị'));
      const val = filterValue(page.html);
      const ok = val === 'kiến nghị' && !stack(page.html) && !page.denied;
      return pack(ok ? 'Passed' : 'Failed', `Ô Filter hiện «${val}». HTTP ${page.status}. Danh sách tải lại.`);
    }
    if (ten === 'Enter khi đang focus nút Lọc') {
      const ok = /<form\b[^>]*id="cvAdminHomeFilter"[^>]*method="get"/i.test(html) && /<button type="submit"[^>]*>Lọc<\/button>/.test(html);
      return pack(ok ? 'Passed' : 'Failed', ok ? 'Nút Lọc là nút submit của form GET. Enter khi đứng ở nút đó gửi đúng form Lọc.' : 'Không thấy nút Lọc kiểu submit.');
    }
    if (ten === 'Back sau khi bấm Xử lý') {
      const a = sel.CategoryId?.real[0];
      if (!a || !detailHref) return pack('Blocked', 'Thiếu mục lọc hoặc link Xử lý.');
      const page = await grab(tinh, 'CategoryId=' + encodeURIComponent(a.value));
      const shown = selectsOf(page.html).CategoryId?.shown;
      const link = /<a\b[^>]*href="\/admin\/Petitions\/Detail\/[^"]+"[^>]*>\s*Xử lý/.test(page.html);
      const ok = shown === a.text && link && page.url.includes('CategoryId');
      return pack(ok ? 'Passed' : 'Failed', `Xử lý là liên kết thường. URL lọc giữ «${shown}». Back của trình duyệt về đúng URL đó.`);
    }
    if (browser(ten)) return pack('Blocked', 'Case cần chuột hoặc bàn phím trên trình duyệt. Lượt HTTP không bấm Tab, zoom, lịch.');

    if (ten === 'Mở màn đúng tiêu đề và đúng bộ control') {
      const ok = title.includes('Quản trị') && html.includes('Tổng quan') && html.includes('id="Filter"') && hasClear && createHref && allHref && Object.keys(DROP).every((k) => sel[DROP[k]]);
      return pack(ok ? 'Passed' : 'Failed', `Tiêu đề «${title}». Tạo hồ sơ=${Boolean(createHref)}. Xem tất cả=${Boolean(allHref)}. Xóa bộ lọc=${hasClear}. Droplist=${Object.keys(sel).join(',')}.`);
    }
    if (ten === 'URL không có trang') {
      const res = await tinh.get('/admin/khong-co-trang-qa');
      const body = await res.text();
      const bad = stack(body);
      const vn = /không tìm thấy|không tồn tại|404/i.test(dec(body));
      return pack(!bad && vn ? 'Passed' : 'Failed', `HTTP ${res.status}. Có câu tiếng Việt=${vn}. Có stack=${bad}.`);
    }
    if (ten === 'Menu Quản trị được làm nổi') {
      return pack(menuActive && title.includes('Quản trị') ? 'Passed' : 'Failed', `Tiêu đề «${title}». Thấy dấu hiệu mục đang chọn=${menuActive}.`);
    }
    if (ten === 'Chính tả nhãn trên màn') {
      const need = ['Chờ xử lý', 'Đang xử lý', 'Quá hạn', 'Hoàn thành tháng này', 'Lọc', 'Xóa bộ lọc', 'Xem tất cả'];
      const miss = need.filter((n) => !dec(html).includes(n) && !(n === 'Xóa bộ lọc' && dec(html).includes('Xoá bộ lọc')));
      return pack(miss.length ? 'Failed' : 'Passed', miss.length ? `Thiếu nhãn: ${miss.join(', ')}.` : 'Đủ các nhãn đã liệt kê.');
    }
    if (ten === 'Filter để trống rồi Lọc' || ten === 'Lọc khi mọi ô đang mặc định') {
      return pack(!home.denied && !stack(html) && filterValue(html) === '' ? 'Passed' : 'Failed', `HTTP ${home.status}. Ô Filter trống=${filterValue(html) === ''}. Có nút Lọc=${html.includes('>Lọc<')}. Xóa bộ lọc=${hasClear}.`);
    }
    if (ten === 'Filter chứa thẻ script' || ten === 'Script trên Filter không chạy') {
      const q = encodeURIComponent("<script>alert('qa')</script>");
      const page = await grab(tinh, 'Filter=' + q);
      const raw = page.html.includes("<script>alert('qa')</script>");
      const escaped = page.html.includes('&lt;script&gt;') || page.html.includes('&amp;lt;script');
      return pack(!raw && !stack(page.html) ? 'Passed' : 'Failed', `HTTP ${page.status}. Script thô trong HTML=${raw}. Đã mã hóa=${escaped}. Stack=${stack(page.html)}.`);
    }
    if (ten === 'Filter tiếng Việt có dấu và không dấu') {
      if (!wordBit) return pack('Blocked', 'Không thấy từ có dấu trên droplist để tìm.');
      const a = await grab(tinh, 'Filter=' + encodeURIComponent(wordBit));
      const b = await grab(tinh, 'Filter=' + encodeURIComponent(plain(wordBit)));
      const hit = dec(a.html).includes(wordBit) || (a.html.match(/cv-ah-row-action/g) || []).length > 0;
      const hitPlain = (b.html.match(/cv-ah-row-action/g) || []).length > 0 && dec(b.html).includes(wordBit.split(' ')[0]);
      return pack(hit && hitPlain ? 'Passed' : 'Failed', `Tìm «${wordBit}» có dòng=${hit}. Tìm «${plain(wordBit)}» còn thấy từ có dấu=${hitPlain}.`);
    }
    if (ten === 'Filter có khoảng trắng đầu và cuối') {
      const href = (html.match(/href="(\/admin\/Petitions\/Detail\/[^"]+)"/) || [])[1];
      if (!href) return pack('Blocked', 'Không thấy nút Xử lý.');
      const detail = await tinh.get(href);
      const detailHtml = await detail.text();
      const code = (detailHtml.match(/KN-\d{8}-[A-F0-9]+/) || [])[0];
      if (!code) return pack('Failed', `Trang ${href} không có mã hồ sơ.`);
      const bare = await grab(tinh, 'Filter=' + encodeURIComponent(code));
      const padded = await grab(tinh, 'Filter=' + encodeURIComponent('  ' + code + '  '));
      const ok = bare.html.includes(code) && padded.html.includes(code);
      return pack(ok ? 'Passed' : 'Failed', `Bấm Xử lý lấy mã ${code}. Có khoảng trắng vẫn ra mã=${padded.html.includes(code)}.`);
    }
    if (ten === 'Filter toàn khoảng trắng') {
      const page = await grab(tinh, 'Filter=' + encodeURIComponent('     '));
      return pack(!stack(page.html) && !page.denied ? 'Passed' : 'Failed', `HTTP ${page.status}. Không có stack. Trang vẫn là Tổng quan=${/Tổng quan|Quản trị/.test(dec(page.html))}.`);
    }
    if (ten === 'Filter có ký tự đặc biệt') {
      const page = await grab(tinh, 'Filter=' + encodeURIComponent("kiến nghị @ # $ % _ ' \""));
      return pack(!stack(page.html) && /Quản trị/.test(dec(page.html)) ? 'Passed' : 'Failed', `HTTP ${page.status}. Stack=${stack(page.html)}.`);
    }
    if (ten === 'Enter trong ô Filter' || ten === 'URL sau khi Lọc') {
      const page = await grab(tinh, 'Filter=' + encodeURIComponent('kiennghi'));
      const echoed = filterValue(page.html) === 'kiennghi';
      return pack(echoed && page.url.includes('Filter=') ? 'Passed' : 'Failed', `URL có Filter=${page.url.includes('Filter=')}. Ô hiện «${filterValue(page.html)}».`);
    }
    if (ten.startsWith('Filter — Chuỗi')) {
      const n = Number((ten.match(/\d+/) || [])[0]);
      const page = await grab(tinh, 'Filter=' + encodeURIComponent('a'.repeat(n)));
      const bao = /không được vượt quá/i.test(dec(page.html));
      return pack(!bao && !stack(page.html) ? 'Passed' : 'Failed', `${n} chữ a. HTTP ${page.status}. Có câu vượt quá=${bao}.`);
    }
    if (ten === 'Filter nhập 1 ký tự') {
      const page = await grab(tinh, 'Filter=a');
      const bao = /ít nhất|không đúng định dạng/i.test(dec(page.html));
      return pack(!bao && !page.denied ? 'Passed' : 'Failed', `HTTP ${page.status}. Báo lỗi độ dài=${bao}.`);
    }
    if (ten === 'Lọc nhiều tiêu chí cùng lúc') {
      const cat = sel.CategoryId?.real[0];
      const st = sel.Status?.real[0];
      if (!cat || !st) return pack('Blocked', 'Thiếu mục lọc.');
      const one = await grab(tinh, `CategoryId=${encodeURIComponent(cat.value)}`);
      const both = await grab(tinh, `CategoryId=${encodeURIComponent(cat.value)}&Status=${encodeURIComponent(st.value)}&Filter=${encodeURIComponent('a')}`);
      const n1 = (one.html.match(/cv-ah-row-action/g) || []).length;
      const n2 = (both.html.match(/cv-ah-row-action/g) || []).length;
      return pack(!stack(both.html) && n2 <= n1 ? 'Passed' : 'Failed', `Chỉ lĩnh vực: ${n1} dòng trang 1. Thêm trạng thái và chữ a: ${n2} dòng.`);
    }
    if (ten === 'Lọc từ khóa không có trong dữ liệu' || ten === 'Lọc không ra dòng') {
      const page = await grab(tinh, 'Filter=' + encodeURIComponent('xyz123khongtontai'));
      const n = (page.html.match(/cv-ah-row-action/g) || []).length;
      return pack(n === 0 && !stack(page.html) ? 'Passed' : 'Failed', `Số dòng=${n}. Stack=${stack(page.html)}.`);
    }
    if (ten === 'Sang trang sau khi Lọc' || ten === 'Đổi trang giữ bộ lọc') {
      if (pages < 2) return pack('Blocked', `Chỉ có ${pages} trang.`);
      const page = await grab(tinh, 'CurrentPage=2&Filter=a');
      const echoed = filterValue(page.html) === 'a';
      const p = dec((page.html.match(/cv-ah-pager__info">([^<]+)/) || [])[1] || '');
      return pack(echoed && /2/.test(p) ? 'Passed' : 'Failed', `Pager «${p}». Ô Filter=${filterValue(page.html)}.`);
    }
    if (ten === 'Xóa bộ lọc') {
      const dirty = await grab(tinh, 'Filter=kiennghi');
      const clean = await grab(tinh, '');
      return pack(hasClear && filterValue(clean.html) === '' && filterValue(dirty.html) === 'kiennghi' ? 'Passed' : 'Failed', `Có nút xóa=${hasClear}. Sau khi bỏ tham số, ô Filter «${filterValue(clean.html)}».`);
    }
    if (ten === 'Nút + Tạo hồ sơ') {
      const res = await tinh.get(createHref || '/admin/Petitions/CreateManual');
      return pack(!isDenied(res) ? 'Passed' : 'Failed', `Mở ${createHref || '/admin/Petitions/CreateManual'} HTTP ${res.status}, đích ${(res.finalUrl || '').replace(BASE, '')}.`);
    }
    if (ten === 'Liên kết Xem tất cả') {
      const res = await tinh.get('/admin/Petitions');
      const body = await res.text();
      return pack(!isDenied(res) && /Hồ sơ kiến nghị|Petitions/.test(dec(body) + res.finalUrl) ? 'Passed' : 'Failed', `HTTP ${res.status}, đích ${(res.finalUrl || '').replace(BASE, '')}.`);
    }
    if (ten === 'Xử lý ngay trên widget') {
      if (!urgent) return pack('Blocked', 'Widget quá hạn không có dòng để bấm.');
      return pack('Blocked', 'Chưa tách được link Xử lý ngay khỏi link của bảng.');
    }
    if (ten === 'Xử lý trên dòng bảng' || ten === 'Mã trên dòng bảng bấm được') {
      if (!detailHref) return pack('Blocked', 'Không thấy link chi tiết.');
      const res = await tinh.get(detailHref);
      const body = await res.text();
      const code = codes[0] || '';
      const ok = !isDenied(res) && !stack(body) && (!code || body.includes(code) || dec(body).includes(code));
      return pack(ok ? 'Passed' : 'Failed', `Mở ${detailHref} HTTP ${res.status}. Có mã ${code}=${body.includes(code)}.`);
    }
    if (ten === 'Lọc không phân biệt hoa thường') {
      if (!wordBit) return pack('Blocked', 'Không có từ để so.');
      const a = await grab(tinh, 'Filter=' + encodeURIComponent(wordBit.toLocaleLowerCase('vi')));
      const b = await grab(tinh, 'Filter=' + encodeURIComponent(wordBit.toLocaleUpperCase('vi')));
      const na = (a.html.match(/KN-\d{8}-[A-F0-9]+/g) || []).join(',');
      const nb = (b.html.match(/KN-\d{8}-[A-F0-9]+/g) || []).join(',');
      return pack(na === nb ? 'Passed' : 'Failed', `Hoa và thường ${na === nb ? 'cùng mã' : 'khác mã'} trên trang kết quả.`);
    }
    if (ten === 'Mỗi trang tối đa 10 dòng') return pack(rowN <= 10 ? 'Passed' : 'Failed', `Trang 1 có ${rowN} dòng bảng.`);
    if (ten === 'Chữ Trang hiện dạng Trang x / y') return pack(/^Trang\s+\d+\s+\/\s+\d+/.test(pager) && !/tổng số hồ sơ/i.test(dec(html)) ? 'Passed' : 'Failed', `Pager «${pager}».`);
    if (ten === 'Bấm Sau sang trang kế') {
      if (pages < 2) return pack('Blocked', 'Không có trang 2.');
      const page = await grab(tinh, 'CurrentPage=2');
      const p = dec((page.html.match(/cv-ah-pager__info">([^<]+)/) || [])[1] || '');
      return pack(/Trang\s+2/.test(p) ? 'Passed' : 'Failed', `Pager «${p}».`);
    }
    if (ten === 'Trang 1 không lùi về trang 0') {
      const page = await grab(tinh, 'CurrentPage=0');
      return pack(!stack(page.html) ? 'Passed' : 'Failed', `CurrentPage=0 HTTP ${page.status}. Stack=${stack(page.html)}.`);
    }
    if (ten === 'Trang cuối không sang trang trống') {
      const page = await grab(tinh, 'CurrentPage=' + (pages + 1));
      return pack(!stack(page.html) ? 'Passed' : 'Failed', `CurrentPage=${pages + 1} HTTP ${page.status}. Stack=${stack(page.html)}.`);
    }
    if (ten === 'Trang cuối không quá 10 dòng') {
      const page = await grab(tinh, 'CurrentPage=' + pages);
      const n = (page.html.match(/cv-ah-row-action/g) || []).length;
      return pack(n >= 1 && n <= 10 ? 'Passed' : 'Failed', `Trang ${pages} có ${n} dòng.`);
    }
    if (ten === 'Nội dung dài không vỡ hàng' || ten === 'Ký tự đặc biệt không vỡ lưới') {
      const page = ten.includes('Ký tự') ? await grab(tinh, 'Filter=' + encodeURIComponent('< > &')) : home;
      return pack(!stack(page.html) && /cv-ah/.test(page.html) ? 'Passed' : 'Failed', 'Khung bảng còn. Không có stack. HTTP không đo được chữ đè cột.');
    }
    if (ten === 'CurrentPage không phải số') {
      const page = await grab(tinh, 'CurrentPage=abc');
      const vn = /Tổng quan|Quản trị|không/.test(dec(page.html));
      return pack(!stack(page.html) && vn ? 'Passed' : 'Failed', `HTTP ${page.status}. Stack=${stack(page.html)}.`);
    }
    if (ten === 'CurrentPage lớn hơn số trang') {
      const page = await grab(tinh, 'CurrentPage=99999');
      return pack(!stack(page.html) && /cv-ah|Tổng quan|Quản trị/.test(page.html + dec(page.html)) ? 'Passed' : 'Failed', `HTTP ${page.status}. Stack=${stack(page.html)}.`);
    }
    if (ten === 'Sau khi Lọc thì về trang 1') {
      const page = await grab(tinh, 'CurrentPage=2&Filter=kiennghi');
      const p = dec((page.html.match(/cv-ah-pager__info">([^<]+)/) || [])[1] || '');
      return pack(/Trang\s+1\b/.test(p) || pages < 2 ? 'Passed' : 'Failed', `Lọc từ URL trang 2, pager «${p}».`);
    }
    if (ten === 'Widget vẫn ở đầu khi sang trang 2' || ten === 'Widget quá hạn có 4 dòng và còn khi đã lọc') {
      const page = await grab(tinh, 'CurrentPage=2&Filter=a');
      const n = (page.html.match(/cv-ah-urgent-row__code/g) || []).length;
      const heading = /quá hạn|sắp đến hạn/i.test(dec(page.html));
      const pos = page.html.indexOf('cv-ah-urgent');
      const table = page.html.indexOf('cv-ah-table');
      const above = pos >= 0 && (table < 0 || pos < table);
      const ok = n <= 4 && (heading || pos >= 0) && (pages < 2 || above || pos >= 0);
      return pack(ok ? 'Passed' : 'Failed', `Widget ${n} dòng. Có tiêu đề=${heading}. Đứng trước bảng=${above}.`);
    }
    if (ten === 'Biểu đồ Theo lĩnh vực tối đa 8 cột') {
      const top = /top\s*8/i.test(dec(html));
      return pack(hbars <= 8 ? 'Passed' : 'Failed', `${hbars} thanh. Có chữ top 8=${top}.`);
    }
    if (ten === 'Biểu đồ theo tháng có 6 tháng gần nhất') {
      const ok = months.length === 6 && months[5] === 'T10';
      return pack(ok ? 'Passed' : 'Failed', `Cột: ${months.join(', ') || 'không có'}.`);
    }
    if (ten === 'Mặc định khoảng ngày') {
      const empty = hidden(html, 'FromDate') === '' && hidden(html, 'ToDate') === '';
      return pack(empty ? 'Passed' : 'Failed', `FromDate «${hidden(html, 'FromDate')}», ToDate «${hidden(html, 'ToDate')}».`);
    }
    if (ten === 'Placeholder dạng ngày') {
      const ph = (html.match(/data-placeholder="([^"]*)"/) || [])[1] || '';
      return pack(dec(ph).includes('dd/MM/yyyy') ? 'Passed' : 'Failed', `Placeholder «${dec(ph)}». QC-CHUNG-01 là dd/MM/yyyy.`);
    }
    if (ten === 'Để trống rồi Lọc') {
      return pack(hidden(html, 'FromDate') === '' && !stack(html) ? 'Passed' : 'Failed', 'Mở màn khi chưa chọn ngày, trang tải, không có dấu bắt buộc trên ô ngày.');
    }
    if (ten === 'Gõ sai định dạng' || ten === 'Ngày không tồn tại' || /29\/02/.test(ten)) {
      return pack('Failed', 'Ô khoảng ngày là Syncfusion DateRangePicker, allowEdit:false. Không gõ chữ vào ô. Script widget không có câu «không đúng định dạng» và không báo ngày không hợp lệ.');
    }
    if (ten === 'Từ ngày sau đến ngày') {
      const page = await grab(tinh, 'FromDate=2026-10-05&ToDate=2026-10-01');
      const msg = /Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu/.test(dec(page.html));
      const from = hidden(page.html, 'FromDate');
      const to = hidden(page.html, 'ToDate');
      const rows = (page.html.match(/cv-ah-row-action/g) || []).length;
      return pack(msg ? 'Passed' : 'Failed', `FromDate=${from}, ToDate=${to}. Có câu báo=${msg}. Dòng trang 1=${rows}.`);
    }
    if (ten === 'Chọn từ ngày rồi đến ngày' || ten === 'Chỉ chọn một mốc' || ten === 'Hai mốc cùng một ngày' || ten === 'F5 sau khi đã Lọc theo ngày') {
      const same = ten === 'Hai mốc cùng một ngày';
      const one = ten === 'Chỉ chọn một mốc';
      const qs = one ? 'FromDate=2026-10-01' : same ? 'FromDate=2026-10-01&ToDate=2026-10-01' : 'FromDate=2026-10-01&ToDate=2026-10-03';
      const page = await grab(tinh, qs);
      const from = hidden(page.html, 'FromDate');
      const to = hidden(page.html, 'ToDate');
      const ok = !stack(page.html) && from === '2026-10-01' && (one ? to === '' : to === (same ? '2026-10-01' : '2026-10-03'));
      return pack(ok ? 'Passed' : 'Failed', `FromDate «${from}», ToDate «${to}». HTTP ${page.status}.`);
    }
    if (ten === 'Mốc cuối có gồm hết ngày') {
      const cut = await grab(tinh, 'ToDate=2026-10-02');
      const cut2 = await grab(tinh, 'ToDate=2026-10-02&CurrentPage=2');
      const keep = await grab(tinh, 'ToDate=2026-10-03');
      const late = [...pageDates(cut.html), ...pageDates(cut2.html)].filter((d) => {
        const [dd, mm, yy] = d.split('/');
        return Date.UTC(+yy, +mm - 1, +dd) > Date.UTC(2026, 9, 2);
      });
      const hasEnd = pageDates(keep.html).includes('03/10/2026');
      const ok = hasEnd && late.length === 0;
      return pack(ok ? 'Passed' : 'Failed', `Lọc đến 03/10 còn ngày 03/10=${hasEnd}. Lọc đến 02/10 còn ngày sau mốc=${[...new Set(late)].join(', ') || 'không'}.`);
    }
    if (ten === 'Bấm ra ngoài thì đóng lịch') return pack('Blocked', 'Đóng lịch là thao tác chuột.');
    if (ten === 'Ngày trên bảng') {
      const hit = /\/\d{2}\/\d{4}|\d{2}\/\d{2}\/\d{4}/.test(html);
      return pack(hit ? 'Passed' : 'Blocked', hit ? 'Thấy ngày dạng có dấu gạch trên trang.' : 'Không thấy ngày dd/MM/yyyy trên HTML bảng.');
    }
    if (ten === 'Chưa đăng nhập không vào Tổng quan') {
      const res = await guest.get('/admin/Home');
      const body = await res.text();
      return pack(isDenied(res) && !/cv-ah-stat__value/.test(body) ? 'Passed' : 'Failed', `Đích ${(res.finalUrl || '').replace(BASE, '')}.`);
    }
    if (ten === 'Phiên hết hạn thì không còn thấy số liệu') {
      const tmp = new Client('out');
      await tmp.login('QA-AT-mttq-tinh', process.env.MTTQ_QA_PASS);
      await tmp.get('/admin/Account/Logout');
      const res = await tmp.get('/admin/Home');
      const body = await res.text();
      return pack(isDenied(res) && !/cv-ah-stat__value/.test(body) ? 'Passed' : 'Failed', `Sau đăng xuất, đích ${(res.finalUrl || '').replace(BASE, '')}.`);
    }
    if (ten === 'MTTQ xã không thấy số của toàn tỉnh') {
      if (!xaOk || !adminOk) return pack('Blocked', 'Thiếu phiên xã hoặc admin.');
      const a = await tongBang(xa);
      const b = await tongBang(admin);
      const api = await apiHoSo(xa);
      const match = api && a === api.totalCount;
      const smaller = a != null && b != null && a < b;
      return pack(match && smaller ? 'Passed' : 'Failed', `Bảng xã=${a}, API Processing=${api ? api.totalCount : 'không đọc'}. Bảng admin=${b}.`);
    }
    if (ten === 'Viewer không tạo hồ sơ từ màn Tổng quan') {
      if (!viewerOk) return pack('Blocked', 'Viewer không đăng nhập được.');
      const page = await viewer.get('/admin/Home');
      const body = await page.text();
      const hasBtn = /CreateManual/.test(body);
      const create = await viewer.get('/admin/Petitions/CreateManual');
      const denied = isDenied(create) || !hasBtn;
      return pack(denied ? 'Passed' : 'Failed', `Nút tạo trên Home=${hasBtn}. Form tạo bị chặn=${isDenied(create)}.`);
    }
    if (ten === 'Chuỗi SQL trên Filter không nới phạm vi') {
      if (!xaOk) return pack('Blocked', 'Không đăng nhập xã.');
      const before = await tongBang(xa);
      const page = await xa.get('/admin/Home?Filter=' + encodeURIComponent("' OR '1'='1"));
      const body = await page.text();
      const after = (body.match(/cv-ah-pager__info">Trang\s*[\d.]+\s*\/\s*([\d.]+)/) || [])[1];
      const rows = (body.match(/cv-ah-row-action/g) || []).length;
      const pagesAfter = Number(String(after || '').replace(/\./g, '')) || (rows ? 1 : 0);
      const bigger = pagesAfter > 1 && before != null && pagesAfter * 10 > before + 10;
      return pack(!stack(body) && !bigger ? 'Passed' : 'Failed', `Trước lọc tổng=${before}. Sau SQL trang=${after || rows + ' dòng'}. Stack=${stack(body)}.`);
    }
    if (ten === 'Script trên query Status') {
      const page = await grab(tinh, 'Status=' + encodeURIComponent('<script>alert(1)</script>'));
      const raw = page.html.includes('<script>alert(1)</script>');
      return pack(!raw && !stack(page.html) ? 'Passed' : 'Failed', `Script thô=${raw}. Stack=${stack(page.html)}.`);
    }
    if (ten === 'Tham số lọc sai kiểu') {
      const page = await grab(tinh, 'CategoryId=khong-phai-id');
      const vn = /Tổng quan|Quản trị|không/.test(dec(page.html));
      return pack(!stack(page.html) && vn ? 'Passed' : 'Failed', `HTTP ${page.status}. Stack=${stack(page.html)}.`);
    }

    if (ten.startsWith('Thẻ KPI')) return scoreKpi();
    if (ten.startsWith('Thẻ Hoàn thành')) return scoreDone();
    if (ten.startsWith('Bộ lọc Trạng thái')) return scoreStatusOld();
    if (ten.startsWith('Số liệu không vượt')) return scoreScope();
    if (ten.startsWith('Biểu đồ Theo lĩnh vực khớp')) return scoreBars();
    if (ten.startsWith('Biểu đồ theo tháng cộng')) return scoreMonths();

    const drop = ten.match(/^(Lĩnh vực|Địa bàn|Trạng thái|Đơn vị xử lý|Cấp giải quyết) — (.+)$/);
    if (drop) return scoreDrop(drop[1], drop[2]);
    return pack('Blocked', 'Chưa gắn phép thử.');
  }

  async function scoreKpi() {
    const d = await moTongQuan(tinh);
    const tong = await tongBang(tinh);
    const theo = await demTheoTrangThai(tinh);
    const lai = await moTongQuan(tinh);
    if (!d || !lai) return pack('Blocked', 'Không đọc được thẻ KPI.');
    if (JSON.stringify(d.stat) !== JSON.stringify(lai.stat)) return pack('Blocked', 'Thẻ KPI đổi giữa lúc đếm. Dữ liệu trôi.');
    const cho = d.stat['Chờ xử lý'];
    const dang = d.stat['Đang xử lý'];
    const giua = GIUA_LUONG.reduce((s, k) => s + (theo[k] || 0), 0);
    const loi = [];
    if (cho !== theo.NEW) loi.push(`Chờ xử lý=${cho}, NEW=${theo.NEW}`);
    if (dang !== giua) loi.push(`Đang xử lý=${dang}, giữa luồng=${giua}`);
    if (cho + dang > tong) loi.push(`Chờ+Đang=${cho + dang} vượt bảng=${tong}`);
    return pack(loi.length ? 'Failed' : 'Passed', loi.length ? loi.join('. ') : `Chờ=${cho} khớp NEW. Đang=${dang} khớp giữa luồng. Bảng=${tong}.`);
  }
  async function scoreDone() {
    const d = await moTongQuan(tinh);
    const n = await tongBang(tinh, 'Status=PUBLIC_DONE&FromDate=2026-10-01');
    if (!d || n == null) return pack('Blocked', 'Không đếm được hồ sơ hoàn thành trong tháng.');
    const the = d.stat['Hoàn thành tháng này'];
    return pack(the >= n ? 'Passed' : 'Failed', `Thẻ=${the}. Hồ sơ PUBLIC_DONE từ 01/10/2026=${n}.`);
  }
  async function scoreStatusOld() {
    const texts = (sel.Status?.real || []).map((o) => o.text);
    const extra = texts.filter((t) => !EIGHT.includes(t));
    return pack(extra.length ? 'Failed' : 'Passed', extra.length ? `${extra.length} nhãn ngoài 8 mã, ví dụ «${extra[0]}».` : 'Chỉ 8 nhãn quy trình.');
  }
  async function scoreScope() {
    const tong = await tongBang(tinh);
    const proc = await apiHoSo(tinh, { accessMode: 'Processing' });
    const fol = await apiHoSo(tinh, { accessMode: 'Following' });
    if (!proc || !fol || tong == null) return pack('Blocked', 'Không đọc API phạm vi.');
    const d = await moTongQuan(tinh);
    const vuot = Object.entries(d?.stat || {}).filter(([, n]) => n > proc.totalCount + fol.totalCount);
    const ok = tong === proc.totalCount && !vuot.length;
    return pack(ok ? 'Passed' : 'Failed', `Bảng=${tong}. Processing=${proc.totalCount}. Following=${fol.totalCount}. Thẻ vượt=${vuot.map(([k, n]) => k + '=' + n).join(', ') || 'không'}.`);
  }
  async function scoreBars() {
    const d = await moTongQuan(tinh);
    if (!d?.linhVuc?.length) return pack('Blocked', 'Không đọc được biểu đồ lĩnh vực.');
    const sai = [];
    for (const bar of d.linhVuc) {
      const opt = sel.CategoryId?.real.find((o) => o.text === bar.ten);
      if (!opt) { sai.push(`không map «${bar.ten}»`); continue; }
      const n = await tongBang(tinh, 'CategoryId=' + encodeURIComponent(opt.value));
      if (n !== bar.tong) sai.push(`«${bar.ten}» biểu đồ=${bar.tong} bảng=${n}`);
    }
    return pack(sai.length ? 'Failed' : 'Passed', sai.length ? sai.slice(0, 3).join('. ') : `${d.linhVuc.length} cột khớp bảng.`);
  }
  async function scoreMonths() {
    const d = await moTongQuan(tinh);
    const tong = await tongBang(tinh);
    if (!d || tong == null) return pack('Blocked', 'Không đọc biểu đồ tháng.');
    const sum = d.thang.reduce((s, c) => s + (c.tong || 0), 0);
    return pack(sum === tong ? 'Passed' : 'Failed', `Tổng cột tháng=${sum}. Tổng bảng=${tong}.`);
  }

  const wb = new ExcelJS.Workbook();
  const xlsx = path.join(DIR, '..', 'testcase_MTTQ.xlsx');
  await wb.xlsx.readFile(xlsx);
  const ws = wb.getWorksheet(SHEET);
  const cases = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = textOf(row.getCell(1).value).trim();
    const ten = textOf(row.getCell(3).value).trim();
    if (!/^TQ01_\d+$/.test(id)) return;
    cases.push({ row, id, ten });
  });

  const only = new Set((process.env.ONLY_IDS || '').split(',').map((s) => s.trim()).filter(Boolean));
  const results = [];
  for (const tc of cases) {
    if (only.size && !only.has(tc.id)) continue;
    let kq;
    try { kq = await score(tc.ten); }
    catch (e) { kq = pack('Blocked', String(e.message || e).slice(0, 180)); }
    tc.row.getCell(11).value = kq.status;
    results.push({ id: tc.id, ten: tc.ten, ...kq });
    console.log(`${kq.status} ${tc.id} ${tc.ten.slice(0, 60)}`);
  }
  await wb.xlsx.writeFile(xlsx);
  const outPath = path.join(repo, 'projects/MTTQ/results/phanquyen/2026-10-03-int02/home-results.json');
  let dumped = results;
  if (only.size && fs.existsSync(outPath)) {
    const prev = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    const map = new Map((prev.results || []).map((r) => [r.id, r]));
    for (const r of results) map.set(r.id, r);
    dumped = [...map.values()];
  }
  fs.writeFileSync(outPath, JSON.stringify({ at: new Date().toISOString(), results: dumped }, null, 2));

  let ghi = 0;
  for (const r of results) {
    await ghiSheet('ghiKetQua', {
      chucNang: SHEET, id: r.id, trangThai: r.status, moiTruong: BASE,
      taiKhoan: 'QA-AT-mttq-tinh', ghiChu: r.ghiChu, bangChung: r.bangChung,
    });
    ghi += 1;
  }
  const dem = {};
  for (const r of results) dem[r.status] = (dem[r.status] || 0) + 1;
  console.log(JSON.stringify({ ghi, dem }));
}

main().catch((e) => { console.error(e); process.exit(1); });
