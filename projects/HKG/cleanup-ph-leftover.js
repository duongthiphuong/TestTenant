/** API cleanup leftover PH132 probe rooms. */
const W = require('./run-w2-lib.js');
(async () => {
  const b = await W.chromium.launch({ headless: true });
  try {
    const s = await W.session(b, 'admin_A');
    const q = encodeURIComponent("contains(tolower(meetingRoomName),'ph132-')");
    const r = await s.api('GET', '/odata/MeetingRooms?$filter=' + q + '&$top=100');
    const items = (r.json && r.json.value) || [];
    console.log('found', items.length);
    for (const item of items) {
      const id = item.id || item.Id;
      const name = item.meetingRoomName || item.MeetingRoomName;
      const d = await s.api('DELETE', '/api/MeetingRooms', { ids: [id] });
      console.log('del', name, d.status);
    }
  } finally {
    await b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
