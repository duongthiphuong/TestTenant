/* Dữ liệu trình bày được tạo theo yêu cầu, không phải hồ sơ cán bộ thực tế.
 * node projects/HKG/seed-hanoi.cjs
 * Bí mật chỉ lưu trong seed-hanoi.private.json (được loại khỏi Git).
 */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium}=require('playwright');
const ROOT=__dirname,BASE='https://hopkhonggiay.ddns.net';
const PRIVATE=path.join(ROOT,'seed-hanoi.private.json');
const manifestPath=path.join(ROOT,'seed-hanoi.manifest.json');
const roster=[
 ['Trần Quốc Khánh','Phó Chủ tịch UBND Thành phố','UBND Thành phố Hà Nội'],
 ['Lê Thị Minh Hằng','Chánh Văn phòng','Văn phòng UBND Thành phố Hà Nội'],
 ['Phạm Đức Thành','Giám đốc','Sở Nội vụ Hà Nội'],
 ['Đỗ Ngọc Lan','Trưởng phòng Kiểm soát thủ tục hành chính','Văn phòng UBND Thành phố Hà Nội'],
 ['Vũ Hoàng Nam','Giám đốc','Trung tâm Phục vụ hành chính công Thành phố Hà Nội'],
 ['Bùi Thanh Hà','Phó Giám đốc','Sở Tài chính Hà Nội'],
 ['Ngô Minh Quân','Phó Giám đốc','Sở Tư pháp Hà Nội'],
 ['Đặng Thu Hương','Phó Giám đốc','Sở Khoa học và Công nghệ Hà Nội'],
 ['Hoàng Anh Dũng','Phó Giám đốc','Sở Xây dựng Hà Nội'],
 ['Nguyễn Hải Yến','Phó Giám đốc','Sở Công Thương Hà Nội'],
 ['Dương Việt Hùng','Phó Giám đốc','Sở Nông nghiệp và Môi trường Hà Nội'],
 ['Đinh Thị Mai','Phó Giám đốc','Sở Giáo dục và Đào tạo Hà Nội'],
 ['Tạ Quang Huy','Phó Giám đốc','Sở Y tế Hà Nội'],
 ['Mai Phương Thảo','Phó Giám đốc','Sở Văn hóa và Thể thao Hà Nội'],
 ['Lương Đức Hải','Phó Chánh Văn phòng','Văn phòng UBND Thành phố Hà Nội'],
 ['Cao Thị Ngọc','Phó Trưởng phòng Kiểm soát thủ tục hành chính','Văn phòng UBND Thành phố Hà Nội'],
 ['Hà Minh Tuấn','Phó Giám đốc','Trung tâm Phục vụ hành chính công Thành phố Hà Nội'],
 ['Võ Thanh Tâm','Trưởng phòng Cải cách hành chính','Sở Nội vụ Hà Nội'],
 ['Đào Bích Ngọc','Trưởng phòng Chuyển đổi số','Sở Khoa học và Công nghệ Hà Nội'],
 ['Trịnh Hữu Phúc','Chủ tịch','UBND phường Hoàn Kiếm'],
 ['Tô Thị Thanh','Chủ tịch','UBND phường Ba Đình'],
 ['Lý Trung Kiên','Chủ tịch','UBND phường Cầu Giấy'],
 ['Hồ Ngọc Ánh','Chủ tịch','UBND phường Tây Hồ'],
 ['Chu Văn Lâm','Chủ tịch','UBND xã Đông Anh']
];
const titles=[
 'Giao ban công tác tiếp nhận và giải quyết thủ tục hành chính tháng 10',
 'Rà soát quy trình liên thông lĩnh vực đất đai',
 'Đánh giá kết quả số hóa hồ sơ quý III năm 2026',
 'Triển khai thanh toán trực tuyến trong dịch vụ công',
 'Thống nhất phương án tiếp nhận hồ sơ không phụ thuộc địa giới hành chính',
 'Rà soát tiến độ xử lý phản ánh, kiến nghị của người dân',
 'Phiên họp thường kỳ Quý III/2026 của Ban Chỉ đạo Cải cách hành chính',
 'Triển khai kế hoạch nâng cao chỉ số hài lòng của người dân',
 'Tập huấn quy trình tiếp nhận hồ sơ dịch vụ công liên thông',
 'Hội nghị phối hợp giải quyết thủ tục hành chính lĩnh vực đầu tư',
 'Rà soát phương án đơn giản hóa thủ tục hành chính năm 2027',
 'Giao ban vận hành Trung tâm Phục vụ hành chính công cuối tháng 10',
 'Thống nhất quy trình luân chuyển hồ sơ điện tử',
 'Đánh giá tiến độ triển khai nhiệm vụ cải cách hành chính tháng 10'
];
const docs=[
 ['BC_KetQuaCCHC_Quy2_2026.pdf','Báo cáo kết quả cải cách hành chính quý II/2026','1245/BC-SNV'],
 ['BC_KetQuaCCHC_Quy3_2026.pdf','Báo cáo kết quả cải cách hành chính quý III/2026','186/BC-SNV'],
 ['DuThao_KeHoachCCHC_2027.docx','Dự thảo Kế hoạch cải cách hành chính năm 2027','87/KH-UBND'],
 ['ToTrinh_KeHoachCCHC_2027.pdf','Tờ trình ban hành Kế hoạch cải cách hành chính năm 2027','1245/TTr-SNV'],
 ['DanhMuc_15TTHC_DauTu.xlsx','Danh mục 15 thủ tục hành chính lĩnh vực đầu tư đề xuất cắt giảm','42/PL-STC'],
 ['QuyChe_PhoiHop_MotCua.docx','Dự thảo Quy chế phối hợp trong thực hiện cơ chế một cửa','63/QCPH-TTPVHCC'],
 ['BC_SoHoaHoSo_Thang10_2026.pdf','Báo cáo tiến độ số hóa hồ sơ tháng 10/2026','215/BC-TTPVHCC'],
 ['TongHop_KienNghi_DonVi.xlsx','Tổng hợp kiến nghị của các sở, ngành và địa phương','38/TH-VP'],
 ['PhuongAn_NangCaoSIPAS_2027.pdf','Phương án nâng cao mức độ hài lòng của người dân năm 2027','92/PA-SNV'],
 ['DuThao_ThongBaoKetLuan.docx','Dự thảo thông báo kết luận phiên họp','328/TB-VP'],
 ['BC_DichVuCongTrucTuyen.pdf','Báo cáo thực hiện dịch vụ công trực tuyến','144/BC-SKHCN'],
 ['TienDo_NhiemVuCCHC_2026.xlsx','Theo dõi tiến độ nhiệm vụ cải cách hành chính năm 2026','56/TH-SNV']
];
const ballots=[
 'Thông qua Dự thảo Kế hoạch cải cách hành chính năm 2027',
 'Thông qua phương án rà soát, cắt giảm 15 thủ tục hành chính lĩnh vực đầu tư',
 'Thông qua Quy chế phối hợp trong thực hiện cơ chế một cửa',
 'Thống nhất phương án nâng cao mức độ hài lòng của người dân năm 2027'
];
const speeches=[
 'Đề nghị các sở, ngành tập trung hoàn thành các nhiệm vụ cải cách hành chính quý IV; xác định rõ trách nhiệm người đứng đầu và thời hạn xử lý từng nhóm công việc.',
 'Sở Nội vụ đề xuất bổ sung chỉ tiêu đánh giá chất lượng phục vụ theo kết quả thực tế; tăng cường kiểm tra việc thực hiện kỷ luật, kỷ cương hành chính tại bộ phận tiếp nhận hồ sơ.',
 'Trung tâm Phục vụ hành chính công kiến nghị thống nhất quy trình tiếp nhận, luân chuyển hồ sơ điện tử; bố trí đầu mối xử lý ngay các vướng mắc phát sinh giữa các đơn vị.',
 'Đề nghị ưu tiên rà soát 15 thủ tục hành chính lĩnh vực đầu tư, giảm thành phần hồ sơ trùng lặp và công khai đầy đủ quy trình giải quyết trên cổng dịch vụ công.',
 'Văn phòng UBND Thành phố tổng hợp ý kiến, hoàn thiện dự thảo kế hoạch và quy chế phối hợp; báo cáo Chủ tịch UBND Thành phố trước ngày 30/10/2026.'
];
const manifest=fs.existsSync(manifestPath)?JSON.parse(fs.readFileSync(manifestPath,'utf8')):{version:1,target:BASE,users:[],meetings:[],surveys:[],artifacts:[],issues:[]};
function save(){fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2));}
function value(x){return x.id||x.Id;}
function assert(ok,msg){if(!ok)throw Error(msg);}
(async()=>{
 assert(roster.length===24&&titles.length===14&&docs.length>=10,'Cấu trúc dữ liệu không hợp lệ');
 const ignore=path.join(ROOT,'..','..','.git','info','exclude');
 const exclusions=['/projects/HKG/seed-hanoi.private.json','/projects/HKG/presentation-*.local.json'];
 const previous=fs.existsSync(ignore)?fs.readFileSync(ignore,'utf8'):'';
 for(const x of exclusions)if(!previous.includes(x))fs.appendFileSync(ignore,'\n'+x+'\n');
 let secrets=fs.existsSync(PRIVATE)?JSON.parse(fs.readFileSync(PRIVATE,'utf8')):{password:crypto.randomBytes(24).toString('base64url')+'aA!7'};
 fs.writeFileSync(PRIVATE,JSON.stringify(secrets));
 const row=fs.readFileSync(path.join(ROOT,'account.md'),'utf8').split('\n').find(x=>x.includes('`admin_A`'));
 assert(row,'Thiếu tài khoản quản trị');const cells=row.split('|').map(x=>x.trim()).filter(Boolean);
 const browser=await chromium.launch({headless:true});
 try{
 let page=await browser.newPage({viewport:{width:1600,height:1000},locale:'vi-VN',timezoneId:'Asia/Bangkok'});
 let bearer;page.on('request',r=>{const h=r.headers().authorization;if(h&&r.url().startsWith(BASE+'/api/'))bearer=h;});
 await page.goto(BASE+'/auth/login');
 await page.locator('input[name="LoginInput.UserNameOrEmailAddress"]').fill(cells[1].replace(/`/g,''));
 await page.locator('input[type=password]').fill(cells[2].replace(/`/g,''));
 await page.locator('button[type=submit]').click();await page.waitForURL('**/admin');await page.waitForTimeout(2500);
 assert(bearer,'Không lấy được phiên xác thực');
 async function request(method,url,body){const r=await page.evaluate(async({method,url,body,bearer})=>{const r=await fetch(url,{method,headers:{Authorization:bearer,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,data:await r.json().catch(()=>null)};},{method,url,body,bearer});assert(r.status<300,method+' '+url+' HTTP '+r.status+' '+JSON.stringify(r.data?.error||r.data||'').slice(0,500));return r.data;}
 const get=u=>request('GET',u);const post=(u,b)=>request('POST',u,b);
 async function find(entity,field,text){const query=encodeURIComponent(field+" eq '"+text.replace(/'/g,"''")+"'");const r=await get('/odata/'+entity+'?$filter='+query);return r.value||[];}
 const roles=(await get('/api/identity/roles/all')).items.map(x=>x.name);assert(roles.includes('Cán bộ')&&roles.includes('Lãnh đạo'),'Thiếu role cần thiết');
 const organizations=(await get('/api/identity/organization-units?MaxResultCount=1000')).items;
 for(let i=0;i<24;i++){
 const [name,position,unit]=roster[i],username='hn.cchc.'+String(i+1).padStart(2,'0');
 let user;try{user=await get('/api/identity/users/by-username/'+username);}catch(e){if(!e.message.includes('HTTP 404'))throw e;}
 if(!user){let org=organizations.find(x=>x.displayName===unit);if(!org){org=await post('/api/identity/organization-units',{displayName:unit,parentId:null,extraProperties:{DisplayOrder:100+organizations.length}});organizations.push(org);}
 user=await post('/api/identity/users',{userName:username,name,surname:'',email:username+'@hanoi.example.invalid',phoneNumber:'000000'+String(i+1).padStart(4,'0'),isActive:true,shouldChangePasswordOnNextLogin:false,lockoutEnabled:true,password:secrets.password,roleNames:[i===0?'Lãnh đạo':'Cán bộ'],organizationUnitIds:[org.id],extraProperties:{Position:position,JobTitle:position},sendConfirmationEmail:false,emailConfirmed:true});}
 manifest.users[i]={id:user.id,name,position,unit,username};save();console.log('Đại biểu '+(i+1)+'/24');
 }
 let room=(await find('MeetingRooms','MeetingRoomCode','HN-PH02-T05'))[0];
 if(!room)room=await post('/odata/MeetingRooms',{meetingRoomName:'Phòng họp số 2, Tầng 5 — Trực tiếp kết hợp trực tuyến',meetingRoomCode:'HN-PH02-T05',active:1,newMeetingRoomFiles:[]});
 manifest.roomId=value(room);save();
 let type=(await find('MeetingTypes','Name','Phiên họp Ban Chỉ đạo Cải cách hành chính'))[0];
 if(!type)type=await post('/odata/MeetingTypes',{name:'Phiên họp Ban Chỉ đạo Cải cách hành chính',description:'Bộ phận Một cửa, UBND Thành phố Hà Nội',status:1,locationId:manifest.roomId,newMeetingTypeAttendees:[]});
 manifest.typeId=value(type);assert(manifest.typeId&&manifest.roomId,'Không đọc được danh mục vừa tạo');save();
 for(let i=0;i<14;i++){
 const title=titles[i],main=i===6,day=[1,5,7,9,12,15,19,21,22,23,26,28,29,30][i];
 const from=`2026-10-${String(day).padStart(2,'0')}T08:00:00`,to=`2026-10-${String(day).padStart(2,'0')}T${main?'23:30':'11:30'}:00`;
 let m=(await find('Meetings','Title',title))[0];
 const old=manifest.meetings.find(x=>x.title===title);
 assert(!m||old&&old.id===value(m),'Có phiên cùng tiêu đề ngoài sổ quản lý; dừng để tránh nhận nhầm dữ liệu');
 if(!m){const agenda=main?['Khai mạc, thông qua chương trình phiên họp','Báo cáo kết quả cải cách hành chính quý III/2026','Thảo luận kế hoạch năm 2027 và rà soát thủ tục hành chính','Biểu quyết các nội dung trình Ban Chỉ đạo','Kết luận, giao nhiệm vụ và thời hạn thực hiện']:['Báo cáo tình hình thực hiện nhiệm vụ','Thảo luận các nội dung phối hợp','Kết luận và phân công thực hiện'];
 const r=await post('/api/meeting-config/create-and-approve-publish',{MeetingInformation:{Title:title,TypeId:manifest.typeId,LocationId:manifest.roomId,From:from,To:to,Status:0,RemindTime:15,PrepareDocumentStatus:1,NotificationSetting:{EnableSendEmail:false,EnableSendSMS:false,EnableAutoComposeContent:false,EnableSendToAll:false}},NewMeetingContents:agenda.map((t,k)=>({MeetingContentInformation:{Title:t,From:from.replace('08:00',`${String(8+Math.floor(k/2)).padStart(2,'0')}:${k%2?'30':'00'}`),To:to,ProgramContent:'<p>'+t+'. Đơn vị báo cáo trình bày nội dung, đại biểu thảo luận và thống nhất nhiệm vụ triển khai.</p>',Order:k,Status:0,IsSendNotification:false},NewMeetingAttendees:[],Order:k})),NewMeetingAttendees:manifest.users.map((u,j)=>({ParticipantType:j===0?4:j===1?5:1,ParticipantId:u.id})),UpdateType:0});
 let id=r.meetingId||r.id||r.meeting?.id;if(!id)id=value((await find('Meetings','Title',title))[0]);assert(id,'Không xác định được phiên đã tạo');m={id};manifest.meetings.push({id,title,main,from,to,stage:'published'});save();}
 const entry=manifest.meetings.find(x=>x.id===value(m));
 if(entry.stage==='published'&&(i<6||main)&&!manifest.issues.some(x=>x.meetingId===entry.id&&x.operation==='start')){try{await post('/odata/Meetings/'+entry.id+'/StartMeeting');entry.stage='started';save();}catch(e){manifest.issues.push({meetingId:entry.id,operation:'start',message:e.message});save();}}
 if(entry.stage==='started'&&i<6){await post('/odata/Meetings/'+entry.id+'/EndMeeting');entry.stage='finished';save();}
 if(i===12&&entry.stage==='published'){await request('PUT','/api/meeting-config/'+entry.id+'/cancel-request-publish',{comment:'Điều chỉnh lịch công tác; nội dung được tổng hợp tại phiên giao ban tiếp theo.'});entry.stage='cancelled';save();}
 console.log('Phiên họp '+(i+1)+'/14');
 }
 for(const entry of manifest.meetings.slice(0,6)){
 if(entry.stage==='finished'||manifest.issues.some(x=>x.meetingId===entry.id&&x.operation==='seed-completed'))continue;
 const current=await get('/api/meeting-config/'+entry.id);
 try{await request('PUT','/api/meeting-config/'+entry.id,{meetingId:entry.id,meetingInformation:{...current.meetingInformation,from:entry.from,to:entry.to,status:3},updateType:0,newMeetingContents:[],updateMeetingContents:[],deleteMeetingContents:[],newMeetingAttendees:[],updateMeetingAttendees:[],deleteMeetingAttendees:[]});const check=await get('/api/meeting-config/'+entry.id);if(check.meetingInformation.status===3)entry.stage='finished';else manifest.issues.push({meetingId:entry.id,operation:'seed-completed',message:'API giữ trạng thái '+check.meetingInformation.status});save();}catch(e){manifest.issues.push({meetingId:entry.id,operation:'seed-completed',message:e.message});save();}
 } await page.context().close();page=await browser.newPage({viewport:{width:1600,height:1000},locale:'vi-VN'});bearer=null;page.on('request',r=>{const h=r.headers().authorization;if(h&&r.url().startsWith(BASE+'/api/'))bearer=h;});await page.goto(BASE+'/auth/login');await page.locator('input[name="LoginInput.UserNameOrEmailAddress"]').fill(manifest.users[0].username);await page.locator('input[type=password]').fill(secrets.password);await page.locator('button[type=submit]').click();await page.waitForURL('**/admin');await page.waitForTimeout(2000);assert(bearer,'Ch? tr? ch?a ??ng nh?p ???c');
 const main=manifest.meetings.find(x=>x.main),cfg=await get('/api/meeting-config/'+main.id);fs.writeFileSync(path.join(ROOT,'presentation-main.local.json'),JSON.stringify(cfg,null,2));
 if(!manifest.eventsDone){for(let k=0;k<speeches.length;k++)await post('/api/MeetingEvent',{meetingId:main.id,type:0,content:'<p>'+manifest.users[[0,2,4,5,1][k]].name+': '+speeches[k]+'</p>',startTime:'2026-10-19T'+['08:15','08:40','09:05','09:25','10:10'][k]+':00',creationTime:'2026-10-19T'+['08:15','08:40','09:05','09:25','10:10'][k]+':00'});manifest.eventsDone=true;save();}
 if(!manifest.conclusionId){const r=await post('/api/meeting-conclusion',{meetingId:main.id,title:'Kết luận về nhiệm vụ cải cách hành chính quý IV/2026',content:'<p>Thống nhất định hướng Kế hoạch cải cách hành chính năm 2027. Giao Sở Nội vụ tiếp thu ý kiến đại biểu, hoàn thiện hồ sơ trình UBND Thành phố trước ngày 30/10/2026. Giao Trung tâm Phục vụ hành chính công phối hợp các sở, ngành rà soát quy trình liên thông, tổng hợp phương án cắt giảm thủ tục và báo cáo tiến độ hằng tuần.</p>',order:0});manifest.conclusionId=r?.id||true;save();}
 await page.context().close();page=await browser.newPage({viewport:{width:1600,height:1000},locale:'vi-VN'});bearer=null;page.on('request',r=>{const h=r.headers().authorization;if(h&&r.url().startsWith(BASE+'/api/'))bearer=h;});await page.goto(BASE+'/auth/login');await page.locator('input[name="LoginInput.UserNameOrEmailAddress"]').fill(cells[1].replace(/`/g,''));await page.locator('input[type=password]').fill(cells[2].replace(/`/g,''));await page.locator('button[type=submit]').click();await page.waitForURL('**/admin');await page.waitForTimeout(2000);
 const mainCurrent=await get('/api/meeting-config/'+main.id);
 if(main.from!=='2026-10-19T14:00:00'){
 await request('PUT','/api/meeting-config/'+main.id,{meetingId:main.id,meetingInformation:{...mainCurrent.meetingInformation,from:'2026-10-19T14:00:00',to:'2026-10-19T18:30:00'},updateType:0,newMeetingContents:[],updateMeetingContents:mainCurrent.meetingContents.map((c,k)=>({id:c.id,meetingContentInformation:{...c.meetingContentInformation,from:'2026-10-19T'+['14:00','14:30','15:00','16:00','17:00'][k]+':00',to:'2026-10-19T'+['14:30','15:00','16:00','17:00','18:30'][k]+':00'},order:k})),deleteMeetingContents:[],newMeetingAttendees:[],updateMeetingAttendees:[],deleteMeetingAttendees:[],surveyIds:manifest.surveys.map(x=>x.id)});main.from='2026-10-19T14:00:00';main.to='2026-10-19T18:30:00';save();
 }
 if(!manifest.eventTimesAdjusted){const events=await get('/api/MeetingEvents/GetByMeetingId?id='+main.id+'&skip=0&take=100');const custom=(Array.isArray(events)?events:events.items||[]).filter(x=>x.type===0).sort((a,b)=>new Date(a.startTime)-new Date(b.startTime));assert(custom.length===5,'Số diễn biến không bằng 5');for(let i=0;i<5;i++)await request('PUT','/api/MeetingEvent',{...custom[i],startTime:'2026-10-19T'+['14:15','14:40','15:05','15:25','17:10'][i]+':00',creationTime:'2026-10-19T'+['14:15','14:40','15:05','15:25','17:10'][i]+':00'});manifest.eventTimesAdjusted=true;save();}
 await require('./seed-hanoi-content.cjs')({page,browser,bearer,request,get,post,manifest,save,main,cfg,docs,ballots,ROOT});
 await page.context().close();page=await browser.newPage({viewport:{width:1600,height:1000},locale:'vi-VN'});bearer=null;page.on('request',r=>{const h=r.headers().authorization;if(h&&r.url().startsWith(BASE+'/api/'))bearer=h;});await page.goto(BASE+'/auth/login');await page.locator('input[name="LoginInput.UserNameOrEmailAddress"]').fill(manifest.users[0].username);await page.locator('input[type=password]').fill(secrets.password);await page.locator('button[type=submit]').click();await page.waitForURL('**/admin');await page.waitForTimeout(2000);assert(bearer,'Ch? tr? ch?a ??ng nh?p ???c');
await require('./seed-hanoi-content.cjs').finalize({request,get,post,manifest,save,browser,secrets,ROOT});
 const shots=path.join(ROOT,'presentation-shots');fs.mkdirSync(shots,{recursive:true});await page.goto(BASE+'/admin');await page.waitForTimeout(1500);await page.screenshot({path:path.join(shots,'01-trang-chu.png'),fullPage:true});await page.goto(BASE+'/admin/meetings');await page.waitForTimeout(1500);await page.screenshot({path:path.join(shots,'02-danh-sach.png'),fullPage:true});manifest.lastError=null;
 manifest.fingerprint={url:BASE,at:new Date().toISOString(),account:'chu_tri_hanoi',bundle:await page.locator('script[src]').evaluateAll(a=>a.map(x=>x.src).filter(x=>x.includes('/assets/app-')))};
 manifest.mainId=main.id;manifest.mainConfigKeys=Object.keys(cfg);save();
 console.log(JSON.stringify({mainId:main.id,users:manifest.users.length,meetings:manifest.meetings.length}));
 }finally{await browser.close();}
})().catch(e=>{manifest.lastError=e.message;save();console.error(e.message);process.exitCode=1;});




