export function validateReadResponse(route,status,text){
 if(status!==200)return {ok:false,reason:'HTTP_STATUS'};
 if(route.kind==='html'){
  return {ok:typeof text==='string'&&/<html[\s>]/i.test(text)&&/<script[\s>]/i.test(text),
   reason:'HTML_SHELL'};
 }
 let b;try{b=JSON.parse(text);}catch(_){return {ok:false,reason:'NOT_JSON'};}
 if(!b||b.code!==0)return {ok:false,reason:'APPLICATION_CODE'};
 const valid=route.kind==='me'?b.data&&typeof b.data==='object'&&!Array.isArray(b.data)&&!!b.data.id:
  route.kind==='datasets'?Array.isArray(b.data):
  route.kind==='chats'?(Array.isArray(b.data)||b.data&&Array.isArray(b.data.chats)):false;
 return {ok:!!valid,reason:valid?null:'RESPONSE_SHAPE'};
}
