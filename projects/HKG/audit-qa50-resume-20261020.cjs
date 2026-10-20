'use strict';
require('./readiness-safe-evidence');
const fs=require('fs'),path=require('path'),L=require('./w3-lib');
const out=path.join(__dirname,'results','qa50-resume-20261020');
fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await L.chromium.launch({headless:true});try{const a=await L.login(b,'admin_A');const r=await a.api('GET',"/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST')&$select=Id,Title,Status&$top=100");if(r.status!==200||!Array.isArray(r.json?.value))throw Error('Không đọc được danh sách HTTP '+r.status+' '+JSON.stringify(r.json||r.text).slice(0,700));const rows=r.json.value.filter(x=>/20261019(1908|1924|1927|1929)/.test(x.Title||x.title||''));const data={url:L.BASE,time:new Date().toISOString(),alias:'admin_A',bundle:await a.page.evaluate(()=>[...document.scripts].map(x=>x.src).find(x=>/assets\/app-/.test(x))),rows};fs.writeFileSync(path.join(out,'AUDIT.json'),JSON.stringify(data,null,2));console.log(JSON.stringify(data,null,2));}finally{await b.close();}})().catch(e=>{console.error(e.message);process.exitCode=1;});

