/**
 * Folder 04 — 23 case (D-10 đã mở). Ghi BLOCKED có lý do cho case chưa chạy được.
 */
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(dir, '..', '..', '..', '..');
const reportsDir = path.join(repoRoot, 'projects', 'MyMeeting', 'reports', 'api');
const audiosDir = path.join(repoRoot, 'projects', 'MyMeeting', 'Audio_data_test', 'Audios');

const CASES = [
  ['MM_API_12', 'Token tenant khác', 'BLOCKED', 'Q-MYM-06 — thiếu ACCESS_TOKEN_DEV / tenant B'],
  ['MM_API_43', 'sessionId tenant khác', 'BLOCKED', 'Q-MYM-06'],
  ['MM_API_78', 'task_id tenant khác', 'BLOCKED', 'Q-MYM-06'],
  ['MM_API_79', 'Task pending ngay sau upload', 'BLOCKED', 'Thiếu Audios/ — cần upload mp3 hợp lệ'],
  ['MM_API_83', 'Cancel task running', 'BLOCKED', 'Thiếu Audios/ full.mp3 (~205 MB)'],
  ['MM_API_84', 'Status sau DELETE task', 'BLOCKED', 'Cần tạo task từ upload audio'],
  ['MM_API_85', 'Result khi pending', 'BLOCKED', 'Cần taskId từ upload'],
  ['MM_API_86', 'Result task failed', 'BLOCKED', 'Cần task failed (m4a hoặc Audios/)'],
  ['MM_API_92', 'Result task completed', 'BLOCKED', 'Cần taskId completed (upload hoặc task có sẵn tenant)'],
  ['MM_API_133', 'Settings.Manage bị từ chối', 'BLOCKED', 'Cần token user_DEV (Q-MYM-06)'],
  ['MM_API_142', 'Xoá mẫu đang được task dùng', 'BLOCKED', 'Cần template_id + taskId thật'],
  ['MM_API_143', 'Sửa mẫu tenant khác', 'BLOCKED', 'Q-MYM-06'],
  ['MM_API_156', 'Xoá mẫu nháp từ task', 'BLOCKED', 'Cần task + auto-register (UC-10)'],
  ['MM_API_158', 'accept-task-drafts', 'BLOCKED', 'Phụ thuộc UC-10 + audio'],
  ['MM_API_159', 'DELETE /speakers/drafts', 'BLOCKED', 'Ảnh hưởng toàn tenant — chờ QA scope riêng'],
  ['MM_API_161', 'Xoá nháp task đã xoá', 'BLOCKED', 'Phụ thuộc 156–158'],
  ['MM_API_162', 'Auto-register từ task xong', 'BLOCKED', 'UC-10 + Audios/ + Q-MYM-36'],
  ['MM_API_163', 'Auto-register task chưa xong', 'BLOCKED', 'UC-10 + Audios/'],
  ['MM_API_164', 'Auto-register 2 lần', 'BLOCKED', 'Phụ thuộc 162'],
  ['MM_API_167', 'Gán/gỡ segment', 'BLOCKED', 'Cần task completed + diarizationSpeakerId'],
  ['MM_API_170', 'Gán hồ sơ tenant khác', 'BLOCKED', 'Q-MYM-06'],
  ['MM_API_173', 'Hai status không trùng byte', 'BLOCKED', 'Cần 2 taskId khác file'],
  ['MM_API_174', 'Hai transcript không trùng byte', 'BLOCKED', 'Cần 2 file audio từ Audios/'],
];

function main() {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15).replace('T', '-');
  const results = CASES.map(([id, name, status, reason]) => ({ id, name, status, reason }));
  const blocked = results.length;
  mkdirSync(reportsDir, { recursive: true });
  const reportPath = path.join(reportsDir, `BATCH-REPORT-FOLDER04-${stamp}.md`);
  const md = `# Batch report — MyMeeting folder \`04\` (cần người quyết định)

- Thời điểm: ${new Date().toISOString()}
- Cổng D-10: **đã mở** (21/08) · QA xác nhận tiếp tục 22/08 (D-11)
- Audios/: ${existsSync(audiosDir) ? 'có' : '**KHÔNG có** (~2,7 GB)'}
- Kết quả: PASS **0** · FAIL **0** · BLOCKED **${blocked}**

## Lý do chung

Folder 04 gồm case chéo tenant, tải nặng, UC-10 giọng nói, lifecycle task — **đa số cần \`Audio_data_test/Audios/\` hoặc token tenant thứ hai**. Không chạy để tránh mutate môi trường khi thiếu dữ liệu (K-01).

## Chi tiết

${results.map((r) => `### ${r.id} — ${r.name}\n- **BLOCKED:** ${r.reason}\n`).join('\n')}
`;
  writeFileSync(reportPath, md, 'utf8');
  console.log(`Report: ${reportPath}`);
  console.log(`BLOCKED ${blocked}/23 (+ sub-steps trong collection)`);
}

main();
