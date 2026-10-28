import fs from 'fs';

const rels = fs.readFileSync(
  'C:/Users/qctec/Downloads/QC/projects/MyMeeting/docs/_docx_extract/unzipped/word/_rels/document.xml.rels',
  'utf8',
);
const ids = [...rels.matchAll(/Id="rId(\d+)"/g)].map((m) => +m[1]);
console.log('max rId', Math.max(...ids), 'count', ids.length);
const ct = fs.readFileSync(
  'C:/Users/qctec/Downloads/QC/projects/MyMeeting/docs/_docx_extract/unzipped/[Content_Types].xml',
  'utf8',
);
console.log(ct);
const media = fs.readdirSync(
  'C:/Users/qctec/Downloads/QC/projects/MyMeeting/docs/_docx_extract/unzipped/word/media',
);
const nums = media
  .map((n) => Number((n.match(/image(\d+)/) || [])[1]))
  .filter((n) => !Number.isNaN(n));
console.log('media count', media.length, 'max imageN', Math.max(...nums));
