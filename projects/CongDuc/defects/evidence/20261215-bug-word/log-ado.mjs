/**
 * Log/update CongDuc bugs từ bug.docx (ảnh tự chụp).
 * CONFIRMED_BY_QA + CREATE_NEW_BUG theo xác nhận chat 2026-12-15.
 * Assign: Tuan Huy
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EV = __dirname;
const REPO = path.resolve('C:/Users/qctec/Downloads/QC');
const ITER = 'Portal\\Sprint 34-2026 form 17-8 to 21-8';
const ASSIGNEE = 'Tuan Huy';
const AREA = 'Portal\\Portal Merit';
const ORG = 'bpn25106';
const ADO_PROJECT = 'Portal';

function readPat() {
  const noiDung = fs.readFileSync(path.join(REPO, '.env'), 'utf8');
  for (const dong of noiDung.split(/\r?\n/)) {
    const m = dong.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
    if (!m) continue;
    let pat = m[1].trim();
    if (
      (pat.startsWith('"') && pat.endsWith('"')) ||
      (pat.startsWith("'") && pat.endsWith("'"))
    ) {
      pat = pat.slice(1, -1);
    }
    return pat;
  }
  throw new Error('Thiếu PAT');
}

const auth = 'Basic ' + Buffer.from(':' + readPat()).toString('base64');

async function api(method, urlPath, body, contentType) {
  const url = urlPath.startsWith('http')
    ? urlPath
    : `https://dev.azure.com/${ORG}/${encodeURIComponent(ADO_PROJECT)}${urlPath}`;
  const headers = { Authorization: auth };
  if (contentType) headers['Content-Type'] = contentType;
  const res = await fetch(url, {
    method,
    headers,
    body: body
      ? Buffer.isBuffer(body)
        ? body
        : typeof body === 'string'
          ? body
          : JSON.stringify(body)
      : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    throw new Error(
      `ADO ${method} ${url} → ${res.status}: ${json?.message || text.slice(0, 300)}`
    );
  }
  return json;
}

async function upload(filePath) {
  const name = path.basename(filePath);
  const buf = fs.readFileSync(filePath);
  const url = `https://dev.azure.com/${ORG}/_apis/wit/attachments?fileName=${encodeURIComponent(name)}&api-version=7.1`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: auth, 'Content-Type': 'application/octet-stream' },
    body: buf,
  });
  const json = await res.json();
  if (!res.ok) throw new Error('upload fail ' + JSON.stringify(json));
  return json.url;
}

async function attachFiles(workItemId, files, comment) {
  const ops = [];
  for (const f of files) {
    if (!fs.existsSync(f)) {
      console.warn('missing', f);
      continue;
    }
    const attUrl = await upload(f);
    ops.push({
      op: 'add',
      path: '/relations/-',
      value: {
        rel: 'AttachedFile',
        url: attUrl,
        attributes: { comment: comment || path.basename(f) },
      },
    });
  }
  if (!ops.length) return;
  await api(
    'PATCH',
    `/_apis/wit/workitems/${workItemId}?api-version=7.1`,
    ops,
    'application/json-patch+json'
  );
}

async function patchFields(workItemId, fields) {
  const ops = Object.entries(fields).map(([k, v]) => ({
    op: 'add',
    path: `/fields/${k}`,
    value: v,
  }));
  return api(
    'PATCH',
    `/_apis/wit/workitems/${workItemId}?api-version=7.1`,
    ops,
    'application/json-patch+json'
  );
}

function taskboardUrl(id) {
  return `https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=${id}`;
}

const results = { updated: [], created: [] };

// ========== UPDATE #9221 — tiếng Anh ==========
{
  const id = 9221;
  const desc = `<p><strong>Environment:</strong> Product QC — https://congduc-qc.qchub.vn/</p>
<p><strong>Project:</strong> CongDuc · Area Portal\\Portal Merit</p>
<p><strong>Chức năng:</strong> Quản trị — Đa ngôn ngữ (Việt hóa UI)</p>
<p><strong>Cập nhật 2026-12-15 (QA):</strong> Bổ sung bằng chứng tự chụp trên hệ thống (viewport iPhone 14 / 390×844). Không dùng ảnh từ file Word.</p>
<p><strong>Các bước tái hiện:</strong></p>
<ol>
<li>Đăng nhập Quản trị (alias host_admin_qc), UI Tiếng Việt.</li>
<li>Mở lần lượt: Người dùng (/Admin/Users/Index), Tính năng, Tạo Vai trò, Clone Role; quan sát header theme.</li>
</ol>
<p><strong>Kết quả thực tế (bổ sung):</strong></p>
<ul>
<li><strong>Người dùng:</strong> counter «2 item/…»; nút «View»; filter «Filter by role»; menu Thao tác «Change password», «Disable»; bulk «Confirm email»; theme header «Auto / Light / Dark»; profile «Signed in as …».</li>
<li><strong>Tính năng:</strong> «Showing 208 of 226 features», Visibility, Status, Select all…, mô tả feature tiếng Anh.</li>
<li><strong>Tạo Vai trò:</strong> nhãn «Name», «Description».</li>
<li><strong>Clone Role:</strong> «Clone '…' Role», «Role name», «Search permissions», «Access admin panel»…</li>
</ul>
<p><strong>Kết quả mong muốn:</strong> Toàn bộ nhãn/nút/thông báo trên UI Tiếng Việt phải tiếng Việt có dấu, đồng bộ với locale vi.</p>
<p>---</p>
<p><strong>Technical Evidence</strong></p>
<ul>
<li>Nguồn: manual mobile 2026-12-15 · evidence/20261215-bug-word/</li>
<li>Ảnh: A-users-*, B-features-english, C-add-role-*, D-clone-role-*, G-theme-menu-open</li>
</ul>`;
  await patchFields(id, {
    'System.Description': desc,
    'System.AssignedTo': ASSIGNEE,
  });
  await attachFiles(
    id,
    [
      path.join(EV, 'A-users-list.png'),
      path.join(EV, 'A-users-thao-tac-en.png'),
      path.join(EV, 'A-users-actions-en.png'),
      path.join(EV, 'B-features-english.png'),
      path.join(EV, 'C-add-role-name-desc-en.png'),
      path.join(EV, 'D-clone-role-en.png'),
      path.join(EV, 'G-theme-menu-open.png'),
    ],
    'Evidence 2026-12-15 tự chụp'
  );
  results.updated.push({ id, title: '#9221 Đa ngôn ngữ EN', url: taskboardUrl(id) });
  console.log('UPDATED 9221');
}

// ========== UPDATE #9237 — date picker ==========
{
  const id = 9237;
  const commentHtml = `<div>Cập nhật 2026-12-15: tái hiện trên Product QC Bảng vàng (/bang-vang). Ô «Từ ngày»/«Đến ngày» hiện placeholder <code>dd/mm/yyyy</code> (input type=date + overlay text). Ảnh đính kèm tự chụp — không lấy từ Word.</div>`;
  await patchFields(id, {
    'System.History': commentHtml,
    'System.AssignedTo': ASSIGNEE,
  });
  await attachFiles(
    id,
    [path.join(EV, 'E-bangvang-date-placeholder.png')],
    'Bảng vàng date placeholder 2026-12-15'
  );
  results.updated.push({ id, title: '#9237 Date picker', url: taskboardUrl(id) });
  console.log('UPDATED 9237');
}

async function createOne({ title, description, screenshots }) {
  const ops = [
    { op: 'add', path: '/fields/System.Title', value: title },
    { op: 'add', path: '/fields/System.Description', value: description },
    { op: 'add', path: '/fields/System.AreaPath', value: AREA },
    { op: 'add', path: '/fields/System.IterationPath', value: ITER },
    { op: 'add', path: '/fields/System.AssignedTo', value: ASSIGNEE },
  ];
  const created = await api(
    'POST',
    `/_apis/wit/workitems/$Issue?api-version=7.1`,
    ops,
    'application/json-patch+json'
  );
  await attachFiles(created.id, screenshots, 'Evidence tự chụp 2026-12-15');
  const entry = { id: created.id, title, url: taskboardUrl(created.id) };
  results.created.push(entry);
  console.log('CREATED', created.id, title);
  return entry;
}

await createOne({
  title:
    '[Quản trị / Người dùng] Form Thêm người dùng — danh sách vai trò xếp 1 cột dài, nút thao tác khó dùng trên mobile',
  description: `<p><strong>Environment:</strong> Product QC — https://congduc-qc.qchub.vn/</p>
<p><strong>Project:</strong> CongDuc</p>
<p><strong>Chức năng:</strong> Quản trị › Người dùng › Thêm người dùng</p>
<p><strong>Các bước tái hiện:</strong></p>
<ol>
<li>Đăng nhập Quản trị trên mobile (viewport ~390px).</li>
<li>Vào Người dùng → Thêm người dùng (/Admin/Users/Create).</li>
<li>Cuộn xuống khối «Vai trò».</li>
</ol>
<p><strong>Kết quả thực tế:</strong> Danh sách vai trò xếp một cột dọc rất dài; form kéo dài khó quan sát trên điện thoại.</p>
<p><strong>Kết quả mong muốn:</strong> Danh sách vai trò bố cục nhiều cột (hoặc lưới) trên mobile; cụm nút chính dễ với tới.</p>
<p>---</p>
<p><strong>Technical Evidence:</strong> Manual mobile 2026-12-15 · F-add-user-roles-layout.png · F-add-user-roles-bottom.png</p>`,
  screenshots: [
    path.join(EV, 'F-add-user-roles-layout.png'),
    path.join(EV, 'F-add-user-roles-bottom.png'),
  ],
});

await createOne({
  title:
    '[Quản trị / Header / Mobile] Menu theme còn Auto/Light/Dark tiếng Anh; dropdown theme mở che thao tác bên dưới',
  description: `<p><strong>Environment:</strong> Product QC — https://congduc-qc.qchub.vn/</p>
<p><strong>Project:</strong> CongDuc</p>
<p><strong>Chức năng:</strong> Quản trị › Header (theme + tài khoản) trên mobile</p>
<p><strong>Các bước tái hiện:</strong></p>
<ol>
<li>Đăng nhập Quản trị trên mobile (390px / 360px).</li>
<li>Bấm icon theme trên header → quan sát nhãn.</li>
<li>Khi dropdown theme đang mở, thử bấm nút bên dưới (ví dụ «Thêm người dùng»).</li>
</ol>
<p><strong>Kết quả thực tế:</strong></p>
<ul>
<li>Menu theme hiển thị «Auto», «Light», «Dark» (tiếng Anh) trong khi UI đang Tiếng Việt.</li>
<li>Dropdown theme mở có thể chặn click các nút phía dưới.</li>
<li>Trên 360px cụm icon header sát mép phải (liên quan L-62).</li>
</ul>
<p><strong>Kết quả mong muốn:</strong> Nhãn theme tiếng Việt (Tự động / Sáng / Tối). Dropdown không che thao tác. Nút theme và hồ sơ bấm được rõ trên mobile.</p>
<p>---</p>
<p><strong>Technical Evidence:</strong> Manual mobile 2026-12-15 · G-theme-menu-open.png · G-header-360.png · (liên quan #9221)</p>`,
  screenshots: [
    path.join(EV, 'G-theme-menu-open.png'),
    path.join(EV, 'G-header-360.png'),
    path.join(EV, 'G-profile-360-open.png'),
    path.join(EV, 'G-theme-360-open.png'),
  ],
});

await createOne({
  title:
    '[Trang công khai / Công khai thu–chi] Mũi tên chọn Kỳ nằm ngoài ô dropdown',
  description: `<p><strong>Environment:</strong> Product QC — https://congduc-qc.qchub.vn/cong-khai-thu-chi</p>
<p><strong>Project:</strong> CongDuc</p>
<p><strong>Chức năng:</strong> Trang công khai › Công khai thu – chi › chọn Kỳ</p>
<p><strong>Các bước tái hiện:</strong></p>
<ol>
<li>Mở /cong-khai-thu-chi trên mobile.</li>
<li>Quan sát ô «Kỳ: Quý …» và mũi tên xổ xuống.</li>
</ol>
<p><strong>Kết quả thực tế:</strong> <code>select</code> rộng ~224px nhưng mũi tên (::after của wrapper <code>.dt-transparency-preview__picker</code>) đặt theo wrapper rộng hơn (~354px) → mũi tên nằm ngoài ô dropdown, lệch sang phải.</p>
<p><strong>Kết quả mong muốn:</strong> Mũi tên nằm trong/ô sát mép phải của control chọn Kỳ.</p>
<p>---</p>
<p><strong>Technical Evidence:</strong> Manual mobile 2026-12-15 · H-thuchi-dropdown-marked.png · H-css.json (after left≈328px, select right≈242px)</p>`,
  screenshots: [
    path.join(EV, 'H-thuchi-dropdown-marked.png'),
    path.join(EV, 'H-thuchi-ky-closeup.png'),
    path.join(EV, 'H-thuchi-dropdown-arrow.png'),
  ],
});

fs.writeFileSync(path.join(EV, 'ado-log-result.json'), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
