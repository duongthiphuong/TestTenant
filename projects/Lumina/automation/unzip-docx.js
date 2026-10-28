'use strict';
const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

const pDocx = path.join(__dirname, '..', 'results', 'probe-po-answers', 'downloaded_sample.docx');
const pZip = path.join(__dirname, '..', 'results', 'probe-po-answers', 'downloaded_sample.zip');
fs.copyFileSync(pDocx, pZip);

const dest = path.join(__dirname, '..', 'results', 'probe-po-answers', 'docx_out');
if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
execSync(`powershell -Command "Expand-Archive -Path '${pZip}' -DestinationPath '${dest}' -Force"`);

const xml = fs.readFileSync(path.join(dest, 'word', 'document.xml'), 'utf8');
const texts = [];
const re = /<w:t[^>]*>([^<]+)<\/w:t>/g;
let m;
while ((m = re.exec(xml)) !== null) texts.push(m[1]);
const fullText = texts.join(' ');
console.log('Doc Text:\n', fullText);

fs.writeFileSync(path.join(__dirname, '..', 'results', 'probe-po-answers', 'sample_template_text.txt'), fullText, 'utf8');
