#!/usr/bin/env node
/**
 * Một script cho cả vòng đời bộ test API MyMeeting. Thay cho 4 script rời trước đây.
 *
 *   node chay.js md                    → sinh DANH-SACH-TESTCASE.md (tài liệu case, đọc bằng mắt)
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

/**
 * Cổng người (lớp H). Mặc định ĐÓNG — không được tự mở.
 * Mở ngày 2026-08-21 khi QA trả lời trực tiếp câu hỏi phạm vi, chọn cả bốn nhóm.
 * Xem `decisions.md` D-10 để biết QA đã chấp nhận rủi ro gì.
 *
 * Đóng lại thì đổi về false — đừng xoá dòng, để lần sau còn biết nó từng được mở.
 */
const DA_DUYET = {
  taiNang: true,    // 5 case 499/500/501 MB — ~2,4 GB lên server dùng chung
  security: true,   // 2 case SQL injection + prompt injection, chỉ trên staging
  giongNoi: true,   // 13 case UC-10 — dữ liệu sinh trắc, Q-MYM-36 VẪN treo
  taoPhien: true    // 21 case UC-02 — để lại phiên không xoá được, Q-MYM-40 VẪN treo
};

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
  if (TAI_NANG.test(tc.prerequisites) && !DA_DUYET.taiNang) return { chay: false, ly: 'tải nặng — cần đồng ý riêng trong chính lượt chạy', trangThai: 'NOT_RUN' };
  if (BAO_MAT.test(tc.caseName) && !DA_DUYET.security) return { chay: false, ly: 'lane security — chỉ chạy khi người dùng gọi tên trong chính lượt yêu cầu', trangThai: 'NOT_RUN' };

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
  if (/UC-10/.test(tc.group) && ghi.length && !DA_DUYET.giongNoi) {
    return { chay: false, ly: 'Q-MYM-36 — chưa có phép tạo/sửa dữ liệu giọng nói (sinh trắc) của người thật', trangThai: 'BLOCKED' };
  }

  // 3. Tạo phiên: hợp đồng /api/v2 có POST /sessions nhưng KHÔNG có DELETE — tạo xong
  //    không có đường dọn, vi phạm D-01 mà không có cách khắc phục. Xem Q-MYM-40.
  if (ghi.some(g => /\/api\/v2\/sessions(\?|$)/.test(g.url)) && !DA_DUYET.taoPhien) {
    return { chay: false, ly: 'hợp đồng không có endpoint xoá phiên — tạo xong không dọn được (D-01, Q-MYM-40)', trangThai: 'BLOCKED' };
  }

  // 4. Xoá toàn bộ hồ sơ nháp của tenant — không scope được về dữ liệu của lượt test.
  //    QA duyệt UC-10 là duyệt việc TẠO dữ liệu giọng nói, không phải xoá của người khác.
  if (ghi.some(g => /\/speakers\/drafts/.test(g.url))) {
    return { chay: false, ly: 'DELETE /speakers/drafts xoá MỌI hồ sơ nháp của tenant, kể cả của người khác — không giới hạn được về dữ liệu lượt test (D-01)', trangThai: 'BLOCKED' };
  }

  // 4b. auto-register sinh hồ sơ giọng từ task thật, TÊN DO HỆ ĐẶT — không mang tiền tố
  //     QA-AUTOTEST nên bộ dọn không nhận ra. Tạo xong không bảo đảm xoá được, mà đây là
  //     dữ liệu sinh trắc (Q-MYM-36 vẫn treo). Không đánh đổi được.
  if (ghi.some(g => /\/speakers\/auto-register/.test(g.url))) {
    return { chay: false, ly: 'auto-register sinh hồ sơ giọng tên do hệ đặt — bộ dọn theo tiền tố QA-AUTOTEST không nhận ra, không bảo đảm dọn được (D-01 + Q-MYM-36)', trangThai: 'BLOCKED' };
  }

  // 5. Mọi thao tác ghi/xoá phải nhắm vào fixture do thư mục 00 tự tạo,
  //    không nhắm vào bản ghi đầu tiên có sẵn của tenant.
  goi.forEach(g => {
    if (g.method === 'GET') return;
    g.url = g.url.replace(/\{\{templateId\}\}/g, '{{templateIdTest}}')
                 .replace(/\{\{speakerId\}\}/g, '{{speakerIdTest}}');
    if (g.body) {
      // Ánh xạ CÓ CHỦ ĐÍCH, không đoán: hai chỗ giữ chỗ này của case merge trỏ tới
      // "hai hồ sơ bất kỳ" — dùng đúng hai fixture của lượt test.
      g.body = g.body.replace(/"<hồ sơ A>"/g, '"{{speakerIdTest}}"')
                     .replace(/"<hồ sơ B>"/g, '"{{speakerIdTest2}}"')
                     .replace(/\{\{speakerId\}\}/g, '{{speakerIdTest}}');
    }
  });

  // 6. Chỗ giữ chỗ dạng <mô tả> còn sót trong THÂN request sẽ được gửi nguyên văn
  //    → server nhận rác, kết quả vô nghĩa mà trông như thật.
  const sotThan = goi.filter(g => g.body && /"<[^">]+>"/.test(g.body))
    .flatMap(g => g.body.match(/"<[^">]+>"/g) || []);
  if (sotThan.length) {
    return { chay: false, ly: 'thân request còn chỗ giữ chỗ chưa có dữ liệu thật: ' + [...new Set(sotThan)].join(', '), trangThai: 'BLOCKED' };
  }

  // Biến do thư mục 00 nạp. Biến ngoài danh sách này thì không ai nạp → phải chặn.
  const NAP_DUOC = ['baseUrl', 'authUrl', 'accessToken', 'taskId', 'sessionId', 'speakerId', 'templateId', 'templateIdTest', 'speakerIdTest', 'speakerIdTest2', 'sampleId'];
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

/**
 * Xếp case vào một trong bốn nhóm của bản toàn bộ.
 * ★ Đây phải là NƠI DUY NHẤT quyết định nhóm. Bản đầu có hai chỗ phân loại độc lập
 *   (lenhToanBo và danhSachKhongChay) nên 19 case UC-02 bị đếm cả ở "đã chạy" lẫn
 *   "không chạy" → tổng ra 194/175. Bộ kiểm cuối lenhBaoCao bắt được. Sửa 21/08.
 */
function phanNhom(tc) {
  const p = phanLoai(tc);
  const laUC02 = /UC-02/.test(tc.group), laUC04 = /UC-04/.test(tc.group);

  if (TAI_NANG.test(tc.prerequisites) && DA_DUYET.taiNang) return { loai: 'nang', p };
  if (p.chay) return { loai: 'auto', p };
  if (laUC04 || /tải tệp lên/.test(p.ly)) {
    // Có tệp mẫu rồi thì chạy được bằng Newman; chưa có thì vẫn phải bấm tay.
    if (TEP[tc.id]) return { loai: 'auto', p };
    return { loai: 'file', p, canGi: KHONG_SINH[tc.id] || p.ly };
  }
  if (laUC02 && !tachLoiGoi(tc.id).length) {
    return {
      loai: DA_DUYET.taoPhien ? 'auto' : 'nguoi', p,
      canGi: 'tạo phiên mới nhưng hợp đồng KHÔNG có DELETE /sessions — chạy xong KHÔNG dọn được (D-01, Q-MYM-40). QA đã chấp nhận rủi ro này ở D-10.'
    };
  }
  if (p.trangThai === 'BLOCKED') return { loai: 'nguoi', p, canGi: p.ly };
  return { loai: 'dulieu', p, canGi: p.ly };
}

/** Danh sách case không nằm trong lượt tự động — suy từ đúng một nguồn phân loại. */
function danhSachKhongChay() {
  return TC.map(tc => ({ tc, n: phanNhom(tc) })).filter(x => x.n.loai !== 'auto')
    .map(({ tc, n }) => ({ id: tc.id, ten: tc.caseName, ly: n.canGi || n.p.ly, trangThai: n.p.trangThai }));
}

/** Bộ 84 case chạy được — dùng làm thư mục 01 của bản toàn bộ. Không ghi ra file riêng. */
function dungBoChay() {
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
      req('★ Tạo hồ sơ người nói FIXTURE #1 (D-01)', 'POST', '{{baseUrl}}/api/v2/speakers',
        JSON.stringify({ name: 'QA-AUTOTEST nguoi noi 1 {{$timestamp}}', status: 'active' }, null, 2), [
        "const j = pm.response.json();",
        "const id = j.speaker_id || j.id || (j.speaker && j.speaker.speaker_id);",
        "if (id) pm.collectionVariables.set('speakerIdTest', id);",
        "pm.test('Tạo được fixture hồ sơ người nói #1', function () {",
        "    pm.expect(pm.response.code).to.be.oneOf([200, 201]);",
        "    pm.expect(id, 'id fixture').to.be.a('string');",
        "});"
      ]),
      req('★ Tạo hồ sơ người nói FIXTURE #2 (cho case merge)', 'POST', '{{baseUrl}}/api/v2/speakers',
        JSON.stringify({ name: 'QA-AUTOTEST nguoi noi 2 {{$timestamp}}', status: 'active' }, null, 2), [
        "const j = pm.response.json();",
        "const id = j.speaker_id || j.id || (j.speaker && j.speaker.speaker_id);",
        "if (id) pm.collectionVariables.set('speakerIdTest2', id);",
        "pm.test('Tạo được fixture hồ sơ người nói #2', () => pm.expect(pm.response.code).to.be.oneOf([200, 201]));"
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
      // Nhóm tải tệp sinh ra task ASR thật — phải dọn, nếu không mỗi lượt chạy để lại
      // hàng chục bản bóc băng rác trong tenant (D-01).
      req('Quét task do test tạo', 'GET', '{{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=200', null, [
        "const rac = ((pm.response.json().items) || []).filter(t => /qa[-_]?autotest/i.test(t.meeting_title || ''));",
        "pm.collectionVariables.set('__racTask', JSON.stringify(rac.map(t => t.task_id)));",
        "console.log('Task cần dọn: ' + rac.length);",
        "if (!rac.length) postman.setNextRequest('★ D-02 — đọc lại xác nhận đã sạch (task)');"
      ]),
      req('Xoá một task rác', 'DELETE', '{{baseUrl}}/api/v2/processing/tasks/{{__mucDangXoa}}', null, [
        "const con = JSON.parse(pm.collectionVariables.get('__racTask') || '[]');",
        "pm.test('Xoá được task rác ' + pm.collectionVariables.get('__mucDangXoa'), function () {",
        "    pm.expect(pm.response.code).to.be.oneOf([200, 204]);",
        "});",
        "postman.setNextRequest(con.length ? 'Xoá một task rác' : '★ D-02 — đọc lại xác nhận đã sạch (task)');"
      ], null, null, [
        "const con = JSON.parse(pm.collectionVariables.get('__racTask') || '[]');",
        "if (!con.length) { postman.setNextRequest('★ D-02 — đọc lại xác nhận đã sạch (task)'); pm.execution.skipRequest(); }",
        "else { pm.collectionVariables.set('__mucDangXoa', con.shift()); pm.collectionVariables.set('__racTask', JSON.stringify(con)); }"
      ]),
      req('★ D-02 — đọc lại xác nhận đã sạch (task)', 'GET', '{{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=200', null, [
        "const con = ((pm.response.json().items) || []).filter(t => /qa[-_]?autotest/i.test(t.meeting_title || ''));",
        "pm.test('D-02 · không còn task mang tiền tố QA-AUTOTEST', function () {",
        "    if (con.length) console.log('CLEANUP_FAILED — còn lại: ' + con.map(t => t.task_id).join(', '));",
        "    pm.expect(con.length, 'số task rác còn lại').to.eql(0);",
        "});"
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
      description: 'Bộ 84 case chạy được bằng HTTP. Thư mục 00 chụp ảnh cấu hình,\n' +
        'thư mục ZZ khôi phục và đọc lại xác nhận đã sạch (D-01, D-02).'
    },
    auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{accessToken}}', type: 'string' }] },
    variable: ['baseUrl', 'authUrl', 'accessToken', 'taskId', 'sessionId', 'speakerId', 'templateId', 'sampleId',
      '__anhBienBan', '__anhLoaiCuocHop', '__anhBranding', '__daTao', '__racSpeaker', '__racTemplate', '__racTask', '__mucDangXoa']
      .map(k => ({ key: k, value: k === 'baseUrl' ? 'https://mymeeting.vn' : k === 'authUrl' ? 'https://mymeeting.vn:8443' : '' })),
    item: items
  };

  // Không ghi ra file: bộ này chính là thư mục 01 của toan-bo-api-v2.postman_collection.json.
  // Giữ hai bản song song chỉ tạo nguy cơ chúng trôi khỏi nhau.

  if (chon.length + loai.length !== TC.length) throw new Error('Có case rơi mất: ' + (chon.length + loai.length) + ' ≠ ' + TC.length);
  return collection;
}

// ─────────────────────────────────────────────────────────────────────────────
// LỆNH: tep — sinh tệp mẫu cho nhóm tải lên
// ─────────────────────────────────────────────────────────────────────────────

const AUDIO = path.join(D, '..', '..', 'Audio_data_test', 'Audios');
const SINH = path.join(AUDIO, 'sinh-ra');
const GOC = path.join(AUDIO, 'hoptiendo_20260730_conv.mp3');

/**
 * Case nào dùng tệp nào. Ánh xạ TAY, có chủ đích — không suy từ text.
 * `null` = chưa sinh được, ghi rõ lý do ở KHONG_SINH bên dưới.
 *
 * K-02: đây là **dữ liệu thăm dò tổng hợp** (tệp rỗng, tệp hỏng, tệp quá cỡ) — bắt buộc
 * phải sinh ra, vì chính nó là nội dung của case biên. Khác hẳn dữ liệu nghiệp vụ (không bịa).
 */
const TEP = {
  MM_API_45: 'hoptiendo_20260730_conv.mp3',
  MM_API_46: 'sinh-ra/mau-60s.wav',
  MM_API_49: 'sinh-ra/empty.mp3',
  MM_API_50: 'sinh-ra/fake.mp3',
  MM_API_51: 'sinh-ra/evil.mp3',
  MM_API_52: 'sinh-ra/ngan.mp3',
  MM_API_53: 'hoptiendo_20260730_conv.mp3',
  MM_API_54: 'sinh-ra/499mb.mp3',
  MM_API_55: 'sinh-ra/500mib.mp3',
  MM_API_56: 'sinh-ra/501mb.mp3',
  MM_API_57: 'sinh-ra/ngan.mp3',
  MM_API_58: 'sinh-ra/ngan.mp3',
  MM_API_59: 'sinh-ra/ngan.mp3',
  MM_API_60: 'sinh-ra/ngan.mp3',
  MM_API_61: 'sinh-ra/ngan.mp3',
  MM_API_63: 'sinh-ra/ngan.mp3',
  MM_API_64: 'sinh-ra/ngan.mp3',
  MM_API_65: 'sinh-ra/ngan.mp3',
  MM_API_66: 'sinh-ra/ngan.mp3',
  MM_API_67: 'sinh-ra/ngan.mp3',
  MM_API_68: 'sinh-ra/ngan.mp3',
  MM_API_69: 'hoptiendo_20260730_conv.mp3',
  MM_API_71: 'Họp tiến độ 14072026.mp3',
  MM_API_72: 'full.mp3',
  MM_API_73: 'sinh-ra/ngan.mp3',
  MM_API_153: 'sinh-ra/fake.mp3'
};

const KHONG_SINH = {
  MM_API_47: 'cần tệp .m4a hợp lệ — không có ffmpeg trên máy, không dựng được container MP4 hợp lệ',
  MM_API_82: 'cần tệp .m4a — như trên',
  MM_API_70: 'cần NGẮT kết nối giữa chừng khi đã gửi ~50% — Newman không làm được, phải viết riêng',
  MM_API_151: 'cần cắt đoạn audio của MỘT người từ ghi âm nhiều người — không có ffmpeg',
  MM_API_165: 'cần đoạn audio của chính người đã có hồ sơ — như trên',
  MM_API_48: 'Test Data không nêu tệp, cũng không nêu tham số nào khác — cần đọc lại TC'
};

function lenhTep() {
  fs.mkdirSync(SINH, { recursive: true });
  const goc = fs.readFileSync(GOC);
  const ra = [];
  const ghi = (ten, buf) => { fs.writeFileSync(path.join(SINH, ten), buf); ra.push([ten, buf.length]); };

  ghi('empty.mp3', Buffer.alloc(0));
  ghi('fake.mp3', Buffer.from('day khong phai audio\n', 'utf8'));
  ghi('evil.mp3', fs.readFileSync(process.execPath).subarray(0, 2 * 1024 * 1024)); // 2 MB đầu của node.exe
  ghi('ngan.mp3', goc.subarray(0, 2 * 1024 * 1024));

  // WAV 60 giây, 16 kHz mono PCM — dựng thẳng từ header RIFF, không cần công cụ ngoài.
  const tanSo = 16000, giay = 60, soMau = tanSo * giay;
  const pcm = Buffer.alloc(soMau * 2);
  for (let i = 0; i < soMau; i++) pcm.writeInt16LE(Math.round(3000 * Math.sin(2 * Math.PI * 440 * i / tanSo)), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(tanSo, 24); h.writeUInt32LE(tanSo * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  ghi('mau-60s.wav', Buffer.concat([h, pcm]));

  // Tệp lớn: nối chính khung MP3 thật rồi cắt đúng số byte. Nối MP3 là hợp lệ,
  // nên đây vẫn là audio đọc được — khác hẳn việc nhồi byte ngẫu nhiên.
  const lon = { '499mb.mp3': 499 * 1024 * 1024, '500mib.mp3': 524288000, '500mb.mp3': 500000000, '501mb.mp3': 501 * 1024 * 1024 };
  for (const [ten, cỡ] of Object.entries(lon)) {
    const f = fs.openSync(path.join(SINH, ten), 'w');
    let da = 0;
    while (da < cỡ) { const n = Math.min(goc.length, cỡ - da); fs.writeSync(f, goc, 0, n); da += n; }
    fs.closeSync(f);
    ra.push([ten, cỡ]);
  }

  console.log('Đã sinh vào ' + path.relative(process.cwd(), SINH) + ':');
  ra.forEach(([t, n]) => console.log('  ' + t.padEnd(16) + (n / 1048576).toFixed(1).padStart(8) + ' MB'));
  console.log();
  console.log('Không sinh được (' + Object.keys(KHONG_SINH).length + ' case):');
  Object.entries(KHONG_SINH).forEach(([k, v]) => console.log('  ' + k + ' — ' + v));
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
      // Newman nhận đường dẫn tuyệt đối; app Postman chặn, người dùng phải tự bấm Select Files.
      const t = TEP[id] ? path.join(AUDIO, TEP[id]) : null;
      return { key, type: 'file', src: t, description: t ? 'Tệp mẫu: ' + TEP[id] : 'Chọn tệp: ' + moTa };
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
    nang: { ten: '05 · Tải nặng — chạy riêng, khoảng 2 GB', mo: 'QA đã duyệt (D-10). Tách riêng vì tải ~2 GB lên server dùng chung, mất nhiều thời gian. Đừng gộp vào lượt thường.' },
    nguoi: { ten: '04 · ⛔ Cần người quyết định trước khi chạy', mo: 'KHÔNG bấm Send cho tới khi mục "Cần gì để mở khoá" trong mô tả từng request được đáp ứng. Có case động vào dữ liệu sinh trắc và dữ liệu thật của tenant.' }
  };
  const gio = { auto: {}, file: {}, dulieu: {}, nguoi: {}, nang: {} };
  const dem = { auto: 0, file: 0, dulieu: 0, nguoi: 0, nang: 0 };

  TC.forEach(tc => {
    const p = phanLoai(tc);
    const uc = (tc.group.match(/UC-\d+[^›]*/) || ['UC-??'])[0].trim();
    const laUC02 = /UC-02/.test(tc.group), laUC04 = /UC-04/.test(tc.group);

    const xep = phanNhom(tc);
    const loai = xep.loai;
    let canGi = xep.canGi || null, method, url, body = null, formdata = null;

    // Dựng request kể cả khi không chạy tự động được.
    // ★ Case nhiều bước phải sinh ĐỦ các lời gọi. Bản đầu chỉ lấy goi[0] nên 13 case
    //   mất bước thứ hai/ba mà không báo gì — sửa ngày 21/08.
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

    const nhieuBuoc = goi.length > 1 && !formdata;
    const cacGoi = nhieuBuoc ? goi : [{ method, url, body }];
    const tenGoc = tc.id + ' · ' + tc.caseName.replace(' [api-friendly]', '');

    cacGoi.forEach((g, k) => {
      const nhan = nhieuBuoc
        ? tc.id + ' · [' + (k + 1) + '/' + cacGoi.length + '] · ' + tc.caseName.replace(' [api-friendly]', '')
        : tenGoc;
      const r = req(nhan, g.method, g.url, g.body,
        loai === 'auto' ? SAN.concat(GHI_ID_TAO) : SAN, moTa, loai === 'auto' ? p.canBien : null);
      if (formdata) { r.request.body = { mode: 'formdata', formdata }; r.request.header = [{ key: 'Accept', value: 'application/json' }]; }
      (gio[loai][uc] = gio[loai][uc] || []).push(r);
    });
    dem[loai]++;
  });

  // Thư mục 01 phải TỰ ĐỦ: có bước chụp ảnh cấu hình ở đầu và dọn dẹp + xác nhận ở cuối.
  // Thiếu chúng thì bấm Run cả thư mục sẽ ghi đè cấu hình tenant mà không khôi phục lại.
  const banChay = dungBoChay();
  const chuanBi = banChay.item[0];
  const donDep = banChay.item[banChay.item.length - 1];

  const items = [];
  Object.entries(NHOM).forEach(([k, n]) => {
    const trongThuMuc = Object.keys(gio[k]).sort().map(uc => ({ name: uc, item: gio[k][uc] }));
    items.push({
      name: n.ten,
      description: '**' + dem[k] + ' case.** ' + n.mo,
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
    // ★ Chặn ngay ở cổng: token trống / dán nhầm / hết hạn thì báo đúng nguyên nhân,
    //   thay vì để cả trăm request trả 401 rồi người chạy phải tự đoán.
    event: [{
      listen: 'prerequest',
      script: {
        type: 'text/javascript', exec: [
          "const t = (pm.variables.get('accessToken') || '').trim();",
          "const chiDan = '\\n\\nĐiền vào: collection → tab Variables → dòng accessToken → cột CURRENT VALUE.'",
          "  + '\\nLấy token: đăng nhập https://mymeeting.vn → F12 → Application → Local Storage'",
          "  + '\\n           → khoá oidc.user:… → copy ĐÚNG giá trị của trường access_token.';",
          "",
          "if (!t) {",
          "    throw new Error('❌ accessToken đang TRỐNG — mọi request sẽ trả 401.' + chiDan);",
          "}",
          "if (t[0] === '{') {",
          "    throw new Error('❌ Đang dán cả đối tượng JSON của oidc.user. Chỉ cần giá trị bên trong trường access_token.' + chiDan);",
          "}",
          "if (t.split('.').length !== 3) {",
          "    throw new Error('❌ Chuỗi này không phải JWT (JWT có đúng 3 phần ngăn bởi dấu chấm). Có thể chị copy nhầm id_token hoặc thiếu ký tự.' + chiDan);",
          "}",
          "try {",
          "    const than = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));",
          "    if (than.exp && than.exp * 1000 < Date.now()) {",
          "        throw new Error('❌ Token ĐÃ HẾT HẠN lúc ' + new Date(than.exp * 1000).toLocaleString('vi-VN')",
          "            + '. Token chỉ sống 24 giờ.' + chiDan);",
          "    }",
          "} catch (e) {",
          "    if (String(e.message).indexOf('HẾT HẠN') >= 0) { throw e; }",
          "    // giải mã hỏng thì bỏ qua — cứ để server phán quyết",
          "}"
        ]
      }
    }],
    variable: ['baseUrl', 'authUrl', 'accessToken', 'taskId', 'sessionId', 'speakerId', 'templateId', 'templateIdTest', 'speakerIdTest', 'speakerIdTest2', 'sampleId']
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
/**
 * `E-01b` — assertion vệ sinh trên DỮ LIỆU THU ĐƯỢC, không phải kiểm sản phẩm.
 *
 * Một request có thể trả mã hợp lệ, thân JSON đẹp, qua hết mọi phép kiểm sàn — mà vẫn
 * KHÔNG đo được thứ test case định đo. Gặp mẫu dưới đây thì kết quả là `BLOCKED`,
 * tuyệt đối không được tính `PASS`.
 *
 * ★ Danh sách này là TÀI SẢN TÍCH LUỸ. Phát hiện mẫu mới lọt lưới thì thêm vào kèm lý do.
 *   Lần đầu thêm: 21/08/2026 — 9 case tải tệp bị 429 mà báo cáo ghi PASS.
 */
const MAU_KHONG_DO_DUOC = [
  {
    ten: 'hạn ngạch xử lý',
    khop: e => e.ma === 429 || /ProcessingQuotaExceeded/.test(e.than),
    ly: 'server từ chối vì hết hạn ngạch — request KHÔNG chạm tới thứ test case định đo (Q-MYM-42)'
  },
  // ĐÃ CÂN NHẮC VÀ BỎ: mẫu "401 + thân rỗng = phiên bị vô hiệu".
  // Nó chụp nhầm MM_API_08/09/42 — ba case CỐ Ý đo phản hồi 401, với chúng thì 401 chính là
  // số liệu cần thu. Muốn bắt sự cố phiên phải nhìn ở mức cả lượt (đột nhiên mọi request 401),
  // không nhìn từng request. Chưa làm.
];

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
  const loai = danhSachKhongChay();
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
      // Giữ 400 ký tự đầu của thân để phép kiểm vệ sinh E-01b soi được mẫu.
      // Không giữ cả thân: file bằng chứng cam kết vào git, thân có thể chứa dữ liệu nghiệp vụ (D-04).
      than: e.response && e.response.stream ? Buffer.from(e.response.stream).toString('utf8').slice(0, 400) : '',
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

  const fail = [], pass = [], boQua = [], chan = [];
  Object.entries(theoTC).forEach(([id, goi]) => {
    const tc = tra[id];
    const hong = goi.flatMap(g => g.kiemTra.filter(k => k.ketQua === 'FAIL').map(k => g.ten + ' → ' + k.ten));
    const chuaBan = goi.filter(g => g.ma === null || g.ma === undefined);

    // E-01b: bắt trước cả FAIL. Không đo được thứ định đo thì mọi kết luận đều vô nghĩa,
    // kể cả kết luận "hỏng".
    const veSinh = [];
    goi.forEach(g => MAU_KHONG_DO_DUOC.forEach(m => { if (m.khop(g)) veSinh.push(m.ten + ' — ' + m.ly); }));

    if (chuaBan.length === goi.length) boQua.push({ id, tc, goi, hong });
    else if (veSinh.length) chan.push({ id, tc, goi, hong, veSinh: [...new Set(veSinh)] });
    else if (hong.length) fail.push({ id, tc, goi, hong });
    else pass.push({ id, tc, goi, hong });
  });
  [fail, pass, boQua, chan].forEach(a => a.sort((x, y) => x.id.localeCompare(y.id)));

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
  md.push('- Đã chạy: **' + (pass.length + fail.length + chan.length) + '** · PASS **' + pass.length + '** · FAIL **' + fail.length + '** · **BLOCKED ' + chan.length + '**');
  md.push('- Bỏ qua lúc chạy (thiếu dữ liệu tiên quyết): **' + boQua.length + '**');
  md.push('- Không đưa vào lượt: **' + loai.length + '**');
  md.push('- Assertion: ' + tho.run.stats.assertions.total + ' · hỏng ' + tho.run.stats.assertions.failed);
  md.push('');
  // ★ Dọn dẹp hỏng là trạng thái môi trường, không phải một dòng phụ lục.
  //   Lượt sau chạy trên môi trường bẩn sẽ cho số liệu sai mà không ai biết vì sao (D-02).
  const donHong = hoTro.filter(g => g.kiemTra.some(k => k.ketQua === 'FAIL'));
  if (donHong.length) {
    md.push('## 🔴 CLEANUP_FAILED — môi trường CHƯA sạch sau lượt này');
    md.push('');
    md.push('`D-02` bắt buộc đọc lại xác nhận dữ liệu test đã mất thật. Lượt này **không đạt**:');
    md.push('');
    donHong.forEach(g => {
      g.kiemTra.filter(k => k.ketQua === 'FAIL').forEach(k => {
        md.push('- `' + g.ten + '` → **' + g.ma + '** — ' + k.ten);
        if (k.loi) md.push('  - ' + String(k.loi).split('\n')[0].slice(0, 160));
      });
    });
    md.push('');
    md.push('**Hệ quả:** dữ liệu test còn nằm lại trên môi trường. Phải dọn tay rồi mới chạy lượt sau,');
    md.push('nếu không lượt sau đo trên môi trường bẩn (`D-01`, `D-02`).');
    md.push('');
  }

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
  if (chan.length) {
    md.push('## ⛔ Case BLOCKED — chạy rồi nhưng KHÔNG đo được (E-01b)');
    md.push('');
    md.push('Những case này trả về mã hợp lệ và qua hết phép kiểm sàn, nhưng phản hồi khớp mẫu');
    md.push('"không đo được thứ định đo". **Không được tính PASS** (E-04) — cũng không phải lỗi sản phẩm.');
    md.push('');
    md.push('| Test case | Mã | Vì sao không đo được |');
    md.push('|---|---|---|');
    chan.forEach(c => md.push('| ' + c.id + ' | ' + [...new Set(c.goi.map(g => g.ma))].join(', ') + ' | ' + c.veSinh.join(' · ') + ' |'));
    md.push('');
  }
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
  // Nợ kỹ thuật: phiên tạo ra mà hợp đồng không cho xoá (Q-MYM-40). Phải liệt kê ID,
  // không thì sau này dev bổ sung DELETE cũng không ai biết phải dọn cái nào.
  const phienTao = [];
  tho.run.executions.forEach(e => {
    if (!e.request || e.request.method !== 'POST') return;
    if (!/\bsessions$/.test((e.request.url.path || []).join('/'))) return;
    if (!e.response || e.response.code >= 300) return;
    try {
      const j = JSON.parse(Buffer.from(e.response.stream).toString('utf8'));
      phienTao.push({ id: j.id || j.session_id || '(không thấy id)', ten: e.item.name.split(' ·')[0] });
    } catch (err) { phienTao.push({ id: '(thân không phải JSON)', ten: e.item.name.split(' ·')[0] }); }
  });
  if (phienTao.length) {
    md.push('## ⚠ Nợ dọn dẹp — ' + phienTao.length + ' phiên đã tạo mà KHÔNG xoá được');
    md.push('');
    md.push('Hợp đồng `/api/v2` không có `DELETE /sessions` (Q-MYM-40). QA chấp nhận rủi ro này ở');
    md.push('`decisions.md` D-10. Danh sách dưới đây để khi dev bổ sung endpoint thì còn biết dọn cái nào:');
    md.push('');
    md.push('| Test case | session id |');
    md.push('|---|---|');
    phienTao.forEach(p => md.push('| ' + p.ten + ' | `' + p.id + '` |'));
    md.push('');
  }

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
  const tong = pass.length + fail.length + chan.length + boQua.length + loai.length;
  console.log('  PASS ' + pass.length + ' · FAIL ' + fail.length + ' · BLOCKED ' + chan.length + ' · bỏ qua ' + boQua.length +
    ' · không đưa vào lượt ' + loai.length + ' · tổng ' + tong + '/' + TC.length);
  if (tong !== TC.length) console.error('  ⚠ Lệch ' + (TC.length - tong) + ' case — có case rơi mất, đừng tin số liệu.');
}

// ─────────────────────────────────────────────────────────────────────────────

const LENH = process.argv[2];
if (LENH === 'md') lenhMd();
else if (LENH === 'tep') lenhTep();
else if (LENH === 'toanbo') lenhToanBo();
else if (LENH === 'baocao') {
  if (!process.argv[3]) { console.error('Thiếu đường dẫn file kết quả thô của Newman.'); process.exit(1); }
  lenhBaoCao(process.argv[3]);
} else {
  console.error('Dùng: node chay.js md | tep | toanbo | baocao <newman.json>');
  process.exit(1);
}
