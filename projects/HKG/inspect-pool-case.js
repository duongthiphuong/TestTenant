const d=require('./results/readiness-20261015/investigation.json');for(const id of ['HKG_TSP_104','HKG_TSP_162']){const c=d.scope.find(x=>x.id===id);console.log(JSON.stringify(c));}
