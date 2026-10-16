const d=require('./results/readiness-20261015/investigation.json');for(const c of d.scope.concat(d.unknown).filter(c=>c.id.startsWith('HKG_TVT_')&&!c.security))console.log(c.id,c.title);
