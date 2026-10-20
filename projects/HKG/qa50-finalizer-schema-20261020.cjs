'use strict';
const fs=require('fs'),path=require('path'),f=path.join(__dirname,'finalize-qa50-resume-20261020.cjs');let s=fs.readFileSync(f,'utf8');
s=s.replace("const files=[];","if(!fs.existsSync(path.join(OLD,'TC-UPDATED.json')))throw Error('Năm thay đổi testcase chưa hoàn tất');\nconst files=[];");
s=s.replace("const status={PASS:'Passed'", "x.expected=row.getCell(8).text; x.title=row.getCell(3).text; x.blockedReason=x.status==='BLOCKED'?x.actual:undefined; const snap=read(path.join(O,'SOURCE-SNAPSHOT.json')); x.run={tier:2,checklistVersion:x.fingerprint?.started?.startsWith('2026-10-20')||x.fingerprint?.start?.startsWith('2026-10-20')?('sha256:'+snap.files.find(f=>f.file==='testcases/testcase_HKG.xlsx').sha256):'Không có hash trong nguồn lịch sử; không dùng nghiệm thu',source:x.source}; const status={PASS:'Passed'");
s=s.replace("put('WORKBOOK-SYNC.json',{updated,reportHistoryAppended:!!log});",`put('WORKBOOK-SYNC.json',{updated,reportHistoryAppended:!!log});
const aggregate=read(path.join(O,'RERUN-RESULT.json'));aggregate.results=results;put('RERUN-RESULT.json',aggregate);
for(const x of results.filter(x=>['FAIL','BLOCKED'].includes(x.status))){fs.mkdirSync(path.join(O,x.status),{recursive:true});fs.writeFileSync(path.join(O,x.status,x.id+'.json'),JSON.stringify({...x,target:gate.url,account:'alias theo fingerprint nguồn',envDegraded:false},null,2),'utf8');}
let triage=fs.readFileSync(path.join(O,'TRIAGE.md'),'utf8');for(const x of fails)triage=triage.replace('## #'+(fails.indexOf(x)+1)+' · '+x.id+'\\n','## #'+(fails.indexOf(x)+1)+' · '+x.id+'\\n- Expected nguyên văn: '+x.expected+'\\n');put('TRIAGE.md',triage);
`);
fs.writeFileSync(f,s,'utf8');
