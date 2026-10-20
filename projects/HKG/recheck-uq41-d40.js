const fs=require('fs'),path=require('path'),assert=require('assert');
const K=require('./w3-kit'),k=K.init('uq41-d40'),L=k.L;
const originalLaunch=L.chromium.launch.bind(L.chromium);L.chromium.launch=o=>originalLaunch({...o,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
const warnings=t=>/b\u1eadn|tr\u00f9ng.*(?:l\u1ecbch|th\u1eddi gian)|\u0111\u00e3.*(?:tham gia|x\u00e1c nh\u1eadn).*phi\u00ean.*kh\u00e1c|cu\u1ed9c h\u1ecdp kh\u00e1c/i.test(t);
assert(warnings('Ng\u01b0\u1eddi n\u00e0y \u0111ang b\u1eadn \u1edf m\u1ed9t cu\u1ed9c h\u1ecdp kh\u00e1c'));assert(!warnings('\u0110\u00e3 \u1ee7y quy\u1ec1n 1 L\u01b0u'));assert(!warnings('QA-AUTOTEST Ng\u01b0\u1eddi \u0111\u01b0\u1ee3c \u1ee7y quy\u1ec1n'));
const fp={url:L.BASE,expected:'https://hopkhonggiay.ddns.net',started:new Date().toISOString(),runId:L.RUN_ID,aliases:['admin_A','thanh_vien','ho_tro','nguoi_uy_quyen'],requirement:'D-40 N5.2; QA t\u00e1i x\u00e1c nh\u1eadn 19/10/2026',selfTest:'3/3 b\u1ed9 nh\u1eadn di\u1ec7n c\u1ea3nh b\u00e1o; self-test chung theo c\u1ed5ng m\u00f4i tr\u01b0\u1eddng'};
const results=[],cleanup=[],made=[],sessions={};
const save=()=>fs.writeFileSync(path.join(k.OUT,'RECHECK.json'),JSON.stringify({fingerprint:fp,results,cleanup,made},null,2),'utf8');
async function shot(p,id,label){const dir=path.join(k.OUT,'evidence',id);fs.mkdirSync(dir,{recursive:true});const f=path.join(dir,label+'.png');await p.screenshot({path:f,fullPage:true,mask:[p.getByText(/@/),p.locator('.ant-layout-sider').last()]});return path.relative(k.OUT,f);}
async function block(p){return K.san(await k.block(p));}
async function open(p,m){await k.openWait(p,m.id);if(new URL(p.url()).origin!==L.BASE)throw Error('Sai target');}
async function delegate(p,m,id,label){
await open(p,m);await k.openDelegate(p);await k.searchDelegate(p,'QA-AUTOTEST Người được');await k.expandCandidates(p);
const network=[];const listener=async r=>{if(r.url().includes('/api/meeting')&&!['GET','OPTIONS'].includes(r.request().method())){let data='';try{data=K.san(JSON.stringify(await r.json()));}catch{}network.push({method:r.request().method(),path:new URL(r.url()).pathname,status:r.status(),response:data.slice(0,1500)});}};
const before=await k.text(p),ev0=await shot(p,id,label+'-truoc-chon');p.on('response',listener);
try{
const picked=await k.pickCandidate(p,/QA-AUTOTEST Người được ủy quyền/);await p.waitForTimeout(800);const afterPick=await k.text(p),pickEv=await shot(p,id,label+'-sau-chon');
if(!picked)return {picked:false,saved:false,warning:warnings(before+' '+afterPick),evidence:[ev0,pickEv],network};
if(!await L.waitClick(p,/^Lưu$/))throw Error('Không bấm được Lưu');
await p.waitForTimeout(2500);const afterSave=await k.text(p),toast=await k.toast(p);const evidence=[ev0,pickEv,await shot(p,id,label+'-sau-luu')];const response=await k.S.adm.api('GET','/api/meeting-config/'+m.id);if(response.status!==200)throw Error('Không đọc được API đối chứng');
const aa=response.json.meetingAttendeeDelegates||[];const info=await block(p);
const saved=!/thất bại|không thành công/i.test(toast)&&(aa.length>0||/Người thay mặt/.test(info));
return {picked,saved,toast,network,warning:warnings(before+' '+afterPick+' '+afterSave),before:before.slice(-700),afterPick:afterPick.slice(-700),afterSave:info,evidence};
}finally{p.off('response',listener);}
}
async function accept(m,id){const p=sessions.nguoi_uy_quyen.page;const r=await k.openFromCalendar(p,m.title);if(!r.opened)throw Error('Kh\u00f4ng m\u1edf \u0111\u01b0\u1ee3c \u1ee7y quy\u1ec1n c\u1ee7a A t\u1eeb l\u1ecbch');if(!await L.waitClick(p,/\u0110\u1ed3ng \u00fd \u1ee7y quy\u1ec1n/))throw Error('Kh\u00f4ng c\u00f3 n\u00fat \u0110\u1ed3ng \u00fd \u1ee7y quy\u1ec1n');await p.waitForTimeout(900);await L.dlgBtn(p,/^(\u0110\u1ed3ng \u00fd|X\u00e1c nh\u1eadn|OK)$/);await p.waitForTimeout(1800);const t=await block(p);const ev=await shot(p,id,'B-xac-nhan-thay-A');if(!/Tr\u1ea1ng th\u00e1i tham gia\s*Tham gia/.test(t))throw Error('Ch\u01b0a ch\u1ee9ng minh B x\u00e1c nh\u1eadn thay A: '+t);return {actual:t,evidence:ev};}
async function drop(m){const d=await L.cleanupMeeting(k.S.adm,m.id,m.title);const v=await k.S.adm.api('GET',"/odata/Meetings?$filter=Title eq '"+m.title+"'&$select=Id");if(v.status!==200||!Array.isArray(v.json?.value)||v.json.value.length!==0)throw Error('CLEANUP_FAILED '+m.title);cleanup.push({title:m.title,...d,verified:true});const i=made.findIndex(x=>x.id===m.id);if(i>=0)made.splice(i,1);save();}
(async()=>{
require('../../shared/measurement-integrity/selftest.js');
if(L.BASE!==fp.expected)throw Error('Sai target');
await k.start();fp.bundle=await k.S.adm.page.evaluate(()=>[...document.scripts].map(s=>s.src).find(x=>/assets\/app-/.test(x))||null);save();
for(const alias of ['thanh_vien','ho_tro','nguoi_uy_quyen']){sessions[alias]=await L.login(k.S.browser,alias);if(!/\/admin/.test(sessions[alias].page.url()))throw Error('Login '+alias+' kh\u00f4ng \u0111\u1ea1t');}
for(const branch of ['CHUA_XAC_NHAN','DA_XAC_NHAN']){
const id='HKG_UQ_41_'+branch;const pair=[];const item={id,status:'BLOCKED',expected:branch==='CHUA_XAC_NHAN'?'A v\u00e0 C \u1ee7y quy\u1ec1n B khi B ch\u01b0a x\u00e1c nh\u1eadn: cho ph\u00e9p C g\u1eedi, kh\u00f4ng c\u1ea3nh b\u00e1o b\u1eadn.':'B \u0111\u00e3 x\u00e1c nh\u1eadn thay A: C \u1ee7y quy\u1ec1n B ph\u1ea3i c\u00f3 c\u1ea3nh b\u00e1o b\u1eadn.',steps:[],evidence:[]};results.push(item);save();
try{
for(const who of ['A','C']){const m=await k.seed('UQ41D40_'+branch+'_'+who,{tomorrow:{hh:14,mm:20},durMin:60,attendees:['chu_tri','thu_ky',who==='A'?'thanh_vien':'ho_tro']});pair.push(m);made.push(m);save();if(m.statusAfter!=='ANNOUNCED')throw Error('Phi\u00ean kh\u00f4ng C\u00f4ng b\u1ed1');}
const a=await delegate(sessions.thanh_vien.page,pair[0],id,'A-uy-quyen-B');item.steps.push({stage:'A \u1ee7y quy\u1ec1n B',...a});item.evidence.push(...a.evidence);save();if(!a.picked||!a.saved||a.warning)throw Error('Kh\u00f4ng c\u00f3 \u0111\u1ed1i ch\u1ee9ng B r\u1ea3nh tr\u01b0\u1edbc x\u00e1c nh\u1eadn');
if(branch==='DA_XAC_NHAN'){const accepted=await accept(pair[0],id);item.steps.push({stage:'B x\u00e1c nh\u1eadn thay A',...accepted});item.evidence.push(accepted.evidence);save();}
const c=await delegate(sessions.ho_tro.page,pair[1],id,'C-uy-quyen-B');item.steps.push({stage:'C \u1ee7y quy\u1ec1n B',...c});item.evidence.push(...c.evidence);save();
if(!c.picked&&!c.warning)throw Error('Kh\u00f4ng ch\u1ecdn \u0111\u01b0\u1ee3c B, ch\u01b0a ch\u1ee9ng minh h\u00e0nh vi l\u01b0u/c\u1ea3nh b\u00e1o');
if(branch==='CHUA_XAC_NHAN')item.status=c.picked&&c.saved&&!c.warning&&/Ng\u01b0\u1eddi thay m\u1eb7t/.test(c.afterSave)?'PASS':'FAIL';
else item.status=c.warning?'PASS':'FAIL';
item.actual=branch+' \u00b7 C ch\u1ecdn \u0111\u01b0\u1ee3c B='+c.picked+' \u00b7 b\u1ea5m L\u01b0u='+c.saved+' \u00b7 c\u1ea3nh b\u00e1o b\u1eadn='+c.warning+' \u00b7 kh\u1ed1i ng\u01b0\u1eddi tham d\u1ef1='+c.afterSave;
console.log(JSON.stringify({id,status:item.status,actual:item.actual}));
}catch(e){item.blockedCause='TOOL';item.error=K.san(e.message).slice(0,600);console.log(JSON.stringify({id,status:item.status,error:item.error}));}
finally{for(const m of pair.reverse())await drop(m);save();}
}
} )().catch(e=>{console.log(JSON.stringify({fatal:K.san(e.message).slice(0,500)}));fp.error=K.san(e.message);}).finally(async()=>{
if(k.S.adm){for(const m of [...made]){try{await drop(m);}catch(e){cleanup.push({title:m.title,error:K.san(e.message),verdict:'CLEANUP_FAILED'});}}
}
for(const s of Object.values(sessions))await s.ctx.close().catch(()=>{});
if(k.S.browser)await k.S.browser.close().catch(()=>{});
fp.finished=new Date().toISOString();save();
const report=['# Ch\u1ea1y l\u1ea1i #12 \u2014 \u1ee6y quy\u1ec1n, D-40 N5.2','', 'M\u00f4i tr\u01b0\u1eddng: '+fp.url+' \u00b7 bundle '+fp.bundle+' \u00b7 '+fp.started+' \u2192 '+fp.finished+' \u00b7 alias admin_A, thanh_vien, ho_tro, nguoi_uy_quyen.','',...results.map(r=>'## '+r.id+' \u2014 '+r.status+'\n\nMong \u0111\u1ee3i: '+r.expected+'\n\nTh\u1ef1c t\u1ebf: '+(r.actual||r.error)+'\n\nB\u1eb1ng ch\u1ee9ng: '+r.evidence.join(' \u00b7 ')), '', 'D\u1ecdn d\u1eef li\u1ec7u: '+cleanup.map(c=>c.title+': '+(c.verified?'\u0111\u1ecdc l\u1ea1i 0':c.verdict||c.error)).join('; '),'','Gi\u1edbi h\u1ea1n: ki\u1ec3m hai phi\u00ean tr\u00f9ng th\u1eddi gian ng\u00e0y mai; kh\u00f4ng d\u00f9ng ph\u00e9p \u0111o c\u0169 v\u1ec1 t\u1ef1 h\u1ee7y \u1ee7y quy\u1ec1n c\u00f9ng phi\u00ean; kh\u00f4ng thay testcase/workbook. Kh\u00f4ng t\u1ea1o ticket tr\u01b0\u1edbc QA x\u00e1c nh\u1eadn.','B\u00e0i h\u1ecdc: c\u1ea7n x\u00e1c nh\u1eadn B \u0111\u00e3 nh\u1eadn thay A tr\u01b0\u1edbc khi \u0111\u00e1nh gi\u00e1 c\u1ea3nh b\u00e1o b\u1eadn.'];
fs.writeFileSync(path.join(k.OUT,'BATCH-REPORT.md'),report.join('\n'),'utf8');console.log('OUT='+k.OUT);
});