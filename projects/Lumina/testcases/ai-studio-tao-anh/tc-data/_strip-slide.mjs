import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const p = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ais-img-cases.json');
const j = JSON.parse(fs.readFileSync(p, 'utf8'));
const removed = [];
j.groups = j.groups
  .map((g) => {
    const keep = g.cases.filter((c) => {
      if (/^AIS-IMG-SLIDE-/.test(c.id)) {
        removed.push(c.id);
        return false;
      }
      return true;
    });
    return { ...g, cases: keep };
  })
  .filter((g) => g.cases.length > 0 && !/UC-12|Slide PENDING/i.test(g.group));

j.total = j.groups.reduce((n, g) => n + g.cases.length, 0);
j.sharedRules = String(j.sharedRules || '')
  .replace(/;?\s*slide PENDING phương án C/gi, '')
  .replace(/\s·\sĐã gỡ SLIDE.*/i, '');
j.sharedRules += ' · Đã gỡ hẳn AIS-IMG-SLIDE-* khỏi bộ Tạo ảnh (scope chỉ ảnh)';
fs.writeFileSync(p, JSON.stringify(j, null, 2), 'utf8');
console.log({ removed, total: j.total });
