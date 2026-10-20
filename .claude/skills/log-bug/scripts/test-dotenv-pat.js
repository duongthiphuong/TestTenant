'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const source = fs.readFileSync(path.join(__dirname, 'ado-client.js'), 'utf8');
let content = 'AZURE_DEVOPS_PAT="fixture-new"';
let calls = 0;
const context = {
  module: { exports: {} },
  process: { env: { AZURE_DEVOPS_PAT: 'fixture-stale' } },
  Buffer,
  require(name) {
    if (name === 'fs') return { readFileSync() { if (content === null) throw new Error('missing'); return content; } };
    if (name === './load-routing') return { REPO_ROOT: '/fixture', loadRouting: () => ({org:'fixture'}), resolveRoute: () => ({project:'HKG',adoProject:'eCabinet'}) };
    return require(name);
  },
  async fetch(url, options) {
    calls++;
    const expected = content.includes('fixture-rotated') ? 'fixture-rotated' : 'fixture-new';
    assert.strictEqual(options.headers.Authorization, 'Basic ' + Buffer.from(':' + expected).toString('base64'));
    return {ok:true, text:async()=>JSON.stringify({workItems:[]})};
  }
};
vm.runInNewContext(source, context);
(async()=>{
 const search = () => context.module.exports.searchDuplicates({projectKey:'HKG',title:'fixture'});
 await search();
 content = "export AZURE_DEVOPS_PAT='fixture-rotated'";
 await search();
 content = null;
 await assert.rejects(search, /trong .env/);
 content = 'AZURE_DEVOPS_PAT=';
 await assert.rejects(search, /trong .env/);
 assert.strictEqual(calls, 2);
 assert.strictEqual(context.process.env.AZURE_DEVOPS_PAT, 'fixture-stale');
 console.log('test-dotenv-pat: OK — .env thắng PAT cũ, nhận token đổi, thiếu/rỗng không fallback');
})().catch(e=>{console.error(e.message);process.exitCode=1});
