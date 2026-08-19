'use strict';
/**
 * KÉO DESIGN TỪ FIGMA VỀ REPO — snapshot để truy vết (`X-01`) và biết design đổi chỗ nào (`K-06`).
 *
 *   node shared/figma/keo-design.js --kiem
 *   node shared/figma/keo-design.js --url="https://www.figma.com/design/abc123/Ten-File" --out=projects/HKG/docs/figma
 *   node shared/figma/keo-design.js --file=abc123 --out=projects/HKG/docs/figma --anh
 *
 * VÌ SAO KÉO VỀ FILE CHỨ KHÔNG CHỈ ĐỌC QUA MCP:
 *   MCP đọc design bằng "mắt" — tiện lúc đang làm, nhưng câu trả lời chỉ nằm trong khung chat.
 *   Tuần sau design đổi thì không ai biết, và khi có người hỏi "test case này căn cứ vào đâu"
 *   thì không chỉ ra được. Snapshot commit vào repo giải quyết cả hai: `git diff` chỉ ra design
 *   đổi CHỖ NÀO — nhờ vậy chỉ sửa phần TC bị ảnh hưởng thay vì sinh lại toàn bộ (`K-06`) — và
 *   mỗi TC truy ngược được về đúng phiên bản design đã dùng để viết nó.
 *
 * HAI FILE SINH RA, HAI VIỆC KHÁC NHAU:
 *   · `<ten>.json` — bản thô, đầy đủ. Là bằng chứng, không phải để đọc.
 *   · `<ten>.md`   — bản đọc được: trang → màn → chuỗi văn bản. Là thứ `git diff` đọc ra nghĩa.
 *   Diff trên JSON thô gần như vô nghĩa (toạ độ, id, thứ tự lớp đổi liên tục). Diff trên `.md`
 *   chỉ ra đúng màn hình nào và câu chữ nào đã đổi — thứ QA cần để quyết định sửa TC nào.
 *
 * TOKEN: đọc từ env `FIGMA_TOKEN`, hoặc `.env` ở gốc repo (đã `.gitignore` — `D-04`).
 * Tạo tại: Figma → Settings → Security → Personal access tokens. Scope tối thiểu: File content · Read.
 */

const fs = require('fs');
const path = require('path');
const { dauVanTay, khoiMarkdown, dongLog, cheTaiKhoan } = require('../measurement-integrity/dau-van-tay');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const API = 'https://api.figma.com';

/**
 * Nạp `.env` ở gốc repo. Chép ~15 dòng từ `log-bug/scripts/ado-client.js` chứ không require sang:
 * `shared/` phải chạy được độc lập, không phụ thuộc ngược vào một skill cụ thể — skill đổi thì
 * mọi dự án gãy theo. Biến có sẵn trong môi trường luôn thắng: đó là cách ghi đè có chủ đích.
 */
function napDotEnv() {
  let noiDung;
  try {
    noiDung = fs.readFileSync(path.join(REPO_ROOT, '.env'), 'utf8');
  } catch {
    return; // không có `.env` là bình thường, không phải lỗi
  }
  for (const dong of noiDung.split(/\r?\n/)) {
    const s = dong.trim();
    if (!s || s.startsWith('#')) continue;
    const m = s.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    if (process.env[m[1]] !== undefined) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
}
napDotEnv();

// ---------- CLI ----------
const argv = process.argv.slice(2);
const coCo = (f) => argv.includes(f);
const thamSo = (k, mac) => {
  const m = argv.find((a) => a.startsWith(`${k}=`));
  return m ? m.slice(k.length + 1) : mac;
};

/** Nhận cả link Figma dán thẳng từ trình duyệt lẫn file key trần. */
function tachFileKey(s) {
  const t = String(s || '').trim().replace(/^["']|["']$/g, '');
  if (!t) return null;
  const m = t.match(/figma\.com\/(?:file|design|proto|board)\/([A-Za-z0-9_-]+)/i);
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{10,}$/.test(t)) return t;
  return null;
}

/** Bỏ dấu tiếng Việt để làm tên file — tên file có dấu gây phiền trên CI và khi nén. */
function slug(s) {
  return (
    String(s || 'figma')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^A-Za-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase() || 'figma'
  );
}

/**
 * Gọi REST API. KHÔNG bao giờ đưa token vào thông báo lỗi — thông báo lỗi hay bị dán vào chat/ticket.
 * Mỗi mã lỗi dịch thành một câu nói rõ phải sửa gì: 403 và 404 của Figma rất dễ chẩn nhầm nhau.
 */
async function goiApi(duongDan) {
  const token = process.env.FIGMA_TOKEN;
  if (!token) {
    throw new Error(
      'Thiếu FIGMA_TOKEN.\n' +
        '  Tạo token: Figma → Settings → Security → Personal access tokens (scope: File content · Read)\n' +
        '  Rồi thêm vào `.env` ở gốc repo:  FIGMA_TOKEN=figd_...\n' +
        '  `.env` đã nằm trong .gitignore — KHÔNG viết token thẳng vào script hay .mcp.json (`D-04`).'
    );
  }
  const r = await fetch(`${API}${duongDan}`, { headers: { 'X-Figma-Token': token } });
  if (r.status === 403) {
    throw new Error('403 — token sai, hết hạn, hoặc không đủ scope. Kiểm bằng: node shared/figma/keo-design.js --kiem');
  }
  if (r.status === 404) {
    throw new Error('404 — sai file key, hoặc token thuộc tài khoản KHÔNG được chia sẻ file này. Mở link bằng chính tài khoản đã tạo token để kiểm.');
  }
  if (r.status === 429) {
    throw new Error('429 — Figma chặn vì gọi quá dày. Đợi vài phút rồi chạy lại; đừng vòng lặp retry.');
  }
  if (!r.ok) throw new Error(`HTTP ${r.status} ${r.statusText} khi gọi ${duongDan}`);
  return r.json();
}

// ---------- Đọc cây design ----------
const LOAI_MAN = new Set(['FRAME', 'COMPONENT', 'COMPONENT_SET', 'SECTION']);

/** Gom mọi chuỗi văn bản trong một nhánh, giữ nguyên thứ tự và cả bản trùng — trùng cũng là dữ kiện. */
function gomVanBan(node, ra = []) {
  if (!node || typeof node !== 'object') return ra;
  if (node.type === 'TEXT' && typeof node.characters === 'string') {
    const t = node.characters.replace(/\r?\n/g, ' ⏎ ').trim();
    if (t) ra.push(t);
  }
  for (const con of node.children || []) gomVanBan(con, ra);
  return ra;
}

/** Đếm component instance theo tên — biết màn này dùng lại những gì trong design system. */
function gomComponent(node, dem = new Map()) {
  if (!node || typeof node !== 'object') return dem;
  if (node.type === 'INSTANCE' && node.name) dem.set(node.name, (dem.get(node.name) || 0) + 1);
  for (const con of node.children || []) gomComponent(con, dem);
  return dem;
}

function demNode(node) {
  if (!node || typeof node !== 'object') return 0;
  let n = 1;
  for (const con of node.children || []) n += demNode(con);
  return n;
}

/** `1:23` (dạng API) → `1-23` (dạng URL). Sai chỗ này thì link mở ra trang trắng. */
const idUrl = (id) => String(id).replace(/:/g, '-');

/**
 * Bỏ trường gây nhiễu diff trước khi ghi snapshot.
 *
 * `thumbnailUrl` là link ký số, ĐỔI MỖI LẦN GỌI kể cả khi design không đổi gì. Giữ lại thì lượt
 * kéo nào `git diff` cũng bẩn, rồi người ta ngừng đọc diff — mất luôn tác dụng của snapshot.
 * Sửa tại chỗ chứ không clone: file thật vài chục MB, clone chỉ để xoá một trường là phí.
 */
function donSnapshot(data) {
  delete data.thumbnailUrl;
  return data;
}

function dungMarkdown(data, fileKey, vt, lenh) {
  const doc = data.document || {};
  const trang = (doc.children || []).filter((c) => c.type === 'CANVAS');

  let tongMan = 0;
  let tongChu = 0;
  const than = [];

  for (const p of trang) {
    const man = (p.children || []).filter((c) => LOAI_MAN.has(c.type));
    tongMan += man.length;
    than.push('', '---', '', `## Trang — ${p.name}`, '');
    if (!man.length) {
      than.push('_Trang này không có frame gốc nào._');
      continue;
    }
    for (const m of man) {
      const chu = gomVanBan(m);
      const comp = [...gomComponent(m).entries()].sort((a, b) => b[1] - a[1]);
      tongChu += chu.length;
      than.push(
        `### ${m.name}`,
        '',
        `\`node-id=${idUrl(m.id)}\` · ${m.type} · ${demNode(m)} node · ` +
          `[mở trên Figma](https://www.figma.com/design/${fileKey}?node-id=${idUrl(m.id)})`,
        ''
      );
      if (chu.length) {
        than.push(`**Văn bản** (${chu.length}):`, '');
        for (const t of chu) than.push(`- ${t}`);
        than.push('');
      } else {
        than.push('_Không có chuỗi văn bản nào._', '');
      }
      if (comp.length) {
        than.push(
          `**Component dùng lại** (${comp.length} loại): ` +
            comp.map(([n, c]) => `\`${n}\`${c > 1 ? ` ×${c}` : ''}`).join(' · '),
          ''
        );
      }
    }
  }

  const dau = [
    `# Snapshot Figma — ${data.name || '(không tên)'}`,
    '',
    khoiMarkdown(vt).trimEnd(),
    '',
    '| | |',
    '|---|---|',
    `| **File** | ${data.name || '—'} |`,
    `| **File key** | \`${fileKey}\` |`,
    `| **Version** | \`${data.version || '—'}\` |`,
    `| **Sửa lần cuối trên Figma** | ${data.lastModified || '—'} |`,
    `| **Số trang** | ${trang.length} |`,
    `| **Số màn (frame gốc)** | ${tongMan} |`,
    `| **Số chuỗi văn bản** | ${tongChu} |`,
    '',
    '> File này **sinh ra bằng script, không sửa tay** — sửa tay sẽ mất ở lượt kéo sau.',
    `> Sinh lại: \`${lenh}\``,
    '>',
    '> Đây là **bản chụp tại một thời điểm**, không phải design đang sống. Trước khi viết TC theo nó,',
    '> đối chiếu `Sửa lần cuối trên Figma` với thực tế; lệch thì kéo lại rồi `git diff` xem đổi gì.',
  ];

  return dau.concat(than).join('\n') + '\n';
}

// ---------- Xuất ảnh màn hình ----------
async function keoAnh(fileKey, data, thuMuc) {
  const doc = data.document || {};
  const man = [];
  for (const p of (doc.children || []).filter((c) => c.type === 'CANVAS')) {
    for (const m of (p.children || []).filter((c) => LOAI_MAN.has(c.type))) {
      man.push({ id: m.id, ten: `${p.name}--${m.name}` });
    }
  }
  if (!man.length) return 0;

  fs.mkdirSync(thuMuc, { recursive: true });
  let xong = 0;
  // Chia lô 40: URL quá dài thì Figma trả 400, và một lô hỏng không kéo cả lượt chết theo.
  for (let i = 0; i < man.length; i += 40) {
    const lo = man.slice(i, i + 40);
    const ids = lo.map((m) => encodeURIComponent(m.id)).join(',');
    const res = await goiApi(`/v1/images/${fileKey}?ids=${ids}&format=png&scale=2`);
    for (const m of lo) {
      const url = (res.images || {})[m.id];
      if (!url) continue; // Figma trả null cho frame rỗng — bỏ qua, không phải lỗi
      const r = await fetch(url);
      if (!r.ok) continue;
      const buf = Buffer.from(await r.arrayBuffer());
      fs.writeFileSync(path.join(thuMuc, `${slug(m.ten)}--${idUrl(m.id)}.png`), buf);
      xong++;
    }
  }
  return xong;
}

// ---------- Chạy ----------
async function main() {
  if (coCo('--giup') || coCo('--help') || !argv.length) {
    console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0].replace(/^'use strict';\n/, ''));
    return;
  }

  if (coCo('--kiem')) {
    const me = await goiApi('/v1/me');
    console.log('Token dùng được.');
    console.log(`  Tài khoản: ${cheTaiKhoan(me.email || me.handle)}`);
    console.log(`  Handle:    ${me.handle || '—'}`);
    return;
  }

  const fileKey = tachFileKey(thamSo('--file', '') || thamSo('--url', ''));
  if (!fileKey) {
    throw new Error(
      'Thiếu --file hoặc --url.\n' +
        '  Dán thẳng link trên thanh địa chỉ Figma cũng được:\n' +
        '  node shared/figma/keo-design.js --url="https://www.figma.com/design/abc123/Ten-File" --out=projects/<DuAn>/docs/figma'
    );
  }

  const OUT = path.resolve(REPO_ROOT, thamSo('--out', '.'));
  const depth = thamSo('--depth', '');
  const vt = dauVanTay({ baseUrl: `${API}/v1/files/${fileKey}`, taiKhoan: 'figma-pat' });
  console.log(dongLog(vt));

  const data = await goiApi(`/v1/files/${fileKey}${depth ? `?depth=${encodeURIComponent(depth)}` : ''}`);

  donSnapshot(data);

  const ten = slug(thamSo('--ten', '') || data.name);
  fs.mkdirSync(OUT, { recursive: true });

  const duongDanTuongDoi = (p) => path.relative(REPO_ROOT, p).replace(/\\/g, '/');
  const lenh = `node shared/figma/keo-design.js --file=${fileKey} --out=${duongDanTuongDoi(OUT)}`;
  const fJson = path.join(OUT, `${ten}.json`);
  const fMd = path.join(OUT, `${ten}.md`);
  fs.writeFileSync(fJson, JSON.stringify(data, null, 2), 'utf8');
  fs.writeFileSync(fMd, dungMarkdown(data, fileKey, vt, lenh), 'utf8');

  const mb = fs.statSync(fJson).size / 1024 / 1024;
  console.log('\nĐã ghi:');
  console.log(`  ${duongDanTuongDoi(fMd)}   ← đọc file này`);
  console.log(`  ${duongDanTuongDoi(fJson)}   ← bản thô, ${mb.toFixed(1)}MB`);

  if (coCo('--anh')) {
    const thuMuc = path.join(OUT, `${ten}-anh`);
    const n = await keoAnh(fileKey, data, thuMuc);
    console.log(`  ${duongDanTuongDoi(thuMuc)}/   ← ${n} ảnh PNG`);
  }

  if (mb > 5) {
    console.log(
      `\n⚠ JSON ${mb.toFixed(1)}MB — nặng cho git. Nếu chỉ cần cấu trúc màn, kéo lại kèm --depth=3;\n` +
        '  nhưng --depth cắt cả TEXT ở tầng sâu nên bản .md sẽ thiếu câu chữ. Cân nhắc trước khi dùng.'
    );
  }
  console.log('\nLượt sau kéo lại rồi `git diff` trên file .md — nó chỉ ra đúng màn nào và câu chữ nào đã đổi.');
}

// Chỉ chạy khi gọi thẳng bằng `node`. Khi bị `require` vào (selftest) thì chỉ xuất hàm ra —
// nhờ vậy bộ đọc cây design kiểm được bằng dữ liệu giả, không cần token và không gọi mạng.
if (require.main === module) {
  main().catch((e) => {
    console.error(`\nLỖI: ${e.message}\n`);
    process.exit(1);
  });
}

module.exports = { tachFileKey, slug, gomVanBan, gomComponent, demNode, idUrl, donSnapshot, dungMarkdown };
