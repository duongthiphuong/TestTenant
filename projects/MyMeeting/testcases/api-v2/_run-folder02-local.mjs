/**
 * Folder 02 — upload audio (6 case). Đọc token từ .env.local (gitignore).
 * Chạy case không cần Audios/ (~2,7 GB); ghi BLOCKED có lý do cho phần còn lại.
 */
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(dir, '..', '..', '..', '..');
const fakeMp3Candidates = [
  path.join(repoRoot, 'projects', 'MyMeeting', 'Audio_data_test', 'Audios', 'sinh-ra', 'fake.mp3'),
  path.join(repoRoot, 'projects', 'MyMeeting', 'Audio_data_test', 'sinh-ra', 'fake.mp3'),
];
const fakeMp3 = fakeMp3Candidates.find((p) => existsSync(p)) || fakeMp3Candidates[0];
/** File audio ngắn hợp lệ — dùng khi cần upload thật để đo chiều khác (vd cách ly tenant). */
const shortAudioCandidates = [
  path.join(repoRoot, 'projects', 'MyMeeting', 'Audio_data_test', 'Audios', 'sinh-ra', 'ngan.mp3'),
  path.join(repoRoot, 'projects', 'MyMeeting', 'Audio_data_test', 'Audios', 'sinh-ra', 'mau-60s.wav'),
  path.join(repoRoot, 'projects', 'MyMeeting', 'Audio_data_test', 'sinh-ra', 'qa-autotest-tone.m4a'),
];
const shortAudio = shortAudioCandidates.find((p) => existsSync(p)) || null;
const audiosDir = path.join(repoRoot, 'projects', 'MyMeeting', 'Audio_data_test', 'Audios');
const reportsDir = path.join(repoRoot, 'projects', 'MyMeeting', 'reports', 'api');

function loadEnv() {
  const envPath = path.join(dir, '.env.local');
  if (!existsSync(envPath)) throw new Error('BLOCKED: thiếu .env.local (ACCESS_TOKEN=...)');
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
  if (!token) throw new Error('BLOCKED: ACCESS_TOKEN rỗng trong .env.local');
  const baseUrl = (map.BASE_URL || 'https://mymeeting.vn:8443').replace(/\/$/, '');
  return {
    token,
    tokenDev: map.ACCESS_TOKEN_DEV?.trim() || '',
    baseUrl,
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function req(baseUrl, token, method, urlPath, { body, headers = {} } = {}) {
  const url = `${baseUrl}${urlPath}`;
  const t0 = Date.now();
  const res = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
      ...headers,
    },
    body,
  });
  const ct = res.headers.get('content-type') || '';
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* not json */
  }
  return {
    url,
    status: res.status,
    contentType: ct,
    text,
    json,
    ms: Date.now() - t0,
  };
}

function floorOk(r) {
  if (r.status >= 500) return false;
  if (r.contentType.includes('text/html')) return false;
  if (r.text.includes('at System.') || r.text.includes('StackTrace')) return false;
  if (r.status >= 400 && r.text.length === 0) return false;
  return true;
}

async function uploadFile(baseUrl, token, { filePath, fileName, fields }) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  if (filePath) {
    const buf = readFileSync(filePath);
    form.append('file', new Blob([buf]), fileName);
  }
  const url = `${baseUrl}/api/v2/processing/file`;
  const t0 = Date.now();
  const res = await fetch(url, {
    method: 'POST',
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    body: form,
  });
  const ct = res.headers.get('content-type') || '';
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* */
  }
  return {
    url,
    status: res.status,
    contentType: ct,
    text,
    json,
    ms: Date.now() - t0,
    taskId: json?.taskId ?? json?.task_id ?? null,
  };
}

async function pollStatus(baseUrl, token, taskId, { maxWaitMs = 120_000, intervalMs = 5_000 } = {}) {
  const end = Date.now() + maxWaitMs;
  let last = null;
  while (Date.now() < end) {
    last = await req(baseUrl, token, 'GET', `/api/v2/processing/status/${taskId}`);
    const st = last.json?.status;
    if (st === 'failed' || st === 'completed' || st === 'cancelled') return last;
    await sleep(intervalMs);
  }
  return last;
}

async function deleteTask(baseUrl, token, taskId) {
  const r = await req(baseUrl, token, 'DELETE', `/api/v2/processing/tasks/${taskId}`);
  const verify = await req(baseUrl, token, 'GET', `/api/v2/processing/status/${taskId}`);
  const gone = verify.status === 404;
  return { delete: r, verify, gone };
}

const results = [];
const cleanupLog = [];

function record(id, name, status, detail) {
  results.push({ id, name, status, ...detail });
}

async function main() {
  const { token, tokenDev, baseUrl } = loadEnv();
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15).replace('T', '-');
  const taskIds = [];

  // ── MM_API_47 ──
  if (!existsSync(audiosDir)) {
    record(
      'MM_API_47',
      'Tải lên file .m4a — dựng lại lỗi Format not recognised',
      'BLOCKED',
      {
        reason:
          'Thiếu thư mục Audio_data_test/Audios/ (~2,7 GB, gitignore) và không có ffmpeg để sinh .m4a hợp lệ (K-02 không thay .m4a thật).',
      },
    );
  } else {
    record(
      'MM_API_47',
      'Tải lên file .m4a — dựng lại lỗi Format not recognised',
      'BLOCKED',
      {
        reason:
          'Audios/ có .mp3 nhưng thiếu file .m4a thật để dựng lại lỗi Format not recognised; không đổi đuôi giả (K-02 / D-25).',
      },
    );
  }

  // ── MM_API_48 ──
  {
    const form = new FormData();
    form.append('meetingTitle', 'QA-AUTOTEST thiếu file');
    const r = await req(baseUrl, token, 'POST', '/api/v2/processing/file', { body: form });
    let note = `POST → ${r.status}, Content-Type: ${r.contentType || '(rỗng)'}, ${r.text.length} byte, ${r.ms}ms`;
    let status = 'PASS';
    if (!floorOk(r)) status = 'FAIL';
    if (r.status >= 400) {
      if (!r.contentType.includes('json')) status = 'FAIL';
    } else if (r.status === 200 && r.json?.taskId) {
      const tid = r.json.taskId;
      taskIds.push(tid);
      const st = await req(baseUrl, token, 'GET', `/api/v2/processing/status/${tid}`);
      note += ` | taskId=${tid}, status sau upload=${st.json?.status ?? '?'}`;
    }
    record('MM_API_48', 'Gửi request tải lên mà KHÔNG có trường file', status, {
      evidence: note,
      bodySnippet: r.text.slice(0, 500),
    });
  }

  // ── MM_API_62 — templateId tenant khác (BUG-MYM-009 nếu 200) ──
  if (!tokenDev) {
    record('MM_API_62', 'Truyền templateId thuộc tenant khác', 'BLOCKED', {
      reason:
        'Cần token user_DEV + template_id tenant khác. Chưa có ACCESS_TOKEN_DEV trong .env.local.',
    });
  } else {
    const tplDev = await req(baseUrl, tokenDev, 'GET', '/api/v2/templates?MaxResultCount=5');
    const templates = tplDev.json?.templates || tplDev.json?.items || [];
    const foreignId = Array.isArray(templates)
      ? templates[0]?.template_id || templates[0]?.id || templates[0]?.templateId
      : null;
    if (!foreignId) {
      record('MM_API_62', 'Truyền templateId thuộc tenant khác', 'BLOCKED', {
        reason: `user_DEV không lấy được templateId (GET templates → ${tplDev.status})`,
      });
    } else {
      const form = new FormData();
      form.append('meetingTitle', 'QA-AUTOTEST cross-tenant template');
      form.append('templateId', String(foreignId));
      // cần file audio hợp lệ — fake.mp3 bị từ chối trước khi tới bước kiểm tra tenant
      const audioPath = shortAudio;
      let up;
      if (audioPath) {
        up = await uploadFile(baseUrl, token, {
          filePath: audioPath,
          fileName: path.basename(audioPath),
          fields: { meetingTitle: 'QA-AUTOTEST cross-tenant template', templateId: String(foreignId) },
        });
      } else {
        record('MM_API_62', 'Truyền templateId thuộc tenant khác', 'BLOCKED', {
          reason: 'Có ACCESS_TOKEN_DEV + templateId nhưng thiếu file audio ngắn hợp lệ (ngan.mp3/mau-60s.wav)',
        });
        up = null;
      }
      if (up) {
        if (up.taskId) taskIds.push(up.taskId);
        let status = 'FAIL';
        let note = `templateId(DEV)=${foreignId} | file=${audioPath ? path.basename(audioPath) : '?'} | POST QC → ${up.status}, taskId=${up.taskId ?? 'null'}, ${up.ms}ms`;
        // Kỳ vọng: từ chối 403/404. 200 = lỗ hổng tenant (BUG-MYM-009).
        if (up.status === 403 || up.status === 404) status = 'PASS';
        else if (up.status === 200) {
          status = 'FAIL';
          note += ' | ⚠ hệ CHẤP NHẬN templateId tenant khác (BUG-MYM-009)';
        } else if (up.status >= 400 && floorOk(up)) {
          status = 'BLOCKED';
          note += ' | bị từ chối vì lý do khác (chưa khẳng định được cách ly tenant)';
        }
        if (!floorOk(up) && status !== 'BLOCKED') status = 'FAIL';
        record('MM_API_62', 'Truyền templateId thuộc tenant khác', status, {
          evidence: note,
          bodySnippet: (up.text || '').slice(0, 400),
        });
      }
    }
  }

  // ── MM_API_82 — tệp hỏng fake.mp3 ──
  if (existsSync(fakeMp3)) {
    const up = await uploadFile(baseUrl, token, {
      filePath: fakeMp3,
      fileName: 'fake.mp3',
      fields: { meetingTitle: 'QA-AUTOTEST corrupt fake.mp3' },
    });
    let status = 'FAIL';
    let note = `Upload → ${up.status}, taskId=${up.taskId ?? 'null'}, ${up.ms}ms`;
    if (up.taskId) {
      taskIds.push(up.taskId);
      const st = await pollStatus(baseUrl, token, up.taskId, { maxWaitMs: 90_000 });
      const s = st.json?.status;
      const err = st.json?.error_message;
      note += ` | poll status=${s}, error_message=${JSON.stringify(err)}`;
      if (s === 'failed' && err != null && String(err).length > 0) status = 'PASS';
      else if (s === 'failed' && (err == null || String(err).length === 0))
        note += ' | ⚠ error_message rỗng — ứng viên bug prod #3';
      else if (up.status >= 400) status = 'PASS'; // từ chối sớm cũng ghi nhận được
    } else if (up.status >= 400 && floorOk(up)) {
      status = 'PASS';
      note += ' | từ chối ngay ở upload (không tạo task)';
    }
    if (!floorOk(up)) status = 'FAIL';
    record('MM_API_82', 'Task failed có error_message nêu lý do', status, {
      evidence: note,
      bodySnippet: up.text.slice(0, 300),
    });
  } else {
    record('MM_API_82', 'Task failed có error_message nêu lý do', 'BLOCKED', {
      reason: 'Thiếu sinh-ra/fake.mp3',
    });
  }

  // ── MM_API_151, 165 ──
  for (const [id, name] of [
    ['MM_API_151', 'Tải mẫu giọng lên cho hồ sơ'],
    ['MM_API_165', 'Nhận diện người nói từ một đoạn mẫu'],
  ]) {
    record(id, name, 'BLOCKED', {
      reason:
        'Phụ thuộc MM_API_102 (speaker_id + task hoàn tất) và đoạn audio cắt từ Audios/ — chưa có trên máy.',
    });
  }

  // ── MM_API_47 fallback: thử fake.mp3 đổi đuôi .m4a nếu chưa BLOCKED ──
  if (results.some((r) => r.id === 'MM_API_47')) {
    /* already blocked */
  }

  // Cleanup D-01 / D-02
  let cleanupOk = true;
  for (const tid of taskIds) {
    try {
      const c = await deleteTask(baseUrl, token, tid);
      cleanupLog.push({ taskId: tid, deleteStatus: c.delete.status, gone: c.gone });
      if (!c.gone) cleanupOk = false;
    } catch (e) {
      cleanupLog.push({ taskId: tid, error: String(e) });
      cleanupOk = false;
    }
  }

  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;

  mkdirSync(reportsDir, { recursive: true });
  const reportPath = path.join(reportsDir, `BATCH-REPORT-FOLDER02-${stamp}.md`);
  const jsonPath = path.join(dir, `ketqua-folder02-${stamp.slice(0, 8)}.json`);

  const md = `# Batch report — MyMeeting folder \`02\` (upload audio)

- Thời điểm: ${new Date().toISOString()}
- Môi trường: **staging (D-09)** · ${baseUrl} · tài khoản \`user_QC (alias)\`
- Folder: \`02 · Phải tự chọn tệp trước khi bấm Send\` — **6 case**
- Audios/: ${existsSync(audiosDir) ? 'có' : '**KHÔNG có trên máy** (gitignore ~2,7 GB)'}
- Kết quả: PASS **${pass}** · FAIL **${fail}** · BLOCKED **${blocked}**
- Cleanup task QA-AUTOTEST: ${cleanupOk ? '**OK** (DELETE nội bộ + verify 404)' : '**CLEANUP_FAILED** — xem log'}

## Chi tiết từng case

${results
  .map(
    (r) => `### ${r.id} — ${r.name}
- Trạng thái: **${r.status}**
${r.reason ? `- Lý do BLOCKED: ${r.reason}` : ''}
${r.evidence ? `- Bằng chứng: ${r.evidence}` : ''}
${r.bodySnippet ? `- Thân (rút gọn): \`${r.bodySnippet.replace(/`/g, "'")}\`` : ''}
`,
  )
  .join('\n')}

## Cleanup (đường nội bộ DELETE — Q-MYM-34)

\`\`\`json
${JSON.stringify(cleanupLog, null, 2)}
\`\`\`
`;

  writeFileSync(reportPath, md, 'utf8');
  writeFileSync(jsonPath, JSON.stringify({ results, cleanupLog, baseUrl, stamp }, null, 2), 'utf8');

  console.log(`Report: ${reportPath}`);
  console.log(`JSON: ${jsonPath}`);
  console.log(`PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · cleanup ${cleanupOk ? 'OK' : 'FAIL'}`);
  process.exit(fail > 0 || !cleanupOk ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
