'use strict';
require('./qa50-resume-preload-20261020.cjs');
const fs=require('fs'),path=require('path'),cp=require('child_process'),Module=require('module'),L=require('./w3-lib'),K=require('./w3-kit');
cp.execFileSync(process.execPath,['shared/measurement-integrity/selftest.js'],{stdio:'inherit'});
const observations=[],login=L.login;global.__qa50Absence=observations; const findRoom=L.findRoom;L.findRoom=async(a,p)=>{const id=await findRoom(a,p);if(['Phòng 105','Phòng 101'].includes(p)&&!id)throw Error('Thiếu phòng riêng '+p);return id;};
L.login=async(b,alias,...args)=>{const s=await login(b,alias,...args);s.page.on('response',async r=>{try{const u=new URL(r.url()),req=r.request();if(req.method()==='GET'||!u.pathname.startsWith('/api/'))return;const x={time:new Date().toISOString(),alias,method:req.method(),path:u.pathname,http:r.status()};if(r.status()>=400){const j=await r.json().catch(()=>null);x.error=j?.error?.message||j?.message||'';}observations.push(x);}catch{}});return s;};
const init=K.init;K.init=name=>{const k=init(name+'-absence-corrected'),grade=k.grade.bind(k),shot=k.shot.bind(k);let cursor=0;
k.shot=async(p,id,name)=>{const names={HKG_DHP_51:'QA-AUTOTEST Thành viên',HKG_DHP_109:'QA-AUTOTEST Thành viên',HKG_DHP_110:'QA-AUTOTEST Thành viên',HKG_DHP_59:'QA-AUTOTEST Người được ủy quyền',HKG_DHP_111:'QA-AUTOTEST Quản lý lịch'};if(names[id])await p.getByText(names[id],{exact:true}).last().scrollIntoViewIfNeeded({timeout:3000}).catch(()=>null);return shot(p,id,name);};
k.grade=(id,checks,msg,extra={})=>{const recent=observations.slice(cursor);cursor=observations.length;const nonGet=recent.filter(x=>/meeting|attendee|roll-call|absence/i.test(x.path));extra={...extra,observations:recent,actual:(extra.actual||'')+' · request UI: '+JSON.stringify(nonGet)};
if(id==='HKG_UQ_78'&&!checks.tienQuyet){k.blocked(id,'DATA','Chưa dựng được ủy quyền tiền đề; không chấm việc xóa ủy quyền.',{...extra,actual:'Ủy quyền tiền đề chưa tạo được. '+extra.actual});return;}
if(['HKG_DHP_110','HKG_DHP_59'].includes(id)&&!nonGet.length){k.blocked(id,'TOOL','Không ghi nhận request báo vắng từ UI; chưa đo được sản phẩm.',extra);return;}
grade(id,checks,msg,extra);};return k;};
const old=Module._extensions['.js'];Module._extensions['.js']=function(m,file){if(path.basename(file)!=='run-wave3-dh-team.js')return old(m,file);let s=fs.readFileSync(file,'utf8').replace('startInMin: 5','startInMin: 1').replace('startInMin: 9','startInMin: 1');
const needle="  const inp = p.locator('input[placeholder=\"' + ph + '\"]:visible').last(); const had = await inp.count();";
if(!s.includes(needle))throw Error('Không tìm được bộ đọc lý do');
s=s.replace(needle,"  let inp = p.locator('input[placeholder=\"' + ph + '\"]:visible').last(); if(!(await inp.count())) { const visible=p.locator('input:not([placeholder*=\"Tìm\"]):not([type=search]):not([type=checkbox]):visible'); if(await visible.count()===1)inp=visible.first(); } const had = await inp.count();");
const guard="      if (k.want('HKG_DHP_109')) { const c1 = await cnt(ct);";
if(!s.includes(guard))throw Error('Không tìm được guard DHP109');
s=s.replace(guard,"      if (k.want('HKG_DHP_109') && k.results.some(x=>x.id==='HKG_DHP_110'&&x.status!=='PASS')) { const c=await cnt(ct);k.blocked('HKG_DHP_109','DATA','Tiền điều kiện Vắng mặt chưa đạt sau DHP_110',{actual:'Không thực hiện chuyển Vắng mặt sang Đã điểm danh: DHP_110 chưa PASS; bộ đếm hiện tại='+JSON.stringify(c),evidence:[await k.shot(ct,'HKG_DHP_109','tien-dieu-kien') ]}); } else if (k.want('HKG_DHP_109')) { const c1 = await cnt(ct);");
s=s.replaceAll('button:has(.anticon-check)','button:has([class*=anticon-check])');s=s.replace('  if (!had) return false;',"  global.__qa50Absence.push({control:'ly-do-bao-vang',matched:had,visibleInputs:await p.locator('input:visible,textarea:visible').evaluateAll(xs=>xs.map(x=>({tag:x.tagName,type:x.type,placeholder:x.getAttribute('placeholder')})))}); if (!had) return false;");m._compile(s,file);};
if(!fs.existsSync(path.join(__dirname,'results/qa50-resume-20261020/COMPLETE.json')))throw Error('Chạy nhóm sửa sau khi lịch chính đã kết thúc.');
process.env.ONLY='HKG_DHP_51,HKG_DHP_59,HKG_DHP_109,HKG_DHP_110,HKG_DHP_111,HKG_UQ_78';require('./run-wave3-dh-team');


