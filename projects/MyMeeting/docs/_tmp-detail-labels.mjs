const files = [
  'TaskDetail-CWZ3wje_.js',
  'SessionDetail-q_AieOhe.js',
  'MeetingMetadataPage-D1DPlGLo.js',
  'MeetingContentReview-D030MiGx.js',
  'SessionManager-DIxFc33B.js',
];
for (const file of files) {
  const js = await (await fetch('https://mymeeting.vn/assets/' + file)).text();
  const vi = [...new Set([...js.matchAll(/"([^"\\]{2,70}[À-ỹ][^"\\]{0,40})"/g)].map((m) => m[1]))];
  console.log('\n##', file, 'vi', vi.length);
  console.log(vi.filter((s) => s.length < 70).slice(0, 40).join(' | '));
}
const settings = await (await fetch('https://mymeeting.vn/assets/SettingsPage-CMFAylOQ.js')).text();
for (const needle of ['diarization', 'knowledge', 'tri thức', 'nhật ký', 'Người dùng', 'vai trò', 'overlap', 'KB']) {
  console.log('settings has', needle, settings.toLowerCase().includes(needle.toLowerCase()));
}
