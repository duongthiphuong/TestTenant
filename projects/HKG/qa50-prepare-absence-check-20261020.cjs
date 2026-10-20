'use strict';
const fs=require('fs'),path=require('path'),P=__dirname;let s=fs.readFileSync(path.join(P,'qa50-attendance-corrected-20261020.cjs'),'utf8');
s=s.replace("const observations=[],login=L.login;","const observations=[],login=L.login;global.__qa50Absence=observations;");
s=s.replace("init(name+'-corrected')","init(name+'-absence-corrected')");
s=s.replace(':visible,textarea:visible',':visible');
s=s.replace("m._compile(s,file);", "s=s.replaceAll('button:has(.anticon-check)','button:has([class*=anticon-check])');s=s.replace('  if (!had) return false;',\"  global.__qa50Absence.push({control:'ly-do-bao-vang',matched:had,visibleInputs:await p.locator('input:visible,textarea:visible').evaluateAll(xs=>xs.map(x=>({tag:x.tagName,type:x.type,placeholder:x.getAttribute('placeholder')})))}); if (!had) return false;\");m._compile(s,file);");
s=s.replace("process.env.ONLY='HKG_DHP_51,HKG_DHP_59,HKG_DHP_109,HKG_DHP_110,HKG_DHP_111,HKG_UQ_78';","process.env.ONLY='HKG_DHP_51,HKG_DHP_59,HKG_DHP_109,HKG_DHP_110';");
fs.writeFileSync(path.join(P,'qa50-absence-corrected-20261020.cjs'),s,'utf8');
