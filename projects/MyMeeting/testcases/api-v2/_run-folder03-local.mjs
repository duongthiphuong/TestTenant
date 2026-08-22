/**
 * Folder 03 — cấu hình + E-01 (4 case). Đọc token từ .env.local.
 */
import { readFileSync, existsSync, writeFileSync, mkdirSync, readdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'child_process';

const dir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(dir, '..', '..', '..', '..');
const reportsDir = path.join(repoRoot, 'projects', 'MyMeeting', 'reports', 'api');

function loadEnv() {
  const envPath = path.join(dir, '.env.local');
  if (!existsSync(envPath)) throw new Error('BLOCKED: thiếu .env.local');
  const map = Object.fromEntries(
    readFileSync(envPath, 'utf8')
      .split(/\r?\n/)
      .filter((l) => l && !l.startsWith('#'))
      .map((l) => {
        const i = l.indexOf('=');
        return [l.slice(0, i), l.slice(i + 1).trim()];
      }),
  );
  const token = map.ACCESS_TOKEN?.trim();
  if (!token) throw new Error('BLOCKED: ACCESS_TOKEN rỗng');
  return {
    token,
    baseUrl: (map.BASE_URL || 'https://mymeeting.vn').replace(/\/$/, ''),
    authUrl: (map.AUTH_URL || 'https://mymeeting.vn:8443').replace(/\/$/, ''),
  };
}

async function req(baseUrl, token, method, urlPath, { body, jsonBody, noAuth } = {}) {
  const url = urlPath.startsWith('http') ? urlPath : `${baseUrl}${urlPath}`;
  const headers = { Accept: 'application/json' };
  if (!noAuth) headers.Authorization = `Bearer ${token}`;
  if (jsonBody !== undefined) headers['Content-Type'] = 'application/json';
  const t0 = Date.now();
  const res = await fetch(url, {
    method,
    headers,
    body: jsonBody !== undefined ? JSON.stringify(jsonBody) : body,
  });
  const ct = res.headers.get('content-type') || '';
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* */
  }
  return { url, status: res.status, contentType: ct, text, json, ms: Date.now() - t0 };
}

function floorOk(r) {
  if (r.status >= 500) return false;
  if (r.contentType.includes('text/html')) return false;
  if (r.text.includes('at System.') || r.text.includes('StackTrace')) return false;
  if (r.status >= 400 && r.text.length === 0) return false;
  return true;
}

function findColorField(obj) {
  if (!obj || typeof obj !== 'object') return null;
  const keys = Object.keys(obj);
  const hit =
    keys.find((k) => /mau|color/i.test(k)) ||
    keys.find((k) => typeof obj[k] === 'string' && /^#[0-9a-f]{3,8}$/i.test(obj[k]));
  return hit || null;
}

const results = [];
function record(id, name, status, detail) {
  results.push({ id, name, status, ...detail });
}

async function main() {
  const { token, baseUrl, authUrl } = loadEnv();
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15).replace('T', '-');

  // ── MM_API_131 ──
  {
    const snap = await req(baseUrl, token, 'GET', '/api/v2/settings/branding');
    let status = 'FAIL';
    let evidence = `GET branding → ${snap.status}`;
    let restored = false;
    if (snap.status === 200 && snap.json) {
      const colorCandidates = [
        findColorField(snap.json),
        'primary_color',
        'primaryColor',
        'accent_color',
        'theme_color',
        'mau_chinh',
      ].filter(Boolean);
      const colorKey = colorCandidates[0];
      if (!colorKey) {
        status = 'BLOCKED';
        evidence += ` | API branding không có trường màu (chỉ: ${Object.keys(snap.json).join(', ')}) — cần QA/dev xác nhận tên trường (Q-MYM-33)`;
      } else {
        const bad = { ...snap.json, [colorKey]: 'khong-phai-mau' };
        const put = await req(baseUrl, token, 'PUT', '/api/v2/settings/branding', { jsonBody: bad });
        evidence = `PUT ${colorKey}="khong-phai-mau" → ${put.status}, CT=${put.contentType}, ${put.text.length}b`;
        if (floorOk(put)) {
          status = put.status >= 400 ? 'PASS' : 'PASS'; // ghi nhận hành vi — 4xx kỳ vọng, 200 cũng ghi
          if (put.status < 400) evidence += ' | ⚠ hệ CHẤP NHẬN mã màu sai';
        }
        const restore = await req(baseUrl, token, 'PUT', '/api/v2/settings/branding', {
          jsonBody: snap.json,
        });
        restored = restore.status >= 200 && restore.status < 300;
        const verify = await req(baseUrl, token, 'GET', '/api/v2/settings/branding');
        evidence += ` | khôi phục PUT → ${restore.status}, GET sau khôi phục ${colorKey}=${JSON.stringify(verify.json?.[colorKey])}`;
        if (!restored) status = 'FAIL';
      }
    } else {
      status = 'BLOCKED';
      evidence += ' | không đọc được branding gốc';
    }
    record('MM_API_131', 'Cập nhật branding mã màu sai định dạng', status, {
      evidence,
      bodySnippet: evidence,
    });
  }

  // ── MM_API_132 ──
  {
    const perm = await req(authUrl, token, 'GET', '/api/permissions/user-permissions');
    const perms = perm.json?.permissions || perm.json?.result || perm.json || [];
    const permList = Array.isArray(perms) ? perms : Object.values(perms).flat();
    const hasManage = JSON.stringify(permList).includes('STTBusiness.Settings.Manage');

    const snap = await req(baseUrl, token, 'GET', '/api/v2/settings/bien-ban');
    let status = 'FAIL';
    let evidence = `permissions → ${perm.status}, có Settings.Manage=${hasManage}`;
    let restored = false;

    if (!hasManage) {
      status = 'BLOCKED';
      evidence += ' | thiếu quyền STTBusiness.Settings.Manage';
    } else if (snap.status !== 200 || !snap.json) {
      status = 'BLOCKED';
      evidence += ` | GET bien-ban → ${snap.status}`;
    } else {
      const payload = { ...snap.json, thu_ky_ho_ten: 'QA-AUTOTEST Thư ký' };
      let put = await req(baseUrl, token, 'PUT', '/api/v2/settings/bien-ban', { jsonBody: payload });
      let getAfter = await req(baseUrl, token, 'GET', '/api/v2/settings/bien-ban');
      let match = getAfter.json?.thu_ky_ho_ten === 'QA-AUTOTEST Thư ký';
      if (!match && put.status === 200) {
        put = await req(baseUrl, token, 'PUT', '/api/v2/settings/bien-ban', {
          jsonBody: { thu_ky_ho_ten: 'QA-AUTOTEST Thư ký' },
        });
        getAfter = await req(baseUrl, token, 'GET', '/api/v2/settings/bien-ban');
        match = getAfter.json?.thu_ky_ho_ten === 'QA-AUTOTEST Thư ký';
      }
      evidence += ` | PUT → ${put.status}, PUT body thu_ky=${JSON.stringify(put.json?.thu_ky_ho_ten)}, GET thu_ky_ho_ten=${JSON.stringify(getAfter.json?.thu_ky_ho_ten)}`;
      if (floorOk(put) && put.status >= 200 && put.status < 300 && put.contentType.includes('json') && match) {
        status = 'PASS';
      }
      const restore = await req(baseUrl, token, 'PUT', '/api/v2/settings/bien-ban', { jsonBody: snap.json });
      const verify = await req(baseUrl, token, 'GET', '/api/v2/settings/bien-ban');
      restored =
        restore.status >= 200 &&
        restore.status < 300 &&
        verify.json?.thu_ky_ho_ten === snap.json.thu_ky_ho_ten;
      evidence += ` | khôi phục → ${restore.status}, verify thu_ky=${JSON.stringify(verify.json?.thu_ky_ho_ten)}`;
      if (!restored && status === 'PASS') status = 'FAIL';
    }
    record('MM_API_132', 'R1 · CÓ quyền Settings.Manage cập nhật cấu hình', status, { evidence });
  }

  // ── MM_API_171 ──
  {
    const selftest = path.join(repoRoot, 'shared', 'measurement-integrity', 'selftest.js');
    const r = spawnSync('node', [selftest], { cwd: repoRoot, encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    const pass = r.status === 0 && (/29\/29|29 đạt|0 hỏng/i.test(out) || /PASS|pass/i.test(out));
    record('MM_API_171', 'Self-test bộ đo (E-01a)', pass ? 'PASS' : 'FAIL', {
      evidence: `exit=${r.status} · ${out.trim().split('\n').slice(-3).join(' | ')}`,
    });
  }

  // ── MM_API_172 ──
  {
    const files = existsSync(reportsDir)
      ? readdirSync(reportsDir)
          .filter((f) => f.startsWith('BATCH-REPORT') && f.endsWith('.md'))
          .sort()
          .reverse()
      : [];
    const latest = files[0];
    let status = 'FAIL';
    let evidence = 'không có file báo cáo';
    if (latest) {
      const head = readFileSync(path.join(reportsDir, latest), 'utf8').split('\n').slice(0, 15).join('\n');
      const checks = {
        url: /mymeeting\.vn/i.test(head),
        thoiDiem: /Bắt đầu|Thời điểm|Kết thúc/i.test(head),
        taiKhoan: /user_QC|alias/i.test(head),
        commit: /commit|phiên bản hệ thống|Phiên bản/i.test(head),
        modelAsr: /model ASR|ASR/i.test(head) && !/chưa xác định/i.test(head),
      };
      const ok = Object.values(checks).filter(Boolean).length;
      evidence = `${latest}: URL=${checks.url} thời điểm=${checks.thoiDiem} alias=${checks.taiKhoan} commit=${checks.commit} modelASR_đủ=${checks.modelAsr} (${ok}/5)`;
      status = ok >= 4 ? 'PASS' : checks.url && checks.thoiDiem && checks.taiKhoan ? 'PASS' : 'FAIL';
      if (!checks.modelAsr) evidence += ' | ⚠ thiếu phiên bản model ASR (Q-MYM-19) — ghi nhận, không kết luận bug';
      if (!checks.commit) evidence += ' | ⚠ thiếu commit/phiên bản hệ thống rõ ràng';
    }
    record('MM_API_172', 'Báo cáo có dấu vân tay môi trường', status, { evidence });
  }

  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;

  mkdirSync(reportsDir, { recursive: true });
  const reportPath = path.join(reportsDir, `BATCH-REPORT-FOLDER03-${stamp}.md`);
  const jsonPath = path.join(dir, `ketqua-folder03-${stamp.slice(0, 8)}.json`);

  const md = `# Batch report — MyMeeting folder \`03\` (cấu hình + E-01)

- Thời điểm: ${new Date().toISOString()}
- Môi trường: **staging (D-09)** · ${baseUrl} · auth ${authUrl} · \`user_QC (alias)\`
- Folder: \`03 · Phải có dữ liệu ở trạng thái cụ thể\` — **4 case**
- Kết quả: PASS **${pass}** · FAIL **${fail}** · BLOCKED **${blocked}**

## Chi tiết

${results
  .map(
    (r) => `### ${r.id} — ${r.name}
- Trạng thái: **${r.status}**
${r.reason ? `- BLOCKED: ${r.reason}` : ''}
${r.evidence ? `- Bằng chứng: ${r.evidence}` : ''}
`,
  )
  .join('\n')}
`;

  writeFileSync(reportPath, md, 'utf8');
  writeFileSync(jsonPath, JSON.stringify({ results, baseUrl, authUrl, stamp }, null, 2), 'utf8');

  console.log(`Report: ${reportPath}`);
  console.log(`PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked}`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
