import fs from 'fs';
const xml = fs.readFileSync(process.argv[2], 'utf8');
for (const n of xml.matchAll(/<node\b[^>]*>/g)) {
  const s = n[0];
  const text = (s.match(/text="([^"]*)"/) || [])[1] || '';
  const desc = (s.match(/content-desc="([^"]*)"/) || [])[1] || '';
  if (!/root|Download|Large|Search|201/i.test(text + desc)) continue;
  const b = (s.match(/bounds="\[[^\]]+\]\[[^\]]+\]"/) || [])[0];
  console.log(b, text || desc);
}
