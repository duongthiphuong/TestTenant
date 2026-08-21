#!/usr/bin/env node
/**
 * Một script cho cả vòng đời bộ test API MyMeeting. Thay cho 4 script rời trước đây.
 *
 *   node chay.js md                    → sinh DANH-SACH-TESTCASE.md (tài liệu case, đọc bằng mắt)
 *   node chay.js dung                  → sinh chay-api-v2.postman_collection.json (chạy bằng Newman)
 *   node chay.js baocao <newman.json>  → sinh báo cáo theo chuẩn projects/Portal/reports/thpt-ththcs
 *
 * Nguồn sự thật là `tc-data/` — sửa test thì sửa ở đó, KHÔNG sửa file sinh ra.
 */

'use strict';
const fs = require('fs');
const path = require('path');

const D = __dirname;
const RA_REPORT = path.join(D, '..', '..', 'reports', 'api');
const TC = [1, 2, 3, 4].flatMap(i => require(path.join(D, 'tc-data', 'part' + i + '.js')));
const TD = require(path.join(D, 'tc-data', 'test-data.js'));

// ─────────────────────────────────────────────────────────────────────────────
// Phân loại: case nào chạy được bằng HTTP, case nào không, và VÌ SAO
// ─────────────────────────────────────────────────────────────────────────────

const CHAN = /⚠ CHẶN/;
const TAI_NANG = /CASE TẢI NẶNG/;
const BAO_MAT = /injection|OR 1=1|SQL/i;

// Chỗ giữ chỗ MỘT ngoặc trong Test Data → biến Postman HAI ngoặc.
// ★ Phải dùng lookaround: bản đầu thay chuỗi thẳng nên `{{taskId}}` (đã đúng sẵn) bị thay
//   phần lõi `{taskId}` thành `{{{taskId}}}`, làm 26 case bị loại oan. Sửa ngày 21/08.
const BIEN = {
  speaker_id: 'speakerId', speakerId: 'speakerId',
  task_id: 'taskId', taskId: 'taskId',
  session_id: 'sessionId', sessionId: 'sessionId',
  template_id: 'templateId', templateId: 'templateId',
  sample_id: 'sampleId', sampleId: 'sampleId'
};

function chuanHoaUrl(u) {
  let url = u.replace(/[.,;)]+$/, '');
  if (url.startsWith('/api/')) url = '{{baseUrl}}' + url;
  url = url.replace('https://mymeeting.vn:8443', '{{authUrl}}');
  if (url.startsWith('https://mymeeting.vn')) url = url.replace('https://mymeeting.vn', '{{baseUrl}}');
  url = url.replace(/(?<!\{)\{([A-Za-z_]+)\}(?!\})/g, (nguyen, ten) =>
    BIEN[ten] ? '{{' + BIEN[ten] + '}}' : nguyen);
  return url;
}

/** Rút chuỗi JSON cân bằng ngoặc bắt đầu từ vị trí `tu`. Trả null nếu không cân bằng. */
function rutJsonCanBang(s, tu) {
  const mo = s[tu];
  const dong = mo === '{' ? '}' : ']';
  let sau = 0, trongChuoi = false, thoat = false;
  for (let i = tu; i < s.length; i++) {
    const c = s[i];
    if (thoat) { thoat = false; continue; }
    if (c === '\\') { thoat = true; continue; }
    if (c === '"') { trongChuoi = !trongChuoi; continue; }
    if (trongChuoi) continue;
    if (c === mo) sau++;
    else if (c === dong) { sau--; if (sau === 0) return s.slice(tu, i + 1); }
  }
  return null;
}

/**
 * Tách Test Data thành danh sách lời gọi. Mỗi lời gọi: {method, url, body}.
 * Định dạng trong tc-data: dòng `METHOD <url>` rồi (tuỳ chọn) thân JSON ở các dòng sau.
 * Chú thích đuôi dòng (`← ...`, `(đúng min)`, `★ ...`) bị bỏ qua.
 */
function tachLoiGoi(id) {
  const td = TD[id] || '';
  const dong = td.split('\n');
  const viTri = [];
  dong.forEach((d, i) => {
    // Nhánh `\{[^}]*\}` là bắt buộc: chỗ giữ chỗ có mô tả bên trong (`{taskId vừa tạo}`) chứa
    // dấu cách, `\S*` sẽ cắt cụt thành `{taskId` rồi bắn URL hỏng lên server. Sửa ngày 21/08.
    const m = d.match(/^\s*(GET|POST|PUT|PATCH|DELETE)\s+(\S*\/api\/v2\/(?:\{[^}]*\}|\S)*)/i);
    if (m) viTri.push({ i, method: m[1].toUpperCase(), url: m[2], duoiDong: d.slice(m[0].length) });
  });

  return viTri.map((v, k) => {
    const den = k + 1 < viTri.length ? viTri[k + 1].i : dong.length;
    let body = null;
    // Thân có thể nằm NGAY TRÊN dòng URL (`POST /x  {"a":1}`) hoặc ở các dòng sau.
    // Bản đầu chỉ quét dòng sau nên bỏ sót 3 case — sửa ngày 21/08.
    for (const vung of [v.duoiDong, dong.slice(v.i + 1, den).join('\n')]) {
      const dau = vung.search(/[{[]/);
      if (dau >= 0) { body = rutJsonCanBang(vung, dau); if (body) break; }
    }
    return { method: v.method, url: chuanHoaUrl(v.url), body };
  });
}

function phanLoai(tc) {
  if (CHAN.test(tc.prerequisites)) return { chay: false, ly: 'BLOCKED — chéo tenant, thiếu tenant thứ hai (Q-MYM-06)', trangThai: 'BLOCKED' };
  if (TAI_NANG.test(tc.prerequisites)) return { chay: false, ly: 'tải nặng — cần đồng ý riêng trong chính lượt chạy', trangThai: 'NOT_RUN' };
  if (BAO_MAT.test(tc.caseName)) return { chay: false, ly: 'lane security — chỉ chạy khi người dùng gọi tên trong chính lượt yêu cầu', trangThai: 'NOT_RUN' };

  const goi = tachLoiGoi(tc.id);
  if (goi.length === 0) return { chay: false, ly: 'Test Data không có lời gọi API — case thao tác tay hoặc qua giao diện', trangThai: 'NOT_RUN' };

  // Test Data mô tả multipart (tải tệp lên) — Newman cần đường dẫn tệp thật, không dựng từ text được.
  const td = TD[tc.id] || '';
  if (/multipart\/form-data|^\s*file\s*=/mi.test(td)) {
    return { chay: false, ly: 'tải tệp lên (multipart/form-data) — cần đính tệp thật, không dựng từ Test Data được', trangThai: 'NOT_RUN' };
  }

  // Chỉ PUT mới bắt buộc có thân. POST/PATCH/DELETE nhiều endpoint nhận tham số qua path/query.
  // Bản đầu bắt cả POST/PATCH phải có thân nên loại oan 4 case — sửa ngày 21/08.
  const thieuThan = goi.filter(g => g.method === 'PUT' && !g.body);
  if (thieuThan.length) {
    return { chay: false, ly: 'không rút được thân request cho PUT từ Test Data — cần viết tay', trangThai: 'NOT_RUN' };
  }

  // Chỗ giữ chỗ một ngoặc còn sót ({diarizationSpeakerId}…) sẽ bị gửi nguyên văn lên server
  // → kết quả sai mà trông như thật. Thà không chạy còn hơn.
  const sot = goi.flatMap(g => (g.url.match(/(?<!\{)\{[^{}]+\}(?!\})/g) || []));
  if (sot.length) {
    return { chay: false, ly: 'còn chỗ giữ chỗ chưa có dữ liệu thật: ' + [...new Set(sot)].join(', '), trangThai: 'BLOCKED' };
  }

  const ghi = goi.filter(g => g.method !== 'GET');

  // ★ Ba lớp chặn dưới đây KHÔNG phải hạn chế kỹ thuật — chúng ngăn lượt test phá dữ liệu
  //   nó không tạo ra. "Được mutate" (D-09) nghĩa là được tạo và dọn dữ liệu CỦA MÌNH,
  //   không phải được xoá bản ghi có sẵn của tenant.

  // 1. Ghi/xoá lên task có thật: xoá task là mất bản bóc băng của một cuộc họp thật.
  //    Muốn chạy thì phải có task do chính lượt test tạo — mà tạo task cần tải audio lên.
  if (ghi.some(g => /\{\{taskId\}\}/.test(g.url))) {
    return { chay: false, ly: 'ghi/xoá lên task có thật của tenant — cần task do chính lượt test tạo, mà tạo task phải tải audio lên (D-01)', trangThai: 'BLOCKED' };
  }

  // 2. Dữ liệu giọng nói là dữ liệu sinh trắc. Q-MYM-36 đang treo ở PO/pháp chế.
  if (/UC-10/.test(tc.group) && ghi.length) {
    return { chay: false, ly: 'Q-MYM-36 — chưa có phép tạo/sửa dữ liệu giọng nói (sinh trắc) của người thật', trangThai: 'BLOCKED' };
  }

  // 3. Tạo phiên: hợp đồng /api/v2 có POST /sessions nhưng KHÔNG có DELETE — tạo xong
  //    không có đường dọn, vi phạm D-01 mà không có cách khắc phục. Xem Q-MYM-40.
  if (ghi.some(g => /\/api\/v2\/sessions(\?|$)/.test(g.url))) {
    return { chay: false, ly: 'hợp đồng không có endpoint xoá phiên — tạo xong không dọn được (D-01, Q-MYM-40)', trangThai: 'BLOCKED' };
  }

  // 4. Còn lại: mọi thao tác ghi/xoá phải nhắm vào fixture do thư mục 00 tự tạo,
  //    không nhắm vào bản ghi đầu tiên có sẵn.
  goi.forEach(g => { if (g.method !== 'GET') g.url = g.url.replace(/\{\{templateId\}\}/g, '{{templateIdTest}}'); });

  // Biến do thư mục 00 nạp. Biến ngoài danh sách này thì không ai nạp → phải chặn.
  const NAP_DUOC = ['baseUrl', 'authUrl', 'accessToken', 'taskId', 'sessionId', 'speakerId', 'templateId', 'templateIdTest', 'sampleId'];
  const canBien = [...new Set(goi.flatMap(g =>
    [...(g.url + (g.body || '')).matchAll(/\{\{([^}]+)\}\}/g)].map(m => m[1])))];
  const laKhongNap = canBien.filter(b => !NAP_DUOC.includes(b));
  if (laKhongNap.length) {
    return { chay: false, ly: 'cần biến chưa ai nạp: ' + laKhongNap.join(', '), trangThai: 'BLOCKED' };
  }

  return { chay: true, goi, canBien: canBien.filter(b => !['baseUrl', 'authUrl', 'accessToken'].includes(b)) };
}

// ─────────────────────────────────────────────────────────────────────────────
// LỆNH: md — tài liệu test case
// ─────────────────────────────────────────────────────────────────────────────

function lenhMd() {
  const ra = [];
  ra.push('# Danh sách test case — MyMeeting `/api/v2`');
  ra.push('');
  ra.push('> **Sinh tự động** bằng `node chay.js md` từ `tc-data/`. Đừng sửa file này —');
  ra.push('> sửa `tc-data/` rồi chạy lại, nếu không lần sinh sau sẽ ghi đè.');
  ra.push('> Bản Excel cùng nội dung: `testcase_mymeeting-api_20260820.xlsx`.');
  ra.push('');

  const theoNhom = {};
  TC.forEach(tc => { (theoNhom[tc.group] = theoNhom[tc.group] || []).push(tc); });

  // Mục lục
  ra.push('## Mục lục');
  ra.push('');
  ra.push('| Nhóm | Số case | Mã |');
  ra.push('|---|---|---|');
  Object.entries(theoNhom).forEach(([nhom, ds]) => {
    ra.push('| ' + nhom + ' | ' + ds.length + ' | `' + ds[0].id + '` → `' + ds[ds.length - 1].id + '` |');
  });
  ra.push('');
  ra.push('**Tổng: ' + TC.length + ' test case / ' + Object.keys(theoNhom).length + ' nhóm.**');
  ra.push('');

  // Bảng tổng hợp trạng thái chạy được
  const dem = {};
  TC.forEach(tc => { const p = phanLoai(tc); const k = p.chay ? 'Chạy được bằng HTTP' : p.ly.split('—')[0].trim(); dem[k] = (dem[k] || 0) + 1; });
  ra.push('## Chạy tự động được đến đâu');
  ra.push('');
  ra.push('| Số case | Tình trạng |');
  ra.push('|---|---|');
  Object.entries(dem).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => ra.push('| ' + v + ' | ' + k + ' |'));
  ra.push('');
  ra.push('---');
  ra.push('');

  // Chi tiết từng case
  Object.entries(theoNhom).forEach(([nhom, ds]) => {
    ra.push('## ' + nhom);
    ra.push('');
    ds.forEach(tc => {
      const p = phanLoai(tc);
      ra.push('### `' + tc.id + '` · ' + tc.caseName.replace(' [api-friendly]', ''));
      ra.push('');
      ra.push('| | |');
      ra.push('|---|---|');
      ra.push('| **Độ ưu tiên** | ' + tc.priority + ' |');
      ra.push('| **Kỹ thuật** | ' + ((nhom.match(/\[([A-Z0-9-]+)\]/) || [, '—'])[1]) + ' |');
      ra.push('| **Chạy tự động** | ' + (p.chay ? '✓ được — ' + p.goi.length + ' lời gọi HTTP' : '✗ ' + p.ly) + ' |');
      ra.push('');
      ra.push('**Mục đích —** vì sao case này tồn tại:');
      ra.push('');
      ra.push('> ' + mucDich(tc, nhom));
      ra.push('');
      ra.push('**Điều kiện tiên quyết**');
      ra.push('');
      ra.push('```');
      ra.push(tc.prerequisites);
      ra.push('```');
      ra.push('');
      ra.push('**Các bước thực hiện**');
      ra.push('');
      ra.push('```');
      ra.push(tc.steps);
      ra.push('```');
      ra.push('');
      ra.push('**Test Data**');
      ra.push('');
      ra.push('```http');
      ra.push((TD[tc.id] || '(không có)').trim());
      ra.push('```');
      ra.push('');
      ra.push('**Kết quả mong đợi**');
      ra.push('');
      ra.push('```');
      ra.push(tc.expectedResult);
      ra.push('```');
      ra.push('');
    });
  });

  const f = path.join(D, 'DANH-SACH-TESTCASE.md');
  fs.writeFileSync(f, ra.join('\n'), 'utf8');
  console.log('Đã sinh ' + path.basename(f) + ' — ' + TC.length + ' case, ' + Object.keys(theoNhom).length + ' nhóm, ' + ra.length + ' dòng.');
}

/** Mục đích rút từ nhóm + tên case. Không bịa: chỉ diễn giải lại kỹ thuật đang dùng. */
function mucDich(tc, nhom) {
  const tag = (nhom.match(/\[([A-Z0-9-]+)\]/) || [, ''])[1];
  const uc = (nhom.match(/^(UC-\d+[^›]*)/) || [, ''])[1].trim();
  const giai = {
    EP: 'Chia miền tương đương — kiểm một giá trị đại diện cho cả lớp, để không phải thử mọi giá trị.',
    BVA: 'Phân tích giá trị biên — lỗi hay nằm ở mép ngưỡng chứ không ở giữa miền.',
    DT: 'Bảng quyết định — kiểm một tổ hợp điều kiện cụ thể, tổ hợp khác có thể ra kết quả khác.',
    ST: 'Chuyển trạng thái — kiểm một bước chuyển, kể cả bước chuyển KHÔNG hợp lệ.',
    EG: 'Đoán lỗi — nhắm vào chỗ lập trình viên hay quên.',
    CL: 'Checklist — duyệt behavior chuẩn của loại control này.',
    ET: 'Thăm dò có định hướng — không có kỳ vọng cứng, ghi lại thứ quan sát được.',
    'E-01': 'Ca đối chứng dụng cụ đo — nếu ca này sai thì mọi số liệu cùng batch không tin được.'
  }[tag] || 'Kiểm một hành vi cụ thể của API.';
  return (uc ? uc + '. ' : '') + giai;
}

// ─────────────────────────────────────────────────────────────────────────────
// LỆNH: dung — sinh collection
// ─────────────────────────────────────────────────────────────────────────────

const SAN = [
  "// ★ Sàn bắt buộc — áp cho mọi request, không phụ thuộc câu hỏi đặc tả đang treo",
  "const ct = pm.response.headers.get('Content-Type') || '';",
  "const body = pm.response.text();",
  "",
  "pm.test('Không phải 5xx', () => pm.expect(pm.response.code).to.be.below(500));",
  "",
  "// Đo đúng thứ E-01 lo: SPA nuốt lỗi rồi trả trang HTML kèm 200.",
  "// Bản đầu assert 'phải là JSON' nên bắn oan endpoint tải audio/.docx — sửa 21/08.",
  "pm.test('Không trả HTML của SPA thay cho phản hồi API (E-01)', function () {",
  "    pm.expect(ct).to.not.include('text/html');",
  "});",
  "",
  "// Phản hồi lỗi mà rỗng thì hệ đối tác biết mình bị từ chối nhưng không biết vì sao.",
  "pm.test('Phản hồi lỗi 4xx phải có thân giải thích', function () {",
  "    if (pm.response.code < 400) return;",
  "    pm.expect(body.length, 'số byte thân phản hồi').to.be.above(0);",
  "});",
  "",
  "pm.test('Không lộ stack trace hay đường dẫn máy chủ', function () {",
  "    pm.expect(body).to.not.include('at System.');",
  "    pm.expect(body).to.not.include('C:\\\\');",
  "    pm.expect(body).to.not.match(/\\bStackTrace\\b/);",
  "});"
];

// Ghi lại id vừa tạo để dọn sau — D-01
const GHI_ID_TAO = [
  "",
  "// D-01: mọi id vừa tạo phải vào sổ để thư mục ZZ dọn được",
  "if ([200,201].includes(pm.response.code) && ['POST','PUT'].includes(pm.request.method)) {",
  "    try {",
  "        const j = pm.response.json();",
  "        const id = j.speaker_id || j.template_id || j.id;",
  "        if (id) {",
  "            const so = JSON.parse(pm.collectionVariables.get('__daTao') || '[]');",
  "            so.push({ id: id, url: pm.request.url.toString() });",
  "            pm.collectionVariables.set('__daTao', JSON.stringify(so));",
  "        }",
  "    } catch (e) { /* thân không phải JSON — bỏ qua, sàn ở trên đã chấm */ }",
  "}"
];

/** Chặn trước khi bắn: thiếu dữ liệu tiên quyết thì BỎ QUA, không gửi request rỗng rồi báo FAIL oan. */
const guard = canBien => ({
  listen: 'prerequest',
  script: {
    type: 'text/javascript', exec: [
      "const can = " + JSON.stringify(canBien) + ";",
      "const thieu = can.filter(v => !pm.collectionVariables.get(v));",
      "if (thieu.length) {",
      "    console.log('BỎ QUA ' + pm.info.requestName + ' — thiếu dữ liệu tiên quyết: ' + thieu.join(', '));",
      "    pm.execution.skipRequest();",
      "}"
    ]
  }
});

const req = (ten, method, url, body, script, moTa, canBien, truocScript) => ({
  name: ten,
  event: [{ listen: 'test', script: { type: 'text/javascript', exec: script } }]
    .concat(truocScript ? [{ listen: 'prerequest', script: { type: 'text/javascript', exec: truocScript } }]
      : canBien && canBien.length ? [guard(canBien)] : []),
  request: {
    method,
    header: [{ key: 'Accept', value: 'application/json' }]
      .concat(body ? [{ key: 'Content-Type', value: 'application/json' }] : []),
    body: body ? { mode: 'raw', raw: body, options: { raw: { language: 'json' } } } : undefined,
    // ★ URL phải là CHUỖI. Đưa `{ raw: '...' }` thì postman-collection bỏ qua trường raw
    //   (nó chỉ đọc host/path/query đã tách sẵn) → mọi request bắn đi với URL rỗng.
    //   Lượt 21/08 đã dính: 82/82 request "request url is empty". Sửa cùng ngày.
    url,
    description: moTa || undefined
  }
});

function lenhDung(im) {
  const chon = [], loai = [];
  TC.forEach(tc => {
    const p = phanLoai(tc);
    if (!p.chay) { loai.push({ id: tc.id, ten: tc.caseName, ly: p.ly, trangThai: p.trangThai }); return; }
    chon.push({ tc, goi: p.goi, canBien: p.canBien });
  });

  const moTa = tc => 'Test case ' + tc.id + '\n\nĐiều kiện tiên quyết:\n' + tc.prerequisites +
    '\n\nKết quả mong đợi:\n' + tc.expectedResult;

  const items = [];

  // ── 00 · Chuẩn bị: lấy id thật + CHỤP ẢNH cấu hình để khôi phục (D-01)
  items.push({
    name: '00 · Chuẩn bị — lấy id thật và chụp ảnh cấu hình',
    item: [
      req('Lấy taskId', 'GET', '{{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=1', null, [
        "const j = pm.response.json();",
        "if (j.items && j.items.length) pm.collectionVariables.set('taskId', j.items[0].task_id);",
        "pm.test('Có ít nhất 1 task để các case phía sau dùng', () => pm.expect(j.items.length).to.be.above(0));"
      ]),
      req('Lấy speakerId', 'GET', '{{baseUrl}}/api/v2/speakers', null, [
        "const j = pm.response.json();",
        "if (j.speakers && j.speakers.length) pm.collectionVariables.set('speakerId', j.speakers[0].speaker_id);"
      ]),
      req('Lấy templateId', 'GET', '{{baseUrl}}/api/v2/templates', null, [
        "const j = pm.response.json();",
        "if (j.templates && j.templates.length) pm.collectionVariables.set('templateId', j.templates[0].template_id);"
      ]),
      req('Lấy sessionId', 'GET', '{{baseUrl}}/api/v2/sessions?page=1&page_size=1', null, [
        "const j = pm.response.json();",
        "if (j.sessions && j.sessions.length) pm.collectionVariables.set('sessionId', j.sessions[0].id);",
        "else pm.collectionVariables.set('sessionId', '00000000-0000-0000-0000-000000000000');"
      ]),
      req('★ Tạo mẫu biên bản FIXTURE để các case ghi/xoá nhắm vào (D-01)', 'POST', '{{baseUrl}}/api/v2/templates',
        // ★ Tên phải DUY NHẤT mỗi lượt, dùng {{$timestamp}} của Postman.
        //   Tên cố định sẽ dính đúng con bug lượt này tìm ra: xoá xong không tạo lại được
        //   tên cũ, server ném 500. Lượt sau sẽ hỏng ngay ở bước chuẩn bị.
        JSON.stringify({
          name: 'QA-AUTOTEST fixture {{$timestamp}}',
          description: 'QA-AUTOTEST — tạo tự động cho lượt chạy API, thư mục ZZ sẽ dọn',
          system_prompt: 'QA-AUTOTEST',
          is_default: false
        }, null, 2), [
        "const j = pm.response.json();",
        "const id = j.template_id || j.id || (j.template && j.template.template_id);",
        "if (id) pm.collectionVariables.set('templateIdTest', id);",
        "pm.test('Tạo được fixture mẫu biên bản — thiếu nó thì các case PUT/DELETE tự bỏ qua', function () {",
        "    pm.expect(pm.response.code).to.be.oneOf([200, 201]);",
        "    pm.expect(id, 'id của fixture vừa tạo').to.be.a('string');",
        "});"
      ]),
      req('Lấy sampleId (mẫu giọng của hồ sơ đầu tiên)', 'GET', '{{baseUrl}}/api/v2/speakers/{{speakerId}}', null, [
        "// Không chắc schema — thử vài khoá thường gặp, không tìm thấy thì để rỗng và các case",
        "// phụ thuộc sẽ tự BỎ QUA thay vì FAIL oan.",
        "let s = null;",
        "try {",
        "    const j = pm.response.json();",
        "    const ds = j.samples || j.voice_samples || (j.speaker && j.speaker.samples) || [];",
        "    if (ds.length) s = ds[0].sample_id || ds[0].id;",
        "} catch (e) { /* thân không phải JSON */ }",
        "if (s) pm.collectionVariables.set('sampleId', s);",
        "else console.log('Không lấy được sampleId — các case dùng mẫu giọng sẽ bị bỏ qua.');"
      ], null, ['speakerId']),
      req('★ Chụp ảnh settings/bien-ban (để khôi phục)', 'GET', '{{baseUrl}}/api/v2/settings/bien-ban', null, [
        "pm.collectionVariables.set('__anhBienBan', pm.response.text());",
        "pm.test('Chụp được ảnh cấu hình biên bản — bắt buộc trước mọi case PUT (D-01)', () => pm.expect(pm.response.code).to.eql(200));"
      ]),
      req('★ Chụp ảnh settings/meeting-loai-cuoc-hop', 'GET', '{{baseUrl}}/api/v2/settings/meeting-loai-cuoc-hop', null, [
        "pm.collectionVariables.set('__anhLoaiCuocHop', pm.response.text());",
        "pm.test('Chụp được ảnh loại cuộc họp', () => pm.expect(pm.response.code).to.eql(200));"
      ]),
      req('★ Chụp ảnh settings/branding', 'GET', '{{baseUrl}}/api/v2/settings/branding', null, [
        "pm.collectionVariables.set('__anhBranding', pm.response.text());",
        "pm.test('Chụp được ảnh branding', () => pm.expect(pm.response.code).to.eql(200));"
      ])
    ]
  });

  // ── Các UC
  const theoUC = {};
  chon.forEach(c => {
    const uc = (c.tc.group.match(/UC-\d+[^›]*/) || ['UC-??'])[0].trim();
    (theoUC[uc] = theoUC[uc] || []).push(c);
  });
  Object.keys(theoUC).sort().forEach(uc => {
    items.push({
      name: uc,
      item: theoUC[uc].flatMap(({ tc, goi, canBien }) => goi.map((g, k) => {
        const nhan = tc.id + (goi.length > 1 ? ' · [' + (k + 1) + '/' + goi.length + ']' : '') +
          ' · ' + tc.caseName.replace(' [api-friendly]', '');
        return req(nhan, g.method, g.url, g.body, SAN.concat(GHI_ID_TAO), moTa(tc), canBien);
      }))
    });
  });

  // ── ZZ · Dọn dẹp + khôi phục, rồi ĐỌC LẠI xác nhận (D-01, D-02)
  items.push({
    name: 'ZZ · Dọn dẹp và khôi phục (D-01 · D-02)',
    item: [
      req('Khôi phục settings/bien-ban từ ảnh chụp', 'PUT', '{{baseUrl}}/api/v2/settings/bien-ban', '{{__anhBienBan}}', [
        "pm.test('Khôi phục cấu hình biên bản thành công', () => pm.expect(pm.response.code).to.be.oneOf([200, 204]));"
      ]),
      req('Khôi phục settings/meeting-loai-cuoc-hop', 'PUT', '{{baseUrl}}/api/v2/settings/meeting-loai-cuoc-hop', '{{__anhLoaiCuocHop}}', [
        "pm.test('Khôi phục loại cuộc họp thành công', () => pm.expect(pm.response.code).to.be.oneOf([200, 204]));"
      ]),
      req('Khôi phục settings/branding', 'PUT', '{{baseUrl}}/api/v2/settings/branding', '{{__anhBranding}}', [
        "pm.test('Khôi phục branding thành công', () => pm.expect(pm.response.code).to.be.oneOf([200, 204]));"
      ]),
      req('Quét mẫu biên bản do test tạo', 'GET', '{{baseUrl}}/api/v2/templates', null, [
        "const rac = ((pm.response.json().templates) || []).filter(t => /qa[-_]?autotest/i.test(t.name || ''));",
        "pm.collectionVariables.set('__racTemplate', JSON.stringify(rac.map(t => t.template_id)));",
        "console.log('Mẫu biên bản cần dọn: ' + rac.length);",
        "if (!rac.length) postman.setNextRequest('Quét hồ sơ người nói do test tạo');"
      ]),
      // ★ Vòng lặp xoá. Bản đầu chỉ QUÉT rồi kết luận — chạy xong còn 1 mẫu QA-AUTOTEST
      //   nằm lại trên staging, phải vào dọn tay. Bộ dọn không xoá thì không phải bộ dọn.
      req('Xoá một mẫu biên bản rác', 'DELETE', '{{baseUrl}}/api/v2/templates/{{__mucDangXoa}}', null, [
        "const con = JSON.parse(pm.collectionVariables.get('__racTemplate') || '[]');",
        "pm.test('Xoá được mẫu rác ' + pm.collectionVariables.get('__mucDangXoa'), function () {",
        "    pm.expect(pm.response.code).to.be.oneOf([200, 204]);",
        "});",
        "postman.setNextRequest(con.length ? 'Xoá một mẫu biên bản rác' : 'Quét hồ sơ người nói do test tạo');"
      ], null, null, [
        "const con = JSON.parse(pm.collectionVariables.get('__racTemplate') || '[]');",
        "if (!con.length) { postman.setNextRequest('Quét hồ sơ người nói do test tạo'); pm.execution.skipRequest(); }",
        "else { pm.collectionVariables.set('__mucDangXoa', con.shift()); pm.collectionVariables.set('__racTemplate', JSON.stringify(con)); }"
      ]),
      req('Quét hồ sơ người nói do test tạo', 'GET', '{{baseUrl}}/api/v2/speakers', null, [
        "const rac = ((pm.response.json().speakers) || []).filter(s => /qa[-_]?autotest/i.test(s.name || ''));",
        "pm.collectionVariables.set('__racSpeaker', JSON.stringify(rac.map(s => s.speaker_id)));",
        "console.log('Hồ sơ người nói cần dọn: ' + rac.length);",
        "if (!rac.length) postman.setNextRequest('★ D-02 — đọc lại xác nhận đã sạch (người nói)');"
      ]),
      req('Xoá một hồ sơ người nói rác', 'DELETE', '{{baseUrl}}/api/v2/speakers/{{__mucDangXoa}}', null, [
        "const con = JSON.parse(pm.collectionVariables.get('__racSpeaker') || '[]');",
        "pm.test('Xoá được hồ sơ rác ' + pm.collectionVariables.get('__mucDangXoa'), function () {",
        "    pm.expect(pm.response.code).to.be.oneOf([200, 204]);",
        "});",
        "postman.setNextRequest(con.length ? 'Xoá một hồ sơ người nói rác' : '★ D-02 — đọc lại xác nhận đã sạch (người nói)');"
      ], null, null, [
        "const con = JSON.parse(pm.collectionVariables.get('__racSpeaker') || '[]');",
        "if (!con.length) { postman.setNextRequest('★ D-02 — đọc lại xác nhận đã sạch (người nói)'); pm.execution.skipRequest(); }",
        "else { pm.collectionVariables.set('__mucDangXoa', con.shift()); pm.collectionVariables.set('__racSpeaker', JSON.stringify(con)); }"
      ]),
      req('★ D-02 — đọc lại xác nhận đã sạch (người nói)', 'GET', '{{baseUrl}}/api/v2/speakers', null, [
        "const j = pm.response.json();",
        "const con = (j.speakers || []).filter(s => /qa[-_]?autotest/i.test(s.name || ''));",
        "pm.test('D-02 · không còn hồ sơ người nói mang tiền tố QA-AUTOTEST', function () {",
        "    if (con.length) console.log('CLEANUP_FAILED — còn lại: ' + con.map(s => s.speaker_id).join(', '));",
        "    pm.expect(con.length, 'số bản ghi rác còn lại').to.eql(0);",
        "});"
      ]),
      req('★ D-02 — đọc lại xác nhận đã sạch (mẫu biên bản)', 'GET', '{{baseUrl}}/api/v2/templates', null, [
        "const j = pm.response.json();",
        "const con = (j.templates || []).filter(t => /qa[-_]?autotest/i.test(t.name || ''));",
        "pm.test('D-02 · không còn mẫu biên bản mang tiền tố QA-AUTOTEST', function () {",
        "    if (con.length) console.log('CLEANUP_FAILED — còn lại: ' + con.map(t => t.template_id).join(', '));",
        "    pm.expect(con.length, 'số bản ghi rác còn lại').to.eql(0);",
        "});"
      ])
    ]
  });

  const collection = {
    info: {
      name: 'MyMeeting /api/v2 — ' + chon.length + ' test case chạy được',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      description: 'Sinh tự động bằng `node chay.js dung`. Mỗi request ánh xạ về một MM_API_xx.\n' +
        'Thư mục 00 chụp ảnh cấu hình, thư mục ZZ khôi phục và xác nhận đã sạch (D-01, D-02).\n' +
        'Sửa nội dung test thì sửa tc-data/, không sửa file này.'
    },
    auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{accessToken}}', type: 'string' }] },
    variable: ['baseUrl', 'authUrl', 'accessToken', 'taskId', 'sessionId', 'speakerId', 'templateId', 'sampleId',
      '__anhBienBan', '__anhLoaiCuocHop', '__anhBranding', '__daTao', '__racSpeaker', '__racTemplate', '__mucDangXoa']
      .map(k => ({ key: k, value: k === 'baseUrl' ? 'https://mymeeting.vn' : k === 'authUrl' ? 'https://mymeeting.vn:8443' : '' })),
    item: items
  };

  fs.writeFileSync(path.join(D, 'chay-api-v2.postman_collection.json'), JSON.stringify(collection, null, 1), 'utf8');
  fs.writeFileSync(path.join(D, '.khong-chay.json'), JSON.stringify(loai, null, 1), 'utf8');

  const soReq = items.reduce((n, f) => n + f.item.length, 0);
  if (!im) {
    console.log('Đã sinh chay-api-v2.postman_collection.json');
    console.log('  Test case chạy được: ' + chon.length + ' → ' + soReq + ' request (kể cả chuẩn bị và dọn dẹp)');
    console.log('  Không chạy:          ' + loai.length);
    const nhom = {};
    loai.forEach(l => { const k = l.ly.split('—')[0].trim(); nhom[k] = (nhom[k] || 0) + 1; });
    Object.entries(nhom).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log('    ' + String(v).padStart(3) + ' · ' + k));
  }
  if (chon.length + loai.length !== TC.length) throw new Error('Có case rơi mất: ' + (chon.length + loai.length) + ' ≠ ' + TC.length);
  return collection;
}

// ─────────────────────────────────────────────────────────────────────────────
// LỆNH: toanbo — collection chứa CẢ 175 case, để chạy tay trong app Postman
// ─────────────────────────────────────────────────────────────────────────────

/** Bỏ chú thích đuôi dòng: `← ...`, `(68,8 MB)`, `★ ...` */
const boChuThich = d => d.replace(/\s*←.*$/, '').replace(/\s*★.*$/, '').replace(/\s*\([^()]*\)\s*$/, '').trim();

/** Test Data viết theo lối mảnh payload → ghép vào payload gốc của case nền. */
function ghepManh(id, nen) {
  const tho = (TD[id] || '').split('\n').map(boChuThich).filter(Boolean).join('\n');
  if (!/^\s*"/.test(tho)) return { body: nen, ghiChu: 'Không đọc được mảnh payload — dùng nguyên payload gốc, sửa tay theo cột Test Data.' };
  try {
    const manh = JSON.parse('{' + tho + '}');
    return { body: JSON.stringify({ ...JSON.parse(nen), ...manh }, null, 2), ghiChu: null };
  } catch (e) {
    return { body: nen, ghiChu: 'Mảnh payload không parse được (có thể do cố ý sai định dạng) — sửa tay theo cột Test Data.' };
  }
}

/** Test Data lối `key = value` → formdata cho multipart. */
function dungFormData(id, nen) {
  const truong = new Map(nen);
  (TD[id] || '').split('\n').forEach(d => {
    const m = boChuThich(d).match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/);
    if (m) truong.set(m[1], m[2].trim());
  });
  return [...truong].map(([key, gt]) => {
    const moTa = gt.replace(/^"|"$/g, '');
    if (key === 'file' || /^file\d*$/i.test(key)) {
      return { key, type: 'file', src: null, description: 'Chọn tệp: ' + moTa };
    }
    return { key, type: 'text', value: /^</.test(moTa) ? '' : moTa, description: /^</.test(moTa) ? moTa : undefined };
  });
}

function lenhToanBo() {
  const nenSession = (tachLoiGoi('MM_API_14')[0] || {}).body || '{}';
  const nenFile = dungFormData('MM_API_45', []).map(f => [f.key, f.type === 'file' ? '<tệp audio>' : f.value]);

  const NHOM = {
    auto: { ten: '01 · Chạy tự động được — bấm Run cả thư mục', mo: 'Đã bắn thử bằng Newman, kết quả trong reports/api/.' },
    file: { ten: '02 · Phải tự chọn tệp trước khi bấm Send', mo: 'Postman không nhận đường dẫn tệp từ file import (chặn vì bảo mật). Mở request → tab Body → dòng `file` → bấm Select Files → chọn tệp trong Audio_data_test/.' },
    dulieu: { ten: '03 · Phải có dữ liệu ở trạng thái cụ thể', mo: 'Cần một task đang pending / đã failed / vừa tạo… Chuẩn bị dữ liệu trước, điền vào biến rồi mới Send.' },
    nguoi: { ten: '04 · ⛔ Cần người quyết định trước khi chạy', mo: 'KHÔNG bấm Send cho tới khi mục "Cần gì để mở khoá" trong mô tả từng request được đáp ứng. Có case động vào dữ liệu sinh trắc và dữ liệu thật của tenant.' }
  };
  const gio = { auto: {}, file: {}, dulieu: {}, nguoi: {} };
  const dem = { auto: 0, file: 0, dulieu: 0, nguoi: 0 };

  TC.forEach(tc => {
    const p = phanLoai(tc);
    const uc = (tc.group.match(/UC-\d+[^›]*/) || ['UC-??'])[0].trim();
    const laUC02 = /UC-02/.test(tc.group), laUC04 = /UC-04/.test(tc.group);

    let loai, canGi = null, method, url, body = null, formdata = null;

    if (p.chay) {
      loai = 'auto';
    } else if (/Q-MYM-36|chéo tenant|xoá phiên|tải nặng|lane security|task có thật/.test(p.ly)) {
      loai = 'nguoi'; canGi = p.ly;
    } else if (laUC04 || /multipart/.test(p.ly)) {
      loai = 'file';
    } else if (/chỗ giữ chỗ/.test(p.ly)) {
      loai = 'dulieu'; canGi = p.ly;
    } else if (laUC02) {
      // ★ KHÔNG được xếp vào nhóm "bấm Run cả thư mục". Mỗi case UC-02 tạo một phiên,
      //   mà hợp đồng không có DELETE /sessions — chạy cả thư mục là để lại 19 phiên rác
      //   vĩnh viễn trên staging, không có cách nào dọn (D-01, Q-MYM-40).
      loai = 'nguoi';
      canGi = 'tạo phiên mới nhưng hợp đồng KHÔNG có DELETE /sessions — chạy xong không dọn được (D-01, Q-MYM-40). Chờ dev trả lời trước.';
    } else {
      loai = 'dulieu'; canGi = p.ly;
    }

    // Dựng request kể cả khi không chạy tự động được
    const goi = p.chay ? p.goi : tachLoiGoi(tc.id);
    if (goi.length) {
      method = goi[0].method; url = goi[0].url; body = goi[0].body;
    } else if (laUC02) {
      method = 'POST'; url = '{{baseUrl}}/api/v2/sessions';
      const g = ghepManh(tc.id, nenSession); body = g.body; if (g.ghiChu) canGi = (canGi ? canGi + ' · ' : '') + g.ghiChu;
    } else if (laUC04) {
      method = 'POST'; url = '{{baseUrl}}/api/v2/processing/file';
    } else {
      method = 'GET'; url = '{{baseUrl}}/api/v2/';
      canGi = (canGi ? canGi + ' · ' : '') + 'Test Data không nêu endpoint — đọc cột Các bước rồi tự dựng.';
    }
    if (laUC04) { formdata = dungFormData(tc.id, nenFile); body = null; }

    const moTa = [
      '## ' + tc.id + ' · ' + tc.caseName.replace(' [api-friendly]', ''),
      '', '**Mục đích:** ' + mucDich(tc, tc.group),
      '', '**Độ ưu tiên:** ' + tc.priority + ' · **Nhóm:** ' + tc.group,
      canGi ? '\n> ⚠ **Cần gì để chạy được:** ' + canGi : '',
      '', '### Điều kiện tiên quyết', '```', tc.prerequisites, '```',
      '', '### Các bước thực hiện', '```', tc.steps, '```',
      '', '### Test Data', '```', (TD[tc.id] || '(không có)').trim(), '```',
      '', '### Kết quả mong đợi', '```', tc.expectedResult, '```'
    ].filter(x => x !== '').join('\n');

    const r = req(tc.id + ' · ' + tc.caseName.replace(' [api-friendly]', ''), method, url, body,
      loai === 'auto' ? SAN.concat(GHI_ID_TAO) : SAN, moTa, loai === 'auto' ? p.canBien : null);
    if (formdata) { r.request.body = { mode: 'formdata', formdata }; r.request.header = [{ key: 'Accept', value: 'application/json' }]; }

    (gio[loai][uc] = gio[loai][uc] || []).push(r);
    dem[loai]++;
  });

  // Thư mục 01 phải TỰ ĐỦ: có bước chụp ảnh cấu hình ở đầu và dọn dẹp + xác nhận ở cuối.
  // Thiếu chúng thì bấm Run cả thư mục sẽ ghi đè cấu hình tenant mà không khôi phục lại.
  const banChay = lenhDung(true);
  const chuanBi = banChay.item[0];
  const donDep = banChay.item[banChay.item.length - 1];

  const items = [];
  Object.entries(NHOM).forEach(([k, n]) => {
    const trongThuMuc = Object.keys(gio[k]).sort().map(uc => ({ name: uc, item: gio[k][uc] }));
    items.push({
      name: n.ten + '  (' + dem[k] + ' case)',
      description: n.mo,
      item: k === 'auto' ? [chuanBi, ...trongThuMuc, donDep] : trongThuMuc
    });
  });

  const collection = {
    info: {
      name: 'MyMeeting /api/v2 — TOÀN BỘ ' + TC.length + ' test case',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      description: [
        '# Toàn bộ ' + TC.length + ' test case của bộ /api/v2',
        '',
        'Sinh tự động bằng `node chay.js toanbo`. Mỗi request = một `MM_API_xx`; mô tả của request',
        'chứa đủ mục đích, tiên quyết, các bước, Test Data và kết quả mong đợi.',
        '',
        '## Bốn thư mục, bốn cách dùng',
        '',
        '| Thư mục | Số case | Làm gì |',
        '|---|---|---|',
        '| `01` Chạy tự động được | ' + dem.auto + ' | chọn thư mục → **Run** |',
        '| `02` Phải tự chọn tệp | ' + dem.file + ' | mở từng request → Body → Select Files → Send |',
        '| `03` Cần dữ liệu trạng thái cụ thể | ' + dem.dulieu + ' | chuẩn bị dữ liệu, điền biến, rồi Send |',
        '| `04` ⛔ Cần người quyết định | ' + dem.nguoi + ' | **đọc mô tả trước**, chưa được phép thì đừng Send |',
        '',
        '## Trước khi chạy: điền `accessToken`',
        '',
        'Collection này đã mang sẵn `baseUrl`, `authUrl` và 7 biến khác — **không cần import thêm**',
        'file environment nào. Chỉ cần: tab **Variables** của collection → dòng `accessToken` →',
        'điền vào cột **Current value** (cột này nằm trên máy chị, không đi theo file export).',
        '',
        'Lấy token: đăng nhập https://mymeeting.vn bằng tài khoản QA → F12 → Application →',
        'Local Storage → khoá `oidc.user:...` → copy trường `access_token`. Token sống 24 giờ.',
        '',
        '## Dọn dẹp',
        '',
        'Thư mục `01` có bước chụp ảnh cấu hình đầu lượt và khôi phục cuối lượt. Nếu chị chạy tay',
        'các case ghi/xoá ở thư mục khác thì **tự dọn** — mọi dữ liệu tạo ra phải mang tiền tố',
        '`QA-AUTOTEST` và phải xoá xong đọc lại xác nhận (D-01, D-02).',
        '',
        '> ⚠ Đã biết: xoá một mẫu biên bản rồi thì **không tạo lại được mẫu cùng tên** — server trả 500.',
        '> Đặt tên có hậu tố thời gian để tránh.'
      ].join('\n')
    },
    auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{accessToken}}', type: 'string' }] },
    variable: ['baseUrl', 'authUrl', 'accessToken', 'taskId', 'sessionId', 'speakerId', 'templateId', 'templateIdTest', 'sampleId']
      .map(k => ({ key: k, value: k === 'baseUrl' ? 'https://mymeeting.vn' : k === 'authUrl' ? 'https://mymeeting.vn:8443' : '' })),
    item: items
  };

  fs.writeFileSync(path.join(D, 'toan-bo-api-v2.postman_collection.json'), JSON.stringify(collection, null, 1), 'utf8');

  // KHÔNG sinh file environment riêng: collection đã mang đủ 9 biến ở khối `variable` trên,
  // file environment chỉ chép lại y hệt. Một file để import là đủ.
  console.log('Đã sinh toan-bo-api-v2.postman_collection.json — ' + TC.length + ' case');
  Object.entries(NHOM).forEach(([k, n]) => console.log('  ' + String(dem[k]).padStart(3) + ' · ' + n.ten));
  const tong = Object.values(dem).reduce((a, b) => a + b, 0);
  if (tong !== TC.length) throw new Error('Lệch: ' + tong + ' ≠ ' + TC.length);
}

// ─────────────────────────────────────────────────────────────────────────────
// LỆNH: baocao — theo chuẩn projects/Portal/reports/thpt-ththcs
// ─────────────────────────────────────────────────────────────────────────────

const khongDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const slug = s => khongDau(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 45);
const dauThoiGian = d => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') +
  '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + String(d.getSeconds()).padStart(2, '0');

/**
 * Phân tích viết tay cho từng case FAIL. KHÔNG suy ra tự động — mỗi mục là kết quả của một
 * thí nghiệm đối chứng đã chạy, ghi lại để lượt sau không phải điều tra lại (E-04).
 * Nhãn E-05 ở đây là ĐỀ XUẤT; QA xác nhận thì mới thành bug (H-02).
 */
const PHAN_TICH = {
  MM_API_07: {
    nhanE05: 'Application Bug (đề xuất)',
    ketLuan: 'Mã 403 đúng, nhưng thân rỗng 0 byte và không có Content-Type.',
    doiChung: 'curl trên cả hai cổng đều cho 403 + 0 byte. 400 trả application/problem+json, 404 trả application/json — cùng hệ nhưng hai mã này rơi mất thân.',
    hoiO: 'Q-MYM-38'
  },
  MM_API_08: {
    nhanE05: 'Application Bug (đề xuất)',
    ketLuan: 'Kỳ vọng 404, thực tế 401 + thân rỗng. Đường dẫn không khớp route bị trả về như lỗi xác thực.',
    doiChung: 'Gọi cùng URL KHÔNG kèm token cũng ra 401 — đối tác không phân biệt được "token hỏng" với "gọi sai đường dẫn". 404 vẫn sống với GUID đúng định dạng mà không tồn tại (11 request đo được).',
    hoiO: 'Q-MYM-39'
  },
  MM_API_09: {
    nhanE05: 'Testcase Issue',
    ketLuan: 'TC ghi nhận hiện trạng cũ (200 + HTML). Hiện trạng đã đổi sang 401 — cần cập nhật kỳ vọng, không phải lỗi sản phẩm.',
    doiChung: 'So mốc 19/08: cổng 443 khi đó nuốt lỗi thành 200 + HTML. Nay trả 401 thật.',
    hoiO: 'Q-MYM-37'
  },
  MM_API_10: {
    nhanE05: 'Testcase Issue',
    ketLuan: 'TC ghi nhận hiện trạng cũ. Cổng 443 nay trả 403 thật — ứng viên bug #8 KHÔNG còn tái hiện.',
    doiChung: 'Hai cổng 443 và 8443 nay cho cùng mã trên cả 6 ô của bảng quyết định.',
    hoiO: 'Q-MYM-37'
  },
  MM_API_42: {
    nhanE05: 'Application Bug (đề xuất)',
    ketLuan: 'GUID sai định dạng ("abc") trả 401 + thân rỗng, thay vì 400/404.',
    doiChung: 'Cùng nhánh với MM_API_08 — không khớp route thì rơi vào 401.',
    hoiO: 'Q-MYM-39'
  },
  MM_API_134: {
    nhanE05: 'Application Bug (đề xuất) — mức cao',
    ketLuan: 'POST /templates trả 500 khi tên trùng với một mẫu ĐÃ BỊ XOÁ. Xoá mẫu xong thì không bao giờ tạo lại được mẫu cùng tên.',
    doiChung: 'Thí nghiệm vòng đời 4 bước, tái hiện 100%:\n' +
      '  1. POST tên "X" mới hoàn toàn      → 200, tạo được\n' +
      '  2. POST lại "X" khi bản ghi còn sống → 403 (đã xử lý, dù mã 403 cho trùng tên là sai ngữ nghĩa)\n' +
      '  3. DELETE bản ghi "X"               → 200\n' +
      '  4. POST lại "X" sau khi xoá         → 500 "An internal error occurred during your request!"\n' +
      'Đã loại trừ: mã hoá UTF-8, em dash, JSON nhiều dòng, trường is_default, độ dài — 11 biến thể tên mới đều cho 200. ' +
      'Chỉ tên đã từng bị xoá mới 500. Nghi ràng buộc duy nhất trên tên không lọc bản ghi xoá mềm.',
    anhHuong: 'Đối tác xoá nhầm một mẫu rồi tạo lại đúng tên cũ sẽ gặp 500 vĩnh viễn, không có thông báo nào giải thích. Chính bộ test này cũng dính: fixture dùng tên cố định sẽ hỏng từ lượt thứ hai — đã phải đổi sang {{$timestamp}}.',
    hoiO: 'chưa có mã — cần QA xác nhận rồi mới vào BUG-LIST.md (H-02)'
  }
};

function lenhBaoCao(nguon) {
  const tho = JSON.parse(fs.readFileSync(nguon, 'utf8'));
  const loai = JSON.parse(fs.readFileSync(path.join(D, '.khong-chay.json'), 'utf8'));
  const tra = Object.fromEntries(TC.map(t => [t.id, t]));
  fs.mkdirSync(RA_REPORT, { recursive: true });

  const url = u => !u ? null : (u.protocol || 'https') + '://' + (u.host || []).join('.') +
    (u.port ? ':' + u.port : '') + '/' + (u.path || []).join('/') +
    ((u.query || []).filter(q => !q.disabled).length ? '?' + u.query.filter(q => !q.disabled).map(q => q.key + '=' + q.value).join('&') : '');

  const theoTC = {}, hoTro = [];
  for (const e of tho.run.executions) {
    const id = (e.item.name.match(/MM_API_\d+/) || [null])[0];
    const ct = ((e.response && e.response.header) || []).filter(h => h.key.toLowerCase() === 'content-type').map(h => h.value)[0] || null;
    const goi = {
      ten: e.item.name,
      method: e.request && e.request.method,
      url: e.request && url(e.request.url),
      ma: e.response && e.response.code,
      contentType: ct,
      bytes: e.response && e.response.responseSize,
      ms: e.response && e.response.responseTime,
      kiemTra: (e.assertions || []).map(a => ({ ten: a.assertion, ketQua: a.error ? 'FAIL' : 'PASS', loi: a.error ? a.error.message : undefined }))
    };
    if (id) (theoTC[id] = theoTC[id] || []).push(goi); else hoTro.push(goi);
  }

  const batDau = new Date(tho.run.timings.started), xong = new Date(tho.run.timings.completed);
  const ts = dauThoiGian(xong);
  const ngay = ts.split('-')[0];

  const moiTruong = {
    capDo: 'staging (decisions.md D-09)',
    url: ['https://mymeeting.vn', 'https://mymeeting.vn:8443'],
    taiKhoan: 'user_QC (alias)',
    phienBanHeThong: null,
    phienBanModelASR: null,
    ghiChu: 'Hai trường null là lỗ hổng truy vết đã biết — hệ không lộ endpoint version (E-02, Q-MYM-41)'
  };

  const fail = [], pass = [], boQua = [];
  Object.entries(theoTC).forEach(([id, goi]) => {
    const tc = tra[id];
    const hong = goi.flatMap(g => g.kiemTra.filter(k => k.ketQua === 'FAIL').map(k => g.ten + ' → ' + k.ten));
    // Request bị guard bỏ qua thì không có phản hồi — đó là BỎ QUA, không phải PASS.
    const chuaBan = goi.filter(g => g.ma === null || g.ma === undefined);
    if (chuaBan.length === goi.length) boQua.push({ id, tc, goi, hong });
    else if (hong.length) fail.push({ id, tc, goi, hong });
    else pass.push({ id, tc, goi, hong });
  });
  [fail, pass, boQua].forEach(a => a.sort((x, y) => x.id.localeCompare(y.id)));

  // Một file JSON cho mỗi case FAIL — chuẩn Portal
  const daGhi = [];
  fail.forEach(({ id, tc, goi, hong }) => {
    const ten = id + '-' + slug(tc ? tc.caseName : id) + '-' + ts + '.json';
    fs.writeFileSync(path.join(RA_REPORT, ten), JSON.stringify({
      id,
      caseName: tc ? tc.caseName : null,
      nhom: tc ? tc.group : null,
      uuTien: tc ? tc.priority : null,
      mucDich: tc ? mucDich(tc, tc.group) : null,
      moiTruong,
      batDau: batDau.toISOString(),
      xong: xong.toISOString(),
      status: 'FAIL',
      kiemTraHong: hong,
      dieuKienTienQuyet: tc ? tc.prerequisites : null,
      cacBuoc: tc ? tc.steps : null,
      testData: TD[id] || null,
      ketQuaMongDoi: tc ? tc.expectedResult : null,
      loiGoi: goi,
      phanTich: PHAN_TICH[id] || { nhanE05: 'chưa phân loại — cần QA xác nhận (H-02). FAIL ≠ BUG (E-05).' }
    }, null, 2), 'utf8');
    daGhi.push({ id, ten, hong });
  });

  // BATCH-REPORT
  const md = [];
  md.push('# Batch report — MyMeeting `/api/v2` (' + Object.keys(theoTC).length + ' test case)');
  md.push('');
  md.push('- Bắt đầu: ' + batDau.toISOString());
  md.push('- Kết thúc: ' + xong.toISOString() + ' (' + Math.round((xong - batDau) / 1000) + ' giây)');
  md.push('- Môi trường: **' + moiTruong.capDo + '** · ' + moiTruong.url.join(' · ') + ' · tài khoản `' + moiTruong.taiKhoan + '`');
  md.push('- Phiên bản hệ thống / model ASR: ⚠ **chưa xác định** — Q-MYM-41, Q-MYM-19');
  md.push('- Cổng `E-01a`: `node shared/measurement-integrity/selftest.js`');
  md.push('- Tổng test case trong bộ: **' + TC.length + '**');
  md.push('- Đã chạy: **' + (pass.length + fail.length) + '** · PASS **' + pass.length + '** · FAIL **' + fail.length + '**');
  md.push('- Bỏ qua lúc chạy (thiếu dữ liệu tiên quyết): **' + boQua.length + '**');
  md.push('- Không đưa vào lượt: **' + loai.length + '**');
  md.push('- Assertion: ' + tho.run.stats.assertions.total + ' · hỏng ' + tho.run.stats.assertions.failed);
  md.push('');
  md.push('## Chi tiết case FAIL');
  md.push('');
  if (!fail.length) md.push('_(không có)_');
  fail.forEach(({ id, tc, hong, goi }) => {
    md.push('### ' + id + ' — ' + (tc ? tc.caseName.replace(' [api-friendly]', '') : ''));
    md.push('- Nhóm: `' + (tc ? tc.group : '?') + '` · ưu tiên ' + (tc ? tc.priority : '?'));
    md.push('- Kiểm tra FAIL: ' + hong.map(h => '`' + h.split(' → ')[1] + '`').join(', '));
    goi.forEach(g => md.push('  - `' + g.method + ' ' + g.url + '` → **' + g.ma + '** · ' +
      (g.contentType || '(không có Content-Type)') + ' · ' + g.bytes + ' byte · ' + g.ms + ' ms'));
    md.push('- Kết quả mong đợi: ' + (tc ? tc.expectedResult.split('\n')[0] : '?'));
    const pt = PHAN_TICH[id];
    if (pt) {
      md.push('- **Phân loại đề xuất (E-05):** ' + pt.nhanE05);
      md.push('- **Kết luận:** ' + pt.ketLuan);
      md.push('- **Đối chứng đã chạy:** ' + pt.doiChung.split('\n').join('\n    '));
      if (pt.anhHuong) md.push('- **Ảnh hưởng:** ' + pt.anhHuong);
      md.push('- **Theo dõi ở:** ' + pt.hoiO);
    }
    md.push('- File kết quả: `' + (daGhi.find(x => x.id === id) || {}).ten + '`');
    md.push('');
  });
  md.push('## Case PASS (liệt kê gọn, không chi tiết)');
  md.push('');
  md.push(pass.length ? pass.map(p => p.id).join(', ') : '_(không có)_');
  md.push('');
  md.push('## Case BỎ QUA lúc chạy — thiếu dữ liệu tiên quyết');
  md.push('');
  md.push(boQua.length
    ? boQua.map(b => b.id).join(', ') + '\n\n_Guard trước request thấy biến rỗng nên không bắn. Không tính PASS cũng không tính FAIL._'
    : '_(không có)_');
  md.push('');
  md.push('## Case KHÔNG đưa vào lượt');
  md.push('');
  const nhomLoai = {};
  loai.forEach(l => { const k = l.ly; (nhomLoai[k] = nhomLoai[k] || []).push(l.id); });
  md.push('| Số | Lý do | Mã case |');
  md.push('|---|---|---|');
  Object.entries(nhomLoai).sort((a, b) => b[1].length - a[1].length)
    .forEach(([k, v]) => md.push('| ' + v.length + ' | ' + k + ' | ' + v.join(', ') + ' |'));
  md.push('');
  md.push('## Request hỗ trợ (chuẩn bị và dọn dẹp — không phải test case)');
  md.push('');
  hoTro.forEach(g => {
    const h = g.kiemTra.filter(k => k.ketQua === 'FAIL');
    md.push('- ' + (h.length ? '🔴' : '✓') + ' ' + g.ten + ' → ' + g.ma + (h.length ? ' — ' + h.map(x => x.ten).join('; ') : ''));
  });

  const fBatch = path.join(RA_REPORT, 'BATCH-REPORT-' + ts + '.md');
  fs.writeFileSync(fBatch, md.join('\n'), 'utf8');

  console.log('Đã sinh báo cáo trong ' + path.relative(process.cwd(), RA_REPORT));
  console.log('  ' + path.basename(fBatch));
  console.log('  ' + daGhi.length + ' file JSON cho case FAIL: ' + daGhi.map(x => x.id).join(', '));
  const tong = pass.length + fail.length + boQua.length + loai.length;
  console.log('  PASS ' + pass.length + ' · FAIL ' + fail.length + ' · bỏ qua ' + boQua.length +
    ' · không đưa vào lượt ' + loai.length + ' · tổng ' + tong + '/' + TC.length);
  if (tong !== TC.length) console.error('  ⚠ Lệch ' + (TC.length - tong) + ' case — có case rơi mất, đừng tin số liệu.');
}

// ─────────────────────────────────────────────────────────────────────────────

const LENH = process.argv[2];
if (LENH === 'md') lenhMd();
else if (LENH === 'dung') lenhDung();
else if (LENH === 'toanbo') lenhToanBo();
else if (LENH === 'baocao') {
  if (!process.argv[3]) { console.error('Thiếu đường dẫn file kết quả thô của Newman.'); process.exit(1); }
  lenhBaoCao(process.argv[3]);
} else {
  console.error('Dùng: node chay.js md | dung | toanbo | baocao <newman.json>');
  process.exit(1);
}
