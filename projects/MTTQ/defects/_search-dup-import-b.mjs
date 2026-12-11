import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const { searchDuplicates } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));

const queries = [
  { title: '[Lắng nghe dân nói][Import Excel] File 1000 dòng hợp lệ không lưu được', testId: 'TC_IMP_794' },
  { title: '[Lắng nghe dân nói][Import Excel] Mẫu UAT còn lĩnh vực «a - a»', testId: 'TC_IMP_004' },
  { title: '[Lắng nghe dân nói][Import Excel] Đơn vị «Sở Tài chính Cao Bằng» bị từ chối', testId: 'TC_IMP_677' },
];

const out = [];
for (const q of queries) {
  const r = await searchDuplicates({ projectKey: 'MTTQ', title: q.title, testId: q.testId });
  out.push({ testId: q.testId, matches: r });
}
console.log(JSON.stringify(out, null, 2));
