import { openCrud, helpers } from './prod-crud-lib.mjs';
const s = await openCrud(); const p = s.page; const h = helpers(p);
try {
  for (const path of ['/khai-bao/nghi-phep', '/khai-bao/khuon-mat']) {
    for (let i = 0; i < 12; i++) {
      await h.go(path);
      if (!(await h.rows().filter({ hasText: 'QA-AUTOTEST-' }).count())) break;
      const text = (await h.rows().filter({ hasText: 'QA-AUTOTEST-' }).first().innerText()).replace(/\s+/g, ' ');
      await h.remove('QA-AUTOTEST-');
      console.log('xoá', path, text.match(/QA-AUTOTEST-[A-Z0-9-]+/g)?.join(','), s.log.at(-1));
    }
  }
  for (const [path, tab] of [['/khai-bao/nghi-phep'], ['/khai-bao/khuon-mat'], ['/thiet-lap/ca'], ['/thiet-lap/khu-vuc'], ['/thiet-lap/lich-hoc'], ['/khai-bao/danh-muc', 'Năm học'], ['/khai-bao/danh-muc', 'Lớp'], ['/khai-bao/chua-anh-xa']]) {
    await h.go(path, tab);
    console.log('VERIFY', path, tab || '', 'rows', await h.rows().count(), 'QA', await h.rows().filter({ hasText: 'QA-AUTOTEST' }).count());
  }
} finally { console.log('blocked', s.blocked); await s.browser.close(); }
