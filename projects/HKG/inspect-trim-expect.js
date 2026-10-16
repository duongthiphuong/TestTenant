const d=require('./results/readiness-20261015/investigation.json');for(const id of ['HKG_TSP_35','HKG_TSP_54','HKG_TSP_68']){const c=d.scope.find(x=>x.id===id);console.log(id,c?.expected);}
