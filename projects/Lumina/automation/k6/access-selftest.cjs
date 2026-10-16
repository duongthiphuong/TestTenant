const assert=require('node:assert/strict');
(async()=>{
 const {validateReadResponse:v}=await import('./access-contract.mjs');
 assert.equal(v({kind:'html'},200,'<!doctype html><html><script src="/app.js"></script></html>').ok,true);
 assert.equal(v({kind:'html'},502,'Bad gateway').ok,false);
 assert.equal(v({kind:'me'},200,JSON.stringify({code:0,data:{id:'synthetic-user'}})).ok,true);
 assert.equal(v({kind:'me'},200,JSON.stringify({code:401,data:{}})).ok,false);
 assert.equal(v({kind:'datasets'},200,JSON.stringify({code:0,data:[]})).ok,true);
 assert.equal(v({kind:'datasets'},200,JSON.stringify({code:0,data:{}})).ok,false);
 assert.equal(v({kind:'chats'},200,JSON.stringify({code:0,data:{chats:[]}})).ok,true);
 assert.equal(v({kind:'chats'},200,'<html>login</html>').ok,false);
 assert.equal(v({kind:'chats'},200,JSON.stringify({code:500,data:{chats:[]}})).ok,false);
 console.log('Đạt 9 kiểm tra contract truy cập cục bộ; chưa gọi mạng.');
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
