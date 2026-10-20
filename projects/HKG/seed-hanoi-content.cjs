const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ExcelJS=require('exceljs'),JSZip=require('jszip');
module.exports=async function({page,browser,bearer,request,get,post,manifest,save,main,cfg,docs,ballots,ROOT}){
 const out=path.join(ROOT,'presentation-files');fs.mkdirSync(out,{recursive:true});
 if(!manifest.attendanceDone){await post('/api/meeting/'+main.id+'/participant-roll-call',{meetingId:main.id,attendees:manifest.users.map((u,i)=>({participantId:u.id,status:i<21?2:3,comment:i===21?'Tham gia đoàn công tác theo lịch đã được phê duyệt.':i===22?'Thực hiện nhiệm vụ đột xuất tại đơn vị.':i===23?'Không tham dự phiên họp.':'Có mặt tại phiên họp.'}))});manifest.attendanceDone=true;save();}
 manifest.uploads=manifest.uploads||[];
 for(let i=0;i<docs.length;i++){
 const [filename,title,number]=docs[i];if(manifest.uploads.some(x=>x.filename===filename))continue;
 const ext=path.extname(filename).slice(1),filepath=path.join(out,filename);
 const paragraphs=['ỦY BAN NHÂN DÂN THÀNH PHỐ HÀ NỘI','BAN CHỈ ĐẠO CẢI CÁCH HÀNH CHÍNH','Số: '+number,'Hà Nội, ngày 19 tháng 10 năm 2026',title.toUpperCase(),'I. Kết quả thực hiện','Các sở, ngành và địa phương đã tổ chức triển khai nhiệm vụ theo kế hoạch; tập trung rà soát quy trình nội bộ, số hóa hồ sơ và nâng cao chất lượng phục vụ người dân.','II. Nhiệm vụ và giải pháp','Tăng cường phối hợp trong tiếp nhận, giải quyết hồ sơ; theo dõi tiến độ xử lý, kịp thời tổng hợp vướng mắc và đề xuất phương án giải quyết.','III. Tổ chức thực hiện','Các đơn vị chủ động hoàn thiện nội dung theo phân công; gửi báo cáo về Văn phòng UBND Thành phố trước ngày 30/10/2026.'];
 let buffer;
 if(ext==='pdf'){const p=await browser.newPage();await p.setContent('<html><meta charset="utf-8"><body style="font-family:Times New Roman;font-size:15px;line-height:1.7;padding:35px">'+paragraphs.map((t,j)=>'<p style="'+(j<5?'text-align:center;':'')+'">'+t+'</p>').join('')+'</body></html>');buffer=await p.pdf({format:'A4',printBackground:true});await p.close();}
 else if(ext==='xlsx'){const w=new ExcelJS.Workbook();w.creator='Văn phòng UBND Thành phố Hà Nội';const s=w.addWorksheet('Tổng hợp');s.columns=[{header:'STT',key:'n',width:8},{header:'Nhiệm vụ',key:'task',width:65},{header:'Đơn vị chủ trì',key:'unit',width:38},{header:'Thời hạn',key:'due',width:20},{header:'Tiến độ',key:'state',width:25}];for(let k=0;k<15;k++)s.addRow({n:k+1,task:['Rà soát thành phần hồ sơ','Chuẩn hóa quy trình tiếp nhận','Đồng bộ dữ liệu giải quyết hồ sơ','Hoàn thiện quy trình liên thông','Tổng hợp kiến nghị của người dân'][k%5],unit:manifest.users[(k+2)%24].unit,due:'30/10/2026',state:k<10?'Đã hoàn thành':'Đang thực hiện'});s.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};s.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF174A7E'}};s.views=[{state:'frozen',ySplit:1}];buffer=Buffer.from(await w.xlsx.writeBuffer());}
 else{const z=new JSZip();z.file('[Content_Types].xml','<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');z.file('_rels/.rels','<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');z.file('word/document.xml','<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+paragraphs.map(t=>'<w:p><w:r><w:t>'+t.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</w:t></w:r></w:p>').join('')+'<w:sectPr/></w:body></w:document>');buffer=await z.generateAsync({type:'nodebuffer'});}
 fs.writeFileSync(filepath,buffer);
 const response=await page.request.post('https://hopkhonggiay.ddns.net/api/FileTopics/uploadAttachmentBlob',{headers:{Authorization:bearer},multipart:{file:{name:filename,mimeType:ext==='pdf'?'application/pdf':ext==='docx'?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer}}});
 const r=await response.json().catch(()=>null);if(!response.ok())throw Error('Tải tài liệu HTTP '+response.status()+' '+JSON.stringify(r).slice(0,500));
 manifest.uploads.push({filename,title,number,size:buffer.length,response:r});save();console.log('Tài liệu '+(i+1)+'/12');
 }
 if(!manifest.topicId){const files=manifest.uploads.map((f,i)=>{const r=f.response;const a=Array.isArray(r)?r[0]:r;return {id:a.id||a.documentId,displayName:f.filename,url:a.url||a.path||a.filePath,blobContext:a.blobContext||a.blob,fileSize:a.size,fileExtension:path.extname(f.filename),isPublic:true,status:'1',order:i,authorId:manifest.users[1].id,authorName:manifest.users[1].name};});
 if(files.some(f=>!f.url))throw Error('Cần ánh xạ kết quả upload: '+JSON.stringify(manifest.uploads[0].response).slice(0,600));
 const r=await post('/api/meeting-topic-multiple',{meetingId:main.id,createTopics:[{name:'Hồ sơ trình Ban Chỉ đạo Cải cách hành chính',description:'Tài liệu phục vụ phiên họp thường kỳ quý III/2026',order:0,autoApprove:true,enableSync:true,files,groupFiles:[],newAttendees:[]}],updateTopics:[],deleteTopics:[]});manifest.topicId=r?.id||true;save();}
 if(manifest.surveys.some(x=>!x.configured)){for(const x of manifest.surveys)await request('DELETE','/api/survey/'+x.id);manifest.surveys=[];manifest.linkedSurveys=false;save();}
 for(let i=0;i<4;i++){
 if(manifest.surveys[i])continue;
 const qid=crypto.randomUUID();const voting={title:ballots[i],content:ballots[i],status:true,creatorId:manifest.users[0].id,creatorName:manifest.users[0].name,questions:[{id:qid,content:ballots[i],type:'SingleChoice',sortOrder:0,answers:['Tán thành','Không tán thành','Ý kiến khác'].map((content,k)=>({id:crypto.randomUUID(),questionId:qid,content,sortOrder:k}))}]};
 const r=await post('/api/survey',{content:ballots[i],voting,status:i===3?'Draft':'Active',isUseable:true,isSyncParticipant:false,isStatisticReview:true,isDateType:true,toDate:'2026-10-19T23:20:00',participants:manifest.users.map(u=>({id:crypto.randomUUID(),pId:u.id,type:'User',displayName:u.name,isOriginal:true,isSynced:false,isSyncedAddingObject:false})),supervisors:[{id:crypto.randomUUID(),userId:manifest.users[0].id,displayName:manifest.users[0].name,isSynced:false,isSyncedAddingObject:false}],linkItemName:main.title});
 const id=r.id||r.surveyId;if(!id)throw Error('Không đọc được mã phiếu: '+JSON.stringify(r).slice(0,400));manifest.surveys[i]={id,title:ballots[i],stage:'created',configured:true};save();console.log('Phiếu '+(i+1)+'/4');
 }
 const fresh=await get('/api/meeting-config/'+main.id);
 if(!manifest.linkedSurveys){const r=await request('PUT','/api/meeting-config/'+main.id,{meetingId:main.id,meetingInformation:{...fresh.meetingInformation,from:main.from,to:main.to},surveyIds:manifest.surveys.map(x=>x.id),updateType:0,newMeetingAttendees:[],updateMeetingAttendees:[],deleteMeetingAttendees:[],newMeetingContents:[],updateMeetingContents:[],deleteMeetingContents:[]});manifest.linkedSurveys=true;save();}
 const verify=await get('/api/meeting-config/'+main.id);manifest.verified={at:new Date().toISOString(),status:verify.meetingInformation.status,attendees:verify.meetingAttendees.length,topics:verify.documentTopics.length,surveyIds:verify.surveyIds};save();
};



module.exports.finalize=async function({request,get,post,manifest,save,browser,secrets,ROOT}){
 for(let i=0;i<3;i++){const item=manifest.surveys[i];if(item.stage==='created'){await request('PUT','/api/survey/run/'+item.id,{});item.stage='running';save();}}
 const details=await Promise.all(manifest.surveys.slice(0,3).map(async s=>{const d=await get('/api/app/survey/'+s.id);if(!d.voting)d.voting=await get('/api/app/voting/'+d.votingId+'/with-questions');return d;}));
 manifest.responses=manifest.responses||[];
 for(let u=0;u<21;u++){
 const needed=[0,1,2].filter(i=>(i<2||u<18)&&!manifest.responses.some(x=>x.userId===manifest.users[u].id&&x.surveyId===manifest.surveys[i].id));if(!needed.length)continue;
 const context=await browser.newContext({locale:'vi-VN'}),p=await context.newPage();let token;
 p.on('request',r=>{if(r.url().includes('/api/')&&r.headers().authorization)token=r.headers().authorization;});
 try{await p.goto('https://hopkhonggiay.ddns.net/auth/login');await p.locator('input[name="LoginInput.UserNameOrEmailAddress"]').fill(manifest.users[u].username);await p.locator('input[type=password]').fill(secrets.password);await p.locator('button[type=submit]').click();await p.waitForURL('**/admin');await p.waitForTimeout(1200);if(!token)throw Error('Chưa xác thực đại biểu '+(u+1));
 for(const i of needed){const choice=i===0?(u<19?0:u===19?1:2):i===1?(u<20?0:1):(u<17?0:2);const answers=details[i].voting.questions[0].answers.slice().sort((a,b)=>a.sortOrder-b.sortOrder);const answer=answers[choice];if(!answer)throw Error('Không tìm được phương án trả lời');
 const payload={surveyId:manifest.surveys[i].id,responseOwnerIds:[manifest.users[u].id],upsertDto:{surveyId:manifest.surveys[i].id,responserId:manifest.users[u].id,answers:[{id:crypto.randomUUID(),answerId:answer.id}]}};
 const result=await p.evaluate(async({token,payload})=>{const r=await fetch('/api/survey-response',{method:'POST',headers:{Authorization:token,'Content-Type':'application/json'},body:JSON.stringify(payload)});return{status:r.status,body:await r.text()};},{token,payload});if(result.status>=300)throw Error('Gửi phiếu HTTP '+result.status+' '+result.body.slice(0,250));manifest.responses.push({userId:manifest.users[u].id,surveyId:manifest.surveys[i].id,choice});save();}
 console.log('Đã ghi biểu quyết của đại biểu '+(u+1)+'/21');
 }finally{await context.close();}
 }
 for(let i=0;i<2;i++){const item=manifest.surveys[i];if(item.stage==='running'){await request('PUT','/api/survey/close/'+item.id+'?needPermission=true',{});item.stage='closed';save();}}
 manifest.voteTotals=manifest.surveys.map(s=>{const rows=manifest.responses.filter(x=>x.surveyId===s.id);return {surveyId:s.id,cast:rows.length,uncast:24-rows.length,agree:rows.filter(x=>x.choice===0).length,disagree:rows.filter(x=>x.choice===1).length,other:rows.filter(x=>x.choice===2).length};});save();
};
