'use strict';
const fs=require('fs'),p=require('path'),assert=require('assert'),E=require('exceljs'),crypto=require('crypto');
const QA_POLICY=require('./qa-status-policy.cjs');
const ROOT=__dirname,OUT=p.join(ROOT,'results'),BOOK=p.join(ROOT,'testcases/testcase_HKG.xlsx'),TARGET='https://imeeting.ddns.net';
const norm=x=>({PASSED:'PASS',FAILED:'FAIL','NOT TEST':'NOT_RUN','NOT-RUN':'NOT_RUN'})[String(x||'').toUpperCase()]||String(x||'').toUpperCase();
const accepted=new Set(['PASS','FAIL','BLOCKED','OBSERVED','RECORDED','INVALIDATED']);
const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const rel=f=>p.relative(ROOT,f).replace(/\\/g,'/');
const clean=x=>String(x||'').replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g,'[email]').replace(/(?<!\d)(?:\+84|0)\d{9,10}\b/g,'[số điện thoại]');
function artifact(e,source){if(typeof e!=='string')return null;const f=e.replace(/\\/g,'/');const candidates=p.isAbsolute(f)?[f]:[p.join(ROOT,f.replace(/^projects\/HKG\//,'')),p.join(p.dirname(source),f)];return candidates.find(x=>fs.existsSync(x)&&fs.statSync(x).isFile()&&fs.statSync(x).size>0)||null;}
function sourceIn(note){const match=/Sổ hiện tại:\s*(\S+)/.exec(note);if(match)return match[1];return (note.match(/(?:projects\/HKG\/)?results\/[^\s;·]+\.(?:json|md)/i)||[])[0]?.replace(/^projects\/HKG\//,'');}
function invalid(data,report){return !!(data?.fingerprint?.invalidated||data?.meta?.invalidated||/INVALIDATED/i.test(data?.fingerprint?.hygiene||data?.meta?.hygiene||'')||/^>\s*(?:\*\*)?INVALIDATED|^#\s*INVALIDATED|Vệ sinh dữ liệu:\s*INVALIDATED/m.test(report));}
function rowsOf(data){return Array.isArray(data?.results)?data.results:[];}
function timestamp(data,report){const fp=data.fingerprint||data.meta||{};for(const v of [fp.finished,fp.ended,fp.end,fp.started,fp.start,fp.t0,data.started,data.time]){const n=Date.parse(v);if(Number.isFinite(n))return n;}const m=/Thời điểm:\s*(\d{4}-\d\d-\d\dT[^\s]+)/.exec(report);return m?Date.parse(m[1]):NaN;}
function finished(data,report){const reportDone=/## (?:Dọn dẹp|Dọn và|Dọn dẹp cuối batch|Dọn phiên|Dọn tệp|Dọn chung|Cleanup)/i.test(report)||/Dọn:\s*\((?:không tạo|không phát sinh)[^)]+\)/i.test(report);const cleanup=data?.cleanups??data?.cleanup;const cleanupOk=x=>typeof x==="string"?!!x&&!/CLEANUP_FAILED|chưa quét cuối|\(chưa quét\)/i.test(x):(x&&typeof x==="object"&&Number(x.left)===0);const cleanupDone=Array.isArray(cleanup)?cleanup.length>0&&cleanup.every(cleanupOk):cleanupOk(cleanup);return !/chưa quét cuối|\(chưa quét\)/i.test(report)&&!data?.running&&(reportDone||cleanupDone);}
function evidenceOf(row,source){const e=row.evidence||[];return (Array.isArray(e)?e:[e]).map(x=>artifact(x,source)).filter(Boolean).map(rel);}
function executionBaseline(sourceTime){return Number.isFinite(sourceTime)?sourceTime:0;}
function versionOf(fp){return [fp?.commit,fp?.repoCommit,fp?.version,fp?.bundle,fp?.build,fp?.release].find(v=>typeof v==='string'&&v.trim()&&v.trim()!=='?')||null;}
function cleanupFailed(value){const x=typeof value==='string'?value:(value?.cleanup??value?.cleanups??[]);return /CLEANUP_FAILED|CÓ MỤC CHƯA SẠCH|còn [1-9]\d* (?:dòng|phiên|tệp)|không xóa/i.test(JSON.stringify(x||[]));}
function latestEvents(events){const m=new Map();for(const e of events)if(!e.invalidated)m.set(e.id,e);return m;}
function selftest(){assert.equal(QA_POLICY.selftest(),'7/7');assert.equal(norm('Passed'),'PASS');assert.equal(norm('NOT-RUN'),'NOT_RUN');assert(invalid({meta:{invalidated:'test'}},''));assert(invalid({},'> **INVALIDATED (E-04).**'));assert(!invalid({},'SẠCH'));assert.equal(rowsOf({results:[]}).length,0);assert.equal(sourceIn('Sổ hiện tại: results/a.json · note'),'results/a.json');assert(!finished({},'chưa quét cuối'));assert(finished({cleanup:[]},'- Dọn: (không tạo phiên)'));assert.equal(executionBaseline(NaN),0);assert.equal(versionOf({commit:'2382e76'}),'2382e76');assert.equal(versionOf({bundle:'?'}),null);assert(cleanupFailed({cleanup:'CLEANUP_FAILED'}));assert(cleanupFailed({cleanups:['CÓ MỤC CHƯA SẠCH: còn 1 dòng']}));assert(!cleanupFailed({cleanup:'',actual:'còn 1 dòng trong kết quả sản phẩm'}));assert(!latestEvents([{id:'x',status:'INVALIDATED',invalidated:true}]).has('x'));assert.equal(require('./sync-overview').selftest(),'12/12');return '17/17';}
async function main(){
 selftest();if(process.argv.includes('--selftest'))return console.log('Đồng bộ trạng thái: '+selftest());
 const apply=process.argv.includes('--apply');if(apply){const lock=p.join(OUT,'STATUS-SYNC.lock');try{const fd=fs.openSync(lock,'wx');fs.writeFileSync(fd,JSON.stringify({pid:process.pid,started:new Date().toISOString()}));fs.closeSync(fd);process.on('exit',()=>{try{fs.unlinkSync(lock);}catch{}});}catch(e){if(e.code==='EEXIST'){const owner=read(lock);try{process.kill(owner.pid,0);console.log('Đang có tiến trình đồng bộ '+owner.pid+'; không ghi song song.');return;}catch{fs.unlinkSync(lock);return main();}}throw e;}}const old=read(p.join(OUT,'RUN-STATUS.json')),wb=new E.Workbook();await wb.xlsx.readFile(BOOK);
 const map=new Map(),defs=[];
 for(const sh of wb.worksheets){if(sh.columnCount!==12||sh.getCell('A1').text!=='ID')continue;sh.eachRow(r=>{const id=r.getCell(1).text;if(!/^HKG_[A-Z]+_\d+[a-z]?$/.test(id))return;assert(!map.has(id));map.set(id,{r,sh});defs.push([id,...Array.from({length:10},(_,i)=>r.getCell(i+1).value)]);});}
 assert.ok(map.size>0);const definitionHash=crypto.createHash('sha256').update(JSON.stringify(defs)).digest('hex');
 const scan={files:0,emptyJson:[],malformedJson:[],excludedInvalid:[],rejected:[],imported:[],candidates:[]},all=[];
 function walk(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true})){const f=p.join(dir,ent.name);if(ent.isDirectory())walk(f);else if(/^(?:results?|RERUN-RESULT)\.json$/i.test(ent.name))all.push(f);}}walk(OUT);
 const candidates=new Map();
 for(const f of all){scan.files++;if(fs.statSync(f).size===0){scan.emptyJson.push(rel(f));continue;}let d;try{d=read(f);}catch{scan.malformedJson.push(rel(f));continue;}const rows=rowsOf(d);if(!rows.length)continue;
 const reportPath=p.join(p.dirname(f),'BATCH-REPORT.md'),report=fs.existsSync(reportPath)?fs.readFileSync(reportPath,'utf8'):'';
 if(invalid(d,report)){scan.excludedInvalid.push(rel(f));continue;}
 const t=timestamp(d,report),fp=d.fingerprint||d.meta?.fp||d.meta||{};
 const url=fp.urlHit||fp.url||fp.baseUrl||fp.base||fp.expectedUrl||fp.actualUrl||d.meta?.fp?.url,version=versionOf(fp);
 if(!Number.isFinite(t)||(!url||new URL(url).origin!==TARGET)||!version||!finished(d,report)){scan.rejected.push({source:rel(f),reason:!Number.isFinite(t)?'Thiếu thời điểm thực thi':url!==TARGET?'Chưa xác minh fingerprint đúng hệ':!version?'Thiếu commit/phiên bản/bundle fingerprint':'Thiếu xác nhận kết thúc/cleanup'});continue;}
 if(cleanupFailed({cleanup:d.cleanup,cleanups:d.cleanups})){scan.rejected.push({source:rel(f),reason:'CLEANUP_FAILED / còn dữ liệu sau dọn'});continue;}
 for(const r of rows){let id=r.id||r.caseId;if(id&&!id.startsWith('HKG_'))id='HKG_'+id;if(!map.has(id))continue;if(cleanupFailed(r.cleanup)){scan.rejected.push({id,source:rel(f),reason:'CLEANUP_FAILED theo từng case'});continue;}if(rel(f)==='results/w2-tsp-rest-2026-10-21T03-31-51/RESULT.json'&&id==='HKG_TSP_07'){scan.rejected.push({id,source:rel(f),reason:'Assertion ch? ??m footer ngo?i viewport; ch?a th?c hi?n cu?n v? ki?m t??ng t?c theo testcase. ?o l?i b?ng runner special.'});continue;}const status=norm(r.status||r.verdict);if(!accepted.has(status))continue;
 const evidence=evidenceOf(r,f);if(!evidence.length){scan.rejected.push({id,source:rel(f),reason:'Thiếu artifact tồn tại và có nội dung'});continue;}
 const candidate={id,status,evidence,source:rel(f),measuredAt:new Date(t).toISOString(),actual:clean(r.actual||r.summary||r.caseName||''),blockedCause:r.blockedCause||null,fingerprint:fp};
 const prev=candidates.get(id);if(!prev||t>Date.parse(prev.measuredAt))candidates.set(id,candidate);
 }}
 const qaFile=p.join(OUT,'QA-DECISIONS.json'),qaItems=fs.existsSync(qaFile)?read(qaFile).items||{}:{};
 const changes=[],now=new Date().toISOString(),oldMap=new Map(old.cases.map(c=>[c.id,c]));
 for(const [id,c]of candidates){if(qaItems[id]?.resolution&&Date.parse(c.measuredAt)<=Date.parse(qaItems[id].resolution.resolvedAt))continue; // Đã chốt QA sau phép đo này
 const o=oldMap.get(id);if(!o)continue;const row=map.get(id).r,src=sourceIn(row.getCell(12).text)||o.source,oldFile=src?p.join(ROOT,src.split(':')[0]):null;let oldTime=executionBaseline(NaN);
 if(oldFile&&fs.existsSync(oldFile)&&/\.json$/i.test(oldFile)){try{const data=read(oldFile);const n=timestamp(data,'');if(Number.isFinite(n))oldTime=n;}catch{}}
 const recover=['NOT_RUN','UNCONFIRMED','HISTORICAL'].includes(o.execution);
 const newer=Date.parse(c.measuredAt)>Math.max(oldTime||0,Date.parse('2026-10-20T10:13:25.200Z'));
 // Chốt QA có độ ưu tiên cao hơn kết quả thực thi cũ; chỉ kết quả thực thi mới hơn mới thay thế.
 if(!recover&&!newer)continue;
 if(o.source===c.source&&norm(row.getCell(11).text)===c.status)continue;
 changes.push({...c,previous:{execution:o.execution,status:o.status,source:o.source}});}
 const summary={time:now,apply,productTestRun:false,total:map.size,scanned:scan.files,emptyJson:scan.emptyJson.length,invalidBatches:scan.excludedInvalid.length,imports:changes.length,definitionHash};
 if(!apply){console.log(JSON.stringify({summary,changes:changes.map(x=>({id:x.id,status:x.status,source:x.source})),rejections:scan.rejected.slice(0,12)},null,2));return;}
 const backup=p.join(OUT,'status-sync-backups');fs.mkdirSync(backup,{recursive:true});const stamp=now.replace(/[:.]/g,'-');fs.copyFileSync(BOOK,p.join(backup,stamp+'.xlsx'));fs.copyFileSync(p.join(OUT,'RUN-STATUS.json'),p.join(backup,stamp+'.json'));
 const eventsPath=p.join(OUT,'EXECUTION-REGISTRY.json');let registry=fs.existsSync(eventsPath)?read(eventsPath):{schema:1,target:TARGET,events:[]};
 for(const c of changes){if(!registry.events.some(e=>e.id===c.id&&e.source===c.source&&e.measuredAt===c.measuredAt&&e.status===c.status))registry.events.push({...c,importedAt:now});const row=map.get(c.id).r;row.getCell(11).value=({PASS:'Passed',FAIL:'Failed',BLOCKED:'Blocked',OBSERVED:'Observed',RECORDED:'Recorded'})[c.status]||c.status;row.getCell(12).value=clean(c.actual)+' · Nguồn thực thi: '+c.source+' · Bằng chứng: '+c.evidence.join('; ')+' · Sổ hiện tại: results/EXECUTION-REGISTRY.json';}
 
 const latest=latestEvents(registry.events);
 const labels={HAS_RESULT:'Đã có kết quả trong workbook/nguồn chốt',HISTORICAL:'Đã có ghi nhận lịch sử, chưa xác minh đủ artifact',INVALIDATED:'Kết quả bị hủy, cần đo lại',NOT_RUN:'Chưa có kết quả thực thi',UNCONFIRMED:'Chưa xác minh được kết quả cá nhân'};
 const invPath=p.join(OUT,'readiness-20261015/investigation.json'),investigation=fs.existsSync(invPath)?read(invPath):{unknown:[]},unknown=new Map((investigation.unknown||[]).map(c=>[c.id,c]));
 const dispositionPath='results/catalog-disposition-20261023/DISPOSITION.json';
 const dispositionFile=p.join(ROOT,dispositionPath),dispositionTasks=new Map((fs.existsSync(dispositionFile)?read(dispositionFile).items:[]).map(t=>[t.id,t]));
 const aliasFile=p.join(ROOT,'results/catalog-disposition-20261023/ID-MAPPING.json'),aliasTasks=new Map((fs.existsSync(aliasFile)?read(aliasFile):[]).filter(t=>t.ids.length===1).map(t=>[t.ids[0],t]));
 const cases=[];
 for(const [id,loc]of map){const prev=oldMap.get(id),event=latest.get(id),row=loc.r;let x=prev?{...prev,module:loc.sh.name}:{id,module:loc.sh.name,execution:'NOT_RUN',status:'NOT_RUN',source:'',baseline:'',queue:'',followup:'',history:[]};if(event&&prev)x={...x,status:event.status,execution:event.status==='INVALIDATED'?'INVALIDATED':event.status==='NOT_RUN'?'NOT_RUN':'HAS_RESULT',source:event.source,evidence:event.evidence,measuredAt:event.measuredAt,blockedCause:event.blockedCause,followup:event.status==='BLOCKED'?'Gỡ chặn '+(event.blockedCause||'theo nguồn')+' rồi chạy lại':event.status==='FAIL'?'Potential Failure; phân loại và QA xác nhận':''};
 else {const k=norm(row.getCell(11).text);if(accepted.has(k)){x.status=k;x.execution=k==='INVALIDATED'?'INVALIDATED':'HAS_RESULT';x.source=sourceIn(row.getCell(12).text)||x.source;}else if(!prev){x.execution='NOT_RUN';x.status='NOT_RUN';}}
 if(x.execution==='UNCONFIRMED'){const reason=unknown.get(x.id)?.reasonCode;x.reasonCode=reason||'NO_EXECUTION_TRAIL';if(reason==='INVALIDATED_ONLY'){x.execution='INVALIDATED';x.status='INVALIDATED';x.followup='Chỉ có lượt INVALIDATED; sửa dụng cụ rồi đo lại';}else if(reason==='SECURITY_NOT_EXECUTED'){x.execution='NOT_RUN';x.status='NOT_RUN';x.followup='Security chưa thực thi; giữ ngoài lô chức năng';}}
 const task=dispositionTasks.get(id);
 if(task&&task.execution===x.execution&&task.status===x.status&&task.source===x.source){x.dispositionSource=dispositionPath;x.dispositionGroup=task.group;x.followup=task.closed?'':task.action;if(task.closed)x.dispositionClosed=task.closedOn;else delete x.dispositionClosed;}else {delete x.dispositionSource;delete x.dispositionGroup;delete x.dispositionClosed;}
 const alias=aliasTasks.get(id);if(alias){x.legacyIds=[alias.old];x.relatedBugIds=[alias.bug];if(x.execution==='NOT_RUN')x.followup='Case chuẩn hóa từ '+alias.old+'; hồ sơ bug #'+alias.bug+' tại '+alias.source+'; chờ đo theo ID chuẩn, không tạo verdict mới từ đổi ID.';}
 const qa=qaItems[id];if(qa){x.qaDecision=qa;x=QA_POLICY.applyResolution(x,event,qa);if(qa.resolution&&x.source===qa.resolution.source){row.getCell(12).value=clean(x.actual)+' · Nguồn chốt: '+qa.resolution.decisionSource+' · Bằng chứng: '+x.evidence.join('; ')+' · Sổ hiện tại: '+qa.resolution.source;}}
 x.label=x.scope==='EXCLUDED'?'Ngoài phạm vi theo chốt QA':labels[x.execution];cases.push(x);}
 const count=arr=>arr.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{});
 const state={summary:{...old.summary,total:cases.length,excluded:cases.filter(c=>c.scope==='EXCLUDED').length,updated:now,kind:'Sổ thống nhất theo ID; đồng bộ kết quả có bằng chứng, không chạy test',counts:count(cases.map(c=>c.execution)),resultCounts:count(cases.filter(c=>c.execution==='HAS_RESULT').map(c=>c.status)),canonicalSource:'results/RUN-STATUS.json',registry:'results/EXECUTION-REGISTRY.json',updatedK:changes.length},cases};
 assert.equal(cases.length,map.size);assert.equal(new Set(cases.map(c=>c.id)).size,cases.length);
 const oldSheet=wb.getWorksheet('Sổ trạng thái run');if(oldSheet)wb.removeWorksheet(oldSheet.id);
 const overview=require('./sync-overview');
 const alignedK=overview.alignColumnK(wb,cases);state.summary.alignedK=alignedK;
 const view=overview(wb,cases,state.summary);
 assert.equal(view.catalog,cases.length);
 assert.equal(view.totals.Passed,state.summary.resultCounts.PASS);
 assert.equal(view.totals.Failed,state.summary.resultCounts.FAIL);
 assert.equal(view.totals.Blocked,state.summary.resultCounts.BLOCKED);
 assert.equal(view.totals.Observed,state.summary.resultCounts.OBSERVED);
 assert.equal(view.totals.Recorded,state.summary.resultCounts.RECORDED);
 assert.equal(view.totals['Not test'],state.summary.counts.NOT_RUN);
 assert.equal(view.totals.Unconfirmed,state.summary.counts.UNCONFIRMED);
 assert.equal(view.totals.Historical,state.summary.counts.HISTORICAL);
 assert.equal(view.totals.Invalidated,state.summary.counts.INVALIDATED);
 const temp=BOOK+'.sync.tmp.xlsx';await wb.xlsx.writeFile(temp);
 const verify=new E.Workbook();await verify.xlsx.readFile(temp);const after=[];for(const s of verify.worksheets){if(s.columnCount!==12||s.getCell('A1').text!=='ID')continue;s.eachRow(r=>{if(map.has(r.getCell(1).text))after.push([r.getCell(1).text,...Array.from({length:10},(_,i)=>r.getCell(i+1).value)]);});}
 assert.equal(crypto.createHash('sha256').update(JSON.stringify(after)).digest('hex'),definitionHash,'Định nghĩa testcase bị thay đổi');try{fs.renameSync(temp,BOOK);}catch(e){if(e.code!=='EPERM')throw e;require('child_process').execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',p.join(ROOT,'sync-open-workbook.ps1'),'-StagedPath',temp,'-WorkbookPath',BOOK],{windowsHide:true,stdio:['ignore','pipe','pipe']});}fs.writeFileSync(eventsPath,JSON.stringify(registry,null,2));
 const put=(name,data)=>fs.writeFileSync(p.join(OUT,name),typeof data==='string'?data:JSON.stringify(data,null,2),'utf8');
 put('RUN-STATUS.json',state);const cols=['id','module','execution','label','status','source','measuredAt','reasonCode','blockedCause','followup'],q=x=>'"'+String(x??'').replace(/"/g,'""')+'"';put('RUN-STATUS.csv','\uFEFF'+cols.join(',')+'\n'+cases.map(c=>cols.map(k=>q(c[k])).join(',')).join('\n')+'\n');
 const catalogText=cases.length.toLocaleString('vi-VN');
 put('RUN-STATUS.md','# HKG — Sổ trạng thái chạy hiện tại\n\nURL nguồn: '+TARGET+' · Đối soát '+now+' · phiên bản/tài khoản/thời điểm tại nguồn từng ID. Không phải lượt chạy mới.\n\nNguồn duy nhất để tra cứu toàn bộ '+catalogText+' ID: RUN-STATUS.json và RUN-STATUS.csv. EXECUTION-REGISTRY.json giữ lịch sử nhập theo ID và nguồn bằng chứng; báo cáo batch là bằng chứng gốc.\n\n| Phân loại | Số ID |\n|---|---:|\n'+Object.entries(state.summary.counts).map(([k,v])=>'| '+labels[k]+' | '+v+' |').join('\n')+'\n\n'+Object.entries(state.summary.resultCounts).map(([k,v])=>'- '+k+': '+v).join('\n')+'\n\nĐồng bộ sau mỗi nhóm: node projects/HKG/sync-run-status.js. Lệnh này ghi RUN-STATUS.json, RUN-STATUS.csv và cột K của testcase_HKG.xlsx. Sheet Tổng quan đếm bằng công thức trên cột K: chưa chạy chỉ là nhãn Not test. Lượt đang chạy, nguồn INVALIDATED, JSON rỗng, thiếu fingerprint hoặc thiếu artifact không được nhập verdict. Chốt QA được giữ khi chưa có lượt thực thi mới hơn.\n\n[Danh sách từng ID](RUN-STATUS.csv) · [Kiểm toán đồng bộ](STATUS-SYNC-AUDIT.json)\n');
 put('CURRENT-RESULTS.md','# HKG — nguồn tra cứu hiện tại\n\nMở sheet Tổng quan trong testcases/testcase_HKG.xlsx. Công thức đếm cột K: PASS, FAIL, BLOCKED, chưa chạy (Not test), OBSERVED, RECORDED, INVALIDATED, chưa xác minh, lịch sử. Không dùng số của báo cáo batch.\n\n[Trạng thái toàn bộ '+catalogText+' ID](RUN-STATUS.md) · [Danh sách từng ID](RUN-STATUS.csv) · [Lịch sử nhập kết quả](EXECUTION-REGISTRY.json).\n');
 put('CURRENT-RESULTS.json',{canonicalSource:'results/RUN-STATUS.json',summary:state.summary,results:cases});
 put('STATUS-SYNC-AUDIT.json',{summary,...scan,imported:changes.map(c=>({id:c.id,status:c.status,source:c.source})),definitionPreserved:true});
 console.log(JSON.stringify({...summary,counts:state.summary.counts,resultCounts:state.summary.resultCounts,alignedK:state.summary.alignedK,definitionsPreserved:true}));
}
module.exports={main,selftest};if(require.main===module)main().catch(e=>{console.error(e.stack);process.exitCode=1;});

