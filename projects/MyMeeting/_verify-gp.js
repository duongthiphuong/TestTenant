const fs = require('fs');
const path = require('path');
const base = path.join(__dirname, '_verify_gp', 'word');
if (!fs.existsSync(path.join(base, 'document.xml'))) {
  console.error('missing _verify_gp');
  process.exit(1);
}
const xml = fs.readFileSync(path.join(base, 'document.xml'), 'utf8');
console.log('chen left', (xml.match(/Chèn ảnh chụp màn hình/g) || []).length);
console.log('QA-UI drawings', (xml.match(/QA-UI-/g) || []).length);
console.log(
  'qa media files',
  fs.readdirSync(path.join(base, 'media')).filter((f) => f.startsWith('qa_ui_')).length
);
console.log('yellow highlight', (xml.match(/w:val="yellow"/g) || []).length);
