const fs=require('fs'),p=require('path'),assert=require('assert'),crypto=require('crypto'),E=require('exceljs'),cp=require('child_process');
(async()=>{const R='projects/HKG',D=R+'/results/catalog-disposition-20261023',B=R+'/testcases/testcase_HKG.xlsx',q=JSON.parse(fs.readFileSync(D+'/DISPOSITION.json')),maps=JSON.parse(fs.readFileSync(D+'/ID-MAPPING.json')),w=new E.Workbook();await w.xlsx.readFile(B);
const rows=new Map(),defs=[];for(const s of w.worksheets)if(s.getCell('A1').text==='ID')s.eachRow(r=>{if(/^HKG_/.test(r.getCell(1).text)){rows.set(r.getCell(1).text,r);defs.push([s.name,...Array.from({length:11},(_,i)=>r.getCell(i+1).value)]);}});
fs.copyFileSync(B,D+'/WORKBOOK-BEFORE-REASON-NOTES.xlsx');
const reasons=[];
for(const x of q.items){const r=rows.get(x.id);assert(r,x.id);const marker='\n[Lý do tồn đọng 23/10/2026]';let note=r.getCell(12).text.split(marker)[0];const ref=x.unlocatedReferences.length?'\nMã cần đối chiếu thêm: '+x.unlocatedReferences.join(', ')+'. Chưa kết luận còn mở hay đã đóng.':'';
r.getCell(12).value=note+marker+'\nLý do: '+x.reason+'\nHướng xử lý: '+x.action+'\nĐiều kiện đóng: '+x.closeCondition+'\nNguồn: '+x.source+ref;
reasons.push({id:x.id,reason:x.reason,action:x.action,closeCondition:x.closeCondition,source:x.source});}
for(const m of maps)for(const id of m.ids){const r=rows.get(id);assert(r);const reason=m.ids.length>1||m.old==='HKG_DSP_ADV_CLEAR'?'Case phát sinh trùng phạm vi case chuẩn; gộp để tránh đếm và chạy lặp.':'Case phát sinh dùng ID dạng chữ nên bộ đồng bộ không nhận vào catalog ID số; đã cấp ID chuẩn, giữ ánh xạ và bug cũ.';
const mark='\n[Lý do chuẩn hóa catalog 23/10/2026]';r.getCell(12).value=r.getCell(12).text.split(mark)[0]+mark+'\nLý do: '+reason+'\nTruy vết: '+m.old+' → '+m.ids.join(', ')+'; ADO #'+m.bug+'; '+m.source+'.\nGiới hạn: chỉnh danh mục không phải lượt đo mới; không đổi verdict từ việc đổi ID hoặc gộp dòng.';reasons.push({id,oldId:m.old,reason,bug:m.bug});}
const tmp=B+'.reason-notes.tmp.xlsx';await w.xlsx.writeFile(tmp);const v=new E.Workbook();await v.xlsx.readFile(tmp);const after=[];for(const s of v.worksheets)if(s.getCell('A1').text==='ID')s.eachRow(r=>{if(/^HKG_/.test(r.getCell(1).text))after.push([s.name,...Array.from({length:11},(_,i)=>r.getCell(i+1).value)]);});assert.deepStrictEqual(after,defs,'A–K bị đổi');
try{fs.renameSync(tmp,B);}catch(e){if(e.code!=='EPERM')throw e;cp.execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',p.join(R,'sync-open-workbook.ps1'),'-StagedPath',tmp,'-WorkbookPath',B],{windowsHide:true});}
fs.writeFileSync(D+'/REASON-NOTES.json',JSON.stringify({date:new Date().toISOString(),productTestRun:false,notes:reasons,existingColumnsAtoKPreserved:true},null,2),'utf8');
console.log(JSON.stringify({backlogNotes:q.items.length,catalogNotes:reasons.length-q.items.length,AtoKPreserved:true}));
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
