const files = [
  'AppShell-CsGFUimc.js',
  'SettingsPage-CMFAylOQ.js',
  'PublicHomePage-CAZGVc4q.js',
  'DashboardHome-C1AvKVXU.js',
  'GuideHubPage-C5QQti8b.js',
  'TaskBoardPage-SVcCOvVd.js',
];
for (const file of files) {
  const js = await (await fetch('https://mymeeting.vn/assets/' + file)).text();
  console.log('\n########', file, js.length);
  const vi = [...js.matchAll(/"([^"\\]{0,80}[À-ỹ][^"\\]{0,80})"/g)].map((m) => m[1]);
  const uniq = [...new Set(vi)].slice(0, 80);
  console.log(uniq.join(' | '));
  const paths = [...js.matchAll(/["'](\/[a-z][^"']{0,60})["']/g)].map((m) => m[1]);
  console.log('PATHS', [...new Set(paths)].join(' | '));
}
