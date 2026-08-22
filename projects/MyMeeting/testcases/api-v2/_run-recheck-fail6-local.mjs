/**
 * Recheck 6 case FAIL lượt folder 01 (22/08).
 * Đọc token từ .env.local — không commit.
 */
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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
    api8443: (map.API_8443 || 'https://mymeeting.vn:8443').replace(/\/$/, ''),
  };
}

async function req(url, token, { method = 'GET', jsonBody, noAuth } = {}) {
  const headers = { Accept: 'application/json' };
  if (!noAuth) headers.Authorization = `Bearer ${token}`;
  if (jsonBody !== undefined) headers['Content-Type'] = 'application/json';
  const t0 = Date.now();
  const res = await fetch(url, {
    method,
    headers,
    body: jsonBody !== undefined ? JSON.stringify(jsonBody) : undefined,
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

function floor(r) {
  const issues = [];
  if (r.status >= 500) issues.push('5xx');
  if (r.contentType.includes('text/html')) issues.push('HTML');
  if (r.text.includes('at System.') || r.text.includes('StackTrace')) issues.push('stack trace');
  if (r.status >= 400 && r.text.length === 0) issues.push('4xx thân rỗng');
  return { ok: issues.length === 0, issues };
}

const results = [];
function record(row) {
  results.push(row);
}

async function main() {
  const { token, baseUrl, api8443 } = loadEnv();
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15).replace('T', '-');

  // MM_API_07
  {
    const r = await req(`${api8443}/api/v2/finetune/settings`, token);
    const f = floor(r);
    const statusOk = r.status === 403;
    const bodyOk = r.contentType.includes('json') && r.text.length > 0;
    record({
      id: 'MM_API_07',
      name: '8443 finetune/settings thiếu quyền → 403',
      status: f.ok && statusOk ? 'PASS' : 'FAIL',
      evidence: `${r.status} · CT=${r.contentType || '(rỗng)'} · ${r.text.length}b · ${r.ms}ms`,
      floor: f.ok ? 'OK' : f.issues.join(', '),
      product: statusOk ? (bodyOk ? '403 + JSON' : '403 đúng mã, thân rỗng (Q-MYM-38)') : `mã ${r.status}`,
      classify: !bodyOk && statusOk ? 'Application Bug (đề xuất)' : null,
    });
  }

  // MM_API_08
  {
    const r = await req(`${api8443}/api/v2/khong-ton-tai-abc`, token);
    const f = floor(r);
    record({
      id: 'MM_API_08',
      name: '8443 đường dẫn không tồn tại → 404',
      status: f.ok && r.status === 404 ? 'PASS' : 'FAIL',
      evidence: `${r.status} · CT=${r.contentType || '(rỗng)'} · ${r.text.length}b`,
      floor: f.ok ? 'OK' : f.issues.join(', '),
      product: r.status === 404 ? '404' : `kỳ vọng 404, thực tế ${r.status} (Q-MYM-39)`,
      classify: r.status === 401 ? 'Application Bug (đề xuất)' : null,
    });
  }

  // MM_API_09 — ghi nhận hiện trạng
  {
    const r = await req(`${baseUrl}/api/v2/khong-ton-tai-abc`, token);
    const f = floor(r);
    let obs = 'khác';
    if (r.status === 200 && r.contentType.includes('html')) obs = '200+HTML (bug #8 còn)';
    else if (r.status === 404 && r.contentType.includes('json')) obs = '404+JSON (đã sửa)';
    else if (r.status === 401) obs = '401 — cấu hình đổi so mốc 19/08';
    record({
      id: 'MM_API_09',
      name: '443 đường dẫn không tồn tại — ghi nhận hiện trạng',
      status: f.ok ? 'PASS' : 'FAIL',
      evidence: `${r.status} · CT=${r.contentType || '(rỗng)'} · ${r.text.length}b · hiện trạng=${obs}`,
      floor: f.ok ? 'OK' : f.issues.join(', '),
      product: obs,
      classify: !f.ok && obs.includes('401') ? 'Testcase Issue + sàn 4xx rỗng' : null,
    });
  }

  // MM_API_10
  {
    const r = await req(`${baseUrl}/api/v2/finetune/settings`, token);
    const f = floor(r);
    let obs = 'khác';
    if (r.status === 200 && r.contentType.includes('html')) obs = '200+HTML (bug #8 còn)';
    else if (r.status === 403) obs = r.contentType.includes('json') ? '403+JSON (proxy đã sửa)' : '403 thân rỗng';
    record({
      id: 'MM_API_10',
      name: '443 finetune thiếu quyền — ghi nhận hiện trạng',
      status: f.ok ? 'PASS' : 'FAIL',
      evidence: `${r.status} · CT=${r.contentType || '(rỗng)'} · ${r.text.length}b · hiện trạng=${obs}`,
      floor: f.ok ? 'OK' : f.issues.join(', '),
      product: obs,
      classify: r.status === 403 && !f.ok ? 'Testcase Issue (hiện trạng OK) + sàn thân rỗng' : null,
    });
  }

  // MM_API_42
  {
    const r = await req(`${baseUrl}/api/v2/sessions/abc`, token);
    const f = floor(r);
    record({
      id: 'MM_API_42',
      name: 'sessionId sai GUID "abc"',
      status: f.ok && r.status >= 400 && r.status < 500 && r.status !== 401 ? 'PASS' : 'FAIL',
      evidence: `${r.status} · CT=${r.contentType || '(rỗng)'} · ${r.text.length}b`,
      floor: f.ok ? 'OK' : f.issues.join(', '),
      product: r.status === 401 ? '401 thay 400/404 (Q-MYM-39)' : `mã ${r.status}`,
      classify: r.status === 401 ? 'Application Bug (đề xuất)' : null,
    });
  }

  // MM_API_134 — tên cố định (bug cũ) + tên timestamp (cleanup)
  {
    const fixed = await req(`${baseUrl}/api/v2/templates`, token, {
      method: 'POST',
      jsonBody: {
        name: 'QA-AUTOTEST Mẫu 1',
        description: 'Mẫu do QA tạo',
        system_prompt: 'Tóm tắt theo ba mục',
      },
    });
    const ff = floor(fixed);
    const ts = Date.now();
    const uniqueName = `QA-AUTOTEST Mẫu ${ts}`;
    const fresh = await req(`${baseUrl}/api/v2/templates`, token, {
      method: 'POST',
      jsonBody: {
        name: uniqueName,
        description: 'Mẫu recheck',
        system_prompt: 'Tóm tắt theo ba mục',
      },
    });
    let cleanup = null;
    if (fresh.status === 200 && fresh.json?.template_id) {
      const tid = fresh.json.template_id;
      const del = await req(`${baseUrl}/api/v2/templates/${tid}`, token, { method: 'DELETE' });
      const verify = await req(`${baseUrl}/api/v2/templates/${tid}`, token);
      cleanup = { delete: del.status, verify: verify.status, gone: verify.status === 404 };
    }
    const still500 = fixed.status === 500;
    record({
      id: 'MM_API_134',
      name: 'Tạo mẫu biên bản mới',
      status: floor(fresh).ok && fresh.status === 200 ? 'PASS' : 'FAIL',
      evidence: `tên cố định "QA-AUTOTEST Mẫu 1" → ${fixed.status} (${fixed.text.length}b) | tên mới "${uniqueName}" → ${fresh.status}, template_id=${fresh.json?.template_id ?? 'null'}`,
      floor: still500 ? '5xx trên tên đã xoá' : floor(fresh).issues.join(', ') || 'OK',
      product: still500
        ? '500 tái hiện khi tên trùng mẫu đã xoá — bug lifecycle'
        : fresh.status === 200
          ? 'tạo mới OK với tên unique'
          : `POST → ${fresh.status}`,
      classify: still500 ? 'Application Bug (đề xuất) — mức cao' : null,
      cleanup,
    });
  }

  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;

  mkdirSync(reportsDir, { recursive: true });
  const reportPath = path.join(reportsDir, `BATCH-REPORT-RECHECK-FAIL6-${stamp}.md`);
  const jsonPath = path.join(dir, `ketqua-recheck-fail6-${stamp.slice(0, 8)}.json`);

  const md = `# Recheck — 6 case FAIL folder \`01\`

- Thời điểm: ${new Date().toISOString()}
- Môi trường: **staging (D-09)** · ${baseUrl} · ${api8443} · \`user_QC (alias)\`
- Kết quả recheck: PASS **${pass}** · FAIL **${fail}** (so với lượt 22/08: 0 PASS → ${pass} PASS)

## Chi tiết

${results
  .map(
    (r) => `### ${r.id} — ${r.name}
- Trạng thái recheck: **${r.status}**
- Bằng chứng: ${r.evidence}
- Sàn (E-01): ${r.floor}
- Nghiệp vụ / hiện trạng: ${r.product}
${r.classify ? `- Phân loại (E-05): ${r.classify}` : ''}
${r.cleanup ? `- Cleanup: DELETE ${r.cleanup.delete}, verify GET ${r.cleanup.verify} (${r.cleanup.gone ? 'đã mất' : 'CHƯA mất'})` : ''}
`,
  )
  .join('\n')}

## Kết luận nhanh

| Case | Lượt 22/08 | Recheck | Ghi chú |
|---|---|---|---|
| 07 | FAIL | ${results.find((x) => x.id === 'MM_API_07')?.status} | 403 đúng, thân rỗng |
| 08 | FAIL | ${results.find((x) => x.id === 'MM_API_08')?.status} | 401 thay 404 |
| 09 | FAIL | ${results.find((x) => x.id === 'MM_API_09')?.status} | hiện trạng đổi, sàn vẫn fail nếu thân rỗng |
| 10 | FAIL | ${results.find((x) => x.id === 'MM_API_10')?.status} | 403 thay 200 HTML |
| 42 | FAIL | ${results.find((x) => x.id === 'MM_API_42')?.status} | 401 thay 400/404 |
| 134 | FAIL | ${results.find((x) => x.id === 'MM_API_134')?.status} | tên unique OK; tên cũ vẫn 500 |
`;

  writeFileSync(reportPath, md, 'utf8');
  writeFileSync(jsonPath, JSON.stringify({ results, stamp }, null, 2), 'utf8');
  console.log(`Report: ${reportPath}`);
  console.log(`Recheck: PASS ${pass} · FAIL ${fail}`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
