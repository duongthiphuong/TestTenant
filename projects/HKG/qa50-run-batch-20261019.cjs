'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');const {P,O,read,put}=require('./process-qa50-20261019.cjs');const gate=JSON.parse(read(path.join(O,'ENV-GATE.json')));if(gate.status!=='PASS'||gate.cleanup.left!==0)throw Error('Cổng môi trường chưa đạt');
const jobs=[
{name:'timer',file:'run-wave3-dh-timer.js',ids:['HKG_DHP_20'],env:{ONLY:'HKG_DHP_20'}},
{name:'simple',file:'qa50-simple-replay-20261019.cjs',ids:['HKG_TSP_70','HKG_TSP_99']},
{name:'copy',file:'run-ready-tsp-refined.js',ids:['HKG_TSP_149']},
{name:'lifecycle',file:'run-w2-vdp-rest.js',ids:['HKG_VDP_27','HKG_VDP_31','HKG_VDP_65','HKG_VDP_73','HKG_VDP_74','HKG_VDP_75','HKG_VDP_83','HKG_VDP_84']},
{name:'attendance',file:'run-wave3-dh-team.js',ids:['HKG_DHP_51','HKG_DHP_59','HKG_DHP_109','HKG_DHP_110','HKG_DHP_111','HKG_UQ_78'],env:{ONLY:'HKG_DHP_51,HKG_DHP_59,HKG_DHP_109,HKG_DHP_110,HKG_DHP_111,HKG_UQ_78'}},
{name:'unit',file:'run-wave3-unit.js',ids:['HKG_UQ_81'],env:{ONLY:'HKG_UQ_81'}},
{name:'responsive',file:'run-wave3-dh.js',ids:['HKG_DHP_13'],env:{ONLY:'HKG_DHP_13'}},
{name:'topic-access',file:'run-wave4-s1.js',ids:['HKG_TLC_68'],env:{W4_MODS:'s1'}},
{name:'file-access',file:'run-wave4-s1.js',ids:['HKG_TLT_42'],env:{W4_MODS:'s2'}},
{name:'conclusions',file:'run-wave6-kl-p2.js',ids:['HKG_KL_15','HKG_KL_21','HKG_KL_26']},
{name:'folder',file:'run-ready-tvt-functional.js',ids:['HKG_TVT_24']}
];
const journal=[];put(path.join(O,'RUN-JOBS.json'),{gate:'ENV-GATE.json',jobs,journal,started:new Date().toISOString()});
async function run(j){const start=new Date().toISOString(),before=fs.readdirSync(path.join(P,'results'));const log=fs.openSync(path.join(O,'RUN-'+j.name+'.log'),'a');console.log('BẮT ĐẦU '+j.name+' '+j.ids.join(','));const child=cp.spawn(process.execPath,['--use-system-ca','-r',path.join(P,'qa50-preload-20261019.cjs'),path.join(P,j.file),j.ids.join(',')],{cwd:process.cwd(),env:{...process.env,...j.env},stdio:['ignore','pipe','pipe'],windowsHide:true});let tail='';const emit=b=>{const s=b.toString();fs.writeSync(log,s);tail=(tail+s).slice(-4000);process.stdout.write(s);};child.stdout.on('data',emit);child.stderr.on('data',emit);const heartbeat=setInterval(()=>console.log('ĐANG CHẠY '+j.name+' '+Math.round((Date.now()-Date.parse(start))/1000)+'s'),45000);const code=await new Promise(r=>child.on('close',r));clearInterval(heartbeat);fs.closeSync(log);const dirs=fs.readdirSync(path.join(P,'results')).filter(x=>!before.includes(x));journal.push({name:j.name,ids:j.ids,start,end:new Date().toISOString(),code,resultDirs:dirs});put(path.join(O,'RUN-JOBS.json'),{gate:'ENV-GATE.json',jobs,journal});console.log('KẾT THÚC '+j.name+' exit='+code);}
(async()=>{for(const j of jobs)await run(j);console.log('Đã thực thi hết các job được lên lịch.');})().catch(e=>{console.error(e.message);process.exitCode=1;});
