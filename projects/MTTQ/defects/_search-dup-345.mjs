import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const { searchDuplicates } = require(path.join(repo, '.claude/skills/log-bug/scripts/ado-client.js'));

const result = await searchDuplicates({
  projectKey: 'MTTQ',
  title: '[Lắng nghe dân nói][Import Excel] Ngày nộp kết quả sớm hơn ngày tiếp nhận vẫn được lưu',
  testId: 'TC_IMP_345',
  limit: 15,
});
console.log(JSON.stringify(result, null, 2));
