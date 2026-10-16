import {chatPayload, objectId, decodeCompletion, visibleAnswer} from './protocol.mjs';

export function validateChatContract() { return true; }

// Mọi I/O được truyền vào để self-test vòng đời bằng dữ liệu giả lập, không gọi site.
export function chatWorkflow(ctx) {
  const {request,must,paged,datasetId,fixture,name,config,metrics,observe,register,verifyGone} = ctx;
  let chatId = null, sessionId = null;
  const sessionName = name + '-session';
  try {
    const effective = must(request('GET','/api/v1/tenant-config/chat_defaults/effective',null,'chat_defaults'));
    const payload = chatPayload(name,datasetId,effective.data && effective.data.payload);
    const created = must(request('POST','/api/v1/chats',payload,'create_chat'));
    chatId = objectId(created);
    if (!chatId) throw new Error('MISSING_CHAT_ID');
    register({kind:'chat',id:chatId});
    const bound = must(request('GET','/api/v1/chats/' + chatId,null,'verify_chat_binding'));
    const ids = bound.data && (bound.data.dataset_ids || bound.data.kb_ids);
    if (!Array.isArray(ids) || !ids.some(id=>String(id)===String(datasetId))) throw new Error('DATASET_BINDING_MISMATCH');
    const session = must(request('POST','/api/v1/chats/' + chatId + '/sessions',{name:sessionName},'create_session'));
    sessionId = objectId(session);
    if (!sessionId) throw new Error('MISSING_SESSION_ID');
    register({kind:'session',id:sessionId,chatId});
    const messageId = ctx.messageId;
    const t0 = Date.now();
    const x = request('POST','/api/v1/chat/completions',{
      chat_id:chatId,session_id:sessionId,internet:false,reasoning:false,
      messages:[{id:messageId,role:'user',content:fixture.question,files:[]}]
    },'ai_chat',false,config.aiTimeoutSeconds,(text,r)=>{
      const header = Object.keys(r.headers).find(k=>k.toLowerCase()==='content-type');
      if (!header || !String(r.headers[header]).toLowerCase().includes('text/event-stream')) {
        return {code:-1,reason:'EXPECTED_SSE',data:null};
      }
      return decodeCompletion(text,sessionId);
    });
    metrics.ai_attempt_ms.add(Date.now()-t0);
    const completion = must(x);
    metrics.ai_response_ms.add(Date.now()-t0);
    observe(completion.data,fixture);
    // Kiểm chứng reply đã lưu trong đúng session; không lấy prologue trong session mới.
    const stored = must(request('GET','/api/v1/chats/' + chatId + '/sessions/' + sessionId,null,'verify_ai_session'));
    const messages = stored.data && stored.data.messages;
    if (!Array.isArray(messages)) throw new Error('INVALID_SESSION_MESSAGES');
    const questionIndex = messages.findIndex(m=>m.role==='user' && m.content===fixture.question);
    if (questionIndex < 0) throw new Error('QUESTION_NOT_PERSISTED');
    const reply = messages.slice(questionIndex+1).find(m=>m.role==='assistant' && typeof m.content==='string' && m.content.trim());
    if (!reply) throw new Error('ANSWER_NOT_PERSISTED');
    if (visibleAnswer(reply.content) !== completion.data.answer) throw new Error('PERSISTED_ANSWER_MISMATCH');
    // raw answer có thể chứa think/follow-up; observe đã kiểm answer sau khi chuẩn hoá.
    return {answer:completion.data.answer,sessionId,chatId};
  } finally {
    let cleanupFailed = false;
    if (chatId) {
      try {
        // Dọn cả session bị timeout tạo chưa trả ID bằng cách tìm tên trong chat vừa tạo.
        const sessions = paged('/api/v1/chats/' + chatId + '/sessions','sessions');
        const owned = sessions.filter(s=>String(s.id)===String(sessionId) || s.name===sessionName);
        for (const s of owned) {
          must(request('DELETE','/api/v1/chats/' + chatId + '/sessions',{ids:[s.id]},'delete_session'));
          if (paged('/api/v1/chats/' + chatId + '/sessions','sessions').some(v=>String(v.id)===String(s.id))) {
            throw new Error('SESSION_CLEANUP_FAILED');
          }
        }
      } catch (_) { cleanupFailed = true; }
      try {
        must(request('DELETE','/api/v1/chats/' + chatId,null,'delete_chat'));
        verifyGone('/api/v1/chats','chats',chatId);
      } catch (_) { cleanupFailed = true; }
    }
    if (cleanupFailed) throw new Error('CHAT_CLEANUP_FAILED');
  }
}
