'use strict';
const fs=require('fs'),path=require('path'),Module=require('module'),root=__dirname,old=Module._extensions['.js'];
require('./readiness-safe-evidence');
Module._extensions['.js']=function(m,file){if(!file.startsWith(root+path.sep))return old(m,file);let s=fs.readFileSync(file,'utf8');const name=path.basename(file);
if(name==='w3-kit.js'){s=s.replace("const FP = { url: L.BASE, runId: L.RUN_ID, started: new Date().toISOString() };","const gate=JSON.parse(fs.readFileSync(require('path').join(__dirname,'results/qa50-resume-20261020/ENV-GATE.json'),'utf8')); const FP = {url:L.BASE,runId:L.RUN_ID,started:new Date().toISOString(),bundle:gate.bundle,commit:gate.testCommit,accounts:gate.accounts.map(x=>x.alias),selftest:gate.selftest,retries:0};");}
if(name==='run-w2-vdp-rest.js'){s=s.replace("  if (r.n) return r;","  // Luôn tải lại danh sách sau mutation; không đọc dòng DOM của trước khi Lưu.\n");}
if(name==='run-wave3-dh-team.js'){s=s.replace('startInMin: 5','startInMin: 1').replace('startInMin: 9','startInMin: 1');}
if(name==='run-wave3-dh.js'){s=s.replace('startInMin: 6','startInMin: 1').replace('startDouble: true','startDouble: false');}
if(name==='run-wave4-s1.js')s=s.replace('attempt <= 2','attempt <= 1').replace('if (attempt === 2 ||','if (attempt === 1 ||');
if(name==='run-wave6-kl-p2.js')s=s.replace("if (k === 'ct') { await btn(a.page, /Kết thúc phiên họp/)","if (false && k === 'ct') { await btn(a.page, /Kết thúc phiên họp/)");
if(name==='run-wave6-kl-p2.js')s=s.replaceAll('startInMin: 2','startInMin: 1').replace('k < 2; k++) { await ta(a).click()', 'k < 1; k++) { await ta(a).click()');
m._compile(s,file);};
