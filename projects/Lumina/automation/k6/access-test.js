import http from 'k6/http';
import {sleep} from 'k6';
import exec from 'k6/execution';
import {Counter,Rate,Trend} from 'k6/metrics';
import {validateReadResponse} from './access-contract.mjs';
const c=JSON.parse(open(__ENV.LUMINA_ACCESS_CONFIG||'./access-config.json'));
const runId=__ENV.RUN_ID||'',target=c.baseUrl.replace(/\/$/,''),auth=__ENV.LUMINA_ACCESS_AUTHORIZATION;
const vus=Number(__ENV.VUS||c.vus);
const requests=new Counter('access_requests'),failed=new Counter('access_failed'),successful=new Counter('access_successful');
const errors=new Rate('access_error_rate'),latency=new Trend('access_response_ms',true);
const begin=new Trend('access_start_epoch_ms'),end=new Trend('access_end_epoch_ms');
const timeouts=new Counter('access_timeouts');
const codes={};for(const status of [0,429,500,502,503])codes[status]=new Counter('access_status_'+status);
const perRoute={};
for(const route of c.routes)perRoute[route.name]={
 latency:new Trend('access_'+route.name+'_ms',true),requests:new Counter('access_'+route.name+'_requests'),
 failed:new Counter('access_'+route.name+'_failed')};
let phase='gate',announced=false;
export const options={
 scenarios:{access:{executor:'ramping-vus',startVUs:0,
  stages:[{duration:c.rampUp,target:vus},{duration:c.hold,target:vus},{duration:c.rampDown,target:0}],
  gracefulRampDown:c.gracefulStop,gracefulStop:c.gracefulStop}},
 setupTimeout:'7m',summaryTrendStats:['avg','min','med','max','p(90)','p(95)','p(99)'],
 systemTags:['status','method','name','scenario','expected_response'],maxRedirects:0
};
function log(e){console.log(JSON.stringify({time:new Date().toISOString(),runId,phase,...e}));}
function get(route){
 // Chỉ GET các route allowlist trong cấu hình, không theo redirect hoặc ghi body ra log.
 const t0=Date.now();
 const r=http.get(target+route.path,{
  headers:auth?{Authorization:auth}:{},timeout:c.requestTimeoutSeconds+'s',
  tags:{name:route.name,phase,vu:String(exec.vu.idInTest)},responseType:'text'});
 const validation=validateReadResponse(route,r.status,r.body);
 const ok=!r.error_code&&validation.ok;
 if(phase==='load'){
  const tags={route:route.name,status:String(r.status),vu:String(exec.vu.idInTest)};
  requests.add(1,tags);(ok?successful:failed).add(1,tags);errors.add(!ok,tags);
  latency.add(r.timings.duration,tags);begin.add(t0);end.add(Date.now());
  perRoute[route.name].latency.add(r.timings.duration);
  perRoute[route.name].requests.add(1);if(!ok)perRoute[route.name].failed.add(1);
  if(codes[r.status])codes[r.status].add(1);
  if(r.error_code===1050)timeouts.add(1);
 }
 if(phase==='gate'||!ok)log({event:'response',route:route.name,status:r.status,ok,
  durationMs:r.timings.duration,errorCode:r.error_code||null,reason:ok?null:validation.reason});
 return {ok,status:r.status,body:r.body};
}
export function setup(){
 if(__ENV.LUMINA_TARGET_DU_KIEN!==target||!/^https:\/\//.test(target))throw new Error('TARGET_MISMATCH');
 if(!auth||![5,6].includes(vus)||!c.loadAllowed||c.environment==='prod')throw new Error('CONFIG_OR_AUTH_GATE');
 const now=Date.now(),from=Date.parse(c.approvedWindowStart),to=Date.parse(c.approvedWindowEnd);
 if(!Number.isFinite(from)||!Number.isFinite(to)||now<from||now>=to)throw new Error('APPROVED_WINDOW_GATE');
 const allowed=new Set(['/','/huong-dan-su-dung','/tro-chuyen','/api/v1/users/me',
  '/api/v1/datasets?page=1&page_size=10','/api/v1/chats?page=1&page_size=10']);
 if(c.routes.some(r=>!allowed.has(r.path)))throw new Error('READ_ONLY_ROUTE_GATE');
 for(const counter of [requests,failed,successful,timeouts,...Object.values(codes)])counter.add(0);
 for(const route of c.routes){perRoute[route.name].requests.add(0);perRoute[route.name].failed.add(0);}
 log({event:'fingerprint',target,frontendEntry:c.frontendEntry,serverVersion:__ENV.LUMINA_SERVER_VERSION||null,
  authMode:'shared-token',uniqueIdentities:1,aliases:Array.from({length:vus},(_,i)=>'vu_'+(i+1))});
 for(const route of c.routes){
  const r=get(route);
  if(!r.ok)throw new Error('READ_CANARY_FAILED_'+route.name);
  if(route.name==='home'&&!r.body.includes(c.frontendEntry))throw new Error('FRONTEND_BUILD_CHANGED');
 }
 log({event:'read_canary_complete'});
 return {canaryComplete:true};
}
export default function(data){
 if(!data||!data.canaryComplete)exec.test.abort('READ_CANARY_NOT_COMPLETE');
 phase='load';
 if(!announced){log({event:'vu_started',vu:exec.vu.idInTest});announced=true;}
 for(const route of c.routes)get(route);
 sleep(c.thinkSeconds);
}
export function handleSummary(data){
 const m=data.metrics,count=n=>m[n]?m[n].values.count||0:0;
 const start=m.access_start_epoch_ms&&m.access_start_epoch_ms.values.min;
 const stop=m.access_end_epoch_ms&&m.access_end_epoch_ms.values.max;
 const seconds=stop>start?(stop-start)/1000:null;
 const byRoute=c.routes.map(r=>({name:r.name,path:r.path,kind:r.kind,
  requests:count('access_'+r.name+'_requests'),failed:count('access_'+r.name+'_failed'),
  durationMs:m['access_'+r.name+'_ms']?m['access_'+r.name+'_ms'].values:null}));
 const report={
  fingerprint:{target,frontendEntry:c.frontendEntry,serverVersion:__ENV.LUMINA_SERVER_VERSION||null,
   started:start?new Date(start).toISOString():null,ended:stop?new Date(stop).toISOString():null,
   authMode:'shared-token',uniqueIdentities:1},
  runId,status:count('access_requests')?'MEASURED_NO_VERDICT':'BLOCKED',verdict:null,
  scope:'HTTP GET trang SPA và API đọc; không đo render browser hoặc nghiệp vụ AI.',
  profile:{vus,rampUp:c.rampUp,hold:c.hold,rampDown:c.rampDown},
  requests:count('access_requests'),successful:count('access_successful'),failed:count('access_failed'),
  errorRate:m.access_error_rate?m.access_error_rate.values.rate:null,observedSeconds:seconds,
  rps:seconds?count('access_requests')/seconds:null,timeouts:count('access_timeouts'),
  statusCodes:Object.fromEntries(Object.keys(codes).map(s=>[s,count('access_status_'+s)])),
  durationMs:m.access_response_ms?m.access_response_ms.values:null,byRoute,
  cleanup:{dataCreated:false,required:false},metrics:m,
  limitations:['Một token chung: sáu luồng cùng danh tính, không phải sáu tài khoản độc lập.',
   'GET HTML chỉ xác minh SPA shell; không chạy JavaScript/render/trải nghiệm browser.',
   'Không gọi upload, ingest, polling tài liệu hoặc AI chat; không thể kết luận về các chức năng này.',
   'Không có SLA: chỉ ghi con số, không chấm PASS/FAIL.',
   'Metric custom chỉ pha load; http_* mặc định còn bao gồm canary chỉ đọc.']
 };
 const fmt=v=>typeof v==='number'?v.toFixed(2):'—';
 const rows=byRoute.map(r=>'| '+r.name+' | '+r.requests+' | '+r.failed+' | '+fmt(r.durationMs&&r.durationMs['p(95)'])+' |').join('\n');
 const md='# Báo cáo truy cập Lumina — '+report.status+'\n\n'+JSON.stringify(report.fingerprint)+
  '\n\nRun ID: '+runId+'\n\n6 VUs, ramp 30 giây → giữ 5 phút → giảm 30 giây. Chưa chấm SLA.\n\n'+
  '- Requests: '+report.requests+'; thành công: '+report.successful+'; lỗi: '+report.failed+'.\n'+
  '- Error rate: '+fmt(report.errorRate===null?null:report.errorRate*100)+'%; RPS: '+fmt(report.rps)+'.\n'+
  '- P95: '+fmt(report.durationMs&&report.durationMs['p(95)'])+' ms; timeout: '+report.timeouts+'.\n\n'+
  '| Route | Request | Lỗi | P95 (ms) |\n|---|---:|---:|---:|\n'+rows+'\n\n'+
  report.limitations.map(s=>'- '+s).join('\n')+'\n\nKhông tạo dữ liệu nghiệp vụ; không cần cleanup dữ liệu.\n';
 const dir=__ENV.REPORT_DIR||'reports',id=runId||'access-gate-failed';
 return {[dir+'/'+id+'.json']:JSON.stringify(report,null,2),[dir+'/'+id+'.md']:md,stdout:md};
}
