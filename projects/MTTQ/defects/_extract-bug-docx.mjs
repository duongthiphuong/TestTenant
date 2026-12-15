import fs from 'fs';

const xml = fs.readFileSync(
  process.env.TEMP + '/bug-docx-extract/word/document.xml',
  'utf8'
);

// Split by paragraphs
const paras = [...xml.matchAll(/<w:p[\s>][\s\S]*?<\/w:p>/g)].map((m) => {
  const texts = [...m[0].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((t) =>
    t[1]
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
  );
  return texts.join('');
});

console.log(paras.filter((p) => p.trim()).join('\n'));

// Also list drawing/image refs in order of appearance
const draws = [...xml.matchAll(/r:embed="(rId\d+)"/g)].map((m) => m[1]);
console.log('\n--- IMAGE ORDER ---');
console.log(draws.join(', '));
