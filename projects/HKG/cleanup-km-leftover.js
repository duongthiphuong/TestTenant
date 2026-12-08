/** API sweep leftover QA-AUTOTEST KM guests. */
const L = require('./run-p0-lib.js');
(async () => {
  const b = await L.chromium.launch({ headless: true });
  try {
    const s = await L.login(b, 'admin_A');
    const prefixes = ['QA-AUTOTEST KM_24', 'QA-AUTOTEST KM_23', ' Nguyễn Thị Hằng'];
    for (const pre of ['QA-AUTOTEST KM_', 'QA-AUTOTEST']) {
      const q = encodeURIComponent(`contains(tolower(fullName),tolower('${pre}'))`);
      const r = await s.api('GET', '/odata/MeetingGuests?$filter=' + q + '&$top=50');
      const items = ((r.json && r.json.value) || []).filter((x) => {
        const n = x.fullName || x.FullName || '';
        return /KM_2[34]|Nguyễn Thị Hằng/i.test(n) && /QA-AUTOTEST/i.test(n);
      });
      console.log('found', pre, items.length, items.slice(0, 5).map((x) => x.fullName || x.FullName));
      for (const item of items) {
        const id = item.id || item.Id;
        const d = await s.api('DELETE', '/odata/MeetingGuests', { ids: [id] });
        console.log('delete', id, d.status);
      }
    }
  } finally {
    await b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
