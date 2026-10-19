'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawnSync,spawn}=require('node:child_process');
const root=__dirname;
function parseAccounts(text){
  const rows=[];let pending=null;
  for(const line of text.split(/\r?\n/)){
    let m=line.match(/^\s*email\s*[:=]\s*<?([^>\r\n]+)>?\s*$/i);
    if(m){if(pending&&!pending.password)throw new Error('Thiếu password trong một mục account.md.');pending={email:m[1].trim()};rows.push(pending);continue;}
    m=line.match(/^\s*passw+ord\s*[:=]\s*<?([^>\r\n]+)>?\s*$/i);
    if(m){if(!pending||pending.password)throw new Error('Không ghép được email/password theo từng mục account.md.');pending.password=m[1].trim();}
  }
  if(rows.some(r=>!r.password))throw new Error('Thiếu password trong account.md.');
  return rows;
}
function readAccounts(file){
  if(!/\.xlsx$/i.test(file))return parseAccounts(fs.readFileSync(file,'utf8'));
  const x=require('xlsx'),w=x.readFile(file);
  const rows=x.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{defval:'',raw:false});
  if(!rows.length)throw new Error('Excel không có tài khoản.');
  const users=rows.map((a,i)=>{
    const email=String(a.Email||'').trim(),password=String(a['Mật khẩu']||'');
    if(!email||!password.trim())throw new Error('Thiếu Email/Mật khẩu ở dòng '+(i+2));
    return {email,password};
  });
  if(new Set(users.map(u=>u.email.toLowerCase())).size!==users.length)throw new Error('Excel có email trùng.');
  return users;
}
function encryptPassword(password,key){
  return crypto.publicEncrypt({key,padding:crypto.constants.RSA_PKCS1_PADDING},
    Buffer.from(Buffer.from(password,'utf8').toString('base64'),'utf8')).toString('base64');
}
function argument(args,name,fallback){const i=args.indexOf(name);if(i<0)return fallback;if(!args[i+1]||args[i+1].startsWith('--'))throw new Error('Thiếu giá trị '+name);return args[i+1];}
function formatDuration(val,fallback){
  if(!val)return fallback;
  val=String(val).trim();
  if(/^\d+$/.test(val))return val+'m';
  if(/^\d+(s|m|h)$/i.test(val))return val.toLowerCase();
  throw new Error('Định dạng thời gian không hợp lệ (ví dụ: 5m, 300s, 6): '+val);
}
function findK6(env){
  if(env.K6_BIN)return env.K6_BIN;
  const win='C:\\Program Files\\k6\\k6.exe';
  return fs.existsSync(win)?win:'k6';
}
async function acquireSharedAuthorization(target,email,loginPassword,timeoutSeconds,fetchFn=fetch){
  try{
    const r=await fetchFn(target+'/api/v1/auth/login',{
      method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({email,password:loginPassword}),signal:AbortSignal.timeout(timeoutSeconds*1000)
    });
    if(r.status<200||r.status>=300)throw new Error('LOGIN_HTTP_ERROR');
    const b=await r.json();
    if(!b||b.code!==0)throw new Error('LOGIN_APPLICATION_ERROR');
    const token=r.headers.get('authorization')||(b.data&&b.data.authorization);
    if(typeof token!=='string'||!token.trim())throw new Error('MISSING_AUTHORIZATION');
    return token;
  }catch(_){throw new Error('Không lấy được token đăng nhập; chưa bắt đầu tải. Kiểm tra tài khoản/môi trường.');}
}
function sharedEnvironment(env,vus){
  const token=env.LUMINA_SHARED_AUTHORIZATION||env.LUMINA_USER_1_AUTHORIZATION;
  for(let i=1;i<=vus;i++){
    if(token)env['LUMINA_USER_'+i+'_AUTHORIZATION']=token;
    else{
      for(const field of ['EMAIL','PASSWORD','LOGIN_PASSWORD']){
        if(env['LUMINA_USER_1_'+field])env['LUMINA_USER_'+i+'_'+field]=env['LUMINA_USER_1_'+field];
      }
      delete env['LUMINA_USER_'+i+'_AUTHORIZATION'];
    }
  }
}
async function main(args){
  const self=spawnSync(process.execPath,[path.join(root,'selftest.cjs')],{cwd:root,stdio:'inherit'});
  if(self.status!==0)throw new Error('Self-test chưa đạt; không chạy k6.');
  const env={...process.env};
  const config=JSON.parse(fs.readFileSync(path.resolve(root,env.LUMINA_CONFIG||'config.json'),'utf8'));
  const k6=findK6(env);

  const rawTarget = argument(args, '--target', argument(args, '--base-url', env.LUMINA_BASE_URL || config.baseUrl));
  if(rawTarget){
    env.LUMINA_BASE_URL = rawTarget;
    env.LUMINA_TARGET_DU_KIEN = rawTarget.replace(/\/$/, '');
  }

  const rawDuration = argument(args, '--duration', argument(args, '--hold', env.HOLD_DURATION || env.DURATION || config.hold || '5m'));
  const holdDuration = formatDuration(rawDuration, '5m');
  env.HOLD_DURATION = holdDuration;

  const rawRampUp = argument(args, '--ramp-up', env.RAMP_UP || config.rampUp || '30s');
  const rampUp = formatDuration(rawRampUp, '30s');
  env.RAMP_UP = rampUp;

  const rawRampDown = argument(args, '--ramp-down', env.RAMP_DOWN || config.rampDown || '30s');
  const rampDown = formatDuration(rawRampDown, '30s');
  env.RAMP_DOWN = rampDown;

  if(args.includes('--inspect')){
    const inspectVus=Number(argument(args,'--vus',env.VUS||config.vus||6));
    if(!Number.isSafeInteger(inspectVus)||inspectVus<1)throw new Error('VUs phải là số nguyên dương.');
    env.VUS=String(inspectVus);
    const r=spawnSync(k6,['inspect','--env','VUS='+inspectVus,'--env','HOLD_DURATION='+holdDuration,'--env','RAMP_UP='+rampUp,'--env','RAMP_DOWN='+rampDown,...(env.LUMINA_CONFIG?['--env','LUMINA_CONFIG='+env.LUMINA_CONFIG]:[]),'load-test.js'],{cwd:root,env,stdio:'inherit'});
    if(r.error||r.status!==0)throw new Error('k6 inspect không thành công.');
    return;
  }
  const useExcelDefault=!args.includes('--shared-token')&&!env.LUMINA_USER_1_EMAIL&&!env.LUMINA_USER_1_AUTHORIZATION;
  const accountPath=args.includes('--accounts')?path.resolve(root,argument(args,'--accounts')):useExcelDefault?path.join(root,'mau-import-nguoi-dung (7).xlsx'):null;
  const accounts=accountPath?readAccounts(accountPath):null;
  const vus=Number(argument(args,'--vus',env.VUS||config.vus||(accounts?accounts.length:50)));
  if(!Number.isSafeInteger(vus)||vus<1)throw new Error('VUs phải là số nguyên dương.');
  const mode=argument(args,'--mode',env.MODE||config.mode||'full');
  if(!['full','upload-processing','crud'].includes(mode))throw new Error('MODE không hợp lệ.');
  const shared=args.includes('--shared-token');
  env.AUTH_MODE=shared?'shared-token':'per-vu';
  const key=fs.readFileSync(path.join(root,'login-public-key.pem'),'utf8');
  if(accounts){
    if(shared){
      (accounts.slice(0,1)).forEach((u,i)=>{
        const prefix='LUMINA_USER_1_';
        delete env[prefix+'AUTHORIZATION'];delete env[prefix+'LOGIN_PASSWORD'];
        env[prefix+'EMAIL']=u.email;env[prefix+'PASSWORD']=u.password;
      });
      sharedEnvironment(env,vus);
    } else {
      for(let i=0;i<vus;i++){
        const u=accounts[i % accounts.length];
        const prefix='LUMINA_USER_'+(i+1)+'_';
        delete env[prefix+'AUTHORIZATION'];delete env[prefix+'LOGIN_PASSWORD'];
        env[prefix+'EMAIL']=u.email;env[prefix+'PASSWORD']=u.password;
      }
    }
  }
  if(shared)sharedEnvironment(env,vus);
  const identities=[];
  for(let i=1;i<=vus;i++){
    const prefix='LUMINA_USER_'+i+'_';
    if(env[prefix+'AUTHORIZATION'])identities.push(env[prefix+'AUTHORIZATION']);
    else{
      if(!env[prefix+'EMAIL'])throw new Error('Thiếu email cho user_'+i);
      if(env[prefix+'PASSWORD'])env[prefix+'LOGIN_PASSWORD']=encryptPassword(env[prefix+'PASSWORD'],key);
      if(!env[prefix+'LOGIN_PASSWORD'])throw new Error('Thiếu credential cho user_'+i);
      identities.push(env[prefix+'EMAIL']);
    }
    delete env[prefix+'PASSWORD'];
  }
  if(!shared&&!accounts&&new Set(identities).size!==vus)throw new Error('Cần danh tính riêng cho mỗi VU.');
  env.VUS=String(vus);env.MODE=mode;
  env.RUN_ID=env.RUN_ID||'lumina-'+new Date().toISOString().replace(/[^0-9]/g,'')+'-'+crypto.randomBytes(3).toString('hex');
  const reportDir=path.resolve(root,env.REPORT_DIR||'reports');
  if(!/^[A-Za-z0-9_-]{1,64}$/.test(env.RUN_ID))throw new Error('RUN_ID không hợp lệ.');
  if(!args.includes('--run')){
    console.log('Đã chuẩn bị '+vus+' VUs (giữ tải: '+holdDuration+', ramp: '+rampUp+'/'+rampDown+') trong bộ nhớ; chưa gửi request. Thêm --run khi QA quyết định chạy.');
    return;
  }
  const now=Date.now();
  if(!config.loadAllowed||!config.mutationsAllowed||config.environment==='prod'||
    !Number.isFinite(Date.parse(config.approvedWindowStart))||!Number.isFinite(Date.parse(config.approvedWindowEnd))||
    now<Date.parse(config.approvedWindowStart)||now>=Date.parse(config.approvedWindowEnd)){
    throw new Error('QA cần duyệt quyền mutate/load và cửa sổ chạy trong cấu hình.');
  }
  const target=(env.LUMINA_BASE_URL||config.baseUrl).replace(/\/$/,'');
  if(env.LUMINA_TARGET_DU_KIEN!==target)throw new Error('Thiếu/sai LUMINA_TARGET_DU_KIEN.');
  if(shared){
    const token=env.LUMINA_SHARED_AUTHORIZATION||env.LUMINA_USER_1_AUTHORIZATION||
      await acquireSharedAuthorization(target,env.LUMINA_USER_1_EMAIL,env.LUMINA_USER_1_LOGIN_PASSWORD,config.requestTimeoutSeconds);
    // Chỉ giữ Authorization cho k6; không ghi token ra file, log hoặc CLI.
    for(let i=1;i<=vus;i++){
      env['LUMINA_USER_'+i+'_AUTHORIZATION']=token;
      delete env['LUMINA_USER_'+i+'_LOGIN_PASSWORD'];
      delete env['LUMINA_USER_'+i+'_EMAIL'];
    }
    delete env.LUMINA_SHARED_AUTHORIZATION;
    console.log('Đã chuẩn bị một token dùng chung cho '+vus+' VUs; session và dữ liệu riêng từng VU.');
  } else if(accounts && vus > accounts.length){
    console.log('Đang chuẩn bị token cho ' + accounts.length + ' tài khoản phân bổ cho ' + vus + ' VUs...');
    const tokenCache = new Map();
    for (let i = 1; i <= vus; i++) {
      const email = env['LUMINA_USER_' + i + '_EMAIL'];
      if (!tokenCache.has(email)) {
        const token = await acquireSharedAuthorization(target, email, env['LUMINA_USER_' + i + '_LOGIN_PASSWORD'], config.requestTimeoutSeconds);
        tokenCache.set(email, token);
      }
      env['LUMINA_USER_' + i + '_AUTHORIZATION'] = tokenCache.get(email);
      delete env['LUMINA_USER_' + i + '_LOGIN_PASSWORD'];
    }
    console.log('Đã nạp an toàn ' + tokenCache.size + ' token độc lập phân bổ cho ' + vus + ' VUs.');
  }
  fs.mkdirSync(reportDir,{recursive:true});
  const logPath=path.join(reportDir,env.RUN_ID+'-events.log'),rawPath=path.join(reportDir,env.RUN_ID+'-raw.json');
  if(fs.existsSync(logPath)||fs.existsSync(rawPath)||fs.existsSync(path.join(reportDir,env.RUN_ID+'.json')))throw new Error('RUN_ID đã tồn tại.');
  const out=fs.openSync(logPath,'wx');
  console.log('Bắt đầu theo lệnh QA. Run ID: '+env.RUN_ID+'; target: '+target+'; VUs: '+vus+'; Giữ tải: '+holdDuration);
  const child=spawn(k6,['run','--out','json='+rawPath,'load-test.js'],{cwd:root,env,stdio:['inherit','pipe','pipe']});
  child.stdout.on('data',b=>{process.stdout.write(b);fs.writeSync(out,b);});
  child.stderr.on('data',b=>{process.stderr.write(b);fs.writeSync(out,b);});
  let closed=false;
  function closeLog(){if(!closed){fs.closeSync(out);closed=true;}}
  child.on('error',()=>{console.error('Không khởi động được k6.');closeLog();process.exitCode=1;});
  child.on('exit',code=>{closeLog();process.exitCode=code===0?0:1;});
}
module.exports={readAccounts,parseAccounts,encryptPassword,acquireSharedAuthorization,sharedEnvironment};
if(require.main===module){
  main(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1;});
}
