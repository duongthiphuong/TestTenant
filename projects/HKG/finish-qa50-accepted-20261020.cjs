'use strict';
const fs=require('fs'),path=require('path'),Module=require('module');
const file=path.join(__dirname,'qa50-update-accepted-20261019.cjs');
let s=fs.readFileSync(file,'utf8');
s=s.replace("path.join(O,'RUN-JOBS.json')","path.join(P,'results/qa50-resume-20261020/RUN-JOBS.json')");
s=s.split('\n').filter(line=>!line.startsWith('const pending=')&&!line.startsWith("for(const f of ['README.md','pending/README.md'])")).join('\n');
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
